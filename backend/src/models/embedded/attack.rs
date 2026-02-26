use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct AttackAttribute {
  no: i16,
  #[serde(rename = "type")]
  attack_type: AttackType,
  name: AttackLabel,
  color: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub enum AttackLabel {
  Slash,
  Pierce,
  Blunt,
  #[serde(rename = "")]
  None,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum AttackType {
  Slash,
  Penetrate,
  Hit,
  None,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum DefenseType {
  Attack,
  Guard,
  Evade,
  Counter,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum TargetType {
  Front,
  Random,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum ViewType {
  Battle,
  Encounter,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum ParryingType {
  Near,
  Far,
}
