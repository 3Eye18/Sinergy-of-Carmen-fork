// Stops deprecation warning from showing lmfao
#![allow(deprecated)]

use axum::Router;
use config::create_app_state;
use std::env;
use tower_http::cors::CorsLayer;
use tracing::info;

mod config;
mod infra;
mod models;
mod repositories;
mod routes;
mod services;

#[tokio::main]
async fn main() {
  tracing_subscriber::fmt::init();

  // Get configuration from environment variables
  let host = env::var("BACKEND_HOST").expect("BACKEND_HOST environment variable must be set");
  let port = env::var("BACKEND_PORT").expect("BACKEND_PORT environment variable must be set");
  let bind_address = format!("{}:{}", host, port);

  let cors_origin = if env::var("NODE_ENV").unwrap_or_default() == "production" {
    let allowed_origins = env::var("ALLOWED_ORIGINS")
      .expect("ALLOWED_ORIGINS environment variable must be set in production");

    let origins: Vec<&str> = allowed_origins.split(',').map(|s| s.trim()).collect();
    if origins.len() == 1 {
      tower_http::cors::AllowOrigin::exact(origins[0].parse().unwrap())
    } else {
      tower_http::cors::AllowOrigin::list(
        origins
          .iter()
          .map(|origin| origin.parse().unwrap())
          .collect::<Vec<_>>(),
      )
    }
  } else {
    let frontend_origin = match env::var("VITE_SITE_URL") {
      Ok(url) => url,
      Err(_) => {
        let frontend_host = env::var("FRONTEND_HOST").unwrap_or_else(|_| "localhost".to_string());
        let frontend_port = env::var("FRONTEND_PORT").unwrap_or_else(|_| "5173".to_string());
        let host = if frontend_host == "0.0.0.0" {
          "localhost"
        } else {
          &frontend_host
        };
        format!("http://{}:{}", host, frontend_port)
      }
    };

    info!("CORS: Allowing origin: {}", frontend_origin);
    let origin_header = axum::http::HeaderValue::from_str(&frontend_origin).unwrap_or_else(|e| {
      eprintln!(
        "ERROR: Failed to create HeaderValue from origin '{}': {}",
        frontend_origin, e
      );
      eprintln!("Falling back to localhost:5173");
      axum::http::HeaderValue::from_static("http://localhost:5173")
    });
    tower_http::cors::AllowOrigin::exact(origin_header)
  };

  // Create app state
  let app_state = create_app_state().await.unwrap_or_else(|e| {
    eprintln!("ERROR: Failed to create app state: {}", e);
    std::process::exit(1);
  });

  let app = Router::new()
    .merge(routes::identity::routes(axum::extract::State(
      app_state.clone(),
    )))
    .merge(routes::md_gifts::routes(axum::extract::State(
      app_state.clone(),
    )))
    .merge(routes::image::routes(axum::extract::State(
      app_state.clone(),
    )))
    .merge(routes::auth::routes(axum::extract::State(
      app_state.clone(),
    )))
    .layer(
      CorsLayer::new()
        .allow_origin(cors_origin)
        .allow_credentials(true)
        .expose_headers([axum::http::header::SET_COOKIE])
        .allow_headers([
          axum::http::header::CONTENT_TYPE,
          axum::http::header::AUTHORIZATION,
          axum::http::header::ACCEPT,
          axum::http::header::COOKIE,
        ])
        .allow_methods([
          axum::http::Method::GET,
          axum::http::Method::POST,
          axum::http::Method::PUT,
          axum::http::Method::DELETE,
          axum::http::Method::OPTIONS,
          axum::http::Method::PATCH,
        ]),
    );

  info!("✅ Backend running at http://{}:{}", host, port);

  let listener = tokio::net::TcpListener::bind(&bind_address)
    .await
    .unwrap_or_else(|e| {
      eprintln!("ERROR: Failed to bind to {}: {}", bind_address, e);
      std::process::exit(1);
    });

  info!("🚀 Server listening on {}", bind_address);
  axum::serve(listener, app).await.unwrap_or_else(|e| {
    eprintln!("ERROR: Server error: {}", e);
    std::process::exit(1);
  });
}
