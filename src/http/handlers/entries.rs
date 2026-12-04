use laravel::prelude::*;

use crate::actions::entries::{self, EntryInput};
use crate::models::{Entry, Theme};

use super::themes;

pub async fn store(theme: Theme, Valid(input): Valid<EntryInput>) -> laravel::Result<Redirect> {
    entries::store(&theme, input).await?;
    Ok(redirect!(themes::show, &theme))
}

pub async fn update(theme: Theme, entry: Entry, Valid(input): Valid<EntryInput>) -> laravel::Result<Redirect> {
    if entry.theme_id != theme.id {
        laravel::abort!(404);
    }
    entries::update(entry, input).await?;
    Ok(redirect!(themes::show, &theme))
}
