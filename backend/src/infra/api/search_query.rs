use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchQuery {
  pub page: Option<i32>,
  pub per_page: Option<i32>,
  pub sort: Option<String>,
  pub filter: Option<String>,
  pub name: Option<String>,
  pub skip_total: Option<bool>,
  pub rarity: Option<i16>,
  #[serde(alias = "seasonId")]
  pub season_id: Option<i16>,
}
