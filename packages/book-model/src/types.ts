export type BookStatus = "draft" | "review" | "published";
export type ChapterKind = "frontmatter" | "chapter" | "backmatter";
export type PageMaster = "frontmatter" | "chapter-opener" | "body" | "full-bleed";

export interface Chapter {
  id: string;
  title: string;
  kind: ChapterKind;
  master: PageMaster;
  content: string;
  wordCount: number;
}

export interface DesignTokens {
  accent: string;
  paper: string;
  ink: string;
  displayFont: "serif" | "sans";
  bodySize: number;
  lineHeight: number;
  pageMargin: number;
  paragraphGap: number;
  titleScale: number;
}

export interface BookProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  description: string;
  status: BookStatus;
  updatedAt: string;
  cover: {
    tone: "lavender" | "ink" | "sage";
    motif: "orbit" | "grid" | "type";
  };
  chapters: Chapter[];
  design: DesignTokens;
  stats: {
    words: number;
    pages: number;
    issues: number;
  };
}

export interface CommandEnvelope<T extends BookCommand = BookCommand> {
  id: string;
  bookId: string;
  expectedVersion: number;
  command: T;
  source: "human" | "agent" | "api";
}

export type BookCommand =
  | {
      type: "book.metadata.update";
      patch: Partial<Pick<BookProject, "title" | "subtitle" | "author" | "description">>;
    }
  | { type: "chapter.create"; title: string; afterChapterId?: string }
  | { type: "chapter.rename"; chapterId: string; title: string }
  | { type: "chapter.move"; chapterId: string; targetIndex: number }
  | { type: "chapter.content.replace"; chapterId: string; content: string }
  | { type: "design.token.set"; token: keyof DesignTokens; value: string | number }
  | { type: "design.theme.apply"; themeId: "quiet-editorial" | "field-notes" | "modernist" }
  | { type: "history.restore"; snapshotId: string };

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  detail: string;
  at: string;
  tone: "lavender" | "green" | "neutral";
}

export interface AgentProposal {
  id: string;
  title: string;
  rationale: string;
  commands: BookCommand[];
  impact: {
    pages: string;
    textChanges: string;
    affected: string;
  };
}
