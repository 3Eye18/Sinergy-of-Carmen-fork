use anyhow::{anyhow, Result};
use std::sync::Arc;

use crate::{
  infra::database::pocketbase::PocketbaseClient,
  models::user::{AuthRequest, PocketBaseAuthResponse, PocketBaseError, RegisterRequest, User},
  repositories::{Repository, UserRepository},
};
use tracing::{error, info, warn};

const COLLECTION: &str = "users";

pub struct PocketbaseUserRepo {
  client: Arc<PocketbaseClient>,
}

impl PocketbaseUserRepo {
  pub fn new(client: Arc<PocketbaseClient>) -> Self {
    Self { client }
  }
}

impl Repository for PocketbaseUserRepo {
  type Item = User;
  type Id = String;

  async fn search(
    &self,
    _query: crate::infra::api::search_query::SearchQuery,
  ) -> Result<crate::infra::api::pagination::Page<Self::Item>> {
    Err(anyhow::anyhow!("User search is not permitted!"))
  }

  async fn view(&self, id: Self::Id) -> Result<Self::Item> {
    let response_str = self.client.view(COLLECTION, &id).await?;
    serde_json::from_str::<Self::Item>(&response_str).map_err(|_| {
      match serde_json::from_str::<PocketBaseError>(&response_str) {
        Ok(pocketbase_error) => anyhow!(pocketbase_error),
        Err(unknown_error) => anyhow!(unknown_error),
      }
    })
  }

  async fn create(&self, _entity: Self::Item) -> Result<Self::Item> {
    Err(anyhow::anyhow!(
      "User create is not permitted! Use register instead."
    ))
  }

  async fn update(&self, _id: Self::Id, _entity: Self::Item) -> Result<Self::Item> {
    Err(anyhow::anyhow!("User update is not permitted!"))
  }

  async fn delete(&self, _id: Self::Id) -> Result<Self::Item> {
    Err(anyhow::anyhow!("User deletion is not permitted!"))
  }
}

impl UserRepository for PocketbaseUserRepo {
  async fn auth_with_password(&self, user_data: AuthRequest) -> Result<PocketBaseAuthResponse> {
    let auth_payload = serde_json::json!({
        "identity": user_data.identity,
        "password": user_data.password
    });

    match self
      .client
      .auth_with_password(COLLECTION, &serde_json::to_string(&auth_payload)?)
      .await
    {
      Ok(auth_response_text) => {
        match serde_json::from_str::<PocketBaseAuthResponse>(&auth_response_text) {
          Ok(auth_response) => Ok(auth_response),
          Err(e) => Err(anyhow::anyhow!("Failed to parse auth response: {}", e)),
        }
      }
      Err(e) => Err(anyhow::anyhow!(
        "User created but authentication failed: {}",
        e
      )),
    }
  }

  async fn register(&self, user_data: RegisterRequest) -> Result<User> {
    // PocketBase auth collection registration
    // Step 1: Create user record first
    info!(
      "PocketBase register start email={} username={}",
      user_data.email, user_data.username
    );
    let create_payload = serde_json::json!({
        "email": user_data.email,
        "username": user_data.username,
        "password": user_data.password,
        "passwordConfirm": user_data.password_confirm
    });

    match self
      .client
      .create(COLLECTION, &serde_json::to_string(&create_payload)?)
      .await
    {
      Ok(create_response) => {
        info!("PocketBase user created email={}", user_data.email);
        let response_text = match serde_json::from_str::<User>(&create_response) {
          Ok(create_response) => Ok(create_response),
          Err(e) => {
            error!(
              "Failed to parse create response for email={} error={}",
              user_data.email, e
            );
            Err(anyhow::anyhow!("Failed to parse create response: {}", e))
          }
        };
        // Step 2: Send user verification email
        let verify_payload = serde_json::json!({
            "email": user_data.email,
        });

        match self
          .client
          .request_verification(COLLECTION, &serde_json::to_string(&verify_payload)?)
          .await
        {
          Ok(_verify_response) => {
            info!("Verification email queued email={}", user_data.email);
            response_text
          }
          Err(e) => {
            warn!(
              "Sending verification email failed email={} error={}",
              user_data.email, e
            );
            Err(anyhow::anyhow!("Sending verification email failed: {}", e))
          }
        }
      }
      Err(e) => {
        error!(
          "PocketBase user create failed email={} error={}",
          user_data.email, e
        );
        Err(e)
      }
    }
  }

  async fn get_current_user(&self, token: &str) -> Result<User> {
    let response_text = self.client.get_user_me(token).await?;

    serde_json::from_str::<User>(&response_text)
      .map_err(|e| anyhow::anyhow!("Failed to parse user response: {}", e))
  }

  async fn update_avatar(&self, user_id: &str, avatar_path: String) -> Result<String> {
    let create_payload = serde_json::json!({
        "defaultAvatar": avatar_path
    });
    match self
      .client
      .update(COLLECTION, user_id, create_payload)
      .await
    {
      Ok(update_response_text) => match serde_json::from_str::<User>(&update_response_text) {
        Ok(update_response) => Ok(update_response.default_avatar.unwrap_or_default()),
        Err(e) => Err(anyhow::anyhow!("Failed to parse update response: {}", e)),
      },
      Err(e) => Err(anyhow::anyhow!("Avatar update failed: {}", e)),
    }
  }

  async fn update_user(&self, user_id: &str, update_data: serde_json::Value) -> Result<User> {
    match self.client.update(COLLECTION, user_id, update_data).await {
      Ok(update_response_text) => serde_json::from_str::<User>(&update_response_text)
        .map_err(|e| anyhow::anyhow!("Failed to parse update response: {}", e)),
      Err(e) => Err(anyhow::anyhow!("User update failed: {}", e)),
    }
  }
}
