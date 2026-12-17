# vanilla-vite-template

A Vite starter for static, content-first sites: plain JavaScript templating, Tailwind CSS v4,
i18next and Vitest, no framework. See `README.md` for the stack and `docs/architecture.md` for the
design.

## Project rules

- Decisions are ADRs in `docs/adr`, not `docs/decisions.md`. A new ADR names what it amends; older
  ADR files stay untouched. "Older" means ADR-0001 to ADR-0014, and any ADR of the starter refresh
  once the story that completes it is merged; ADR-0019 and ADR-0020 are completed across two
  stories (section 2.3 of the specification).
- Specifications and plans live in `docs/plans/`.
- Tracker: GitHub Issues of this repository. Development branch: `main`.
- Gate: `npm run check`.
- Node: floor `>=24.15.0`, `.nvmrc` 24, CI on 24 and 26 (ADR-0022); `.npmrc` makes `npm ci` stop on
  an older Node.
- A build never edits tracked files (ADR-0006).

## Where to look

- `docs/handoff.md`: current state and the next step. Read it first.
- `docs/architecture.md`: requirements, structure and risks.
- `docs/plans/2026-12-06-starter-refresh-spec.md`: the approved specification now being implemented.
