use chrono::Utc;
use serde_json::Value;
use thiserror::Error;
use uuid::Uuid;

use crate::{
    Book, BookCommand, Chapter, ChapterKind, DesignToken, DisplayFont, PageMaster, ThemeId,
};

#[derive(Debug, Error, PartialEq)]
pub enum DomainError {
    #[error("chapter {0} was not found")]
    ChapterNotFound(Uuid),
    #[error("title must not be empty")]
    EmptyTitle,
    #[error("invalid value for design token {0:?}")]
    InvalidTokenValue(DesignToken),
    #[error("snapshot restore requires a history repository")]
    RestoreRequiresRepository,
}

pub fn apply_command(book: &mut Book, command: &BookCommand) -> Result<(), DomainError> {
    match command {
        BookCommand::UpdateMetadata { patch } => {
            if let Some(title) = &patch.title {
                ensure_title(title)?;
                book.title.clone_from(title);
            }
            if let Some(subtitle) = &patch.subtitle {
                book.subtitle.clone_from(subtitle);
            }
            if let Some(author) = &patch.author {
                book.author.clone_from(author);
            }
            if let Some(description) = &patch.description {
                book.description.clone_from(description);
            }
        }
        BookCommand::CreateChapter {
            title,
            after_chapter_id,
        } => {
            ensure_title(title)?;
            let chapter = Chapter {
                id: Uuid::new_v4(),
                slug: slugify(title),
                title: title.clone(),
                kind: ChapterKind::Chapter,
                master: PageMaster::Body,
                content: format!("# {title}\n\nStart writing here.\n"),
                word_count: 4,
            };
            let index = after_chapter_id
                .and_then(|id| book.chapters.iter().position(|item| item.id == id))
                .map_or(book.chapters.len(), |index| index + 1);
            book.chapters.insert(index, chapter);
        }
        BookCommand::RenameChapter { chapter_id, title } => {
            ensure_title(title)?;
            let chapter = find_chapter_mut(book, *chapter_id)?;
            chapter.slug = slugify(title);
            chapter.title.clone_from(title);
        }
        BookCommand::MoveChapter {
            chapter_id,
            target_index,
        } => {
            let source = book
                .chapters
                .iter()
                .position(|chapter| chapter.id == *chapter_id)
                .ok_or(DomainError::ChapterNotFound(*chapter_id))?;
            let chapter = book.chapters.remove(source);
            let destination = (*target_index).min(book.chapters.len());
            book.chapters.insert(destination, chapter);
        }
        BookCommand::ReplaceChapterContent {
            chapter_id,
            content,
        } => {
            let chapter = find_chapter_mut(book, *chapter_id)?;
            chapter.word_count = count_words(content);
            chapter.content.clone_from(content);
        }
        BookCommand::SetDesignToken { token, value } => set_design_token(book, *token, value)?,
        BookCommand::ApplyTheme { theme_id } => apply_theme(book, *theme_id),
        BookCommand::RestoreSnapshot { .. } => return Err(DomainError::RestoreRequiresRepository),
    }
    book.updated_at = Utc::now();
    Ok(())
}

fn ensure_title(title: &str) -> Result<(), DomainError> {
    if title.trim().is_empty() {
        Err(DomainError::EmptyTitle)
    } else {
        Ok(())
    }
}

fn find_chapter_mut(book: &mut Book, id: Uuid) -> Result<&mut Chapter, DomainError> {
    book.chapters
        .iter_mut()
        .find(|chapter| chapter.id == id)
        .ok_or(DomainError::ChapterNotFound(id))
}

fn number(value: &Value, token: DesignToken) -> Result<f32, DomainError> {
    value
        .as_f64()
        .map(|value| value as f32)
        .ok_or(DomainError::InvalidTokenValue(token))
}

fn string(value: &Value, token: DesignToken) -> Result<String, DomainError> {
    value
        .as_str()
        .map(ToOwned::to_owned)
        .ok_or(DomainError::InvalidTokenValue(token))
}

