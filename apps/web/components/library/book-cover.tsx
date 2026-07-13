import clsx from "clsx";
import type { BookProject } from "@komodo/book-model";

export function BookCover({ book, compact = false }: { book: BookProject; compact?: boolean }) {
  return (
    <div
      className={clsx(
        "book-cover",
        `book-cover--${book.cover.tone}`,
        `book-cover--${book.cover.motif}`,
        compact && "book-cover--compact",
      )}
    >
      <div className="book-cover__grain" />
      {book.cover.motif === "orbit" && (
        <div className="book-cover__orbit">
          <span />
          <span />
          <span />
        </div>
      )}
      {book.cover.motif === "grid" && (
        <div className="book-cover__grid">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      <div className="book-cover__content">
        <small>{book.author}</small>
        <strong>{book.title}</strong>
        <span>{book.subtitle}</span>
      </div>
      <em>K</em>
    </div>
  );
}
