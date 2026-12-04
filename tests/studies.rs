use app::models::{Entry, Theme};
use laravel::model::create;
use laravel::testing::prelude::*;

const TOKEN: &str = "test-study-token";

#[laravel::test]
async fn markdown_goals_are_optional_and_can_be_preserved_changed_or_cleared(app: Application) {
    app.post("/api/themes")
        .token(TOKEN)
        .json(json!({"title":"気になる本", "slug":"open-ended", "kind":"book"}))
        .await
        .assert_created()
        .assert_json(json!({"theme":{"goal":null}}));

    let goal =
        "## 完成したいもの\n学習の続きを再開できるアプリ\n\n- [x] テーマを登録できる\n- [ ] 学習のゴールを確認できる";
    app.post("/api/themes")
        .token(TOKEN)
        .json(json!({"title":"個人開発", "slug":"study-app", "kind":"project", "goal":goal}))
        .await
        .assert_created()
        .assert_json(json!({"theme":{"goal":goal}}));
    app.patch("/api/themes/study-app")
        .token(TOKEN)
        .json(json!({"title":"学習管理アプリ", "kind":"project"}))
        .await
        .assert_ok()
        .assert_json(json!({"theme":{"goal":goal}}));
    app.get("/themes/study-app")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Themes/Show")
        .equals("theme.goal", goal);
    app.get("/api/themes/study-app")
        .token(TOKEN)
        .await
        .assert_ok()
        .assert_json(json!({"theme":{"goal":goal,"latest_entry":null}}));
    app.patch("/api/themes/study-app")
        .token(TOKEN)
        .json(json!({"title":"学習管理アプリ", "kind":"project", "goal":"## 新しいゴール\nCLIから使える"}))
        .await
        .assert_ok()
        .assert_json(json!({"theme":{"goal":"## 新しいゴール\nCLIから使える"}}));
    app.patch("/api/themes/study-app")
        .token(TOKEN)
        .json(json!({"title":"学習管理アプリ", "kind":"project", "goal":""}))
        .await
        .assert_ok()
        .assert_json(json!({"theme":{"goal":null}}));
}

#[laravel::test]
async fn oversized_goals_are_rejected_without_changing_the_existing_goal(app: Application) -> laravel::Result<()> {
    theme("rust-book").await?;
    app.patch("/api/themes/rust-book")
        .token(TOKEN)
        .json(json!({"title":"Rust", "kind":"book", "goal":"元のゴール"}))
        .await
        .assert_ok();
    app.patch("/api/themes/rust-book")
        .token(TOKEN)
        .json(json!({"title":"Rust", "kind":"book", "goal":"あ".repeat(50001)}))
        .await
        .assert_unprocessable()
        .assert_invalid(&["goal"]);
    app.assert_database_has("themes", json!({"slug":"rust-book", "goal":"元のゴール"}))
        .await;
    Ok(())
}

#[laravel::test]
async fn browser_forms_save_and_clear_a_markdown_goal(app: Application) {
    app.post("/themes")
        .form([
            ("title", "個人開発"),
            ("slug", "web-app"),
            ("kind", "project"),
            ("goal", "## ゴール\n- [ ] 再開画面を作る"),
        ])
        .await
        .assert_redirect_to("/themes/web-app");
    app.get("/themes/web-app")
        .await
        .assert_inertia()
        .equals("theme.goal", "## ゴール\n- [ ] 再開画面を作る");
    app.patch("/themes/web-app")
        .form([("title", "個人開発"), ("kind", "project"), ("goal", "")])
        .await
        .assert_redirect_to("/themes/web-app");
    app.assert_database_has("themes", json!({"slug":"web-app", "goal":null}))
        .await;
}

async fn theme(slug: &str) -> laravel::Result<Theme> {
    create!(Theme {
        slug,
        title: "Rustで学ぶ",
        kind: "book",
        purpose: None::<String>,
        source_location: None::<String>
    })
    .await
}

