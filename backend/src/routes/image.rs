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
  models::image::Image, services::image_service,
};

pub fn routes(State(app_state): State<AppState>) -> Router {
  Router::new()
    .route("/api/image/search", get(search_image))
    .route("/api/image", get(get_multiple_image_by_id))
    .with_state(app_state)
}

async fn search_image(
  Query(query): Query<SearchQuery>,
  State(app_state): State<AppState>,
) -> impl IntoResponse {
  let result = image_service::search_image_by_query(query, app_state.image_repository).await;
  match result {
    Ok(page) => (StatusCode::OK, Json(json!(page))),
    Err(error) => (
      StatusCode::BAD_REQUEST,
      Json(json!(ApiError::new(error, StatusCode::BAD_REQUEST))),
    ),
  }
}

#[derive(Serialize, Deserialize, Debug)]
struct GetImageQuery {
  ids: String,
}

async fn get_multiple_image_by_id(
  Query(query): Query<GetImageQuery>,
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
      image_service::get_image_by_id(ids[0].clone(), app_state.image_repository)
        .await
        .map_err(|error| ApiError::new(error, StatusCode::BAD_REQUEST)),
    ],
    _ => image_service::get_multi_image_by_ids(ids, app_state.image_repository)
      .await
      .into_iter()
      .map(|result| {
        result.map_err(|error: anyhow::Error| ApiError::new(error, StatusCode::BAD_REQUEST))
      })
      .collect::<Vec<Result<Image, ApiError>>>(),
  };

  (
    StatusCode::OK,
    Json(json!(response_data
      .iter()
      .map(|result| match result {
        Ok(image) => json!(image),
        Err(api_error) => json!(api_error),
      })
      .collect::<Vec<_>>())),
  )
}
