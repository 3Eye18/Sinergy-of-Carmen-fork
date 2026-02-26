use anyhow::Result;
use std::sync::Arc;

use crate::{
  infra::api::{pagination::Page, search_query::SearchQuery},
  models::identity::Identity,
  repositories::IdentityRepository,
};

pub async fn get_identity_by_id(
  id: String,
  repository: Arc<impl IdentityRepository>,
) -> Result<Identity> {
  repository.view(id).await
}

pub async fn search_identities(
  query: SearchQuery,
  repository: Arc<impl IdentityRepository>,
) -> Result<Page<Identity>> {
  repository.search(query).await
}

/// Get all unique identity names
/// Returns a sorted list of unique names from all identities
pub async fn get_unique_names(repository: Arc<impl IdentityRepository>) -> Result<Vec<String>> {
  repository.get_unique_names().await
}
