use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Book {
    pub id: Uuid,
    pub slug: String,
    pub title: String,
    pub subtitle: String,
    pub author: String,
    pub description: String,
    pub status: BookStatus,
    pub updated_at: DateTime<Utc>,
    pub chapters: Vec<Chapter>,
    pub design: DesignTokens,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum BookStatus {
    Draft,
    Review,
    Published,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Chapter {
    pub id: Uuid,
    pub slug: String,
    pub title: String,
    pub kind: ChapterKind,
    pub master: PageMaster,
    pub content: String,
    pub word_count: usize,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub enum ChapterKind {
    Frontmatter,
    Chapter,
    Backmatter,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub enum PageMaster {
    Frontmatter,
    ChapterOpener,
    Body,
    FullBleed,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct DesignTokens {
    pub accent: String,
    pub paper: String,
    pub ink: String,
    pub display_font: DisplayFont,
    pub body_size: f32,
    pub line_height: f32,
    pub page_margin: f32,
    pub paragraph_gap: f32,
    pub title_scale: f32,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum DisplayFont {
    Serif,
    Sans,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct VersionedBook {
    pub version: u64,
    pub book: Book,
}

