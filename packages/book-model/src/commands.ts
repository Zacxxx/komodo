import type { BookCommand, BookProject, DesignTokens } from "./types";

const themes: Record<string, Partial<DesignTokens>> = {
  "quiet-editorial": {
    accent: "#8067a8",
    paper: "#f7f1e7",
    ink: "#28252d",
    displayFont: "serif",
    titleScale: 3.4,
  },
  "field-notes": {
    accent: "#78836c",
    paper: "#f2ecdf",
    ink: "#282b24",
    displayFont: "serif",
    titleScale: 3.1,
  },
  modernist: {
    accent: "#7459aa",
    paper: "#f5f0e8",
    ink: "#202026",
    displayFont: "sans",
    titleScale: 4.2,
  },
};

export function applyCommand(book: BookProject, command: BookCommand): BookProject {
  switch (command.type) {
    case "book.metadata.update":
      return { ...book, ...command.patch };
    case "chapter.rename":
      return {
        ...book,
        chapters: book.chapters.map((chapter) =>
          chapter.id === command.chapterId ? { ...chapter, title: command.title } : chapter,
        ),
      };
    case "chapter.move": {
      const chapters = [...book.chapters];
      const source = chapters.findIndex((chapter) => chapter.id === command.chapterId);
      if (source < 0) return book;
      const [chapter] = chapters.splice(source, 1);
      chapters.splice(Math.max(0, Math.min(command.targetIndex, chapters.length)), 0, chapter);
      return { ...book, chapters };
    }
    case "chapter.content.replace":
      return {
        ...book,
        chapters: book.chapters.map((chapter) =>
          chapter.id === command.chapterId
            ? { ...chapter, content: command.content, wordCount: countWords(command.content) }
            : chapter,
        ),
      };
    case "design.token.set":
      return {
        ...book,
        design: { ...book.design, [command.token]: command.value } as DesignTokens,
      };
    case "design.theme.apply":
      return { ...book, design: { ...book.design, ...themes[command.themeId] } };
    case "chapter.create": {
      const id = slugify(command.title);
      const chapter = {
        id,
        title: command.title,
        kind: "chapter" as const,
        master: "body" as const,
        content: `# ${command.title}\n\nStart writing here.\n`,
        wordCount: 4,
      };
      const index = command.afterChapterId
        ? book.chapters.findIndex((item) => item.id === command.afterChapterId) + 1
        : book.chapters.length;
      const chapters = [...book.chapters];
      chapters.splice(index, 0, chapter);
      return { ...book, chapters };
    }
    case "history.restore":
      return book;
  }
}

export function countWords(content: string): number {
  const words = content.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu);
  return words?.length ?? 0;
}

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "untitled"
  );
}
