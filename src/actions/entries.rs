use laravel::db;
use laravel::model::{create, update};
use laravel::validation::{Sometimes, invalid};

use crate::models::{Entry, EntryRevision, Theme};

#[laravel::input]
#[validate(anyone)]
pub struct EntryInput {
    #[validate(required.message("到達点を入力してください。"), max_length(10000))]
    pub progress: Sometimes<String>,
    #[validate(required.message("次にすることを入力してください。"), max_length(10000))]
    pub next_action: Sometimes<String>,
    #[validate(max_length(20000))]
    pub understood: Sometimes<Option<String>>,
    #[validate(max_length(20000))]
    pub questions: Sometimes<Option<String>>,
    #[validate(max_length(2000))]
    pub code_location: Sometimes<Option<String>>,
    #[validate(min_value(1))]
    pub version: Option<i64>,
    #[validate(min_value(0))]
    pub base_entry_id: Option<i64>,
    #[validate(min_value(1))]
    pub base_version: Option<i64>,
}

pub async fn store(theme: &Theme, input: EntryInput) -> laravel::Result<Entry> {
    db::transaction(async |_| {
        let previous = Entry::query()
            .filter(Entry::theme_id.eq(theme.id))
            .order_by(Entry::id.desc())
            .first()
            .await?;

        if let Some(base) = input.base_entry_id
            && previous.as_ref().map(|entry| entry.id).unwrap_or(0) != base
        {
            laravel::abort!(409, "新しい学習記録があります。再読み込みしてから保存してください。");
        }
        if let Some(version) = input.base_version
            && previous.as_ref().map(|entry| entry.version) != Some(version)
        {
            laravel::abort!(
                409,
                "前回の記録が訂正されています。再読み込みしてから保存してください。"
            );
        }

        let progress = input
            .progress
            .present()
            .cloned()
            .or_else(|| previous.as_ref().map(|entry| entry.progress.clone()))
            .unwrap_or_default();
        let next_action = input
            .next_action
            .present()
            .cloned()
            .or_else(|| previous.as_ref().map(|entry| entry.next_action.clone()))
            .unwrap_or_default();
        if progress.trim().is_empty() {
            invalid!(progress => "最初の記録には到達点を入力してください。");
        }
        if next_action.trim().is_empty() {
            invalid!(next_action => "最初の記録には次にすることを入力してください。");
        }

        let entry = create!(Entry {
            theme_id: theme.id,
            progress,
            next_action,
            understood: input
                .understood
                .present()
                .cloned()
                .unwrap_or_else(|| previous.as_ref().and_then(|e| e.understood.clone())),
            questions: input
                .questions
                .present()
                .cloned()
                .unwrap_or_else(|| previous.as_ref().and_then(|e| e.questions.clone())),
            code_location: input
                .code_location
                .present()
                .cloned()
                .unwrap_or_else(|| previous.as_ref().and_then(|e| e.code_location.clone())),
        })
        .await?;
        update!(Theme::query().filter(Theme::id.eq(theme.id)) { updated_at: laravel::now() }).await?;
        Ok(entry)
    })
    .await
}

pub async fn update(entry: Entry, input: EntryInput) -> laravel::Result<Entry> {
    db::transaction(async |_| {
        let current = Entry::find_or_fail(entry.id).await?;
        if input.version != Some(current.version) {
            laravel::abort!(409, "記録が更新されています。再読み込みしてから訂正してください。");
        }

        let changed = update!(Entry::query().filter(Entry::id.eq(current.id) & Entry::version.eq(current.version)) {
            progress: input.progress.present().cloned().unwrap_or_else(|| current.progress.clone()),
            next_action: input.next_action.present().cloned().unwrap_or_else(|| current.next_action.clone()),
            understood: input.understood.present().cloned().unwrap_or_else(|| current.understood.clone()),
            questions: input.questions.present().cloned().unwrap_or_else(|| current.questions.clone()),
            code_location: input.code_location.present().cloned().unwrap_or_else(|| current.code_location.clone()),
            version: current.version + 1,
        })
        .await?;
        if changed == 0 {
            laravel::abort!(409, "記録が更新されています。再読み込みしてください。");
        }

        create!(EntryRevision {
            entry_id: current.id,
            version: current.version,
            progress: current.progress,
            next_action: current.next_action,
            understood: current.understood,
            questions: current.questions,
            code_location: current.code_location,
        })
        .await?;
        Entry::find_or_fail(entry.id).await
    })
    .await
}
