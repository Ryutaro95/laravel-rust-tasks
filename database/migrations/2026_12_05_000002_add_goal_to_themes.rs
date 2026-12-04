use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("themes", |table| {
            table.text("goal").nullable();
        })
        .await
}
