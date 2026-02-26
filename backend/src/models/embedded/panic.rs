use serde::{Deserialize, Serialize};
use serde_with::{serde_as, DisplayFromStr};

#[serde_as]
#[derive(Debug, Serialize, Deserialize)]
pub struct Panic {
  #[serde_as(as = "DisplayFromStr")]
  panic_id: i32,
  name: String,
  low_morale_desc: String,
  panic_desc: String,
}
