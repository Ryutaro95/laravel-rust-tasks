use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Sometimes;

use crate::models::{Entry, EntryRevision, Theme};

#[laravel::input(fills = Theme)]
#[validate(anyone)]
pub struct NewTheme {
    #[validate(required.message("テーマ名を入力してください。"), max_length(200))]
    pub title: String,
    #[validate(required, max_length(80), regex(r"\A[a-z0-9]+(?:-[a-z0-9]+)*\z").message("識別名には半角英小文字・数字・ハイフンを使ってください。"), unique(Theme::slug).message("この識別名は使用されています。"))]
    pub slug: String,
    #[validate(required, one_of("book", "course", "project", "practice"))]
    pub kind: String,
    #[validate(max_length(10000))]
    pub purpose: Option<String>,
    #[validate(max_length(50000).message("ゴールは50,000文字以内で入力してください。"))]
    pub goal: Option<String>,
    #[validate(max_length(2000))]
    pub source_location: Option<String>,
}

#[laravel::input(fills = Theme)]
#[validate(anyone)]
pub struct EditTheme {
    #[validate(required.message("テーマ名を入力してください。"), max_length(200))]
    pub title: String,
    #[validate(required, one_of("book", "course", "project", "practice"))]
    pub kind: String,
    #[validate(max_length(10000))]
    pub purpose: Option<String>,
    #[validate(max_length(50000).message("ゴールは50,000文字以内で入力してください。"))]
    pub goal: Sometimes<Option<String>>,
    #[validate(max_length(2000))]
    pub source_location: Option<String>,
}

pub async fn index() -> laravel::Result<Page> {
    let themes = Theme::query()
        .with(Theme::latest_entry)
        .order_by(Theme::updated_at.desc())
        .order_by(Theme::id.desc())
        .get()
        .await?;
    Ok(inertia::render("Themes/Index", props! { themes }))
}

pub async fn show(theme: Theme) -> laravel::Result<Page> {
    let theme = Theme::query().with(Theme::latest_entry).find_or_fail(theme.id).await?;
    let entries = Entry::query()
        .filter(Entry::theme_id.eq(theme.id))
        .with(Entry::revisions.query(|revisions| revisions.order_by(EntryRevision::version.desc())))
        .order_by(Entry::id.desc())
        .paginate(10)
        .await?;
    Ok(inertia::render("Themes/Show", props! { theme, entries }))
}

pub async fn store(Valid(input): Valid<NewTheme>) -> laravel::Result<Redirect> {
    let theme = create!(Theme { ..input }).await?;
    Ok(redirect!(show, &theme))
}

pub async fn update(mut theme: Theme, Valid(input): Valid<EditTheme>) -> laravel::Result<Redirect> {
    update!(theme { ..input }).await?;
    Ok(redirect!(show, &theme))
}
