use serde::{Deserialize, Serialize};
use serde_json::Value;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct CommandEnvelope {
    pub id: Uuid,
    pub book_id: Uuid,
    pub expected_version: u64,
    pub source: CommandSource,
    pub command: BookCommand,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum CommandSource {
    Human,
    Agent,
    Api,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(tag = "type")]
pub enum BookCommand {
    #[serde(rename = "book.metadata.update")]
    UpdateMetadata { patch: MetadataPatch },
    #[serde(rename = "chapter.create")]
    CreateChapter {
        title: String,
        #[serde(rename = "afterChapterId")]
        after_chapter_id: Option<Uuid>,
    },
    #[serde(rename = "chapter.rename")]
    RenameChapter {
        #[serde(rename = "chapterId")]
        chapter_id: Uuid,
        title: String,
    },
    #[serde(rename = "chapter.move")]
    MoveChapter {
        #[serde(rename = "chapterId")]
        chapter_id: Uuid,
        #[serde(rename = "targetIndex")]
        target_index: usize,
    },
    #[serde(rename = "chapter.content.replace")]
    ReplaceChapterContent {
        #[serde(rename = "chapterId")]
        chapter_id: Uuid,
        content: String,
    },
    #[serde(rename = "design.token.set")]
    SetDesignToken { token: DesignToken, value: Value },
    #[serde(rename = "design.theme.apply")]
    ApplyTheme {
        #[serde(rename = "themeId")]
        theme_id: ThemeId,
    },
    #[serde(rename = "history.restore")]
    RestoreSnapshot {
        #[serde(rename = "snapshotId")]
        snapshot_id: Uuid,
    },
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct MetadataPatch {
    pub title: Option<String>,
    pub subtitle: Option<String>,
    pub author: Option<String>,
    pub description: Option<String>,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum DesignToken {
    Accent,
    Paper,
    Ink,
    DisplayFont,
    BodySize,
    LineHeight,
    PageMargin,
    ParagraphGap,
    TitleScale,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub enum ThemeId {
    QuietEditorial,
    FieldNotes,
    Modernist,
}

impl BookCommand {
    pub fn name(&self) -> &'static str {
        match self {
            Self::UpdateMetadata { .. } => "book.metadata.update",
            Self::CreateChapter { .. } => "chapter.create",
            Self::RenameChapter { .. } => "chapter.rename",
            Self::MoveChapter { .. } => "chapter.move",
            Self::ReplaceChapterContent { .. } => "chapter.content.replace",
            Self::SetDesignToken { .. } => "design.token.set",
            Self::ApplyTheme { .. } => "design.theme.apply",
            Self::RestoreSnapshot { .. } => "history.restore",
        }
    }
}

