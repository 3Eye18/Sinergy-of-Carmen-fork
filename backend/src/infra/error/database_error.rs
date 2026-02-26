use std::fmt::Display;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PocketbaseError {
  data: serde_json::Value,
  message: String,
  status: u16,
}

impl Display for PocketbaseError {
  fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
    write!(f, "Pocketbase error: {}", self.message)
  }
}
