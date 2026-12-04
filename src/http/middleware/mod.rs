mod handle_inertia_requests;

use laravel::http::{Next, middleware};
use laravel::prelude::*;

pub use handle_inertia_requests::HandleInertiaRequests;

#[middleware]
pub async fn study_api(request: Request, next: Next) -> laravel::Result<Response> {
    let app_config = laravel::config();
    let config = app_config.section::<crate::config::services::StudyApi>();
    let expected = config.token.as_deref().filter(|token| !token.is_empty());
    let supplied = request
        .header("authorization")
        .and_then(|value| value.strip_prefix("Bearer "));
    if expected.is_none() || supplied != expected {
        laravel::abort!(401, "有効な学習APIトークンが必要です。");
    }
    Ok(next.run(request).await)
}

#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}
