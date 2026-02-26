use anyhow::Result;
use mongodb::{options::ClientOptions, Client, Database};
use std::env;

pub struct MongoConfig {
  pub host: String,
  pub port: u16,
  pub username: Option<String>,
  pub password: Option<String>,
  pub database_name: String,
  pub auth_source: Option<String>,
}

impl MongoConfig {
  pub fn from_env() -> Result<Self> {
    let host = env::var("MONGO_HOST")?;
    let port = env::var("MONGO_PORT")?
      .parse::<u16>()
      .map_err(|_| anyhow::anyhow!("Invalid MONGO_PORT"))?;

    let username = env::var("MONGO_USERNAME").ok();
    let password = env::var("MONGO_PASSWORD").ok();
    let database_name = env::var("MONGO_DATABASE")?;
    let auth_source = env::var("MONGO_AUTH_SOURCE").ok();

    Ok(MongoConfig {
      host,
      port,
      username,
      password,
      database_name,
      auth_source,
    })
  }

  pub fn get_connection_string(&self) -> String {
    if let (Some(username), Some(password)) = (&self.username, &self.password) {
      if let Some(auth_source) = &self.auth_source {
        format!(
          "mongodb://{}:{}@{}:{}/{}?authSource={}",
          username, password, self.host, self.port, self.database_name, auth_source
        )
      } else {
        format!(
          "mongodb://{}:{}@{}:{}/{}",
          username, password, self.host, self.port, self.database_name
        )
      }
    } else {
      format!(
        "mongodb://{}:{}/{}",
        self.host, self.port, self.database_name
      )
    }
  }
}

pub async fn create_mongodb_connection() -> Result<Database> {
  let config = MongoConfig::from_env()?;

  let connection_string = config.get_connection_string();

  let mut client_options = ClientOptions::parse(&connection_string).await?;
  // Increase server selection timeout to wait for MongoDB to be ready
  client_options.server_selection_timeout = Some(std::time::Duration::from_secs(30));

  // Connection pool configuration for better performance
  client_options.max_pool_size = Some(50); // Maximum connections in pool
  client_options.min_pool_size = Some(10); // Minimum connections to maintain
  client_options.max_idle_time = Some(std::time::Duration::from_secs(300)); // 5 minutes

  let client = Client::with_options(client_options)?;

  // Retry connection with exponential backoff
  let max_retries = 5;
  let mut last_error = None;

  for attempt in 0..max_retries {
    match client
      .database("admin")
      .run_command(mongodb::bson::doc! { "ping": 1 })
      .await
    {
      Ok(_) => {
        tracing::info!("MongoDB connection successful on attempt {}", attempt + 1);
        let database = client.database(&config.database_name);
        return Ok(database);
      }
      Err(e) => {
        last_error = Some(e);
        if attempt < max_retries - 1 {
          let delay = std::time::Duration::from_secs(2_u64.pow(attempt));
          tracing::warn!(
            "MongoDB connection attempt {} failed, retrying in {:?}...",
            attempt + 1,
            delay
          );
          tokio::time::sleep(delay).await;
        }
      }
    }
  }

  Err(anyhow::anyhow!(
    "Failed to connect to MongoDB after {} attempts: {:?}",
    max_retries,
    last_error
  ))
}
