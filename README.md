# Komodo

### Make books worth keeping.

Komodo is an open, self-hostable, agent-native studio for writing, designing, previewing, and publishing books from portable source files.

It combines a calm editorial workspace with a constraint-based design system, deterministic rendering, typed domain commands, and an optional book operator powered by an agent runtime. The manuscript never disappears into an opaque database format.

> Status: foundation release. The studio is interactive, the Rust command API and renderer boundary are implemented, and the open book format is specified. Persistence, Git workspaces, and the real Codex App Server adapter are the next integration layer.

## The product

- **Library:** browse projects, start a book, or import an existing manuscript.
- **Studio:** structure chapters, edit Markdown in CodeMirror, and see the designed page beside the source.
- **Design system:** control themes, typography, page masters, spacing, and color through reusable tokens.
- **Production:** inspect layout diagnostics and render press-oriented PDF through Vivliostyle.
- **Book operator:** propose auditable batches of the same typed commands used by the graphical interface.
- **Open format:** keep Markdown, YAML, JSON, CSS, assets, and history in a repository you own.

The interface uses a quiet lavender and warm paper palette. It borrows the clarity of excellent contemporary AI tools while remaining specific to long-form editorial work.

## Architecture

```mermaid
flowchart TB
    UI["Next.js studio"] --> API["Axum API"]
    API --> Commands["Typed command domain"]
    Commands --> Workspace["Book workspace and Git"]
    API --> Render["Vivliostyle worker"]
    API --> Agent["Agent runtime adapter"]
    Agent --> Commands
```

The essential invariant is simple: a human action and an agent action cross the same command boundary. Commands are validated, version checked, idempotent, auditable, and designed for reversal.

## Run the studio

Requirements:

- Node.js 22 or later
- npm 10 or later
- Rust 1.88 for the API

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The frontend includes a complete local sample, so the interaction model is available even when the API is not running.

Run the command API:

```bash
cargo run -p komodo-api
```

The API listens on [http://localhost:4000](http://localhost:4000). Its seeded book ID is `1d29e745-ea51-4d83-8848-e0563648f429`.

Run everything in containers:

```bash
docker compose up --build
```

Add PostgreSQL and MinIO when working on persistence:

```bash
docker compose --profile persistence up --build
```

## Repository map

| Path                  | Responsibility                                                     |
| --------------------- | ------------------------------------------------------------------ |
| `apps/web`            | Next.js library and book studio                                    |
| `packages/ui`         | Shared interface primitives                                        |
| `packages/book-model` | TypeScript book model, commands, fixtures, and pure reducers       |
| `crates/book-domain`  | Authoritative Rust domain model and command application            |
| `crates/komodo-api`   | Axum API, optimistic concurrency, idempotency, inspection, and SSE |
| `services/renderer`   | Isolated Vivliostyle PDF worker                                    |
| `schemas`             | Versioned book, theme, and command JSON Schemas                    |
| `examples`            | Portable example book repositories                                 |
| `docs`                | Architecture, format, agent safety, and roadmap decisions          |

## Useful commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build

cargo fmt --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

## What is deliberately absent

Komodo does not make every page a freeform canvas. Long-form text needs reflow, semantic structure, consistent typography, accessible web output, and dependable agent operations. Flow layout is the default. Fixed canvas pages will be an explicit page-master escape hatch for covers, maps, and art-directed spreads.

The agent is also optional. Komodo must remain a serious publishing environment when no model or external account is configured.

## License

The server and studio are licensed under AGPL-3.0. The format is designed to remain openly documented and independently implementable. See [LICENSE](LICENSE).
