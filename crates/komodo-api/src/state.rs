use std::{collections::HashMap, sync::Arc};

use book_domain::{Book, BookStatus, Chapter, ChapterKind, DesignTokens, DisplayFont, PageMaster};
use chrono::Utc;
use tokio::sync::RwLock;
use uuid::Uuid;

#[derive(Clone)]
pub struct AppState {
    pub books: Arc<RwLock<HashMap<Uuid, BookRecord>>>,
}

#[derive(Debug, Clone)]
pub struct BookRecord {
    pub version: u64,
    pub book: Book,
    pub processed_commands: HashMap<Uuid, u64>,
}

impl AppState {
    pub fn seeded() -> Self {
        let book = seed_book();
        let mut books = HashMap::new();
        books.insert(
            book.id,
            BookRecord {
                version: 1,
                book,
                processed_commands: HashMap::new(),
            },
        );
        Self {
            books: Arc::new(RwLock::new(books)),
        }
    }
}

fn seed_book() -> Book {
    Book {
        id: Uuid::parse_str("1d29e745-ea51-4d83-8848-e0563648f429").expect("valid seed id"),
        slug: "the-atlas-of-small-things".into(),
        title: "The Atlas of Small Things".into(),
        subtitle: "Notes on attention, objects, and place".into(),
        author: "Mara Venn".into(),
        description: "An illustrated essay collection about the overlooked textures of daily life."
            .into(),
        status: BookStatus::Draft,
        updated_at: Utc::now(),
        chapters: vec![Chapter {
            id: Uuid::parse_str("24b36938-026c-49c7-914d-046cd5067821").expect("valid chapter id"),
            slug: "borrowed-light".into(),
            title: "Borrowed Light".into(),
            kind: ChapterKind::Chapter,
            master: PageMaster::ChapterOpener,
            content: "# Borrowed Light\n\nMorning light enters the room without ownership.\n"
                .into(),
            word_count: 8,
        }],
        design: DesignTokens {
            accent: "#8067a8".into(),
            paper: "#f7f1e7".into(),
            ink: "#28252d".into(),
            display_font: DisplayFont::Serif,
            body_size: 11.0,
            line_height: 1.62,
            page_margin: 56.0,
            paragraph_gap: 14.0,
            title_scale: 3.4,
        },
    }
}
