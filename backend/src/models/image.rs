use crate::repositories::Entity;
use serde::{Deserialize, Serialize};

#[deprecated = "Dedicated image API no longer needed, use EmbeddedImage inside other models instead"]
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Image {
  id: Option<String>,
  filename: String,
  original_name: String,
  category: Category,
  file: Vec<String>,
  uploaded_at: Option<String>,
}
impl Entity for Image {}

#[deprecated = "Deprecated because Image is deprecated"]
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Category {
  Identities,
  Egos,
  Guides,
  MdEvents,
  MdGifts,
  Statuses,
  None,
}
