use axum::{
  extract::{Extension, State},
  http::{HeaderMap, StatusCode},
  middleware,
  response::{IntoResponse, Response},
  routing::{get, post},
  Json, Router,
};
use serde_json::{json, Value};
use std::env;
use tracing::{error, info, warn};
use validator::Validate;

use crate::{
  config::AppState,
  infra::cookie::{create_auth_cookie, create_clear_cookie},
  infra::error::api_error::ApiError,
  infra::jwt::middleware::auth_middleware,
  models::user::RegisterRequest,
  repositories::Repository,
  services::user_service,
};

pub fn routes(State(app_state): State<AppState>) -> Router {
  Router::new()
    .route("/api/auth/health", get(health_check))
    .route("/api/auth/login", post(authenticate))
    .route("/api/auth/register", post(register))
    .route("/api/auth/refresh", post(refresh_token))
    .route("/api/auth/logout", post(logout))
    .route(
      "/api/auth/me",
      get(get_current_user).route_layer(middleware::from_fn_with_state(
        app_state.clone(),
        auth_middleware,
      )),
    )
    .route(
      "/api/auth/avatar",
      post(update_avatar).route_layer(middleware::from_fn_with_state(
        app_state.clone(),
        auth_middleware,
      )),
    )
    .with_state(app_state)
}

async fn health_check() -> impl IntoResponse {
  (
    StatusCode::OK,
    Json(json!({"status": "ok", "message": "Auth service is running"})),
  )
}

