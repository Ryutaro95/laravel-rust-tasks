use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{entries, themes};

pub fn routes(route: &mut Router) {
    route.get("/", themes::index);
    route.post("/themes", themes::store);
    route.get("/themes/{theme}", themes::show);
    route.patch("/themes/{theme}", themes::update);
    route.post("/themes/{theme}/entries", entries::store);
    route.patch("/themes/{theme}/entries/{entry}", entries::update);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
