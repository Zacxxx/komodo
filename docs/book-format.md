# Open book format

The format identifier for the current experimental contract is `komodo.book/v1alpha1`. It will remain experimental until three substantially different books can round-trip without renderer-specific source changes.

## Repository

```text
my-book/
├── book.yaml
├── content/
│   ├── 00-frontmatter.md
│   └── 01-first-chapter.md
├── design/
│   └── tokens.json
├── assets/
└── references.bib
```

`book.yaml` controls sequence and assigns page masters. Chapter files contain prose and semantic blocks. Design tokens contain user-adjustable values. A theme package supplies defaults, CSS, master recipes, component recipes, and previews.

## Semantic directives

Komodo extends Markdown with fenced directives whose values are data, not executable code.

```markdown
::: figure
src: assets/factory.jpg
alt: An operator viewing a factory model
caption: Remote validation workspace.
layout: full-bleed
:::
```

Unknown directives must survive a parse and serialize round trip. A compiler may warn that it cannot render them, but must not silently delete them.

## Compatibility

- Readers ignore unknown optional manifest fields.
- Writers preserve unknown fields where practical.
- Breaking semantic changes require a new format identifier.
- Migrations are explicit repository transformations with a previewable diff.
- MDX and arbitrary JavaScript are not valid canonical content.
