pub mod impls;

use crate::{
  infra::api::{pagination::Page, search_query::SearchQuery},
  models::{identity::Identity, image::Image, md_gifts::MdGifts, user::User},
};
use anyhow::Result;
use serde::{Deserialize, Serialize};
use std::future::Future;

// Generic database entity
// Each collection/table in the database should correspond to one object that implements Entity
// NOTE: Deserialize lifetime seems to ensure the object lives as long as the original? Fuck im not sure anymore
#[allow(dead_code)]
pub trait Entity: Serialize + for<'a> Deserialize<'a> {}

// Generic Repository trait.
// All structs that interact with databases should implement this trait because:
//      - Clarity
//      - Send + Sync means they are safe to pass around in threads
// Looking for better implementations because the future spam is killing my eyes
#[allow(dead_code)]
pub trait Repository: Send + Sync {
  type Item: Entity;
  type Id;

  fn search(&self, query: SearchQuery) -> impl Future<Output = Result<Page<Self::Item>>> + Send;
  fn view(&self, id: Self::Id) -> impl Future<Output = Result<Self::Item>> + Send;
  fn create(&self, entity: Self::Item) -> impl Future<Output = Result<Self::Item>> + Send;
  fn update(
    &self,
    id: Self::Id,
    entity: Self::Item,
  ) -> impl Future<Output = Result<Self::Item>> + Send;
  fn delete(&self, id: Self::Id) -> impl Future<Output = Result<Self::Item>> + Send;
}

// Type specific repositories
// Define repositories as traits instead of structs, to easily switch database if we need to
// For example, if we need to switch to Postgres, we only have to make a new PostgresImageRepository, then put that in AppState.
// Services should use `image_repository: impl ImageRepository` so they work with any structs that implements ImageRepository
// Same thing with other repository types
#[deprecated = "Image repository no longer needed, switch to embeddeding images inside other models instead"]
pub trait ImageRepository: Repository<Item = Image, Id = String> + Send + Sync {}
pub trait MdGiftsRepository: Repository<Item = MdGifts, Id = String> + Send + Sync {}
pub trait UserRepository: Repository<Item = User, Id = String> + Send + Sync {
  async fn auth_with_password(
    &self,
    user_data: crate::models::user::AuthRequest,
  ) -> anyhow::Result<crate::models::user::PocketBaseAuthResponse>;
  async fn register(&self, user_data: crate::models::user::RegisterRequest)
    -> anyhow::Result<User>;
  async fn get_current_user(&self, token: &str) -> anyhow::Result<User>;
  async fn update_avatar(&self, user_id: &str, avatar_path: String) -> anyhow::Result<String>;
  async fn update_user(
    &self,
    user_id: &str,
    update_data: serde_json::Value,
  ) -> anyhow::Result<User>;
}

pub trait IdentityRepository: Repository<Item = Identity, Id = String> + Send + Sync {
  fn get_unique_names(&self) -> impl Future<Output = Result<Vec<String>>> + Send;
}
