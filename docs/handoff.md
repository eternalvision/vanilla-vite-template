# Handoff: starter refresh (2026-12-07)

State: F1 specification approved 2026-12-07 (v1.1) and merged via PR #7. US0 done (#6).

Done: specification `docs/plans/2026-12-06-starter-refresh-spec.md`; `CLAUDE.md` and this file
(US0, #6).

Next step: F2 plan by `sdd-architect`, owner approves it; then F3 issues (owner says "create");
then F4 in a new session on Sonnet, US1 first and alone.

F2 must settle the section 10 items marked "the plan picks": P05 and `configure-pages`
permissions, artifact sharing between `e2e` and `deploy`, ruleset vs classic rule, S11 placement,
region marker name.

Open questions: none.

Found, outside the task: none.

Risks: three major upgrades in US1 at once (jsdom 31 focus); Node 22 dropped, so `npm ci` stops
there after US1; three browser engines raise CI time and flakiness; `main` rules (D11) bind the
owner too. Full list: specification section 8.

Decisions (do not reopen; spec 2.1 until the ADRs exist). Section 2.2 choices are approved with
the specification and bind the same way.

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

Owner manual steps: switch local Node 22.23 to 24 before US1; `npx playwright install chromium
firefox webkit` once; install the Renovate app (US9); after US7, protect `main`, allow auto-merge.
Full list: section 7.4.

Materials: `docs/plans/2026-12-06-starter-refresh-spec.md`, PR #7, issue #6.

Prompt for the new session:
We continue vanilla-vite-template. Read docs/handoff.md and the specification
docs/plans/2026-12-06-starter-refresh-spec.md. I work on the F2 plan (sdd-architect).
