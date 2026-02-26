use anyhow::Result;
use mongodb::Collection;
use redis::aio::ConnectionManager;
use std::{env, sync::Arc};

use crate::{
  infra::database::{
    mongodb::create_mongodb_connection, pocketbase::create_pocketbase_connection,
    redis::create_redis_connection,
  },
  models::identity::Identity,
  repositories::impls::{
    mongodb::identity_repository::MongoIdentityRepo,
    pocketbase::{
      image_repository::PocketbaseImageRepo, md_gifts_repository::PocketbaseMdGiftsRepo,
      user_repository::PocketbaseUserRepo,
    },
  },
};

// AppState contains all service dependencies
// AppState will be exposed through Axum state, allowing APIs to use freely
// Contents of AppState should be Send + Safe
// Prefer `Arc` instead of cloning dependencies to avoid creating multiple sources of truth
#[derive(Clone)]
pub struct AppState {
  pub image_repository: Arc<PocketbaseImageRepo>,
  pub md_gifts_repository: Arc<PocketbaseMdGiftsRepo>,
  pub identity_repository: Arc<MongoIdentityRepo>,
  pub(crate) user_repository: Arc<PocketbaseUserRepo>,
  pub redis_client: Arc<ConnectionManager>,
}

pub async fn create_app_state() -> Result<AppState> {
  // Initialize connection to database
  let pocketbase_url = env::var("POCKETBASE_URL")
    .map_err(|_| anyhow::anyhow!("POCKETBASE_URL environment variable must be set"))?;
  let pocketbase_auth_url = env::var("POCKETBASE_AUTH_URL")
    .map_err(|_| anyhow::anyhow!("POCKETBASE_AUTH_URL environment variable must be set"))?;
  let pocketbase_admin_email = env::var("POCKETBASE_ADMIN_EMAIL")
    .map_err(|_| anyhow::anyhow!("POCKETBASE_ADMIN_EMAIL environment variable must be set"))?;
  let pocketbase_admin_password = env::var("POCKETBASE_ADMIN_PASSWORD")
    .map_err(|_| anyhow::anyhow!("POCKETBASE_ADMIN_PASSWORD environment variable must be set"))?;

  let pocketbase_client = create_pocketbase_connection(
    pocketbase_url,
    pocketbase_auth_url,
    pocketbase_admin_email,
    pocketbase_admin_password,
  )
  .await
  .map_err(|err| anyhow::anyhow!("Cannot create Pocketbase client: {:?}", err))?;

  let pocketbase_pointer = Arc::new(pocketbase_client);

  // Initialize MongoDB connection
  let mongodb_database = create_mongodb_connection().await.map_err(|err| {
    tracing::error!("MongoDB connection failed: {:?}", err);
    anyhow::anyhow!("MongoDB connection failed: {:?}", err)
  })?;

  tracing::info!("MongoDB connection established successfully");

  // Initialize Redis connection
  let redis_client = create_redis_connection().await.map_err(|err| {
    tracing::error!("Redis connection failed: {:?}", err);
    anyhow::anyhow!("Redis connection failed: {:?}", err)
  })?;

  tracing::info!("Redis connection established successfully");

  // Get Mongo collections
  let identity_collection: Arc<Collection<Identity>> =
    Arc::from(mongodb_database.collection("identities"));

  // Initialize repositories (which requires database connection to work)
  let image_repository = PocketbaseImageRepo::new(pocketbase_pointer.clone());
  let md_gifts_repository = PocketbaseMdGiftsRepo::new(pocketbase_pointer.clone());
  let identity_repository = MongoIdentityRepo::new(identity_collection);
  let user_repository = PocketbaseUserRepo::new(pocketbase_pointer.clone());

  // Finalize app state
  Ok(AppState {
    image_repository: Arc::new(image_repository),
    md_gifts_repository: Arc::new(md_gifts_repository),
    identity_repository: Arc::new(identity_repository),
    user_repository: Arc::new(user_repository),
    redis_client: Arc::new(redis_client),
  })
}
