use anyhow::Error;
use reqwest::StatusCode;
use serde::{Deserialize, Serialize};
use tracing::warn;

#[derive(Debug, Serialize, Deserialize)]
pub struct ApiError {
  pub code: u16,
  pub message: String,
  pub backtrace: String,
}

impl ApiError {
  pub fn new(err: Error, code: StatusCode) -> ApiError {
    warn!("Generating API response for error: {:?}", err.to_string());
    ApiError {
      code: code.as_u16(),
      message: err.to_string(),
      backtrace: err.backtrace().to_string(),
    }
  }
}
