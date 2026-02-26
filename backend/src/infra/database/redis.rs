use anyhow::Result;
use redis::{aio::ConnectionManager, Client};
use std::env;
use tracing::{info, warn};

pub struct RedisConfig {
  pub host: String,
  pub port: u16,
  pub password: Option<String>,
}

impl RedisConfig {
  pub fn from_env() -> Result<Self> {
    let host = env::var("REDIS_HOST")?;
    let port = env::var("REDIS_PORT")?
      .parse::<u16>()
      .map_err(|_| anyhow::anyhow!("Invalid REDIS_PORT"))?;

    let password = env::var("REDIS_PASSWORD").ok().filter(|p| !p.is_empty());

    Ok(RedisConfig {
      host,
      port,
      password,
    })
  }

  pub fn get_connection_string(&self) -> String {
    if let Some(password) = &self.password {
      format!("redis://:{}@{}:{}", password, self.host, self.port)
    } else {
      format!("redis://{}:{}", self.host, self.port)
    }
  }
}

/// Create Redis connection with connection manager and retry logic
/// Uses exponential backoff similar to MongoDB connection pattern
pub async fn create_redis_connection() -> Result<ConnectionManager> {
  let config = RedisConfig::from_env()?;
  let connection_string = config.get_connection_string();

  let client = Client::open(connection_string)?;

  // Retry connection with exponential backoff (similar to MongoDB pattern)
  let max_retries = 5;
  let mut last_error = None;

  for attempt in 0..max_retries {
    match client.get_connection_manager().await {
      Ok(mut manager) => {
        // Verify connection with PING
        match redis::cmd("PING").query_async::<String>(&mut manager).await {
          Ok(_) => {
            info!("Redis connection successful on attempt {}", attempt + 1);
            return Ok(manager);
          }
          Err(e) => {
            last_error = Some(anyhow::anyhow!("Redis PING failed: {:?}", e));
          }
        }
      }
      Err(e) => {
        last_error = Some(anyhow::anyhow!(e));
      }
    }

    if attempt < max_retries - 1 {
      let delay = std::time::Duration::from_secs(2_u64.pow(attempt));
      warn!(
        "Redis connection attempt {} failed, retrying in {:?}...",
        attempt + 1,
        delay
      );
      tokio::time::sleep(delay).await;
    }
  }

  Err(anyhow::anyhow!(
    "Failed to connect to Redis after {} attempts: {:?}",
    max_retries,
    last_error
  ))
}
