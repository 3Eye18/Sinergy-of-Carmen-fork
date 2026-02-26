use anyhow::Result;
use chrono::Duration;
use std::env;

use crate::{
  infra::jwt::jwt::{create_token, Claims},
  models::user::User,
};

pub fn mint_access_token(user: User) -> Result<String> {
  // Access token lifetime: 15 minutes
  let access_token_duration = Duration::minutes(
    env::var("JWT_ACCESS_TOKEN_EXPIRY_MINUTES")
      .unwrap_or_else(|_| "15".to_string())
      .parse::<i64>()
      .unwrap_or(15),
  );

  // Define the base claims using project-specific User data
  let access_claims = build_claim(user, "access".to_string());

  // Use the reusable infra function to create the actual tokens
  let access_token = create_token(access_claims, access_token_duration)?;
  Ok(access_token)
}

pub fn mint_refresh_token(user: User) -> Result<String> {
  // Refresh token lifetime: 15 days
  let refresh_token_duration = Duration::days(
    env::var("JWT_REFRESH_TOKEN_EXPIRY_DAYS")
      .unwrap_or_else(|_| "15".to_string())
      .parse::<i64>()
      .unwrap_or(15),
  );

  // Define the base claims using project-specific User data
  let refresh_claims = build_claim(user, "refresh".to_string());

  // Use the reusable infra function to create the actual tokens
  let refresh_token = create_token(refresh_claims, refresh_token_duration)?;
  Ok(refresh_token)
}

pub fn build_claim(user: User, token_type: String) -> Claims {
  let issuer = env::var("JWT_ISSUER").unwrap_or_else(|_| "limbus_company".to_string());
  let audience = env::var("JWT_AUDIENCE").unwrap_or_else(|_| "limbus_users".to_string());

  Claims {
    sub: user.id.clone(),
    username: user.username.clone().unwrap_or_default(),
    email: user.email.clone(),
    token_type,
    exp: 0,        // To be set during token creation
    iat: 0,        // To be set during token creation
    aud: audience, // Audience: who the token is intended for
    iss: issuer,   // Issuer: who created the token
    extra: std::collections::HashMap::new(),
  }
}

/// Validates an access token and returns the claims
pub fn validate_access_token(token: &str) -> Result<Claims> {
  crate::infra::jwt::jwt::validate_token(token, "access")
}

/// Validates a refresh token and returns the claims
pub fn validate_refresh_token(token: &str) -> Result<Claims> {
  crate::infra::jwt::jwt::validate_token(token, "refresh")
}

/// Extracts claims from a token without validation (use with caution)
pub fn extract_claims(token: &str) -> Result<Claims> {
  crate::infra::jwt::jwt::decode_token(token)
}
