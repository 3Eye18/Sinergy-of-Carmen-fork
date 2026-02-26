use anyhow::Result;
use std::sync::Arc;

use crate::{
  models::user::{AuthRequest, AuthTokenResponse, RegisterRequest, User},
  repositories::UserRepository,
  services::jwt_service::{mint_access_token, mint_refresh_token, validate_refresh_token},
};

pub async fn authenticate_user(
  user_data: AuthRequest,
  repository: Arc<impl UserRepository>,
) -> Result<AuthTokenResponse> {
  // 1. Authenticate with PocketBase to get the user record
  let pb_auth_response = repository.auth_with_password(user_data).await?;
  let user = pb_auth_response.user.clone();
  match user.verified {
    true => (),
    false => {
      return Err(anyhow::anyhow!(
        "Email not verified. Please verify your email before logging in."
      ))
    }
  }

  // 2. MINT JWT: Call the project-specific minting logic
  let user = pb_auth_response.user;
  let access_token = mint_access_token(user.clone())?;
  let refresh_token = mint_refresh_token(user.clone())?;
  Ok(AuthTokenResponse {
    access_token,
    refresh_token,
    username: user.username.unwrap_or_default(),
  })
}

pub async fn register_user(
  user_data: RegisterRequest,
  repository: Arc<impl UserRepository>,
) -> Result<User> {
  repository.register(user_data).await
}

pub async fn get_current_user(token: &str, repository: Arc<impl UserRepository>) -> Result<User> {
  repository.get_current_user(token).await
}

pub async fn update_user_avatar(
  user_id: &str,
  avatar_path: String,
  repository: Arc<impl UserRepository>,
) -> Result<String> {
  repository.update_avatar(user_id, avatar_path).await
}

/// Refresh user tokens using a valid refresh token
pub async fn refresh_user_tokens(
  refresh_token: &str,
  repository: Arc<impl UserRepository>,
) -> Result<AuthTokenResponse> {
  let claims = validate_refresh_token(refresh_token)?;
  let user = repository.view(claims.sub.clone()).await?;
  let username = user.username.clone().unwrap_or_default();
  let access_token = mint_access_token(user.clone())?;
  let refresh_token = mint_refresh_token(user)?;

  // Note: In a production system (Later)
  // - Store the old refresh token in a blacklist
  // - Track refresh token usage for security monitoring
  // - Implement rate limiting on refresh endpoint

  Ok(AuthTokenResponse {
    access_token,
    refresh_token,
    username,
  })
}
