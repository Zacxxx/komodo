use std::{convert::Infallible, time::Duration};

use axum::{
    Json, Router,
    extract::{Path, State},
    response::{
        IntoResponse, Sse,
        sse::{Event, KeepAlive},
    },
    routing::{get, post},
};
use book_domain::{Book, CommandEnvelope, VersionedBook, apply_command};
use futures_util::stream;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use uuid::Uuid;

use crate::{error::ApiError, state::AppState};

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/healthz", get(health))
        .route("/v1/books", get(list_books))
        .route("/v1/books/{book_id}", get(get_book))
        .route("/v1/books/{book_id}/commands", post(execute_command))
        .route("/v1/books/{book_id}/render/inspect", post(inspect_render))
        .route("/v1/books/{book_id}/agent/messages", post(agent_message))
        .with_state(state)
}

async fn health() -> impl IntoResponse {
    Json(json!({ "status": "ok", "service": "komodo-api" }))
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct BookSummary {
    id: Uuid,
    slug: String,
    title: String,
    author: String,
    status: book_domain::BookStatus,
    updated_at: chrono::DateTime<chrono::Utc>,
    chapters: usize,
    words: usize,
}

impl From<&Book> for BookSummary {
    fn from(book: &Book) -> Self {
        Self {
            id: book.id,
            slug: book.slug.clone(),
            title: book.title.clone(),
            author: book.author.clone(),
            status: book.status,
            updated_at: book.updated_at,
            chapters: book.chapters.len(),
            words: book.chapters.iter().map(|chapter| chapter.word_count).sum(),
        }
    }
}

async fn list_books(State(state): State<AppState>) -> Json<Vec<BookSummary>> {
    let books = state.books.read().await;
    Json(
        books
            .values()
            .map(|record| BookSummary::from(&record.book))
            .collect(),
    )
}

async fn get_book(
    State(state): State<AppState>,
    Path(book_id): Path<Uuid>,
) -> Result<Json<VersionedBook>, ApiError> {
    let books = state.books.read().await;
    let record = books.get(&book_id).ok_or(ApiError::NotFound("book"))?;
    Ok(Json(VersionedBook {
        version: record.version,
        book: record.book.clone(),
    }))
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CommandResult {
    command_id: Uuid,
    command_name: &'static str,
    version: u64,
    book: Book,
    idempotent_replay: bool,
}

async fn execute_command(
    State(state): State<AppState>,
    Path(book_id): Path<Uuid>,
    Json(envelope): Json<CommandEnvelope>,
) -> Result<Json<CommandResult>, ApiError> {
    if envelope.book_id != book_id {
        return Err(ApiError::NotFound("book"));
    }
    let mut books = state.books.write().await;
    let record = books.get_mut(&book_id).ok_or(ApiError::NotFound("book"))?;

    if let Some(version) = record.processed_commands.get(&envelope.id) {
        return Ok(Json(CommandResult {
            command_id: envelope.id,
            command_name: envelope.command.name(),
            version: *version,
            book: record.book.clone(),
            idempotent_replay: true,
        }));
    }
    if envelope.expected_version != record.version {
        return Err(ApiError::Conflict {
            expected: envelope.expected_version,
            actual: record.version,
        });
    }

    apply_command(&mut record.book, &envelope.command)?;
    record.version += 1;
    record
        .processed_commands
        .insert(envelope.id, record.version);

    Ok(Json(CommandResult {
        command_id: envelope.id,
        command_name: envelope.command.name(),
        version: record.version,
        book: record.book.clone(),
        idempotent_replay: false,
    }))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct InspectRequest {
    chapter_id: Option<Uuid>,
}

async fn inspect_render(
    State(state): State<AppState>,
    Path(book_id): Path<Uuid>,
    Json(request): Json<InspectRequest>,
) -> Result<Json<Value>, ApiError> {
    let books = state.books.read().await;
    let record = books.get(&book_id).ok_or(ApiError::NotFound("book"))?;
    let chapters = record
        .book
        .chapters
        .iter()
        .filter(|chapter| request.chapter_id.is_none_or(|id| id == chapter.id));
    let mut diagnostics = Vec::new();
    for chapter in chapters {
        if chapter.content.contains("::: figure") && !chapter.content.contains("alt:") {
            diagnostics.push(json!({ "code": "asset.missing_alt", "severity": "warning", "chapterId": chapter.id, "message": "Figure is missing alternative text" }));
        }
        if chapter.content.lines().any(|line| line.len() > 180) {
            diagnostics.push(json!({ "code": "layout.long_unbreakable_line", "severity": "notice", "chapterId": chapter.id, "message": "A long source line may overflow narrow page masters" }));
        }
    }
    Ok(Json(
        json!({ "bookId": book_id, "version": record.version, "diagnostics": diagnostics, "status": "inspected" }),
    ))
}

#[derive(Deserialize)]
struct AgentInput {
    message: String,
}

async fn agent_message(
    State(state): State<AppState>,
    Path(book_id): Path<Uuid>,
    Json(input): Json<AgentInput>,
) -> Result<Sse<impl futures_util::Stream<Item = Result<Event, Infallible>>>, ApiError> {
    if !state.books.read().await.contains_key(&book_id) {
        return Err(ApiError::NotFound("book"));
    }
    let events = vec![
        json!({ "type": "thread.started", "bookId": book_id }),
        json!({ "type": "agent.delta", "text": "I will inspect the relevant manuscript and design state." }),
        json!({ "type": "tool.proposed", "tool": "render.inspect", "arguments": { "scope": "current-book" } }),
        json!({ "type": "proposal.ready", "summary": input.message, "approvalRequired": true }),
    ];
    let stream = stream::iter(events.into_iter().map(|payload| {
        let event_type = payload["type"].as_str().unwrap_or("message").to_owned();
        Ok(Event::default()
            .event(event_type)
            .json_data(payload)
            .expect("serializable event"))
    }));
    Ok(Sse::new(stream).keep_alive(KeepAlive::new().interval(Duration::from_secs(15))))
}
