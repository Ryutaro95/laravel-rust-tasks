# つづきから

## 開発環境

- Rust 1.99以上
- [Laravel CLI](https://laravel.com/rust/docs/installation)
- [mise](https://mise.jdx.dev/)（Node.js 24.19.0を `mise.toml` で指定）
- Python 3（CLIを使う場合）

DBにはSQLiteを使います。追加のDBサーバーは不要です。

## 初期設定

```sh
mise install
cp -n .env.example .env
mise exec -- npm ci
laravel key:generate
laravel migrate
```

CLIを使う場合は、次のコマンドで生成した値を `.env` の `STUDY_API_TOKEN` に設定してください。

```sh
python3 -c 'import secrets; print(secrets.token_urlsafe(32))'
```

既存の `.env` がある環境では、その設定を引き継ぎます。`.env` とSQLiteのデータはGitの追跡対象外です。

## 起動

```sh
mise exec -- laravel dev
```

http://127.0.0.1:8000 を開きます。Rustサーバー・キューワーカー・Viteが起動し、変更が反映されます。停止は `Ctrl+C` です。

## 使い方

ブラウザーでテーマを追加し、詳細画面から学習記録を保存します。ゴールは任意で、詳細画面の「ゴールを追加」から入力できます。

CLIは開発サーバーの起動中に使います。`rust-book` は登録したテーマの識別名に置き換えてください。

```sh
./bin/study list
./bin/study resume rust-book --json
./bin/study log rust-book --progress "第1章まで" --next "第2章のサンプルを動かす"
./bin/study theme-edit rust-book --goal-file goal.md
./bin/study --help
```

各サブコマンドの詳細は `./bin/study log --help` などで確認できます。CodexやClaude Codeからも同じCLIを使えます。別のディレクトリからは `bin/study` の絶対パスを指定してください。

## Laravel Rustについて

Laravel Rustは、ルーティング・入力検証・DB操作・認証・キューなどを備えたRustのWebフレームワークです。このプロジェクトではInertiaを介してReactと接続しています。

- `src/`：Rustのルート・ハンドラー・モデル
- `resources/js/`：Reactの画面
- `database/migrations/`：DB構造の変更
- `tests/`：機能テスト

APIの定義は `src/routes/api.rs`、AI向けの開発ルールは `AGENTS.md` と `.agents/skills/` にあります。詳しくは[公式ドキュメント](https://laravel.com/rust/docs)を参照してください。

## 開発時のコマンド

```sh
cargo test
cargo fmt --check
cargo clippy --all-targets
mise exec -- npm run check
mise exec -- npm run types:check
mise exec -- npm run test:markdown
mise exec -- npm run build
```
