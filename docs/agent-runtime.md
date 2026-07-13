# Agent runtime and safety

The chat panel is an interface to a book operator, not an alternative document model.

## Runtime contract

An adapter is responsible for threads, streamed events, approvals, and cancellation. Codex App Server is the first intended runtime. The command API and renderer inspection endpoints are the agent's preferred tools.

The initial Rust transport in `crates/komodo-api/src/agent.rs` follows the stable stdio contract documented by OpenAI: newline-delimited JSON messages, an `initialize` request followed by `initialized`, then `thread/start` and `turn/start`. It preserves notifications arriving between request and response messages. Production runner images should generate version-matched schemas with `codex app-server generate-json-schema` instead of treating protocol shapes as permanently static.

The production flow is proposal first:

1. Create an isolated branch or workspace snapshot.
2. Inspect only the source and render state required for the request.
3. Propose typed commands.
4. Apply them in the isolated workspace.
5. Render the affected scope.
6. Return the command diff, source diff, visual result, and diagnostics.
7. Merge only after explicit approval.

## Approval boundaries

Content deletion, chapter deletion, bulk rewriting, asset replacement, theme package installation, exports that overwrite an artifact, and any operation outside the project require approval. Read-only inspection and reversible changes on a proposal branch may proceed without interrupting the user.

## Isolation

- A workspace contains exactly one checked-out book and approved toolchain.
- Credentials are injected per task and never written into the book repository.
- Network access is denied by default and allowlisted per operation.
- Renderer input rejects scripts and remote resources by default.
- CPU, memory, wall time, subprocess count, and output size are limited.
- Every command records actor, source, thread, approval, and resulting version.

Raw shell access is an advanced capability. The normal book operator should use domain tools because they provide stronger validation, scoping, and previews.
