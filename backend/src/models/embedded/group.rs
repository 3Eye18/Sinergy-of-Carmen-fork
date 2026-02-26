use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Group {
  id: String,
  group: TagGroup,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct TagGroup {
  tag_id: Option<String>,
  name: Option<String>,
}
