use anyhow;
use reqwest::{Client, Error};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::sync::Arc;
use tracing::{error, info};

use crate::infra::api::search_query::SearchQuery;

#[allow(dead_code)]
pub trait DatabaseClient: Send + Sync {}

pub struct PocketbaseClient {
  pocketbase_url: Arc<String>,
  pocketbase_token: Arc<String>,
  client: Client,
}
impl DatabaseClient for PocketbaseClient {}

#[allow(dead_code)]
impl PocketbaseClient {
  pub async fn search(&self, collection: &str, params: SearchQuery) -> Result<String, Error> {
    let response = self
      .client
      .get(&format!(
        "{}/api/collections/{}/records",
        self.pocketbase_url, collection
      ))
      .bearer_auth(&self.pocketbase_token)
      .query(&params)
      .header("Accept", "application/json")
      .send()
      .await?;
    Ok(response.text().await?)
  }

  pub async fn view(&self, collection: &str, id: &str) -> Result<String, Error> {
    let response = self
      .client
      .get(&format!(
        "{}/api/collections/{}/records/{}",
        self.pocketbase_url, collection, id
      ))
      .bearer_auth(&self.pocketbase_token)
      .header("Accept", "application/json")
      .send()
      .await?;
    Ok(response.text().await?)
  }

