use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema().create("themes", |table| {
        table.id();
        table.string("slug").unique();
        table.string("title");
        table.string("kind");
        table.text("purpose").nullable();
        table.text("source_location").nullable();
        table.timestamps();
    }).await?;

    tx.schema().create("entries", |table| {
        table.id();
        table.foreign_id("theme_id").constrained().cascade_on_delete();
        table.text("progress");
        table.text("next_action");
        table.text("understood").nullable();
        table.text("questions").nullable();
        table.text("code_location").nullable();
        table.integer("version").default(1);
        table.timestamps();
        table.index(["theme_id", "id"]);
    }).await?;

    tx.schema().create("entry_revisions", |table| {
        table.id();
        table.foreign_id("entry_id").constrained().cascade_on_delete();
        table.integer("version");
        table.text("progress");
        table.text("next_action");
        table.text("understood").nullable();
        table.text("questions").nullable();
        table.text("code_location").nullable();
        table.timestamps();
        table.unique(["entry_id", "version"]);
    }).await
}
