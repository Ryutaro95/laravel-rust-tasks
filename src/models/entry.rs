use laravel::model::{HasMany, model};
use laravel::time::Timestamp;

#[model]
pub struct Entry {
    pub id: i64,
    pub theme_id: i64,
    pub progress: String,
    pub next_action: String,
    pub understood: Option<String>,
    pub questions: Option<String>,
    pub code_location: Option<String>,
    #[default]
    pub version: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub revisions: HasMany<EntryRevision>,
}

#[model]
pub struct EntryRevision {
    pub id: i64,
    pub entry_id: i64,
    pub version: i64,
    pub progress: String,
    pub next_action: String,
    pub understood: Option<String>,
    pub questions: Option<String>,
    pub code_location: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
