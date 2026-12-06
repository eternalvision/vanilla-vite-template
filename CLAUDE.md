# vanilla-vite-template

A Vite starter for static, content-first sites: plain JavaScript templating, Tailwind CSS v4,
i18next and Vitest, no framework. See `README.md` for the stack and `docs/architecture.md` for the
design.

## Project rules

- Decisions are ADRs in `docs/adr`, not `docs/decisions.md`. A new ADR names what it amends; older
  ADR files stay untouched.
- Specifications and plans live in `docs/plans/`.
- Tracker: GitHub Issues of this repository. Development branch: `main`.
- Gate: `npm run check`.
- Node: floor `>=24.15.0`, `.nvmrc` 24, CI on 24 and 26 (decision D5 of the starter refresh
  specification). This is the target that story US1 introduces; until US1 is merged,
  `package.json`, `.nvmrc` and `ci.yml` still say `>=22.12.0`, 22.12 and 22/24.
- A build never edits tracked files (ADR-0006).

## Where to look

- `docs/handoff.md`: current state and the next step. Read it first.
- `docs/architecture.md`: requirements, structure and risks.
- `docs/plans/2026-12-06-starter-refresh-spec.md`: the approved specification now being implemented.
