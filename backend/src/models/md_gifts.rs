use super::enums::Keyword;
use serde::{Deserialize, Serialize};
use serde_json::Number;

use crate::{models::embedded::sin::Sin, repositories::Entity};

#[derive(Serialize, Deserialize)]
pub struct MdGifts {
  id: Option<String>,
  id_md_gift: String,
  name: String,
  tier: Tier,
  keyword: Keyword,
  sin: Sin,
  grade1: String,
  grade2: Option<String>,
  grade3: Option<String>,
  cost: Option<Number>,
  obtain: String,
}
impl Entity for MdGifts {}

pub enum Tier {
  I,
  II,
  III,
  IV,
  V,
  EX,
  VII,
}

impl Serialize for Tier {
  fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
  where
    S: serde::Serializer,
  {
    match self {
      Tier::I => serializer.serialize_str("1"),
      Tier::II => serializer.serialize_str("2"),
      Tier::III => serializer.serialize_str("3"),
      Tier::IV => serializer.serialize_str("4"),
      Tier::V => serializer.serialize_str("5"),
      Tier::EX => serializer.serialize_str("6"),
      Tier::VII => serializer.serialize_str("7"),
    }
  }
}

impl<'de> Deserialize<'de> for Tier {
  fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
  where
    D: serde::Deserializer<'de>,
  {
    let s = String::deserialize(deserializer)?;
    match s.as_str() {
      "1" => Ok(Tier::I),
      "2" => Ok(Tier::II),
      "3" => Ok(Tier::III),
      "4" => Ok(Tier::IV),
      "5" => Ok(Tier::V),
      "6" => Ok(Tier::EX),
      "7" => Ok(Tier::VII),
      _ => Err(serde::de::Error::unknown_variant(
        &s,
        &["1", "2", "3", "4", "5", "6"],
      )),
    }
  }
}
