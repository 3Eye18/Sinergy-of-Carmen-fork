use std::collections::HashMap;

use serde::{Deserialize, Serialize};
use serde_repr::{Deserialize_repr, Serialize_repr};
use serde_with::{serde_as, DisplayFromStr};

use crate::{
  models::{
    embedded::{
      group::Group, panic::Panic, passive::PassiveInfo, profile::Profile,
      resistance::ResistanceInfo, sin::SinAttribute, skill::Skill,
    },
    enums::SinnerId,
    mongo::MongoDocument,
  },
  repositories::Entity,
};

pub type Identity = MongoDocument<IdentityData>;
impl Entity for Identity {}

#[serde_as]
#[derive(Debug, Serialize, Deserialize)]
pub struct IdentityData {
  id: i32,
  unit_id: i32,
  sinner_id: SinnerId,
  season_id: i16,
  rarity: i16,
  passives: HashMap<String, PassiveInfo>,
  supports: HashMap<String, PassiveInfo>,
  hp_base: i32,
  def_base: i32,
  hp_inc: f32,
  def_inc: i32,
  def_correction: i32,
  icon: String,
  attr: SinAttribute,
  #[serde_as(as = "Vec<DisplayFromStr>")]
  spd_min: Vec<i16>,
  #[serde_as(as = "Vec<DisplayFromStr>")]
  spd_max: Vec<i16>,
  res: Vec<ResistanceInfo>,
  groups: Vec<Group>,
  #[serde_as(as = "Vec<DisplayFromStr>")]
  stagger: Vec<i16>,
  prof: Profile,
  panic: Panic,
  skills: Vec<Skill>,
}

#[derive(Serialize_repr, Deserialize_repr, PartialEq, Debug)]
#[repr(u8)]
pub enum UptieLevel {
  I = 1,
  II = 2,
  III = 3,
  IV = 4,
}
