use laravel::model::{HasOne, model};
use laravel::time::Timestamp;

use super::Entry;

#[model(route_key = "slug")]
pub struct Theme {
    pub id: i64,
    pub slug: String,
    pub title: String,
    pub kind: String,
    pub purpose: Option<String>,
    #[default]
    pub goal: Option<String>,
    pub source_location: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_one(latest_of_many)]
    pub latest_entry: HasOne<Option<Entry>>,
}
