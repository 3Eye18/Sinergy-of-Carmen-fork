use axum::http::{HeaderMap, HeaderValue, StatusCode};
use axum::{
  extract::{Path, Query, State},
  response::{IntoResponse, Response},
  routing::get,
  Json, Router,
};
use serde::{Deserialize, Serialize};
use serde_json::json;
use tracing::warn;

use crate::{
  config::AppState,
  infra::{api::search_query::SearchQuery, error::api_error::ApiError},
  services::identity_service,
};

pub fn routes(State(app_state): State<AppState>) -> Router {
  Router::new()
    .route("/api/identity", get(get_identity_by_id))
    .route("/api/identities", get(get_all_identities))
    .route("/api/identities/sections", get(get_sections))
    .route("/api/identities/sections/:name", get(get_section_by_name))
    .route("/api/test/identity/finderr", get(get_all_error_ids))
    .with_state(app_state)
}

#[derive(Debug, Serialize, Deserialize)]
struct GetIdentityQuery {
  id: String,
}

async fn get_identity_by_id(
  Query(query): Query<GetIdentityQuery>,
  State(app_state): State<AppState>,
) -> impl IntoResponse {
  let id = query.id;
  let result = identity_service::get_identity_by_id(id, app_state.identity_repository).await;
  match result {
    Ok(page) => (StatusCode::OK, Json(json!(page))),
    Err(error) => (
      StatusCode::BAD_REQUEST,
      Json(json!(ApiError::new(error, StatusCode::BAD_REQUEST))),
    ),
  }
}

async fn get_all_identities(
  Query(query): Query<SearchQuery>,
  State(app_state): State<AppState>,
) -> impl IntoResponse {
  let result = identity_service::search_identities(query, app_state.identity_repository).await;
  match result {
    Ok(page) => (StatusCode::OK, Json(json!(page))),
    Err(error) => (
      StatusCode::BAD_REQUEST,
      Json(json!(ApiError::new(error, StatusCode::BAD_REQUEST))),
    ),
  }
}

// THIS API IS FOR TESTING ONLY
// This will list all identities that have trouble querying
async fn get_all_error_ids(State(app_state): State<AppState>) -> Response {
  let all_ids = match app_state.identity_repository.get_all_ids().await {
    Ok(ids) => ids,
    Err(e) => {
      warn!("Failed to get all IDs: {:?}", e);
      return (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(json!(ApiError::new(e, StatusCode::INTERNAL_SERVER_ERROR))),
      )
        .into_response();
    }
  };
  let id_list = all_ids;
  let mut error_list: Vec<String> = vec![];

  for id in id_list {
    let result =
      identity_service::get_identity_by_id(id.clone(), app_state.identity_repository.clone()).await;
    match result {
      Ok(_) => (),
      Err(error) => {
        warn!("An error occurred: {:?}", error.root_cause());
        error_list.push(id);
      }
    }
  }

  (StatusCode::OK, Json(json!(error_list))).into_response()
}

/// Get all unique identity names (sections)
/// Returns a list of unique names with 1 day cache
async fn get_sections(State(app_state): State<AppState>) -> impl IntoResponse {
  let result = identity_service::get_unique_names(app_state.identity_repository).await;
  match result {
    Ok(names) => {
      let mut headers = HeaderMap::new();
      headers.insert(
        "Cache-Control",
        HeaderValue::from_static("public, max-age=86400"), // 1 day
      );
      (StatusCode::OK, headers, Json(json!(names))).into_response()
    }
    Err(error) => (
      StatusCode::BAD_REQUEST,
      Json(json!(ApiError::new(error, StatusCode::BAD_REQUEST))),
    )
      .into_response(),
  }
}

/// Get identities for a specific section (name)
/// Filters by exact name match
/// Defaults to rarity:desc if no sort is provided
/// Returns paginated results with 5 minute cache
async fn get_section_by_name(
  Path(name): Path<String>,
  Query(query): Query<SearchQuery>,
  State(app_state): State<AppState>,
) -> impl IntoResponse {
  // Build query with exact name match
  let mut section_query = query;
  section_query.name = Some(name.clone());

  // Default to rarity:desc if no sort is provided
  if section_query.sort.is_none() || section_query.sort.as_ref().unwrap().is_empty() {
    section_query.sort = Some("rarity:desc".to_string());
  }

  section_query.per_page = Some(section_query.per_page.unwrap_or(20));

  let result =
    identity_service::search_identities(section_query, app_state.identity_repository).await;
  match result {
    Ok(page) => {
      let mut headers = HeaderMap::new();
      headers.insert(
        "Cache-Control",
        HeaderValue::from_static("public, max-age=300"), // 5 minutes
      );
      (StatusCode::OK, headers, Json(json!(page))).into_response()
    }
    Err(error) => (
      StatusCode::BAD_REQUEST,
      Json(json!(ApiError::new(error, StatusCode::BAD_REQUEST))),
    )
      .into_response(),
  }
}
