# Agent instructions

Before making changes, read these files and inspect the relevant source. Confirm current behavior in the code when details differ.

- [DESIGN.md](DESIGN.md) documents the visual identity, typography, palette and layout conventions.
- [ARTWORK.md](ARTWORK.md) documents the scientific assets, animations and interactions.
- [PROJECT.md](PROJECT.md) documents the pages, architecture and local setup.
- [PROGRESS.md](PROGRESS.md) documents what is implemented, known limits and remaining work.

Use the existing design tokens, typography and shared styles. Preserve each page’s composition and the homepage artwork and motion when work elsewhere does not require changing them. Keep responsive behavior, keyboard focus, labels and reduced-motion support in affected features.

Keep repeated header and footer markup in sync across the five main pages. Check relevant links, filters and forms at narrow and wide viewport sizes when changing them. Use a separate SQLite file via `--database` when testing submissions. Keep sample content identified as such until confirmed replacements are available.

Update the relevant documentation in the same change whenever a significant design or implementation decision is made. Record changes to visual conventions in `DESIGN.md`, artwork and motion in `ARTWORK.md`, page behavior or architecture in `PROJECT.md`, and status or known issues in `PROGRESS.md`. Keep the entries concise and grounded in the implementation.
