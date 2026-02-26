use axum::http::HeaderValue;
use std::env;

/// Cookie security configuration
pub struct CookieConfig {
  pub secure: bool,
  pub same_site: String,
  pub domain: Option<String>,
}

impl CookieConfig {
  /// Get cookie configuration from environment variables
  pub fn from_env() -> Self {
    // Check if we're in production
    let is_production = env::var("NODE_ENV")
      .unwrap_or_default()
      .eq_ignore_ascii_case("production")
      || env::var("BACKEND_ENV")
        .unwrap_or_default()
        .eq_ignore_ascii_case("production");

    // Secure flag: only in production, or if explicitly set
    let secure = if let Ok(secure_env) = env::var("COOKIE_SECURE") {
      secure_env.eq_ignore_ascii_case("true")
    } else {
      is_production
    };

    // SameSite: default to Lax, can be overridden
    let same_site = env::var("COOKIE_SAME_SITE").unwrap_or_else(|_| "Lax".to_string());

    // Domain: optional, leave empty for same-domain
    let domain = env::var("COOKIE_DOMAIN").ok().filter(|d| !d.is_empty());

    Self {
      secure,
      same_site,
      domain,
    }
  }
}

/// Creates an HTTP-only cookie with security flags for authentication tokens
///
/// # Arguments
/// * `name` - Cookie name
/// * `value` - JWT token value
/// * `max_age_seconds` - Cookie expiration time in seconds
/// * `is_refresh` - Whether this is a refresh token
pub fn create_auth_cookie(
  name: &str,
  value: &str,
  max_age_seconds: i64,
  _is_refresh: bool,
) -> Result<HeaderValue, axum::http::header::InvalidHeaderValue> {
  let config = CookieConfig::from_env();

  // Build cookie string
  let mut cookie_parts = vec![
    format!("{}={}", name, value),
    "HttpOnly".to_string(),
    format!("Path=/"),
    format!("Max-Age={}", max_age_seconds),
  ];

  if config.secure {
    cookie_parts.push("Secure".to_string());
  }

  match config.same_site.as_str() {
    "Strict" => cookie_parts.push("SameSite=Strict".to_string()),
    "None" => {
      cookie_parts.push("SameSite=None".to_string());
      if !config.secure {
        cookie_parts.push("Secure".to_string());
      }
    }
    _ => cookie_parts.push("SameSite=Lax".to_string()),
  }

  if let Some(domain) = &config.domain {
    cookie_parts.push(format!("Domain={}", domain));
  }

  cookie_parts.push("Priority=High".to_string());

  let cookie_string = cookie_parts.join("; ");

  HeaderValue::from_str(&cookie_string)
}

/// Creates a cookie to clear/delete an existing cookie
pub fn create_clear_cookie(
  name: &str,
) -> Result<HeaderValue, axum::http::header::InvalidHeaderValue> {
  let config = CookieConfig::from_env();

  let mut cookie_parts = vec![
    format!("{}=", name),
    "HttpOnly".to_string(),
    "Path=/".to_string(),
    "Max-Age=0".to_string(),
  ];

  if config.secure {
    cookie_parts.push("Secure".to_string());
  }

  if let Some(domain) = &config.domain {
    cookie_parts.push(format!("Domain={}", domain));
  }

  let cookie_string = cookie_parts.join("; ");

  HeaderValue::from_str(&cookie_string)
}
