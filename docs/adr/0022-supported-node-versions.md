# ADR-0022: Supported Node versions

## Status

Accepted — 2026-12-09

Amends the Node statements of the README and of ADR-0006 (CI ran on Node 22 and 24, floor 22.12).

## Context

jsdom 31 requires Node `^22.22.2 || ^24.15.0 || >=26.0.0`. The project declared `>=22.12.0`, kept
`.nvmrc` at 22.12 and ran CI on Node 22 and 24, so a contributor on Node 22.12 would install a
toolchain that cannot run its own tests. `engines` alone is only a warning in npm.

## Decision

- `engines.node` is `>=24.15.0`.
- `.nvmrc` holds `24`.
- The CI matrix is Node 24 and 26; the workflow comment, the README and the risk table of
  `docs/architecture.md` say the same.
- A tracked `.npmrc` sets `engine-strict=true`, so `npm ci` and `npm install` stop on an unsupported
  Node with npm's `EBADENGINE` message, which names the required range.

## Alternatives considered

- **Keep Node 22 in the range** (`^22.22.2 || ^24.15.0 || >=26`) — honest to jsdom, but Node 22 is
  in maintenance and a three-line range is harder to state in five places than one floor.
- **Floor at 24.0.0** — would admit releases jsdom 31 rejects.
- **`engines` without `engine-strict`** — a warning that is read after the failure it predicts.

## Consequences

- Positive: one floor, enforced, stated identically everywhere; the toolchain and its test runner
  agree on the Node they support.
- Negative: Node 22 users must upgrade before `npm ci` works; nothing is tested on Node 22 any more.

## Trade-offs

A harder install failure on an old Node in exchange for no silent half-working checkout.
