use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use super::themes::{EditTheme, NewTheme};
use crate::models::{Entry, EntryRevision, Theme};

pub async fn index() -> laravel::Result<Json<Value>> {
    let themes = Theme::query()
        .with(Theme::latest_entry)
        .order_by(Theme::updated_at.desc())
        .order_by(Theme::id.desc())
        .get()
        .await?;
    Ok(Json(json!({ "themes": themes })))
}

pub async fn show(theme: Theme) -> laravel::Result<Json<Value>> {
    let theme = Theme::query().with(Theme::latest_entry).find_or_fail(theme.id).await?;
    let entries = Entry::query()
        .filter(Entry::theme_id.eq(theme.id))
        .with(Entry::revisions.query(|revisions| revisions.order_by(EntryRevision::version.desc())))
        .order_by(Entry::id.desc())
        .paginate(10)
        .await?;
    Ok(Json(json!({ "theme": theme, "entries": entries })))
}

pub async fn store(Valid(input): Valid<NewTheme>) -> laravel::Result<Response> {
    let theme = create!(Theme { ..input }).await?;
    Ok((StatusCode::CREATED, Json(json!({ "theme": theme }))).into_response())
}

pub async fn update(mut theme: Theme, Valid(input): Valid<EditTheme>) -> laravel::Result<Json<Value>> {
    update!(theme { ..input }).await?;
    Ok(Json(json!({ "theme": theme })))
}
