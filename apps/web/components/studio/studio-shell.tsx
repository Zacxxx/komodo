"use client";

import { useMemo, useState } from "react";
import {
  applyCommand,
  books,
  countWords,
  type AgentProposal,
  type BookCommand,
  type BookProject,
  type DesignTokens,
} from "@komodo/book-model";
import { ChapterRail } from "./chapter-rail";
import { MarkdownEditor } from "./markdown-editor";
import { PagePreview } from "./page-preview";
import { InspectorPanel } from "./inspector-panel";
import { AgentPanel } from "./agent-panel";
import { StudioTopbar, type WorkspaceMode } from "./studio-topbar";

export function StudioShell({ bookId }: { bookId: string }) {
  const initial = books.find((item) => item.id === bookId) ?? books[0];
  const [book, setBook] = useState<BookProject>(initial);
  const [activeId, setActiveId] = useState(
    initial.chapters[1]?.id ?? initial.chapters[0]?.id ?? "",
  );
  const [mode, setMode] = useState<WorkspaceMode>("write");
  const [rightPanel, setRightPanel] = useState<"design" | "agent" | "closed">("design");
  const activeChapter = useMemo(
    () => book.chapters.find((chapter) => chapter.id === activeId) ?? book.chapters[0],
    [book.chapters, activeId],
  );

  if (!activeChapter) return <div className="empty-project">This project has no chapters yet.</div>;

  const run = (command: BookCommand) => setBook((current) => applyCommand(current, command));
  const updateToken = <K extends keyof DesignTokens>(token: K, value: DesignTokens[K]) =>
    run({ type: "design.token.set", token, value });
  const applyProposal = (agentProposal: AgentProposal) =>
    agentProposal.commands.forEach((command) =>
      setBook((current) => applyCommand(current, command)),
    );
  const addChapter = () => {
    const title = `Untitled chapter ${book.chapters.length}`;
    run({ type: "chapter.create", title, afterChapterId: activeId });
  };

  return (
    <main className="studio-shell">
      <StudioTopbar
        title={book.title}
        mode={mode}
        onModeChange={setMode}
        rightOpen={rightPanel !== "closed"}
        onToggleRight={() => setRightPanel((panel) => (panel === "closed" ? "design" : "closed"))}
      />
      <div
        className={`studio-workspace studio-workspace--${mode} ${rightPanel === "closed" ? "studio-workspace--wide" : ""}`}
      >
        <ChapterRail
          chapters={book.chapters}
          activeId={activeChapter.id}
          onSelect={setActiveId}
          onAdd={addChapter}
        />
        {mode === "write" && (
          <MarkdownEditor
            value={activeChapter.content}
            chapterTitle={activeChapter.title}
            wordCount={countWords(activeChapter.content)}
            onChange={(content) =>
              run({ type: "chapter.content.replace", chapterId: activeChapter.id, content })
            }
          />
        )}
        <PagePreview chapter={activeChapter} design={book.design} />
        {rightPanel === "design" && (
          <InspectorPanel
            design={book.design}
            onTokenChange={updateToken}
            onOpenAgent={() => setRightPanel("agent")}
          />
        )}
        {rightPanel === "agent" && (
          <AgentPanel onClose={() => setRightPanel("design")} onApply={applyProposal} />
        )}
      </div>
    </main>
  );
}
