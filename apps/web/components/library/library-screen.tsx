"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { books } from "@komodo/book-model";
import { Badge, Button, IconButton, LogoMark } from "@komodo/ui";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock3,
  Command,
  Grid2X2,
  List,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { BookCover } from "./book-cover";

type View = "grid" | "list";

export function LibraryScreen() {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("grid");
  const [showCreate, setShowCreate] = useState(false);
  const visibleBooks = useMemo(
    () =>
      books.filter((book) =>
        `${book.title} ${book.author}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  return (
    <main className="library-shell">
      <header className="library-nav">
        <Link href="/" className="brand">
          <LogoMark size={30} />
          <span>komodo</span>
        </Link>
        <nav aria-label="Main navigation">
          <a className="is-active" href="#books">
            Library
          </a>
          <a href="#activity">Activity</a>
          <a href="#themes">Themes</a>
        </nav>
        <div className="library-nav__actions">
          <button className="command-search">
            <Search size={15} />
            <span>Search anything</span>
            <kbd>⌘ K</kbd>
          </button>
          <button className="avatar" aria-label="Open account menu">
            ZP
          </button>
        </div>
      </header>

      <section className="library-hero">
        <div>
          <Badge tone="lavender">
            <Sparkles size={12} /> Open publishing studio
          </Badge>
          <h1>
            Make books
            <br />
            <em>worth keeping.</em>
          </h1>
          <p>
            Write, design, and publish from one calm workspace. Your words stay portable. Every
            change stays yours.
          </p>
          <div className="library-hero__actions">
            <Button variant="dark" onClick={() => setShowCreate(true)}>
              <Plus size={16} /> New book
            </Button>
            <Link className="text-link" href="/studio/atlas-small-things">
              Continue editing <ArrowRight size={15} />
            </Link>
          </div>
        </div>
        <div className="hero-composition" aria-hidden="true">
          <div className="hero-book hero-book--back" />
          <div className="hero-book hero-book--front">
            <span>
              THE ATLAS
              <br />
              OF SMALL
              <br />
              <i>THINGS</i>
            </span>
            <b>◌</b>
          </div>
          <div className="hero-note">
            <Sparkles size={15} />
            <span>Layout balanced</span>
            <small>Komodo agent · now</small>
          </div>
        </div>
      </section>

      <section className="library-content" id="books">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Your workspace</span>
            <h2>
              Books <sup>{visibleBooks.length}</sup>
            </h2>
          </div>
          <div className="book-tools">
            <label className="library-search">
              <Search size={15} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter books"
              />
            </label>
            <button className="filter-button">
              Last edited <ChevronDown size={14} />
            </button>
            <div className="view-toggle">
              <IconButton
                label="Grid view"
                className={view === "grid" ? "is-active" : ""}
                onClick={() => setView("grid")}
              >
                <Grid2X2 size={15} />
              </IconButton>
              <IconButton
                label="List view"
                className={view === "list" ? "is-active" : ""}
                onClick={() => setView("list")}
              >
                <List size={16} />
              </IconButton>
            </div>
          </div>
        </div>

        <div className={`book-collection book-collection--${view}`}>
          <button className="new-book-card" onClick={() => setShowCreate(true)}>
            <span>
              <Plus size={20} />
            </span>
            <strong>Start a new book</strong>
            <small>Blank, template, or import Markdown</small>
          </button>
          {visibleBooks.map((book) => (
            <article className="book-card" key={book.id}>
              <Link href={`/studio/${book.id}`} className="book-card__cover">
                <BookCover book={book} />
              </Link>
              <div className="book-card__meta">
                <div>
                  <Link href={`/studio/${book.id}`}>{book.title}</Link>
                  <p>{book.author}</p>
                </div>
                <IconButton label={`More options for ${book.title}`}>
                  <MoreHorizontal size={17} />
                </IconButton>
              </div>
              <div className="book-card__footer">
                <Badge
                  tone={
                    book.status === "published"
                      ? "green"
                      : book.status === "review"
                        ? "amber"
                        : "neutral"
                  }
                >
                  {book.status}
                </Badge>
                <span>
                  <Clock3 size={12} /> {book.updatedAt}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="library-bottom" id="activity">
        <div>
          <span className="eyebrow">Built for the whole process</span>
          <h2>
            One source.
            <br />
            Every edition.
          </h2>
        </div>
        <div className="feature-line">
          <span>01</span>
          <BookOpen size={20} />
          <div>
            <strong>Structured by default</strong>
            <p>
              Chapters, references, assets, and design tokens live in an open, versioned book
              format.
            </p>
          </div>
        </div>
        <div className="feature-line">
          <span>02</span>
          <Command size={20} />
          <div>
            <strong>Operable by you or an agent</strong>
            <p>
              Every action is a typed command with a diff, preview, approval, and reversal path.
            </p>
          </div>
        </div>
      </section>

      {showCreate && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setShowCreate(false)}
        >
          <section
            className="create-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="create-modal__icon">
              <BookOpen size={22} />
            </div>
            <span className="eyebrow">New project</span>
            <h2 id="create-title">What are you making?</h2>
            <p>Start clean or choose a structure. You can change every design decision later.</p>
            <div className="create-options">
              <Link href="/studio/atlas-small-things" className="create-option">
                <span>Blank book</span>
                <small>A flexible manuscript with editorial defaults</small>
                <ArrowRight size={17} />
              </Link>
              <button className="create-option">
                <span>Import manuscript</span>
                <small>Markdown, DOCX, or a folder of chapters</small>
                <ArrowRight size={17} />
              </button>
              <button className="create-option">
                <span>Use a template</span>
                <small>Novel, monograph, field guide, or visual essay</small>
                <ArrowRight size={17} />
              </button>
            </div>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
          </section>
        </div>
      )}
    </main>
  );
}
