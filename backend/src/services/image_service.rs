use anyhow::Result;
use futures::future::join_all;
use std::sync::Arc;

use crate::{
  infra::api::{pagination::Page, search_query::SearchQuery},
  models::image::Image,
  repositories::ImageRepository,
};

pub async fn search_image_by_query(
  query: SearchQuery,
  repository: Arc<impl ImageRepository>,
) -> Result<Page<Image>> {
  repository.search(query).await
}

pub async fn get_image_by_id(id: String, repository: Arc<impl ImageRepository>) -> Result<Image> {
  repository.view(id).await
}

pub async fn get_multi_image_by_ids(
  ids: Vec<String>,
  repository: Arc<impl ImageRepository>,
) -> Vec<Result<Image>> {
  if ids.len() <= 1 {
    if ids.is_empty() {
      return vec![];
    }
    return vec![get_image_by_id(ids[0].clone(), repository).await];
  }

  let futures = ids
    .into_iter()
    .map(|id| {
      let repo = Arc::clone(&repository);
      async move { get_image_by_id(id, repo).await }
    })
    .collect::<Vec<_>>();
  join_all(futures).await
}
