# Komodo engineering guidance

## Invariants

- The canonical manuscript is portable source, never editor-specific JSON.
- All persistent mutations cross a typed command boundary.
- Human and agent operations share domain commands and validation.
- Content, structure, design, rendering, history, and control-plane state remain separate concerns.
- A renderer may consume the semantic model but may not redefine it.
- Avoid executable JavaScript in books and themes.

## Package direction

- `apps/web` may import `packages/ui` and `packages/book-model`.
- TypeScript packages must not import from applications.
- `crates/komodo-api` may depend on `crates/book-domain`.
- The domain crate must not depend on Axum, databases, filesystems, or agent SDKs.
- Renderer and agent adapters live at infrastructure boundaries.

## Change requirements

Changes to command semantics require tests in both the pure reducer and the Rust domain. Changes to the book format require a schema update, fixture update, and a compatibility note. UI-only state does not belong in the book repository.
