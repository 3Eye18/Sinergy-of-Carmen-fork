use axum::{
  extract::{Request, State},
  http::{header::AUTHORIZATION, HeaderMap, StatusCode},
  middleware::Next,
  response::{IntoResponse, Response},
  Json,
};
use serde_json::json;
use tracing::{error, warn};

use crate::{
  config::AppState,
  infra::{error::api_error::ApiError, jwt::jwt::validate_token},
};

/// Extract JWT token from Authorization header or cookies
fn extract_token_from_request(headers: &HeaderMap) -> Option<String> {
  // Try Authorization header first
  if let Some(token) = extract_token_from_header(headers) {
    return Some(token);
  }

  // Fallback to cookies
  extract_token_from_cookies(headers)
}

/// Extract token from Authorization header (Bearer token)
fn extract_token_from_header(headers: &HeaderMap) -> Option<String> {
  headers
    .get(AUTHORIZATION)
    .and_then(|header| header.to_str().ok())
    .and_then(|header_str| {
      if header_str.starts_with("Bearer ") {
        Some(header_str[7..].to_string())
      } else {
        None
      }
    })
}

/// Extract token from cookies
fn extract_token_from_cookies(headers: &HeaderMap) -> Option<String> {
  headers
    .get("Cookie")
    .and_then(|cookie_header| cookie_header.to_str().ok())
    .and_then(|cookie_str| {
      // Look for access_token cookie
      // Handle both "access_token=value" and "access_token=value;" formats
      for cookie in cookie_str.split(';') {
        let cookie = cookie.trim();
        if cookie.starts_with("access_token=") {
          let token = cookie[13..].trim();
          if !token.is_empty() {
            return Some(token.to_string());
          }
        }
      }
      None
    })
}

/// JWT Authentication Middleware
///
/// This middleware:
/// 1. Extracts JWT token from Authorization header or cookies
/// 2. Validates the token
/// 3. Attaches claims to request extensions for use in handlers
/// 4. Returns 401 if token is missing or invalid
pub async fn auth_middleware(
  State(_app_state): State<AppState>,
  mut request: Request,
  next: Next,
) -> Response {
  let token = match extract_token_from_request(request.headers()) {
    Some(token) => token,
    None => {
      warn!("Authentication middleware: No token found in request");
      return (
        StatusCode::UNAUTHORIZED,
        Json(json!(ApiError {
          code: StatusCode::UNAUTHORIZED.as_u16(),
          message: "No authorization token provided".to_string(),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };

  // Validate token
  let claims = match validate_token(&token, "access") {
    Ok(claims) => claims,
    Err(e) => {
      error!("Authentication middleware: Token validation failed: {}", e);
      return (
        StatusCode::UNAUTHORIZED,
        Json(json!(ApiError {
          code: StatusCode::UNAUTHORIZED.as_u16(),
          message: format!("Invalid or expired token: {}", e),
          backtrace: "".to_string()
        })),
      )
        .into_response();
    }
  };

  // Attach claims to request extensions
  request.extensions_mut().insert(claims);

  // Continue to next middleware/handler
  next.run(request).await
}
