use serde::{Deserialize, Serialize};

use crate::models::{
  embedded::{
    attack::{AttackAttribute, DefenseType, ParryingType, TargetType, ViewType},
    coin::Coin,
    keyword::TieredKeyword,
    sin::SinAttribute,
  },
  identity::UptieLevel,
};

#[derive(Debug, Serialize, Deserialize)]
pub struct Skill {
  no: u16,
  skill_id: i32,
  datas: Vec<SkillData>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SkillData {
  tier: UptieLevel,
  target_num: i16,
  mp: i16,
  default_value: i16,
  skill_correction: i16,
  coin_no: i16,
  attr: SinAttribute,
  atk_type: AttackAttribute,
  def_type: DefenseType,
  target_type: TargetType,
  skill_motion: String,
  view_type: ViewType,
  parrying_type: ParryingType,
  // action_script: Some<_>  //TODO: find the correct value for this
  can_team_kill: bool,
  can_duel: bool,
  can_change_target: bool,
  name: Option<String>,
  code: Option<String>,
  desc: Option<Vec<String>>,
  coin: Vec<Coin>,
  keywords: Vec<TieredKeyword>,
}
