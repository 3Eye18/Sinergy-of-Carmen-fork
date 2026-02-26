use serde::{Deserialize, Serialize};

use crate::models::identity::UptieLevel;

#[derive(Debug, Serialize, Deserialize)]
pub struct TieredKeyword {
  uptie: UptieLevel,
  keyword: Keyword,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Keyword {
  keyword_id: String,
  name: String,
  desc: String,
  attr: String,
  icon: String,
  buff_class: BuffClass,
  buff_type: BuffType,
  max_stack: i32,
  dispellable: bool,
  destroyable_on_zero: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub enum BuffType {
  Positive,
  Neutral,
  Negative,
  #[serde(rename = "")]
  None,
}

#[derive(Debug, Serialize, Deserialize)]
pub enum BuffClass {
  VolatileBuff,
  NonvolatileBuff,
  TypoOnlyBuff,
  SinBuff,
  TimeRentalTwoPersonality,
  BuffClassFreischutzShotCount,
  TimeSuspend,
  CountableBuff,
  SinkingWhite,
  CumulativeStackReportBuff,
  UsedTurnReportSinBuff,
  OverlappingBuff,
  RenewalTypeBuff,
  #[serde(rename = "")]
  None,
}
