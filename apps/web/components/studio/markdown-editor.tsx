"use client";

import { useMemo } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { markdown } from "@codemirror/lang-markdown";
import { EditorView } from "@codemirror/view";
import {
  Bold,
  Code2,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  MessageSquareQuote,
  Redo2,
  Undo2,
} from "lucide-react";
import { IconButton } from "@komodo/ui";

export function MarkdownEditor({
  value,
  onChange,
  wordCount,
  chapterTitle,
}: {
  value: string;
  onChange: (value: string) => void;
  wordCount: number;
  chapterTitle: string;
}) {
  const extensions = useMemo(() => [markdown(), EditorView.lineWrapping], []);
  return (
    <section className="editor-pane">
      <div className="editor-toolbar">
        <div>
          <IconButton label="Undo">
            <Undo2 size={14} />
          </IconButton>
          <IconButton label="Redo">
            <Redo2 size={14} />
          </IconButton>
          <span className="toolbar-divider" />
          <IconButton label="Heading">
            <Heading2 size={14} />
          </IconButton>
          <IconButton label="Bold">
            <Bold size={14} />
          </IconButton>
          <IconButton label="Italic">
            <Italic size={14} />
          </IconButton>
          <IconButton label="Link">
            <Link2 size={14} />
          </IconButton>
          <IconButton label="List">
            <List size={14} />
          </IconButton>
          <IconButton label="Quote">
            <MessageSquareQuote size={14} />
          </IconButton>
          <IconButton label="Image">
            <ImageIcon size={14} />
          </IconButton>
          <IconButton label="Code">
            <Code2 size={14} />
          </IconButton>
        </div>
        <span>Markdown</span>
      </div>
      <div className="editor-document">
        <div className="editor-document__label">
          <span>Chapter</span>
          <strong>{chapterTitle}</strong>
        </div>
        <CodeMirror
          value={value}
          onChange={onChange}
          extensions={extensions}
          basicSetup={{
            lineNumbers: false,
            foldGutter: false,
            highlightActiveLine: false,
            highlightActiveLineGutter: false,
            autocompletion: false,
          }}
          theme="light"
          aria-label={`Edit ${chapterTitle}`}
        />
        <footer>
          <span>{wordCount.toLocaleString()} words</span>
          <span>UTF-8</span>
          <span>Markdown</span>
        </footer>
      </div>
    </section>
  );
}
