# Contributing to Komodo

Komodo is early. Good contributions should strengthen the open book format, the compiler boundary, the command system, or the studio without coupling them together.

## Development

```bash
cp .env.example .env
npm install
npm run dev
```

Run the API separately when Rust is installed:

```bash
cargo run -p komodo-api
```

Before opening a pull request:

```bash
npm run typecheck
npm run build
cargo fmt --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

## Architecture rules

- Content stays portable and human readable.
- UI code issues typed domain commands rather than editing server state ad hoc.
- AI changes use the same command path as human changes.
- New book syntax requires a schema change, a fixture, and a migration note.
- Renderer-specific behavior must not leak into the canonical content layer.
