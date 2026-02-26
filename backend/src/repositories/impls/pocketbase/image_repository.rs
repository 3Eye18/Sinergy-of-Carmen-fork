use std::sync::Arc;

use anyhow::Result;
use tracing::info;

use crate::{
  infra::{
    api::{pagination::Page, search_query::SearchQuery},
    database::pocketbase::PocketbaseClient,
  },
  models::image::Image,
  repositories::{
    impls::pocketbase::utils::try_deserialize_pocketbase_response, ImageRepository, Repository,
  },
};

const COLLECTION: &str = "images";

pub struct PocketbaseImageRepo {
  client: Arc<PocketbaseClient>,
}

impl PocketbaseImageRepo {
  pub fn new(client: Arc<PocketbaseClient>) -> Self {
    Self { client }
  }
}

impl Repository for PocketbaseImageRepo {
  type Item = Image;
  type Id = String;

  async fn search(&self, query: SearchQuery) -> Result<Page<Self::Item>> {
    let response_str = self.client.search(COLLECTION, query).await?;
    info!("Received response from Pocketbase: {:?}", response_str);
    try_deserialize_pocketbase_response(&response_str)
  }

  async fn view(&self, id: Self::Id) -> Result<Self::Item> {
    let response_str = self.client.view(COLLECTION, &id).await?;
    info!("Received response from Pocketbase: {:?}", response_str);
    try_deserialize_pocketbase_response(&response_str)
  }

  async fn create(&self, _: Self::Item) -> Result<Self::Item> {
    tracing::error!("Invalid operation: Image update is not permitted!");
    Err(anyhow::anyhow!("Image update is not permitted!"))
  }

  async fn update(&self, _: Self::Id, _: Self::Item) -> Result<Self::Item> {
    tracing::error!("Invalid operation: Image update is not permitted!");
    Err(anyhow::anyhow!("Image update is not permitted!"))
  }

  async fn delete(&self, _: Self::Id) -> Result<Self::Item> {
    tracing::error!("Invalid operation: Image deletion is not permitted!");
    Err(anyhow::anyhow!("Image deletion is not permitted!"))
  }
}

impl ImageRepository for PocketbaseImageRepo {}
