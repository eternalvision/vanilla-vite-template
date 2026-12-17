# Handoff: starter refresh (2026-12-17)

State: F4, US3 (#13) done on `feature/13-hashed-locale-chunks`, 4 local commits, reviewed by
`sdd-reviewer`, not pushed. F1 spec v1.1 and F2 plan v0.3 approved 2026-12-07. US0 (#6), US1 (#10),
US6 (#11) and US2 (#12, PR #23) are in `main`. F3 done: epic #9, stories #10-#19 (plan section 8).

Done: US3, tasks T3.1-T3.4. `createI18n({ loaders })` in `src/i18n.js` (promise backend,
`callbackApi: false`, one `console.error` per failed load); locales moved to `src/locales/`;
`i18next-http-backend` removed; `conf/localeChunkNamer.js` names chunks `locale-<lng>-<ns>`;
ADR-0016, README and `docs/architecture.md` updated. Vendor chunk 64.01 kB (20.50 gz) to 56.63 kB
(18.00 gz); build 131 kB, 13 files, 26 kB gz JS. 96 tests.

Next: the owner's "push" for US3 and the PR (title only); then US4 (404 page). Pending: US6 AC-03
(read from the first red run on `main`); the sitemap half of US6 AC-05 waits for US5. T7.9 and US5
re-read the Deployment part of the README. Issue #24 (throwing `renderContent` on a language
switch) waits until after the refresh.

Open questions: none.

Risks: a tab open across a deploy asks for a vanished locale chunk and stays on English (ADR-0016);
`main` rules (D11) bind the owner too; three browser engines raise CI time and flakiness; a fork
without Pages gets a red `main` by design (D13). Full lists: spec section 8, plan section 11.

Decisions (do not reopen; spec 2.1 and plan 3, ADR-0017 for D3 and D13, ADR-0015 for D1): D1 shell
and content region; D2 hashed locale chunks; D3 deploy is a gated job of `ci.yml`; D4 Renovate,
grouped; D5 Node floor 24.15.0; D6 Playwright in three engines; D7 local 404 like production; D8
rule file first; D9 coverage gaps then floors; D10 Renovate weekly, 3 days; D11 `gate` required on
`main`; D12 README "Make it yours"; D13 strict Pages lookup; D14 Renovate commits one line.

Owner manual steps: `npx playwright install chromium firefox webkit` once (US7); Renovate app
(US9); after US7 the ruleset on `main` and auto-merge. Full list: plan section 7.

Materials: spec and plan under `docs/plans/`, ADR-0015, ADR-0016, ADR-0017.

Prompt for the new session:
We continue vanilla-vite-template. Read docs/handoff.md and the plan
docs/plans/2026-12-07-starter-refresh-plan.md. I implement the next story (sdd-implementer).
