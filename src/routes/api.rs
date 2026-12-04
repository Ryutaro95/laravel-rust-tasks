use crate::http::handlers::{api_entries, api_themes};
use crate::http::middleware::study_api;
use laravel::prelude::*;
use serde_json::json;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.middleware(study_api).group(|route| {
        route.get("/themes", api_themes::index);
        route.post("/themes", api_themes::store);
        route.get("/themes/{theme}", api_themes::show);
        route.patch("/themes/{theme}", api_themes::update);
        route.post("/themes/{theme}/entries", api_entries::store);
        route.get("/entries/{entry}", api_entries::show);
        route.patch("/entries/{entry}", api_entries::update);
    });

    route.fallback(async || laravel::abort(404));
}