async fn authenticate(
  State(app_state): State<AppState>,
  Json(user_data): Json<crate::models::user::AuthRequest>,
) -> Response {
  match user_data.validate() {
    Ok(_) => (),
    Err(e) => {
      return (
        StatusCode::BAD_REQUEST,
        Json(json!(ApiError {
          code: StatusCode::BAD_REQUEST.as_u16(),
          message: e.to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };

  match user_service::authenticate_user(user_data, app_state.user_repository).await {
    Ok(auth_response) => {
      // Set cookies with security flags
      let access_token_cookie = match create_auth_cookie(
        "access_token",
        &auth_response.access_token,
        get_access_token_max_age(),
        false,
      ) {
        Ok(cookie) => cookie,
        Err(_) => {
          return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!(ApiError {
              code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
              message: "Failed to create access token cookie".to_string(),
              backtrace: "".to_string()
            })),
          )
            .into_response();
        }
      };

      let refresh_token_cookie = match create_auth_cookie(
        "refresh_token",
        &auth_response.refresh_token,
        get_refresh_token_max_age(),
        true,
      ) {
        Ok(cookie) => cookie,
        Err(_) => {
          return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!(ApiError {
              code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
              message: "Failed to create refresh token cookie".to_string(),
              backtrace: "".to_string()
            })),
          )
            .into_response();
        }
      };

      let mut response = (StatusCode::OK, Json(json!(auth_response))).into_response();
      let headers = response.headers_mut();
      headers.insert(axum::http::header::SET_COOKIE, access_token_cookie.clone());
      headers.append(axum::http::header::SET_COOKIE, refresh_token_cookie);

      response
    }
    Err(error) => (
      StatusCode::BAD_REQUEST,
      Json(json!(ApiError {
        code: StatusCode::BAD_REQUEST.as_u16(),
        message: error.to_string(),
        backtrace: "".to_string()
      })),
    )
      .into_response(),
  }
}

async fn register(
  State(app_state): State<AppState>,
  Json(user_data): Json<RegisterRequest>,
) -> Response {
  info!(
    "Register request received email={} username={}",
    user_data.email, user_data.username
  );
  match user_data.validate() {
    Ok(_) => (),
    Err(e) => {
      warn!(
        "Register validation failed email={} username={} error={}",
        user_data.email, user_data.username, e
      );
      return (
        StatusCode::BAD_REQUEST,
        Json(json!(ApiError {
          code: StatusCode::BAD_REQUEST.as_u16(),
          message: e.to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };
  match user_service::register_user(user_data.clone(), app_state.user_repository).await {
    Ok(auth_response) => {
      info!(
        "Register success email={} username={} user_id={}",
        user_data.email, user_data.username, auth_response.id
      );
      (StatusCode::CREATED, Json(json!(auth_response))).into_response()
    }
    Err(error) => {
      error!(
        "Register failed email={} username={} error={}",
        user_data.email, user_data.username, error
      );
      (
        StatusCode::BAD_REQUEST,
        Json(json!(ApiError {
          code: StatusCode::BAD_REQUEST.as_u16(),
          message: error.to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response()
    }
  }
}

async fn get_current_user(
  State(app_state): State<AppState>,
  Extension(claims): Extension<crate::infra::jwt::jwt::Claims>,
) -> Response {
  // Get user from repository using user ID from claims
  match app_state.user_repository.view(claims.sub.clone()).await {
    Ok(user) => (StatusCode::OK, Json(json!(user))).into_response(),
    Err(error) => (
      StatusCode::NOT_FOUND,
      Json(json!(ApiError {
        code: StatusCode::NOT_FOUND.as_u16(),
        message: format!("User not found: {}", error),
        backtrace: "".to_string()
      })),
    )
      .into_response(),
  }
}

async fn update_avatar(
  State(app_state): State<AppState>,
  Extension(claims): Extension<crate::infra::jwt::jwt::Claims>,
  Json(payload): Json<Value>,
) -> Response {
  let avatar_path = match payload.get("avatar").and_then(|v| v.as_str()) {
    Some(path) => path.to_string(),
    None => {
      return (
        StatusCode::BAD_REQUEST,
        Json(json!(ApiError {
          code: StatusCode::BAD_REQUEST.as_u16(),
          message: "Avatar path is required".to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };

  match user_service::update_user_avatar(
    &claims.sub,
    avatar_path,
    app_state.user_repository.clone(),
  )
  .await
  {
    Ok(_updated_avatar) => {
      // Fetch updated user to return
      match app_state.user_repository.view(claims.sub.clone()).await {
        Ok(user) => (StatusCode::OK, Json(json!(user))).into_response(),
        Err(error) => (
          StatusCode::INTERNAL_SERVER_ERROR,
          Json(json!(ApiError {
            code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
            message: format!("Failed to fetch updated user: {}", error),
            backtrace: "".to_string()
          })),
        )
          .into_response(),
      }
    }
    Err(error) => (
      StatusCode::INTERNAL_SERVER_ERROR,
      Json(json!(ApiError {
        code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
        message: format!("Failed to update avatar: {}", error),
        backtrace: "".to_string()
      })),
    )
      .into_response(),
  }
}

async fn refresh_token(State(app_state): State<AppState>, headers: HeaderMap) -> Response {
  // Extract refresh token from cookies or header
  let refresh_token = extract_refresh_token(&headers);

  let refresh_token = match refresh_token {
    Some(token) => token,
    None => {
      return (
        StatusCode::UNAUTHORIZED,
        Json(json!(ApiError {
          code: StatusCode::UNAUTHORIZED.as_u16(),
          message: "No refresh token provided".to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };

  match user_service::refresh_user_tokens(&refresh_token, app_state.user_repository).await {
    Ok(tokens) => {
      // Set new cookies
      let access_token_cookie = match create_auth_cookie(
        "access_token",
        &tokens.access_token,
        get_access_token_max_age(),
        false,
      ) {
        Ok(cookie) => cookie,
        Err(_) => {
          return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!(ApiError {
              code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
              message: "Failed to create access token cookie".to_string(),
              backtrace: "".to_string()
            })),
          )
            .into_response();
        }
      };

      let refresh_token_cookie = match create_auth_cookie(
        "refresh_token",
        &tokens.refresh_token,
        get_refresh_token_max_age(),
        true,
      ) {
        Ok(cookie) => cookie,
        Err(_) => {
          return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!(ApiError {
              code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
              message: "Failed to create refresh token cookie".to_string(),
              backtrace: "".to_string()
            })),
          )
            .into_response();
        }
      };

      let mut response = (StatusCode::OK, Json(json!(tokens))).into_response();
      let headers = response.headers_mut();
      headers.insert(axum::http::header::SET_COOKIE, access_token_cookie.clone());
      headers.append(axum::http::header::SET_COOKIE, refresh_token_cookie);
      response
    }
    Err(error) => (
      StatusCode::UNAUTHORIZED,
      Json(json!(ApiError {
        code: StatusCode::UNAUTHORIZED.as_u16(),
        message: error.to_string(),
        backtrace: "".to_string()
      })),
    )
      .into_response(),
  }
}

async fn logout() -> Response {
  // Clear cookies
  let access_token_clear = match create_clear_cookie("access_token") {
    Ok(cookie) => cookie,
    Err(_) => {
      return (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(json!(ApiError {
          code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
          message: "Failed to clear access token cookie".to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };

  let refresh_token_clear = match create_clear_cookie("refresh_token") {
    Ok(cookie) => cookie,
    Err(_) => {
      return (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(json!(ApiError {
          code: StatusCode::INTERNAL_SERVER_ERROR.as_u16(),
          message: "Failed to clear refresh token cookie".to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };

  let mut response = (
    StatusCode::OK,
    Json(json!({"message": "Logged out successfully"})),
  )
    .into_response();
  let headers = response.headers_mut();
  headers.insert(axum::http::header::SET_COOKIE, access_token_clear.clone());
  headers.append(axum::http::header::SET_COOKIE, refresh_token_clear);
  response
}

// Helper functions
fn extract_refresh_token(headers: &HeaderMap) -> Option<String> {
  // Try cookies first
  if let Some(cookie_header) = headers.get("Cookie") {
    if let Ok(cookie_str) = cookie_header.to_str() {
      for cookie in cookie_str.split(';') {
        let cookie = cookie.trim();
        if cookie.starts_with("refresh_token=") {
          let token = cookie[14..].trim();
          if !token.is_empty() {
            return Some(token.to_string());
          }
        }
      }
    }
  }

  // Fallback to Authorization header
  headers
    .get("Authorization")
    .and_then(|header| header.to_str().ok())
    .and_then(|header_str| {
      if header_str.starts_with("Bearer ") {
        Some(header_str[7..].to_string())
      } else {
        None
      }
    })
}

fn get_access_token_max_age() -> i64 {
  env::var("JWT_ACCESS_TOKEN_EXPIRY_MINUTES")
    .unwrap_or_else(|_| "15".to_string())
    .parse::<i64>()
    .unwrap_or(15)
    * 60
}

fn get_refresh_token_max_age() -> i64 {
  env::var("JWT_REFRESH_TOKEN_EXPIRY_DAYS")
    .unwrap_or_else(|_| "15".to_string())
    .parse::<i64>()
    .unwrap_or(15)
    * 24
    * 60
    * 60
}
