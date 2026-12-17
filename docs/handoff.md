# Handoff: starter refresh (2026-12-17)

State: F4, US4 (#14) done on `feature/14-404-page`, 4 local commits, reviewed by `sdd-reviewer`
(4 findings, all fixed), not pushed. F1 spec v1.1 and F2 plan v0.3 approved 2026-12-07. US0 (#6),
US1 (#10), US6 (#11), US2 (#12) and US3 (#13, PR #25) are in `main`.

Done: US4, tasks T4.1-T4.5. `404.html` with `src/notFound.js` and the `notFound` template and keys
(en, uk, ru), `noindex` on that page only; `appType: 'mpa'`; `conf/notFound.js` (pure
`isUnknownPath`, decodes the path) and `conf/notFoundPlugin.js` (answers itself, status 404, dev
and preview); ADR-0020 (404 part), README and `docs/architecture.md`. 133 tests. Checked on Vite
8.4.2 with curl on spare ports: root and `my-repo` base, dev and preview, no `404.html`.
US3 on the deployed site: `js/locale-uk-common-BRg9Vwiz.js` and `js/locale-ru-common--BZpCoMx.js`
answer 200 with the translations; `/locales/uk/common.json` answers 404.

Next: the owner's "push" for US4 and the PR (title only). Then US5 (sitemap, robots.txt) whose
first step is AC-06 of US4 (manual step M3): a nested missing path under the Pages URL answers
404 with the 404 page; Pages API `custom_404` is `true`. Pending: US6 AC-03 (first red run on
`main`); the sitemap half of US6 AC-05 waits for US5. ADR-0020 is completed by US5.

Open questions: none.

Found, outside the task: issue #24 (throwing `renderContent` on a language switch), waits until
after the refresh.

Risks: a tab open across a deploy asks for a vanished locale chunk (ADR-0016); in dev an HTML file
in a subfolder is an unknown path, as on the host; `main` rules (D11) bind the owner too; a fork
without Pages gets a red `main` by design (D13). Full lists: spec section 8, plan section 11.

Decisions (do not reopen; spec 2.1, plan 3): D1 shell and content region; D2 hashed locale chunks;
D3 deploy is a gated job of `ci.yml`; D4 Renovate, grouped; D5 Node floor 24.15.0; D6 Playwright in
three engines; D7 local 404 like production; D8 rule file first; D9 coverage gaps then floors; D10
Renovate weekly, 3 days; D11 `gate` required on `main`; D12 README "Make it yours"; D13 strict
Pages lookup; D14 Renovate commits one line.

Owner manual steps: `npx playwright install chromium firefox webkit` once (US7); Renovate app
(US9); after US7 the ruleset on `main` and auto-merge. Full list: plan section 7.

Prompt for the new session:
We continue vanilla-vite-template. Read docs/handoff.md and the plan
docs/plans/2026-12-07-starter-refresh-plan.md. I implement the next story (sdd-implementer).
