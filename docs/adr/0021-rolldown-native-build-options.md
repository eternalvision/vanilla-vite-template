# ADR-0021: Rolldown-native build options

## Status

Accepted — 2026-12-09. Amends [ADR-0005](0005-single-vendor-chunk.md), [ADR-0010](0010-multi-page-by-default.md) and [ADR-0014](0014-discover-pages-and-inject-the-head.md): the vendor chunk is still one chunk, and `build.rollupOptions.input` is now `build.rolldownOptions.input`.

## Context

Vite 8 builds with Rolldown. `build.rollupOptions` is a deprecated alias of `build.rolldownOptions`,
and `output.manualChunks` and `output.advancedChunks` are deprecated in favour of
`output.codeSplitting` (checked in the installed Vite 8.4.2 and Rolldown types). A starter that
begins with deprecated options begins with a migration.

## Decision

- `vite.config.js` uses `build.rolldownOptions`.
- Third-party code is placed by one `output.codeSplitting` group whose `name` is the existing
  `chunkSplitter` helper and whose `debugName` is `vendor` (without it Rolldown warns on every build). The helper returns `'vendor'` for modules under `node_modules` and `null`
  otherwise (it returned `undefined` as a `manualChunks` function).
- The output is unchanged: one `js/vendor-[hash].js` and the same page chunks.

## Alternatives considered

- **Keep `rollupOptions` and `manualChunks`** — works today, warns tomorrow, and teaches the old names.
- **`test: /node_modules/` in the group** — shorter, but drops the tested helper and its single place
  to change the rule.

## Consequences

- Positive: no deprecated build option; the splitting rule stays a pure, unit-tested function.
- Negative: the helper's return contract changed (`null` instead of `undefined`).

## Trade-offs

A one-line contract change in exchange for configuration that matches the bundler in use.
