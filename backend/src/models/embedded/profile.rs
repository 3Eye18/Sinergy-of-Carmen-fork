use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Profile {
  name: String,
  title: String,
  desc: String,
}
