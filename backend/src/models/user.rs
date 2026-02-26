use crate::repositories::Entity;
use chrono::{DateTime, Utc};
use regex::Regex;
use serde::{Deserialize, Serialize};
use validator::{Validate, ValidationError};

use once_cell::sync::Lazy;

static GMAIL_REGEX: Lazy<Regex> = Lazy::new(|| Regex::new(r"^.+@gmail\.com$").unwrap());

fn validate_dot_underscore(username: &str) -> Result<(), ValidationError> {
  if username.starts_with('_')
    || username.ends_with('_')
    || username.starts_with('.')
    || username.ends_with('.')
  {
    return Err(ValidationError::new(
      "Username cannot start or end with '.' or '_'",
    ));
  }
  if username.contains("..")
    || username.contains("__")
    || username.contains("._")
    || username.contains("_.")
  {
    return Err(ValidationError::new(
      "Username cannot contain consecutive '.' or '_' characters",
    ));
  }
  Ok(())
}

fn validate_has_special_char(password: &str) -> Result<(), ValidationError> {
  if password.chars().all(|c| c.is_alphanumeric()) {
    return Err(ValidationError::new(
      "Password must contain at least one special character",
    ));
  }
  Ok(())
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct User {
  pub id: String,
  pub email: String,

  #[serde(rename = "emailVisibility")]
  pub email_visibility: bool,

  pub username: Option<String>,
  pub verified: bool,
  pub created: DateTime<Utc>,
  pub updated: DateTime<Utc>,
  pub name: Option<String>,
  pub avatar: Option<String>,
  pub provider: Option<String>, // "google", "local", etc.

  #[serde(rename = "defaultAvatar")]
  pub default_avatar: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Validate, Clone)]
pub struct RegisterRequest {
  #[validate(regex(path=*GMAIL_REGEX, message="Email must be a valid Gmail address"))]
  pub email: String,
  #[validate(
    length(
      min = 8,
      max = 20,
      message = "Username must be between 8 and 20 characters"
    ),
    custom(function = "validate_dot_underscore")
  )]
  pub username: String,
  #[validate(
    length(min = 8, message = "Password must be at least 8 characters"),
    custom(function = "validate_has_special_char")
  )]
  pub password: String,
  pub password_confirm: String,
}

#[derive(Debug, Serialize, Deserialize, Validate)]
pub struct AuthRequest {
  #[validate(regex(path=*GMAIL_REGEX, message="Email must be a valid Gmail address"))]
  pub identity: String,
  pub password: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PocketBaseAuthResponse {
  pub token: String,
  #[serde(rename = "record")]
  pub user: User,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AuthTokenResponse {
  #[serde(rename = "accessToken")]
  pub access_token: String,
  #[serde(rename = "refreshToken")]
  pub refresh_token: String,
  pub username: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PocketBaseError {
  pub code: i32,
  pub message: String,
  pub data: Option<serde_json::Value>,
}

impl std::fmt::Display for PocketBaseError {
  fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
    write!(f, "PocketBase Error {}: {}", self.code, self.message)
  }
}

impl std::error::Error for PocketBaseError {}

impl Entity for User {}
