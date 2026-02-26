use anyhow::Result;
use futures::future::join_all;
use std::sync::Arc;

use crate::{
  infra::api::{pagination::Page, search_query::SearchQuery},
  models::md_gifts::MdGifts,
  repositories::MdGiftsRepository,
};

pub async fn search_md_gifts_by_query(
  query: SearchQuery,
  repository: Arc<impl MdGiftsRepository>,
) -> Result<Page<MdGifts>> {
  repository.search(query).await
}

pub async fn get_md_gift_by_id(
  id: String,
  repository: Arc<impl MdGiftsRepository>,
) -> Result<MdGifts> {
  repository.view(id).await
}

pub async fn get_multi_md_gifts_by_ids(
  ids: Vec<String>,
  repository: Arc<impl MdGiftsRepository>,
) -> Vec<Result<MdGifts>> {
  if ids.len() <= 1 {
    // Single or empty: use existing method
    if ids.is_empty() {
      return vec![];
    }
    return vec![get_md_gift_by_id(ids[0].clone(), repository).await];
  }

  let futures = ids
    .into_iter()
    .map(|id| {
      let repo = Arc::clone(&repository);
      async move { get_md_gift_by_id(id, repo).await }
    })
    .collect::<Vec<_>>();
  join_all(futures).await
}
