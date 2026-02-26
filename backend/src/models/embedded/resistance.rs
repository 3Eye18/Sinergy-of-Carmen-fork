use serde::{Deserialize, Serialize};
use serde_with::{serde_as, DisplayFromStr};

use crate::models::embedded::attack::AttackLabel;

#[derive(Debug, Serialize, Deserialize)]
pub struct ResistanceInfo {
  atk_type: AttackTypeInfo,
  value: ResistanceValue,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AttackTypeInfo {
  no: i16,
  #[serde(rename = "type")]
  atk_type: String,
  name: AttackLabel,
  color: String,
}

#[serde_as]
#[derive(Debug, Serialize, Deserialize)]
pub struct ResistanceValue {
  #[serde_as(as = "DisplayFromStr")]
  val: f32,
  label: ResistLevel,
}

#[derive(Debug, Serialize, Deserialize)]
pub enum ResistLevel {
  #[serde(rename = "Ineff.")]
  Ineff,
  Normal,
  Fatal,
}