fn set_design_token(book: &mut Book, token: DesignToken, value: &Value) -> Result<(), DomainError> {
    match token {
        DesignToken::Accent => book.design.accent = string(value, token)?,
        DesignToken::Paper => book.design.paper = string(value, token)?,
        DesignToken::Ink => book.design.ink = string(value, token)?,
        DesignToken::DisplayFont => {
            book.design.display_font = match value.as_str() {
                Some("serif") => DisplayFont::Serif,
                Some("sans") => DisplayFont::Sans,
                _ => return Err(DomainError::InvalidTokenValue(token)),
            };
        }
        DesignToken::BodySize => book.design.body_size = number(value, token)?.clamp(6.0, 32.0),
        DesignToken::LineHeight => book.design.line_height = number(value, token)?.clamp(1.0, 3.0),
        DesignToken::PageMargin => {
            book.design.page_margin = number(value, token)?.clamp(0.0, 180.0)
        }
        DesignToken::ParagraphGap => {
            book.design.paragraph_gap = number(value, token)?.clamp(0.0, 72.0)
        }
        DesignToken::TitleScale => book.design.title_scale = number(value, token)?.clamp(1.0, 8.0),
    }
    Ok(())
}

fn apply_theme(book: &mut Book, theme: ThemeId) {
    let design = &mut book.design;
    match theme {
        ThemeId::QuietEditorial => {
            design.accent = "#8067a8".into();
            design.paper = "#f7f1e7".into();
            design.ink = "#28252d".into();
            design.display_font = DisplayFont::Serif;
            design.title_scale = 3.4;
        }
        ThemeId::FieldNotes => {
            design.accent = "#78836c".into();
            design.paper = "#f2ecdf".into();
            design.ink = "#282b24".into();
            design.display_font = DisplayFont::Serif;
            design.title_scale = 3.1;
        }
        ThemeId::Modernist => {
            design.accent = "#7459aa".into();
            design.paper = "#f5f0e8".into();
            design.ink = "#202026".into();
            design.display_font = DisplayFont::Sans;
            design.title_scale = 4.2;
        }
    }
}

pub fn count_words(content: &str) -> usize {
    content
        .split_whitespace()
        .filter(|word| word.chars().any(char::is_alphanumeric))
        .count()
}

pub fn slugify(value: &str) -> String {
    let mut slug = String::with_capacity(value.len());
    let mut separator = false;
    for character in value.chars().flat_map(char::to_lowercase) {
        if character.is_ascii_alphanumeric() {
            if separator && !slug.is_empty() {
                slug.push('-');
            }
            slug.push(character);
            separator = false;
        } else {
            separator = true;
        }
    }
    if slug.is_empty() {
        "untitled".into()
    } else {
        slug
    }
}

#[cfg(test)]
mod tests {
    use chrono::Utc;

    use super::*;
    use crate::{BookStatus, DesignTokens, MetadataPatch};

    fn fixture() -> Book {
        Book {
            id: Uuid::new_v4(),
            slug: "fixture".into(),
            title: "Fixture".into(),
            subtitle: String::new(),
            author: "Author".into(),
            description: String::new(),
            status: BookStatus::Draft,
            updated_at: Utc::now(),
            chapters: vec![],
            design: DesignTokens {
                accent: "#8067a8".into(),
                paper: "#f7f1e7".into(),
                ink: "#28252d".into(),
                display_font: DisplayFont::Serif,
                body_size: 11.0,
                line_height: 1.6,
                page_margin: 56.0,
                paragraph_gap: 14.0,
                title_scale: 3.4,
            },
        }
    }

    #[test]
    fn creates_and_moves_chapters() {
        let mut book = fixture();
        apply_command(
            &mut book,
            &BookCommand::CreateChapter {
                title: "One".into(),
                after_chapter_id: None,
            },
        )
        .unwrap();
        apply_command(
            &mut book,
            &BookCommand::CreateChapter {
                title: "Two".into(),
                after_chapter_id: None,
            },
        )
        .unwrap();
        let second = book.chapters[1].id;
        apply_command(
            &mut book,
            &BookCommand::MoveChapter {
                chapter_id: second,
                target_index: 0,
            },
        )
        .unwrap();
        assert_eq!(book.chapters[0].title, "Two");
    }

    #[test]
    fn rejects_empty_titles_without_partial_mutation() {
        let mut book = fixture();
        let result = apply_command(
            &mut book,
            &BookCommand::UpdateMetadata {
                patch: MetadataPatch {
                    title: Some("  ".into()),
                    ..Default::default()
                },
            },
        );
        assert_eq!(result, Err(DomainError::EmptyTitle));
        assert_eq!(book.title, "Fixture");
    }

    #[test]
    fn clamps_numeric_design_inputs() {
        let mut book = fixture();
        apply_command(
            &mut book,
            &BookCommand::SetDesignToken {
                token: DesignToken::BodySize,
                value: Value::from(100),
            },
        )
        .unwrap();
        assert_eq!(book.design.body_size, 32.0);
    }
}
