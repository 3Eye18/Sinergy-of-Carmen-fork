use serde::ser::Error as SerdeError;
use serde::{Deserialize, Serialize};
use serde_repr::{Deserialize_repr, Serialize_repr};

#[deprecated]
#[derive(Debug)]
pub enum DefenseType {
  Guard,
  Evade,
  Counter(AttackType),
}

impl Serialize for DefenseType {
  fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
  where
    S: serde::Serializer,
  {
    match self {
      DefenseType::Guard => serializer.serialize_str("guard"),
      DefenseType::Evade => serializer.serialize_str("evade"),
      DefenseType::Counter(damage_type) => {
        let damage_type_serde =
          serde_json::to_string(damage_type).map_err(|e| S::Error::custom(e.to_string()))?;

        // Remove quotes from JSON string output
        let trimmed = damage_type_serde.trim_matches('"');
        serializer.serialize_str(&format!("counter_{trimmed}"))
      }
    }
  }
}

impl<'de> Deserialize<'de> for DefenseType {
  fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
  where
    D: serde::Deserializer<'de>,
  {
    let s = String::deserialize(deserializer)?;
    match s.as_str() {
      "guard" => Ok(DefenseType::Guard),
      "evade" => Ok(DefenseType::Evade),
      _ if s.starts_with("counter_") => {
        let dmg_str = &s["counter_".len()..];
        let damage: AttackType =
          serde_json::from_str(&format!("\"{dmg_str}\"")).map_err(serde::de::Error::custom)?;
        Ok(DefenseType::Counter(damage))
      }
      _ => Err(serde::de::Error::unknown_variant(
        &s,
        &["guard", "evade", "counter_*"],
      )),
    }
  }
}

#[deprecated]
#[derive(Debug, Serialize, Deserialize)]
pub enum AttackType {
  Slash,
  Pierce,
  Blunt,
}

#[deprecated]
#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Keyword {
  None,
  Burn,
  Bleed,
  Tremor,
  Rupture,
  Sinking,
  Poise,
  Charge,
  Slash,
  Pierce,
  Blunt,
}

#[derive(Debug, Serialize_repr, Deserialize_repr)]
#[repr(u8)]
pub enum SinnerId {
  YiSang = 1,
  Faust = 2,
  DonQuixote = 3,
  Ryoshu = 4,
  Meursault = 5,
  HongLu = 6,
  Heathcliff = 7,
  Ishmael = 8,
  Rodion = 9,
  Sinclair = 10,
  Outis = 11,
  Gregor = 12,
}
