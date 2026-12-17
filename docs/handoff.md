# Handoff: starter refresh (2026-12-17)

State: F4, US2 (#12) done on `feature/12-shell-content-region`, local commits, not pushed. F1 spec
v1.1 and F2 plan v0.3 approved 2026-12-07. US0 (#6), US1 (#10, PR #21) and US6 (#11, PR #22,
merged 2026-12-17) are in `main`. F3 done: epic #9, stories #10-#19 (plan section 8).

Done: US2, tasks T2.1-T2.4. `layout` emits `<div data-region="content">`; `startApp` renders the
shell on start and on `languageChanged`, and `update()` replaces only the region; the language
buttons carry `data-focus-key`; ADR-0015, README, `docs/architecture.md` and the doc comments are
updated. Nine new tests (T2.1, AC-02 to AC-07, two guards). Evidence of US6 after the merge: run 50067820643 on
`main` has Node 24, Node 26, `gate` and Deploy green (AC-02 second half); the published home page
answers 200 with an absolute `og:image` (AC-05, home half).

Next: the owner's "push" for US2 and the PR (title only); then US3 (#13, branch
`feature/13-hashed-locale-chunks`). Pending: US6 AC-03 (read from the first red run on `main`, not
provoked); the sitemap half of US6 AC-05 waits for US5. T7.9 and US5 re-read the Deployment part of
the README.

Open questions: none.

Risks: `main` rules (D11) bind the owner too; three browser engines raise CI time and
flakiness; a fork without Pages gets a red `main` by design (D13). Full lists: spec section 8,
plan section 11.

Decisions (do not reopen; spec 2.1 and plan 3, ADR-0017 for D3 and D13, ADR-0015 for D1): D1 shell
and content region; D2 hashed locale chunks; D3 deploy is a gated job of `ci.yml`; D4 Renovate,
grouped; D5 Node floor 24.15.0; D6 Playwright in three engines; D7 local 404 like production; D8
rule file first; D9 coverage gaps then floors; D10 Renovate weekly, 3 days; D11 `gate` required on
`main`; D12 README "Make it yours"; D13 strict Pages lookup; D14 Renovate commits one line.

Owner manual steps: `npx playwright install chromium firefox webkit` once (US7); Renovate app
(US9); after US7 the ruleset on `main` and auto-merge. Full list: plan section 7.

Materials: spec and plan under `docs/plans/`, ADR-0015, ADR-0017.

Prompt for the new session:
We continue vanilla-vite-template. Read docs/handoff.md and the plan
docs/plans/2026-12-07-starter-refresh-plan.md. I implement the next story (sdd-implementer).
