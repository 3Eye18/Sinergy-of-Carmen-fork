use serde::{Deserialize, Serialize};

use crate::models::{embedded::keyword::Keyword, identity::UptieLevel};

#[derive(Debug, Serialize, Deserialize)]
pub struct Coin {
  tier: Option<UptieLevel>,
  idx: i16,
  scale: i16,
  value: i16,
  operator: CoinOperator,
  #[serde(rename = "Code")]
  code: String,
  #[serde(rename = "CodeEffect")]
  code_effect: String,
  level: Option<u16>,
  desc: Option<Vec<String>>,
  effects: Option<Vec<CoinEffect>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CoinEffect {
  tier: Option<UptieLevel>,
  idx: i16,
  name: String,
  keyword: Option<Keyword>,
}

#[derive(Debug, Serialize, Deserialize)]
pub enum CoinOperator {
  #[serde(rename = "+")]
  Plus,
  #[serde(rename = "-")]
  Minus,
}
