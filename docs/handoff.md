# Handoff: starter refresh (2026-12-17)

State: F4, US6 (#11) done on `feature/11-gated-deploy`, PR #22 open, not merged. F1 spec v1.1 and F2
plan v0.3 approved 2026-12-07. US0 (#6) and US1 (#10, PR #21) are merged into `main`. F3 done: epic
#9, stories #10-#19 (plan section 8).

Done: US6, tasks T6.1-T6.3. `ci.yml` has `verify` (Node 24 + 26), `gate` and `deploy`;
`deploy.yml` is deleted; README, `docs/architecture.md`, `vite.config.js` comment and ADR-0017
updated. `sdd-reviewer` reviewed the workflow (two Minor findings, both fixed). Evidence runs on
the branch: PR run green with `deploy` skipped and `SITE_URL` empty; deliberate lint error gave red
`verify` legs and red `gate`; its revert green; `workflow_dispatch` on the branch ran `verify`
with `SITE_URL` set and skipped `deploy` (AC-02 first half, AC-04, AC-06, AC-09).

Next: the owner says "push" for the final state (a `--force-with-lease` push, because the two
evidence commits were dropped locally); the PR run on the new head must be green (`gate` success,
`Deploy` skipped) before the merge of PR #22; then US2 (#12), whose first step is the
after-the-merge check of US6 (plan section 4, rule 14): the run on `main` deploys only after both
`verify` legs; the published home page has absolute Open Graph URLs (AC-02 second half, AC-05).
AC-03 is read from the first red run on `main` and stays pending. The sitemap half of AC-05 waits
for US5. T7.9 and US5 re-read the Deployment part of the README (browser tests, sitemap).

Open questions: none.

Found, outside the task: `npm run format` also checks `.shuriken/memory/` and `.remember/`
(local, git-excluded), so a local `npm run check` fails on them; CI does not see them.

Risks: `main` rules (D11) bind the owner too; three browser engines raise CI time and
flakiness; a fork without Pages gets a red `main` by design (D13). Full lists: spec section 8,
plan section 11.

Decisions (do not reopen; spec 2.1 and plan 3, ADR-0017 for D3 and D13): D1 shell and content
region; D2 hashed locale chunks; D3 deploy is a gated job of `ci.yml`; D4 Renovate, grouped; D5
Node floor 24.15.0; D6 Playwright in three engines; D7 local 404 like production; D8 rule file
first; D9 coverage gaps then floors; D10 Renovate weekly, 3 days; D11 `gate` required on `main`;
D12 README "Make it yours"; D13 strict Pages lookup; D14 Renovate commits one line `chore: ...`.

Owner manual steps: `npx playwright install chromium firefox webkit` once (US7); Renovate app
(US9); after US7 the ruleset on `main` and auto-merge. Full list: plan section 7.

Materials: spec and plan under `docs/plans/`, ADR-0017, PR #22.

Prompt for the new session:
We continue vanilla-vite-template. Read docs/handoff.md and the plan
docs/plans/2026-12-07-starter-refresh-plan.md. I implement the next story (sdd-implementer).
