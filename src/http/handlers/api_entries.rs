use laravel::prelude::*;
use serde_json::{Value, json};

use crate::actions::entries::{self, EntryInput};
use crate::models::{Entry, EntryRevision, Theme};

pub async fn show(entry: Entry) -> laravel::Result<Json<Value>> {
    let entry = Entry::query()
        .with(Entry::revisions.query(|revisions| revisions.order_by(EntryRevision::version.desc())))
        .find_or_fail(entry.id)
        .await?;
    Ok(Json(json!({ "entry": entry })))
}

pub async fn store(theme: Theme, Valid(input): Valid<EntryInput>) -> laravel::Result<Response> {
    let entry = entries::store(&theme, input).await?;
    Ok((StatusCode::CREATED, Json(json!({ "entry": entry }))).into_response())
}

pub async fn update(entry: Entry, Valid(input): Valid<EntryInput>) -> laravel::Result<Json<Value>> {
    let entry = entries::update(entry, input).await?;
    Ok(Json(json!({ "entry": entry })))
}
