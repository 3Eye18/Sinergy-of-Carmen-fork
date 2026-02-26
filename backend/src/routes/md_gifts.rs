use axum::{
  extract::{Query, State},
  response::IntoResponse,
  routing::get,
  Json, Router,
};
use reqwest::StatusCode;
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::{
  config::AppState, infra::api::search_query::SearchQuery, infra::error::api_error::ApiError,
  models::md_gifts::MdGifts, services::md_gifts_service,
};

pub fn routes(State(app_state): State<AppState>) -> Router {
  Router::new()
    .route("/api/md_gifts/search", get(search_gift))
    .route("/api/md_gifts", get(get_multiple_md_gift_by_id))
    .with_state(app_state)
}

async fn search_gift(
  Query(query): Query<SearchQuery>,
  State(app_state): State<AppState>,
) -> impl IntoResponse {
  let result =
    md_gifts_service::search_md_gifts_by_query(query, app_state.md_gifts_repository).await;
  match result {
    Ok(page) => (StatusCode::OK, Json(json!(page))),
    Err(error) => (
      StatusCode::BAD_REQUEST,
      Json(json!(ApiError::new(error, StatusCode::BAD_REQUEST))),
    ),
  }
}

#[derive(Serialize, Deserialize, Debug)]
struct GetMdGiftsQuery {
  ids: String,
}

async fn get_multiple_md_gift_by_id(
  Query(query): Query<GetMdGiftsQuery>,
  State(app_state): State<AppState>,
) -> impl IntoResponse {
  let ids = query
    .ids
    .split(',')
    .map(|str| String::from(str))
    .collect::<Vec<_>>();

  let response_data = match ids.len() {
    0 => vec![],
    1 => vec![
      md_gifts_service::get_md_gift_by_id(ids[0].clone(), app_state.md_gifts_repository)
        .await
        .map_err(|error| ApiError::new(error, StatusCode::BAD_REQUEST)),
    ],
    _ => md_gifts_service::get_multi_md_gifts_by_ids(ids, app_state.md_gifts_repository)
      .await
      .into_iter()
      .map(|result| {
        result.map_err(|error: anyhow::Error| ApiError::new(error, StatusCode::BAD_REQUEST))
      })
      .collect::<Vec<Result<MdGifts, ApiError>>>(),
  };

  (
    StatusCode::OK,
    Json(json!(response_data
      .iter()
      .map(|result| match result {
        Ok(md_gift) => json!(md_gift),
        Err(api_error) => json!(api_error),
      })
      .collect::<Vec<_>>())),
  )
}
