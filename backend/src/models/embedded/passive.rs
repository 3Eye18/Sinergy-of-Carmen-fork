use serde::{Deserialize, Serialize};

use crate::models::embedded::sin::SinAttribute;

#[derive(Debug, Serialize, Deserialize)]
pub struct PassiveInfo {
  level: Option<i16>,
  passive: Vec<Passive>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Passive {
  passive_id: i32,
  name: String,
  desc: String,
  reqs: Option<Vec<PassiveRequirement>>,
  unlock: Option<Vec<PassiveUnlockRequirement>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PassiveRequirement {
  passive_id: i32,
  attr: Option<SinAttribute>,
  value: Option<i16>,
  #[serde(rename = "type")]
  trigger_type: PassiveTriggerType,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PassiveUnlockRequirement {
  req_type: PassiveRequirementType,
  req: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum PassiveRequirementType {
  Passive,
  Skill,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum PassiveTriggerType {
  Stock,
  Resonance,
  #[serde(rename = "")]
  None,
}