async fn entry(theme: &Theme, progress: &str) -> laravel::Result<Entry> {
    create!(Entry {
        theme_id: theme.id,
        progress,
        next_action: "サンプルを動かす",
        understood: Some("接続の仕組み"),
        questions: Some("並行処理が不明"),
        code_location: Some("~/code/rust")
    })
    .await
}

#[laravel::test]
async fn api_requires_a_token_before_reading_or_writing(app: Application) {
    app.get("/api/themes").await.assert_unauthorized();
    app.post("/api/themes")
        .json(json!({"title":"秘密", "slug":"private", "kind":"book"}))
        .await
        .assert_unauthorized();
    app.get("/api/themes").token("wrong-token").await.assert_unauthorized();
    app.assert_database_count("themes", 0).await;
}

#[laravel::test]
async fn themes_can_be_created_edited_and_validated(app: Application) {
    app.post("/api/themes")
        .token(TOKEN)
        .json(json!({"title":"Rustの本", "slug":"rust-book", "kind":"book", "purpose":"理解する"}))
        .await
        .assert_created()
        .assert_json(json!({"theme":{"slug":"rust-book", "title":"Rustの本"}}));
    app.post("/api/themes")
        .token(TOKEN)
        .json(json!({"title":"重複", "slug":"rust-book", "kind":"book"}))
        .await
        .assert_unprocessable()
        .assert_invalid(&["slug"]);
    app.post("/api/themes")
        .token(TOKEN)
        .json(json!({"title":" ", "slug":"../bad", "kind":"unknown"}))
        .await
        .assert_unprocessable()
        .assert_invalid(&["title", "slug", "kind"]);
    app.patch("/api/themes/rust-book")
        .token(TOKEN)
        .json(json!({"title":"Rustを学び直す", "kind":"project", "purpose":null}))
        .await
        .assert_ok();
    app.assert_database_has(
        "themes",
        json!({"slug":"rust-book", "title":"Rustを学び直す", "purpose":null}),
    )
    .await;
}

#[laravel::test]
async fn first_entry_requires_progress_and_next_action(app: Application) -> laravel::Result<()> {
    theme("rust-book").await?;
    app.post("/api/themes/rust-book/entries")
        .token(TOKEN)
        .json(json!({"next_action":"読む"}))
        .await
        .assert_unprocessable()
        .assert_invalid(&["progress"]);
    app.post("/api/themes/rust-book/entries")
        .token(TOKEN)
        .json(json!({"progress":"p.20まで"}))
        .await
        .assert_unprocessable()
        .assert_invalid(&["next_action"]);
    app.assert_database_count("entries", 0).await;
    app.post("/api/themes/rust-book/entries")
        .token(TOKEN)
        .json(json!({"progress":"p.20まで", "next_action":"p.21のコードを動かす", "base_entry_id":0}))
        .await
        .assert_created();
    app.get("/api/themes/rust-book").token(TOKEN).await.assert_ok()
        .assert_json(json!({"theme":{"latest_entry":{"progress":"p.20まで", "next_action":"p.21のコードを動かす"}}, "entries":{"total":1}}));
    Ok(())
}

#[laravel::test]
async fn new_entries_inherit_omitted_fields_and_allow_explicit_clearing(app: Application) -> laravel::Result<()> {
    let theme = theme("rust-book").await?;
    let first = entry(&theme, "第1章まで").await?;
    app.post("/api/themes/rust-book/entries").token(TOKEN)
        .json(json!({"progress":"第2章まで", "questions":null, "base_entry_id":first.id, "base_version":first.version}))
        .await.assert_created().assert_json(json!({"entry":{"progress":"第2章まで", "next_action":"サンプルを動かす", "understood":"接続の仕組み", "questions":null, "code_location":"~/code/rust"}}));
    app.assert_database_has(
        "entries",
        json!({"id":first.id, "progress":"第1章まで", "questions":"並行処理が不明"}),
    )
    .await;
    app.assert_database_count("entries", 2).await;
    Ok(())
}

