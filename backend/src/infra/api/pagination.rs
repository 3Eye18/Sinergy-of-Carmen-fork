use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Page<T> {
  page: i32,
  per_page: i32,
  total_pages: i32,
  total_items: i32,
  items: Vec<T>,
}

impl<T> Page<T> {
  pub fn new(page: i32, per_page: i32, total_pages: i32, total_items: i32, items: Vec<T>) -> Self {
    Self {
      page,
      per_page,
      total_pages,
      total_items,
      items,
    }
  }
}
