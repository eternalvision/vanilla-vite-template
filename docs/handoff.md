# Handoff: starter refresh (2026-12-07)

State: F2 plan v0.3 reviewed (sdd-reviewer, all findings accepted) and approved by the owner
2026-12-07. F1 specification approved 2026-12-07 (v1.1). US0 done (#6, closed). M0 done: spec (#7) and
US0 (#8) merged into `main`, the plan merged with this file. F3 done: epic #9, stories #10-#19
(numbers in plan section 8).

Done: specification `docs/plans/2026-12-06-starter-refresh-spec.md`; plan
`docs/plans/2026-12-07-starter-refresh-plan.md`; `CLAUDE.md` and this file (US0, #6).

US1 (#10) implemented on `feature/10-toolchain-latest-majors` (Sonnet, Node 24.17.0), not yet
committed. `npm outdated` empty; `check` and `build` green on Node 24.17.0 and 26.14.0; ADR-0021
and ADR-0022 written. Open: T1.9 on exactly 24.15.0 (not installed), the PR run on both CI legs,
F5 review by `sdd-reviewer`. Next after US1: US6 (#11).

Open questions: none.

Found, outside the task: README "164 kB" could not be reproduced; now 139 kB (bytes).

Risks: three major upgrades in US1 at once (jsdom 31 focus); Node 22 dropped, so `npm ci` stops
there after US1; three browser engines raise CI time and flakiness; `main` rules (D11) bind the
owner too. Full lists: spec section 8, plan section 11.

Decisions (do not reopen; spec 2.1 and plan 3.1 until the ADRs exist). Spec 2.2 and plan 3
choices are approved with their documents and bind the same way.

- D1 shell and content region; `update()` re-renders only the region.
- D2 locales as hashed dynamic imports, `i18next-http-backend` dropped, fallback locale stays
  bundled.
- D3 deploy is a job of `ci.yml` gated by CI; `deploy.yml` removed.
- D4 Renovate, grouped; automerge of devDependency patch/minor only with green CI.
- D5 Node floor 24.15.0, CI on 24 and 26, `.nvmrc` 24.
- D6 Playwright smoke and axe tests in Chromium, Firefox, WebKit.
- D7 local 404 like production, via a plugin in `conf/`.
- D8 rule file and handoff first (US0).
- D9 close the three cheap gaps first; floors statements 80, branches 85, functions 65, lines 80.
- D10 Renovate weekly, minimum release age 3 days.
- D11 the CI gate required on `main`, auto-merge allowed.
- D12 template users get a README "Make it yours" step; `CLAUDE.md` stays true in a fork.
- D13 strict: without GitHub Pages the `main` gate fails with a named cause.
- D14 Renovate commits: one line, `chore: ...`, lowercase, no scope, no body.

Owner manual steps: `npx playwright install
chromium firefox webkit` once; install the Renovate app (US9); after US7, the ruleset on `main` and
auto-merge. Full list: plan section 7.

Materials: spec and plan above, PRs #7 and #8, issue #6.

Prompt for the new session:
We continue vanilla-vite-template. Read docs/handoff.md and the plan
docs/plans/2026-12-07-starter-refresh-plan.md. I implement the next story (sdd-implementer).
