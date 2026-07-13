pub mod agent;
mod error;
mod routes;
mod state;

use std::{env, net::SocketAddr};

use anyhow::Context;
use tower_http::{
    cors::{Any, CorsLayer},
    request_id::{MakeRequestUuid, PropagateRequestIdLayer, SetRequestIdLayer},
    trace::TraceLayer,
};
use tracing::info;
use tracing_subscriber::EnvFilter;

use crate::state::AppState;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| EnvFilter::new("komodo_api=debug,tower_http=info")),
        )
        .with_target(false)
        .compact()
        .init();

    let port = env::var("KOMODO_API_PORT")
        .ok()
        .and_then(|value| value.parse().ok())
        .unwrap_or(4000);
    let origin = env::var("KOMODO_WEB_ORIGIN").unwrap_or_else(|_| "http://localhost:3000".into());
    let cors = CorsLayer::new()
        .allow_headers(Any)
        .allow_methods(Any)
        .allow_origin(
            origin
                .parse::<axum::http::HeaderValue>()
                .context("invalid KOMODO_WEB_ORIGIN")?,
        );
    let app = routes::router(AppState::seeded())
        .layer(PropagateRequestIdLayer::x_request_id())
        .layer(SetRequestIdLayer::x_request_id(MakeRequestUuid))
        .layer(TraceLayer::new_for_http())
        .layer(cors);
    let address = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(address).await?;
    info!(%address, "Komodo API listening");
    axum::serve(listener, app).await?;
    Ok(())
}
