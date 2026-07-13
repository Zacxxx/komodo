import clsx from "clsx";
import type { Chapter } from "@komodo/book-model";
import { IconButton } from "@komodo/ui";
import { ChevronDown, File, GripVertical, Layers3, MoreHorizontal, Plus } from "lucide-react";

export function ChapterRail({
  chapters,
  activeId,
  onSelect,
  onAdd,
}: {
  chapters: Chapter[];
  activeId: string;
  onSelect: (chapterId: string) => void;
  onAdd: () => void;
}) {
  const frontmatter = chapters.filter((chapter) => chapter.kind === "frontmatter");
  const body = chapters.filter((chapter) => chapter.kind === "chapter");
  return (
    <aside className="chapter-rail">
      <div className="chapter-rail__heading">
        <div>
          <Layers3 size={15} />
          <span>Manuscript</span>
        </div>
        <IconButton label="Add chapter" onClick={onAdd}>
          <Plus size={15} />
        </IconButton>
      </div>
      <div className="chapter-tree">
        <ChapterGroup
          label="Front matter"
          chapters={frontmatter}
          activeId={activeId}
          onSelect={onSelect}
        />
        <ChapterGroup
          label="Book"
          chapters={body}
          activeId={activeId}
          onSelect={onSelect}
          numbered
        />
      </div>
      <button className="chapter-rail__add" onClick={onAdd}>
        <Plus size={14} /> Add chapter
      </button>
      <div className="chapter-rail__footer">
        <button>
          <File size={14} /> Book settings
        </button>
        <button>
          <MoreHorizontal size={14} /> More
        </button>
      </div>
    </aside>
  );
}

function ChapterGroup({
  label,
  chapters,
  activeId,
  onSelect,
  numbered = false,
}: {
  label: string;
  chapters: Chapter[];
  activeId: string;
  onSelect: (id: string) => void;
  numbered?: boolean;
}) {
  if (chapters.length === 0) return null;
  return (
    <section className="chapter-group">
      <header>
        <ChevronDown size={12} />
        <span>{label}</span>
        <small>{chapters.length}</small>
      </header>
      <div>
        {chapters.map((chapter, index) => (
          <button
            key={chapter.id}
            className={clsx("chapter-item", activeId === chapter.id && "is-active")}
            onClick={() => onSelect(chapter.id)}
          >
            <GripVertical className="chapter-item__grip" size={12} />
            <span className="chapter-item__number">
              {numbered ? String(index + 1).padStart(2, "0") : "·"}
            </span>
            <span className="chapter-item__title">{chapter.title}</span>
            {activeId === chapter.id && <i />}
          </button>
        ))}
      </div>
    </section>
  );
}
