use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct EmbeddedImageList {
  #[serde(rename = "unit-profile")]
  unit_profile: Option<EmbeddedImage>,
  skill: Option<Vec<EmbeddedImage>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EmbeddedImage {
  src: String,
  alt: String,
}