  /// Batch query multiple records by IDs using filter
  pub async fn view_many(&self, collection: &str, ids: &[String]) -> Result<String, Error> {
    if ids.is_empty() {
      return Ok(r#"{"page":1,"perPage":0,"totalItems":0,"totalPages":0,"items":[]}"#.to_string());
    }

    // Build filter: id = "id1" || id = "id2" || ...
    let filter = ids
      .iter()
      .map(|id| format!(r#"id = "{}""#, id))
      .collect::<Vec<_>>()
      .join(" || ");

    let mut query_params = std::collections::HashMap::new();
    query_params.insert("filter".to_string(), filter);
    query_params.insert("perPage".to_string(), ids.len().to_string());

    let response = self
      .client
      .get(&format!(
        "{}/api/collections/{}/records",
        self.pocketbase_url, collection
      ))
      .bearer_auth(&self.pocketbase_token)
      .query(&query_params)
      .header("Accept", "application/json")
      .send()
      .await?;
    Ok(response.text().await?)
  }

  pub async fn create(&self, collection: &str, data: &str) -> Result<String, anyhow::Error> {
    let url = format!(
      "{}/api/collections/{}/records",
      self.pocketbase_url, collection
    );

    let data_value: serde_json::Value = serde_json::from_str(data)?;

    let response = self
      .client
      .post(&url)
      .bearer_auth(&self.pocketbase_token)
      .header("Accept", "application/json")
      .header("Content-Type", "application/json")
      .json(&data_value)
      .send()
      .await?;

    let status = response.status();
    let response_text = response.text().await?;

    if !status.is_success() {
      return Err(anyhow::anyhow!("HTTP {}: {}", status, response_text));
    }

    Ok(response_text)
  }

  pub async fn update(&self, collection: &str, id: &str, data: Value) -> Result<String, Error> {
    let response = self
      .client
      .patch(&format!(
        "{}/api/collections/{}/records/{}",
        self.pocketbase_url, collection, id
      ))
      .bearer_auth(&self.pocketbase_token)
      .header("Accept", "application/json")
      .json(&data)
      .send()
      .await?;
    Ok(response.text().await?)
  }

  pub async fn delete(&self, collection: &str, id: &str) -> Result<String, Error> {
    let response = self
      .client
      .delete(&format!(
        "{}/api/collections/{}/records/{}",
        self.pocketbase_url, collection, id
      ))
      .bearer_auth(&self.pocketbase_token)
      .header("Accept", "application/json")
      .send()
      .await?;
    Ok(response.text().await?)
  }

  pub async fn auth_with_password(
    &self,
    collection: &str,
    credentials: &str,
  ) -> Result<String, anyhow::Error> {
    let url = format!(
      "{}/api/collections/{}/auth-with-password",
      self.pocketbase_url, collection
    );

    let credentials_value: serde_json::Value = serde_json::from_str(credentials)?;

    let response = self
      .client
      .post(&url)
      .header("Accept", "application/json")
      .header("Content-Type", "application/json")
      .json(&credentials_value)
      .send()
      .await?;

    let status = response.status();
    let response_text = response.text().await?;

    if !status.is_success() {
      return Err(anyhow::anyhow!("HTTP {}: {}", status, response_text));
    }

    Ok(response_text)
  }

  pub async fn request_verification(
    &self,
    collection: &str,
    email: &str,
  ) -> Result<String, anyhow::Error> {
    let url = format!(
      "{}/api/collections/{}/request-verification",
      self.pocketbase_url, collection
    );

    let credentials_value: serde_json::Value = serde_json::from_str(email)?;

    let response = self
      .client
      .post(&url)
      .header("Accept", "application/json")
      .header("Content-Type", "application/json")
      .json(&credentials_value)
      .send()
      .await?;

    let status = response.status();
    let response_text = response.text().await?;

    if !status.is_success() {
      return Err(anyhow::anyhow!("HTTP {}: {}", status, response_text));
    }

    Ok(response_text)
  }

  pub async fn confirm_verification(
    &self,
    collection: &str,
    token: &str,
  ) -> Result<String, anyhow::Error> {
    let url = format!(
      "{}/api/collections/{}/confirm-verification",
      self.pocketbase_url, collection
    );

    let credentials_value: serde_json::Value = serde_json::from_str(token)?;

    let response = self
      .client
      .post(&url)
      .header("Accept", "application/json")
      .header("Content-Type", "application/json")
      .json(&credentials_value)
      .send()
      .await?;

    let status = response.status();
    let response_text = response.text().await?;

    if !status.is_success() {
      return Err(anyhow::anyhow!("HTTP {}: {}", status, response_text));
    }

    Ok(response_text)
  }

  pub async fn get_user_me(&self, token: &str) -> Result<String, Error> {
    let response = self
      .client
      .get(&format!("{}/api/users/me", self.pocketbase_url))
      .bearer_auth(token)
      .header("Accept", "application/json")
      .send()
      .await?;
    Ok(response.text().await?)
  }

  pub async fn refresh_token(&self, token: &str) -> Result<String, Error> {
    let response = self
      .client
      .post(&format!("{}/api/users/refresh", self.pocketbase_url))
      .bearer_auth(token)
      .header("Accept", "application/json")
      .send()
      .await?;
    Ok(response.text().await?)
  }

  pub async fn logout(&self, token: &str) -> Result<String, Error> {
    let response = self
      .client
      .post(&format!("{}/api/users/logout", self.pocketbase_url))
      .bearer_auth(token)
      .header("Accept", "application/json")
      .send()
      .await?;
    Ok(response.text().await?)
  }
}

#[derive(Serialize, Deserialize, Debug)]
struct PocketbaseLoginRequest {
  identity: String,
  password: String,
}

pub async fn create_pocketbase_connection(
  host_url: String,
  auth_url: String,
  identity: String,
  password: String,
) -> Result<PocketbaseClient, Error> {
  let client = Client::builder()
    .pool_max_idle_per_host(10)
    .timeout(std::time::Duration::from_secs(30))
    .connect_timeout(std::time::Duration::from_secs(10))
    .build()?;

  let login_request = PocketbaseLoginRequest {
    identity: identity,
    password: password,
  };

  let response = match client
    .post(&auth_url)
    .header("Accept", "application/json")
    .json(&login_request)
    .send()
    .await
  {
    Ok(resp) => {
      info!("Pocketbase authentication response: {:?}", resp);
      resp
    }
    Err(err) => {
      error!("Pocketbase login error: {:?}", err);
      return Err(err);
    }
  };

  let login_response: Value = response.json().await?;
  let token = match login_response.get("token").and_then(|val| val.as_str()) {
    Some(token_str) => token_str.to_string(),
    None => panic!("Fatal: Cannot get Pocketbase token!"),
  };

  info!("✅ Successfully created Pocketbase connection!");

  Ok(PocketbaseClient {
    pocketbase_url: Arc::new(host_url),
    pocketbase_token: Arc::new(token),
    client: client,
  })
}
