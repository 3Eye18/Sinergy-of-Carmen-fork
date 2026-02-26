use mongodb::bson::{oid::ObjectId, DateTime};
use serde::{Deserialize, Serialize};

use crate::models::embedded::image::EmbeddedImageList;

#[derive(Debug, Serialize, Deserialize)]
pub struct MongoDocument<T> {
  #[serde(rename = "_id")]
  id: Option<ObjectId>,
  images: EmbeddedImageList,
  data: T,
  #[serde(rename = "_importedAt")]
  imported_at: DateTime,
  #[serde(rename = "_source")]
  source: String,
  optimized: Option<bool>,
}
