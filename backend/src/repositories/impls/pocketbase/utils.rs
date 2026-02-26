use anyhow::{anyhow, Result};
use serde::Deserialize;

use crate::infra::error::database_error::PocketbaseError;

pub fn try_deserialize_pocketbase_response<'a, T: Deserialize<'a>>(
  payload: &'a String,
) -> Result<T> {
  serde_json::from_str::<T>(&payload).map_err(|error| {
    match serde_json::from_str::<PocketbaseError>(&payload) {
      Ok(matched_error) => {
        tracing::error!("Found error in Pocketbase response: {:?}", matched_error);
        anyhow!(matched_error)
      }
      Err(_) => {
        tracing::error!(
          "Unexpected error in processing Pocketbase response: {:?}",
          error
        );
        anyhow!(error)
      }
    }
  })
}
