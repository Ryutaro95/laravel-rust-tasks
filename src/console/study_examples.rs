use laravel::console::{Console, command};
use laravel::model::create;

use crate::models::Theme;

#[command("study:examples")]
async fn examples(console: &mut Console) -> laravel::Result<()> {
    for (slug, title, kind, purpose, source) in [
        (
            "go-load-balancer",
            "Goロードバランサーの理解と開発",
            "project",
            "既存の実装を理解し、開発を進める",
            Some("https://github.com/ryutaro95/go-load-balancer/"),
        ),
        (
            "hackerrank-go",
            "HackerRankをGoで進める",
            "practice",
            "サーバーサイドエンジニアとして働くための問題演習",
            Some("https://www.hackerrank.com/"),
        ),
        (
            "rust-browser",
            "RustでWebブラウザを自作する",
            "book",
            "技術書を読みながら、ブラウザの仕組みを実装して理解する",
            None,
        ),
    ] {
        if !Theme::query().filter(Theme::slug.eq(slug)).exists().await? {
            create!(Theme {
                slug,
                title,
                kind,
                purpose: Some(purpose),
                source_location: source
            })
            .await?;
        }
    }
    console.line("3つの学習テーマを用意しました。進捗は未入力です。");
    Ok(())
}