#[laravel::test]
async fn correcting_an_old_entry_keeps_revisions_and_does_not_replace_resume(app: Application) -> laravel::Result<()> {
    let theme = theme("rust-book").await?;
    let first = entry(&theme, "最初の記録").await?;
    let latest = entry(&theme, "最新の記録").await?;
    app.patch(format!("/api/entries/{}", first.id))
        .token(TOKEN)
        .json(json!({"progress":"訂正した記録", "version":first.version}))
        .await
        .assert_ok()
        .assert_json(json!({"entry":{"version":2,"progress":"訂正した記録"}}));
    app.get(format!("/api/entries/{}", first.id))
        .token(TOKEN)
        .await
        .assert_ok()
        .assert_json(json!({"entry":{"revisions":[{"version":1,"progress":"最初の記録"}]}}));
    app.get("/api/themes/rust-book")
        .token(TOKEN)
        .await
        .assert_ok()
        .assert_json(json!({"theme":{"latest_entry":{"id":latest.id,"progress":"最新の記録"}}}));
    app.patch(format!("/api/entries/{}", first.id))
        .token(TOKEN)
        .json(json!({"progress":"古い版からの上書き", "version":first.version}))
        .await
        .assert_status(409);
    app.assert_database_count("entry_revisions", 1).await;
    Ok(())
}

#[laravel::test]
async fn stale_resume_data_cannot_silently_create_a_new_snapshot(app: Application) -> laravel::Result<()> {
    let theme = theme("rust-book").await?;
    let first = entry(&theme, "第1章").await?;
    app.patch(format!("/api/entries/{}", first.id))
        .token(TOKEN)
        .json(json!({"progress":"第1章の途中", "version":1}))
        .await
        .assert_ok();
    app.post("/api/themes/rust-book/entries")
        .token(TOKEN)
        .json(json!({"progress":"古い内容", "base_entry_id":first.id, "base_version":1}))
        .await
        .assert_status(409);
    let latest = entry(&theme, "第2章").await?;
    app.post("/api/themes/rust-book/entries")
        .token(TOKEN)
        .json(json!({"progress":"古い内容", "base_entry_id":first.id}))
        .await
        .assert_status(409);
    app.get("/api/themes/rust-book")
        .token(TOKEN)
        .await
        .assert_json(json!({"theme":{"latest_entry":{"id":latest.id}}}));
    app.assert_database_count("entries", 2).await;
    Ok(())
}

#[laravel::test]
async fn web_forms_save_records_and_render_resume_information(app: Application) -> laravel::Result<()> {
    app.post("/themes")
        .form([("title", "Goの学習"), ("slug", "go-study"), ("kind", "project")])
        .await
        .assert_redirect_to("/themes/go-study");
    app.post("/themes/go-study/entries")
        .form([("progress", "接続受付まで"), ("next_action", "転送処理を読む")])
        .await
        .assert_redirect_to("/themes/go-study");
    app.get("/themes/go-study")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Themes/Show")
        .equals("theme.latest_entry.progress", "接続受付まで");
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Themes/Index")
        .equals("themes.0.latest_entry.next_action", "転送処理を読む");
    Ok(())
}

#[laravel::test]
async fn entries_cannot_be_edited_through_another_theme(app: Application) -> laravel::Result<()> {
    let first = theme("first").await?;
    theme("second").await?;
    let record = entry(&first, "最初のテーマの記録").await?;
    app.patch(format!("/themes/second/entries/{}", record.id))
        .form([("progress", "上書き"), ("version", "1")])
        .await
        .assert_not_found();
    app.assert_database_has("entries", json!({"id":record.id,"progress":"最初のテーマの記録"}))
        .await;
    Ok(())
}

#[laravel::test]
async fn history_is_paginated_but_resume_always_uses_the_latest_entry(app: Application) -> laravel::Result<()> {
    let theme = theme("rust-book").await?;
    for number in 0..12 {
        entry(&theme, &format!("記録{number}")).await?;
    }
    app.get("/api/themes/rust-book?page=2")
        .token(TOKEN)
        .await
        .assert_ok()
        .assert_json(json!({"theme":{"latest_entry":{"progress":"記録11"}},"entries":{"total":12,"current_page":2}}))
        .assert_json_count_at("entries.data", 2);
    Ok(())
}
