use anyhow::{anyhow, Result};
use chrono::Duration;
use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use std::env;

// --- Reusable Model: The Token Content (Claims) ---

/// A generic struct representing the standard claims (content) of your JWT.
/// You can add more fields here if they are common to all tokens in your ecosystem.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Claims {
  pub sub: String, // Subject (e.g., user ID, client ID)
  pub username: String,
  pub email: String,
  pub token_type: String, // e.g., "access", "refresh", "api-key"
  pub exp: usize,         // Expiration time (as UTC timestamp)
  pub iat: usize,         // Issued at time (as UTC timestamp)
  pub aud: String,        // Audience
  pub iss: String,        // Issuer

  #[serde(flatten)]
  pub extra: std::collections::HashMap<String, serde_json::Value>, // For any additional custom claims
}

impl Claims {
  /// Creates a new Claims instance with default values.
  pub fn additional_claims(mut self, key: String, value: serde_json::Value) -> Self {
    self.extra.insert(key, value);
    self
  }
}

// --- Reusable Configuration/Setup ---

/// Get the JWT secret from environment variable
fn get_jwt_secret() -> Result<String> {
  env::var("JWT_SECRET").map_err(|_| anyhow!("JWT_SECRET environment variable must be set"))
}

/// Helper function to get the encoding key (HS256)
/// Loads secret from JWT_SECRET environment variable
fn get_encoding_key() -> Result<EncodingKey> {
  let secret = get_jwt_secret()?;
  Ok(EncodingKey::from_secret(secret.as_ref()))
}

/// Helper function to get the decoding key (HS256)
/// Loads secret from JWT_SECRET environment variable
fn get_decoding_key() -> Result<DecodingKey> {
  let secret = get_jwt_secret()?;
  Ok(DecodingKey::from_secret(secret.as_ref()))
}

// --- Reusable Logic: Token Creation ---

/// Encodes a standard JWT token given a Claims struct and an expiration duration.
pub fn create_token(mut claims_data: Claims, duration: Duration) -> Result<String> {
  let now = chrono::Utc::now().timestamp() as usize;
  let expiration = (chrono::Utc::now() + duration).timestamp() as usize;

  // Set the IAT and EXP fields dynamically inside the reusable function
  claims_data.iat = now;
  claims_data.exp = expiration;

  let encoding_key = get_encoding_key()?;
  encode(&Header::new(Algorithm::HS256), &claims_data, &encoding_key)
    .map_err(|e| anyhow!("Failed to encode JWT: {}", e))
}

/// Validates and decodes a JWT token, returning the claims
pub fn validate_token(token: &str, expected_token_type: &str) -> Result<Claims> {
  let decoding_key = get_decoding_key()?;

  // Get issuer and audience from environment
  let issuer =
    env::var("JWT_ISSUER").map_err(|_| anyhow!("JWT_ISSUER environment variable must be set"))?;
  let audience = env::var("JWT_AUDIENCE")
    .map_err(|_| anyhow!("JWT_AUDIENCE environment variable must be set"))?;

  // Configure validation
  let mut validation = Validation::new(Algorithm::HS256);
  validation.set_issuer(&[issuer]);
  validation.set_audience(&[audience]);
  validation.validate_exp = true;
  validation.validate_nbf = false;

  // Decode and validate token
  let token_data = decode::<Claims>(token, &decoding_key, &validation)
    .map_err(|e| anyhow!("Failed to validate JWT token: {}", e))?;

  let claims = token_data.claims;

  // Validate token type
  if claims.token_type != expected_token_type {
    return Err(anyhow!(
      "Invalid token type. Expected: {}, Got: {}",
      expected_token_type,
      claims.token_type
    ));
  }

  Ok(claims)
}

/// Decodes a JWT token without full validation (for debugging or special cases)
/// Use validate_token() for normal validation
pub fn decode_token(token: &str) -> Result<Claims> {
  let decoding_key = get_decoding_key()?;
  let mut validation = Validation::new(Algorithm::HS256);
  validation.insecure_disable_signature_validation();
  validation.validate_exp = false;

  let token_data = decode::<Claims>(token, &decoding_key, &validation)
    .map_err(|e| anyhow!("Failed to decode JWT token: {}", e))?;

  Ok(token_data.claims)
}
