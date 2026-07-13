# Architecture

## Decision record

Komodo is a modular monolith with isolated workers. This keeps the first self-hosted release understandable while preserving clean extraction boundaries for SaaS scale.

The control plane owns identity, authorization, project indexing, tasks, approvals, and billing. A book workspace owns content, structure, design configuration, references, and Git history. Large binary assets and build artifacts belong in object storage.

## Layers

| Layer         | Canonical data           | Examples                                  |
| ------------- | ------------------------ | ----------------------------------------- |
| Content       | Markdown                 | prose, headings, semantic directives      |
| Structure     | `book.yaml`              | order, editions, language, metadata       |
| Design        | token JSON and theme CSS | type scale, page geometry, recipes        |
| Render        | derived HTML and PDF     | preview pages, exports, diagnostics       |
| History       | Git                      | commits, branches, restores, releases     |
| Control plane | PostgreSQL               | users, grants, builds, threads, approvals |

## Command lifecycle

```mermaid
sequenceDiagram
    participant UI as Studio or agent
    participant API as Command API
    participant D as Domain
    participant W as Workspace
    participant R as Renderer
    UI->>API: Command envelope and expected version
    API->>D: Validate and apply
    D-->>API: Mutation plan
    API->>W: Atomic file patch and commit
    API->>R: Invalidate affected render scope
    R-->>UI: Preview, diff, diagnostics
```

The current in-memory adapter exercises version checking and idempotency. The workspace repository will replace it behind a port without changing command semantics.

## Source mapping

The compiler will attach stable node IDs and source spans to semantic HTML. A preview click can then locate its Markdown block, and a renderer diagnostic can locate the responsible source.

```html
<figure
  data-book-node-id="figure-91d2"
  data-source-file="content/02-borrowed-light.md"
  data-source-start="842"
  data-source-end="1031"
></figure>
```

Source maps are a first-class compiler artifact. They are not inferred from final page coordinates.

## Deployment profiles

The community profile uses Docker Compose, one control plane, local workspaces, PostgreSQL, MinIO, and local workers. The hosted profile uses the same APIs with ephemeral workspace and render workers, resource quotas, credential isolation, and tenant-aware authorization.

Multi-tenant agent execution is deferred until filesystem, process, credential, network, and resource boundaries are independently testable.
