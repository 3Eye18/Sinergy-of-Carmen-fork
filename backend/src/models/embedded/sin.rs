use serde::{Deserialize, Serialize};
use serde_repr::{Deserialize_repr, Serialize_repr};

#[derive(Debug, Serialize, Deserialize)]
pub enum Sin {
  Wrath,
  Lust,
  Sloth,
  #[serde(rename = "Glut.")]
  Gluttony,
  Gloom,
  Pride,
  Envy,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum AttributeId {
  Crimson,
  Scarlet,
  Amber,
  Shamrock,
  Azure,
  Indigo,
  Violet,
  Neutral,
}

#[derive(Debug, Serialize_repr, Deserialize_repr)]
#[repr(u8)]
pub enum SinId {
  Wrath = 1,
  Lust = 2,
  Sloth = 3,
  Glut = 4,
  Gloom = 5,
  Pride = 6,
  Envy = 7,
  Neutral = 10,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SinAttribute {
  id: SinId,
  attr_id: AttributeId,
  name: Option<Sin>,
}
