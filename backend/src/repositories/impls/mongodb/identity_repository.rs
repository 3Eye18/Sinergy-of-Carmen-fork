use anyhow::Result;
use mongodb::{
  bson::{doc, oid::ObjectId, Bson, Document},
  Collection,
};
use std::sync::Arc;
use tracing::{debug, error};

use crate::{
  infra::api::{pagination::Page, search_query::SearchQuery},
  models::identity::Identity,
  repositories::{IdentityRepository, Repository},
};

pub struct MongoIdentityRepo {
  collection: Arc<Collection<Identity>>,
}

impl MongoIdentityRepo {
  pub fn new(collection: Arc<Collection<Identity>>) -> Self {
    Self { collection }
  }

  /// Parse sort string into MongoDB Document
  /// Format: "field:direction" where direction is "asc" or "desc"
  /// Supported fields: "rarity", "name", "unit_id"
  fn parse_sort_string(sort_str: &str) -> Option<(String, i32)> {
    let parts: Vec<&str> = sort_str.split(':').collect();
    if parts.len() != 2 {
      return None;
    }

    let field = parts[0].trim();
    let direction = parts[1].trim().to_lowercase();

    let sort_value = match direction.as_str() {
      "asc" => 1,
      "desc" => -1,
      _ => return None,
    };

    let sort_key = match field {
      "rarity" => "data.rarity",
      "name" => "data.prof.name",
      "unit_id" => "data.unit_id",
      _ => return None,
    };

    Some((sort_key.to_string(), sort_value))
  }

  pub async fn get_all_ids(&self) -> Result<Vec<String>> {
    let distinct_ids: Vec<Bson> = self.collection.distinct("_id", doc! {}).await?;
    Ok(
      distinct_ids
        .iter()
        .filter_map(|obj_id| obj_id.as_object_id())
        .map(|id| id.to_string())
        .collect::<Vec<String>>(),
    )
  }
}

impl Repository for MongoIdentityRepo {
  type Item = Identity;
  type Id = String;

  async fn search(&self, query: SearchQuery) -> Result<Page<Self::Item>> {
    // Extract pagination parameters with defaults
    let page = query.page.unwrap_or(1).max(1); // Ensure page is at least 1
    let per_page = query.per_page.unwrap_or(20).clamp(1, 100); // Default 20, max 100
    let skip_total = query.skip_total.unwrap_or(false);

    debug!(
      "Searching identities: page={}, per_page={}, skip_total={}",
      page, per_page, skip_total
    );

    // Build filter document
    let mut filter_conditions = Vec::new();

    if let Some(name_value) = query.name {
      if !name_value.is_empty() {
        debug!("Applying exact name filter: {}", name_value);
        filter_conditions.push(doc! {
            "data.prof.name": name_value
        });
      }
    } else if let Some(filter_value) = query.filter {
      if !filter_value.is_empty() {
        debug!("Applying regex filter on data.prof.name: {}", filter_value);
        filter_conditions.push(doc! {
            "data.prof.name": {
                "$regex": filter_value,
                "$options": "i"
            }
        });
      }
    }

    // Add rarity filter if provided
    if let Some(rarity) = query.rarity {
      debug!("Applying rarity filter: {}", rarity);
      filter_conditions.push(doc! {
          "data.rarity": i32::from(rarity)
      });
    }

    // Add season_id filter if provided
    if let Some(season_id) = query.season_id {
      debug!("Applying season_id filter: {}", season_id);
      filter_conditions.push(doc! {
          "data.season_id": i32::from(season_id)
      });
    }

    // Build final filter document
    let filter_doc = if filter_conditions.is_empty() {
      doc! {}
    } else if filter_conditions.len() == 1 {
      filter_conditions.into_iter().next().unwrap()
    } else {
      doc! {
          "$and": filter_conditions
      }
    };

    let total_items = if skip_total {
      0
    } else {
      self.collection.count_documents(filter_doc.clone()).await? as i32
    };

    // Calculate pagination
    let skip = (page - 1) * per_page;
    let total_pages = if total_items == 0 {
      0
    } else {
      (total_items + per_page - 1) / per_page // Ceiling division
    };

    debug!(
      "Pagination: total_items={}, total_pages={}, skip={}",
      total_items, total_pages, skip
    );

    // Build query with sort, skip, and limit using chaining
    let mut find_builder = self.collection.find(filter_doc);

    // Apply sort if provided
    if let Some(sort_str) = &query.sort {
      if !sort_str.is_empty() {
        if let Some((sort_key, sort_value)) = Self::parse_sort_string(sort_str) {
          let mut sort_doc = Document::new();
          sort_doc.insert(sort_key, sort_value);
          debug!("Applying sort: {:?}", sort_doc);
          find_builder = find_builder.sort(sort_doc);
        }
      }
    }

    // Apply skip and limit
    find_builder = find_builder.skip(skip as u64);
    find_builder = find_builder.limit(per_page as i64);

    // Execute query
    let mut cursor = find_builder.await?;

    // Collect results
    let mut items = Vec::new();
    while cursor.advance().await? {
      let identity = cursor.deserialize_current()?;
      items.push(identity);
    }

    debug!("Found {} identities", items.len());

    Ok(Page::new(page, per_page, total_pages, total_items, items))
  }

  async fn view(&self, id: Self::Id) -> Result<Self::Item> {
    let object_id = ObjectId::parse_str(id)?;

    let filter = doc! { "_id": object_id };
    let result: Option<Identity> = self.collection.find_one(filter).await?;

    match result {
      Some(document) => {
        debug!(
          "Found an Identity document with matching id: {:?}",
          document
        );
        Ok(document)
      }
      None => Err(anyhow::anyhow!(
        "Cannot find any Identities with the specified filter"
      )),
    }
  }

  async fn create(&self, _: Self::Item) -> Result<Self::Item> {
    error!("Invalid operation: Identity creation is not permitted!");
    Err(anyhow::anyhow!("Identity creation is not permitted!"))
  }

  async fn update(&self, _: Self::Id, _: Self::Item) -> Result<Self::Item> {
    error!("Invalid operation: Identity update is not permitted!");
    Err(anyhow::anyhow!("Identity update is not permitted!"))
  }

  async fn delete(&self, _: Self::Id) -> Result<Self::Item> {
    error!("Invalid operation: Identity deletion is not permitted!");
    Err(anyhow::anyhow!("Identity deletion is not permitted!"))
  }
}

impl IdentityRepository for MongoIdentityRepo {
  /// Get all unique identity names from the collection
  /// Uses MongoDB distinct operation on data.prof.name field
  async fn get_unique_names(&self) -> Result<Vec<String>> {
    let distinct_names: Vec<Bson> = self.collection.distinct("data.prof.name", doc! {}).await?;

    let names: Vec<String> = distinct_names
      .iter()
      .filter_map(|bson| bson.as_str())
      .map(|s| s.to_string())
      .collect();

    debug!("Found {} unique identity names", names.len());
    Ok(names)
  }
}
