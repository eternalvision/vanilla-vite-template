# Handoff: starter refresh (2026-12-17)

State: F4, US5 (#15) done on `feature/15-sitemap-robots`, 4 local commits, not
pushed, `sdd-reviewer` not yet run. F1 spec v1.1 and F2 plan v0.3 approved 2026-12-07. US0, US1,
US6, US2, US3 and US4 (#14, PR #26) are in `main`.

Done: US5, tasks T5.1-T5.3. `conf/sitemap.js` (pure: `parseSiteUrl`, `buildSitemap`,
`addSitemapLine`, `sitemapUrl`, `entryNames`); `appMetaPlugin` validates `SITE_URL` only when the
command is `build`, and with it set emits `sitemap.xml` and a `robots.txt` (rules of
`public/robots.txt` plus the `Sitemap:` line; the emitted file replaces the copy, measured on
Vite 8.4.2). Empty or unset `SITE_URL` emits nothing. 175 tests. README, `docs/architecture.md`,
ADR-0020 (sitemap part, closes it).
US4 AC-06 (M3) on the deployed site: `/deep/er/nope.html` and `/nope` answer 404 with our 404
page (`noindex`); `/404.html` and `/` answer 200. The Pages API still says `custom_404=false`
(the plan expected true): not verified why, behaviour is correct.

Next: the owner's "push" for US5 and the PR (title only). Then US7 (browser tests); its first step
is to check the published `sitemap.xml` (URLs start with the Pages URL) and that `robots.txt` ends
with the `Sitemap:` line: that is the sitemap half of US6 AC-05. Pending: US6 AC-03 (first red run
on `main`).

Open questions: none.

Found, outside the task: issue #24 (throwing `renderContent` on a language switch), waits until
after the refresh.

Risks: a project site is not a host root, so crawlers miss its `Sitemap:` line (README: submit the URL); a tab open across a deploy asks for a vanished locale chunk (ADR-0016); `main` rules (D11)
bind the owner too; a fork without Pages gets a red `main` by design (D13). Full lists: spec
section 8, plan section 11.

Decisions (do not reopen; spec 2.1, plan 3): D1-D14 as in the plan; `SITE_URL` with a path, query
or fragment fails a build, empty counts as unset (plan 3.2).

Owner manual steps: `npx playwright install chromium firefox webkit` once (US7); Renovate app
(US9); after US7 the ruleset on `main` and auto-merge. Full list: plan section 7.

Prompt for the new session:
We continue vanilla-vite-template. Read docs/handoff.md and the plan
docs/plans/2026-12-07-starter-refresh-plan.md. I implement the next story (sdd-implementer).
