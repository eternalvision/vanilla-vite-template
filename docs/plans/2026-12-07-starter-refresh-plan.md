# Starter refresh - plan

| Field         | Value                                                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Version       | 0.3                                                                                                                                                                                   |
| Status        | approved by the owner on 2026-12-07 (v0.3)                                                                                                                                            |
| Date          | 2026-12-07                                                                                                                                                                            |
| Phase         | F2 plan (no code, no ADR, no issue, no commit in this phase)                                                                                                                          |
| Specification | [`2026-12-06-starter-refresh-spec.md`](2026-12-06-starter-refresh-spec.md) v1.1, approved by the owner on 2026-12-07                                                                  |
| Tracker       | GitHub Issues of `eternalvision/vanilla-vite-template`; US0 is issue #6; the epic and the ten story issues are proposed in F3                                                         |
| Covers        | US1-US10. US0 is done (issue #6, pull request #8; the specification is pull request #7)                                                                                               |
| Written by    | `sdd-architect` on Fable 5.2; reviewed by `sdd-reviewer` on Opus                                                                                                                      |
| Decisions     | D1-D11 and section 2.2 of the specification bind this plan and are not repeated; they become ADR-0015 to ADR-0022 in F4. D12-D14 were decided by the owner on this plan (section 3.1) |

Changelog:

- 0.1 (2026-12-07): first draft.
- 0.2 (2026-12-07): the owner's answers of 2026-12-07 recorded as decisions D12-D14 in section 3.1.
  Q1 is option A, Q2 is option A (strict), and the commits Renovate writes follow the owner's commit
  format (new). Criteria added by this plan: US6 AC-10, US9 AC-09, US10 AC-08. Section 10 has no
  open question left.
- 0.3 (2026-12-07): review findings applied (review by `sdd-reviewer`; the owner accepted every
  finding on 2026-12-07). Tasks renumbered: the three workflow tasks of US6 are one task T6.1 (the
  former T6.4 and T6.5 are T6.2 and T6.3); T7.1 is split into T7.1 and T7.2 (the former T7.2-T7.8
  are T7.3-T7.9). 52 tasks. New rules 13 (overlapping stories) and 14 (before and after the
  merge); rule 11 reworded. Section 4 is written as lists instead of tables. The plan itself is
  still a draft.
- 0.3 approved by the owner on 2026-12-07 (chat: "Approved").

The specification says why; this plan says what, in which order and how to verify. Requirement ids
(U01, R02 ...), acceptance criteria (AC-01 ...) and wireframe W01 are those of the specification.
The criteria are restated here in short form; the wording of the specification is the binding one.
Three criteria are added by this plan for D12-D14 and are marked as such.

Every statement about the repository, the installed packages, the npm registry and GitHub was
checked on 2026-12-07 (section 9 lists what and where). Anything that could not be checked is
marked **not verified** and collected in section 11.

## 1. Overview and order of delivery

Ten user stories, one branch and one pull request each, 52 tasks.

| Order | Story                               | Tasks | Estimate | Depends on              | Writes ADR                                | Risky task (review after it) |
| ----- | ----------------------------------- | ----- | -------- | ----------------------- | ----------------------------------------- | ---------------------------- |
| 1     | US1 Toolchain on the latest majors  | 9     | L        | -                       | ADR-0021, ADR-0022                        | -                            |
| 2     | US6 Deploy gated by CI              | 3     | M        | US1                     | ADR-0017                                  | T6.1                         |
| 3     | US2 Shell and content region        | 4     | M        | US1                     | ADR-0015                                  | -                            |
| 4     | US3 Locales as hashed imports       | 4     | M        | US1                     | ADR-0016                                  | -                            |
| 5     | US4 404 page                        | 5     | M        | US1, after US3          | ADR-0020 (404 part)                       | -                            |
| 6     | US5 Sitemap and robots.txt          | 3     | M        | US4                     | ADR-0020 (sitemap part)                   | -                            |
| 7     | US7 Browser smoke tests and axe     | 9     | L        | US2, US3, US4, US6      | ADR-0019 (browser part)                   | T7.7                         |
| 8     | US8 Coverage thresholds             | 5     | M        | US2, US3, US4, US5, US7 | ADR-0019 (coverage part)                  | -                            |
| 9     | US9 Renovate                        | 4     | S        | US6, US7                | ADR-0018                                  | T9.1                         |
| 10    | US10 Documentation consistency pass | 6     | M        | all                     | none (audits the eight, updates no older) | -                            |

**Why this order.** US1 goes first and alone, as the specification requires. US6 follows at once:
it is independent of the code stories, it is the risky one (permissions, deploy), and landing it
early means every later story is merged through the gated pipeline and the summary check, so the
pipeline is exercised by every later merge before Renovate relies on it. US2 to US5 then run in the
order that avoids conflicts in shared files. US7 needs the final pages. US8 measures final code.
US9 needs the whole gate. US10 is last.

**What can run in parallel.** After US1, the stories US6, US2 and US3 do not depend on each other.
US8 and US9 do not depend on each other. US4 is independent of US3 by the specification, but both
edit the locale files and `vite.config.js`, so the plan orders US4 after US3. "In parallel" means
order-independent: with one checkout and no git worktrees, two stories are never implemented at the
same moment in this repository. What may overlap is waiting: the pull request of one story can wait
for CI, review or the owner while the next independent story is implemented on its own branch from
`main`. Such stories still share files; rule 13 says how the second one lands.

**Sessions and models.**

- F4 (implementation) runs in a new session on Sonnet, with `sdd-implementer`. It starts by reading
  `docs/handoff.md` and this plan. It never runs in the session that wrote this plan.
- F5 (review) is done by `sdd-reviewer` (Opus), in a session or subagent that did not write the
  code: once at the end of the feature, and additionally after each risky task. Risky in this plan:
  T6.1 (CI permissions, the deploy job, the summary check), T7.7 (what the gate and the deploy
  wait for) and T9.1 (the rule that lets pull requests merge without a person). The classification
  of T7.7 and T9.1 is this plan's reading of the rule; the owner can strike it.
- The reviewer gets the task text and the diff range, not the implementer's assessment.

## 2. Common rules for every task

These are the repository rules an implementer cannot infer; every task follows them.

1. **Branch and pull request.** One story is one branch `feature/<issue>-<slug>` from `main` and one
   pull request into `main`. The issue numbers do not exist yet; they are written into section 8
   and into the story headers in F3. No git worktrees; commit before switching branches.
2. **Commits.** Conventional Commits in English, one lowercase subject line, no body, no AI
   attribution. One commit per task; in US1 one commit per package family. Commit, push and open a
   pull request only when the owner asks. A pull request has a title and an empty description
   unless the owner asks for one; evidence that a criterion asks to be "recorded in the pull
   request" is given to the owner in the report of the story and posted only on his word.
3. **Gate before a commit.** `npm run check` and `npm run build` pass (from US8 on, `check` contains
   the build; from US7 on, also `npm run test:e2e` when the task touches pages, templates, styles,
   the Playwright setup or `conf/`). Test output is kept quiet (`npx vitest run --reporter=dot`).
4. **Tests first** where a test can be written before the change; the tasks say where. "Verified"
   needs evidence: a test that fails without the change, a command output, or a CI run.
5. **Each story ships its own tests, its ADR and the documentation it makes untrue** (X03). An ADR
   follows the existing files: Status, Context, Decision, Alternatives considered, Consequences,
   Trade-offs, and it names what it amends. ADR-0001 to ADR-0014 are never edited. ADR-0019 and
   ADR-0020 are each created by one story and completed by another story of this refresh; once the
   completing story is merged they are closed like any other ADR.
6. **Dependencies** (X02). Runtime: `i18next` and `i18next-browser-languagedetector` only. New
   devDependencies: `@playwright/test` and `@axe-core/playwright` only. Anything else is a decision
   the plan does not contain: stop and ask.
7. **Nothing writes into tracked files** during `build`, `test` or `check` (X04, ADR-0006). Scratch
   files of a demonstration are removed in the same task and `git status` is clean afterwards.
8. **No secret, token or personal data** in the repository, in an issue or in a pull request (X05).
9. **Servers and processes.** Ports 9999 (dev) and 8888 (preview) belong to the owner; a task never
   starts, stops or attaches to a server on them. A server a task starts uses another port with
   `--strictPort` and is stopped by its PID.
10. **Stop and ask the owner instead of choosing** when a task needs something this plan does not
    decide: a new dependency, a changed interface or data shape, a scope change, a contradiction in
    the specification, or an assertion that can only pass when loosened.
11. **End of a story.** Report which criterion is verified and how; update `docs/handoff.md` (at
    most 3 kB) in the last commit of the story; work noticed outside the task is listed as "Found,
    outside the task", not done. A deviation that is an implementation detail inside this plan (a
    name, a file placement, a mechanism the task leaves open) goes into the report of the story.
    Anything on the list of rule 10 is not a deviation to record afterwards: stop and ask. An ADR
    records a decision; it is not a log of deviations.
12. **Node.** Every F4 session runs on Node 24 (manual step M1). The numbers of U01 are those of
    2026-12-07; the binding source on the day of the work is `npm outdated`.
13. **Overlapping stories.** Stories implemented while another one is still unmerged (the pairs
    among US6, US2 and US3, and the pair US8 and US9) share `README.md`, `docs/architecture.md`,
    `vite.config.js` and `docs/handoff.md`. The story that lands second rebases onto `main` before
    its pull request is opened, or before it is merged if it was already open. No merge commits. A
    rebased branch that was already pushed is pushed with `--force-with-lease`, and only on the
    owner's word. Conflicts in the README and in the handoff are expected and are resolved in the
    rebase; `docs/handoff.md` is written as the last commit, after the rebase.
14. **Before and after the merge.** Everything that can be verified before the merge is verified
    inside the story, on its branch and its pull request. What can only be seen after the merge
    (the run on `main`, the published site, a manual step of the owner that follows the merge, the
    first Renovate pull request) is listed in the story under "After the merge". It does not keep
    the story open: the next story in the order of section 1 makes the observation as its first
    step and records the result in its own report and handoff. What is still pending when US10
    starts is taken up in T10.6; what is pending after that stays in the handoff of F6.

## 3. Decisions

### 3.1 Decided by the owner on this plan

D1-D11 are the specification's. D12 and D13 are the owner's answers to the two questions of version
0.1 of this plan; D14 is new. All three were given on 2026-12-07 and relayed by the coordinating
session.

| Id  | Date       | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Alternatives considered                                                                                                                                                                                                                                                                                                                                                                                            | Delivered in                            |
| --- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| D12 | 2026-12-07 | **What a project created from the template inherits: document it** (Q1, option A). "Make it yours" in the README gains one step: delete `docs/plans/`, reset `docs/handoff.md`, review `CLAUDE.md`. `CLAUDE.md` is written so that every line stays true in a new project, and `docs/handoff.md` opens by saying that it is the template's own.                                                                                                                                                                                                                      | A plus a reset script (new code that deletes files, a story of its own); keeping the process documents off `main` (breaks the rule that specifications, plans and handoffs live in the repository); `export-ignore` in `.gitattributes` (covers archive downloads only; whether "Use this template" honours it was not verified); leaving everything as it is (the template's handoff ships to every new project). | US10: T10.6, AC-08                      |
| D13 | 2026-12-07 | **A repository without GitHub Pages: strict** (Q2, option A). The Pages lookup in `verify` may not fail quietly: where Pages is not enabled, the Node 26 leg and with it `gate` are red on `main` and on manual runs. The README names the two exits: enable Pages, or delete the `deploy` job and the Pages lookup step. The upload of the Pages artifact stays in both cases: `e2e` downloads it and it needs no Pages. With the lookup step gone the build receives an empty `SITE_URL`, which counts as unset (section 3.2). Pull requests never run the lookup. | Tolerant: the lookup may fail, `verify` goes on without `SITE_URL` and `deploy` fails later (a passing API failure would publish one build with relative Open Graph URLs and no sitemap); a switch: the Pages steps run only when a repository variable says so (one more manual step and concept, and a deploy that silently does not happen when the variable is forgotten).                                     | US6: T6.1, T6.3, AC-10; re-read in T7.9 |
| D14 | 2026-12-07 | **Commits written by Renovate follow the owner's commit format**: a single-line Conventional Commit subject, lowercase, no scope, no body, for example `chore: update vitest to v5`.                                                                                                                                                                                                                                                                                                                                                                                 | The subjects of the recommended preset (`chore(deps): ...`, `fix(deps): ...`), which carry a scope; treating the bot's commits as outside the commit rule (the note of version 0.1).                                                                                                                                                                                                                               | US9: T9.1, T9.2, T9.4, AC-09            |

Records: D13 goes into ADR-0017 and D14 into ADR-0018. D12 gets no ADR, like D8 of the
specification: the README step and the rule file it shapes are the record.

One reading inside D14 is this plan's and can be objected to: **every Renovate commit uses the type
`chore`**, also for a runtime dependency, where the recommended preset would write `fix`. One type
everywhere matches the owner's example and needs no rule about which dependency is which.

### 3.2 Settled in this plan

The specification leaves five items to the plan (its sections 7.1 and 10): P05 with the
permissions of `configure-pages` and its behaviour on fork pull requests, the build shared by `e2e`
and `deploy`, the kind of rule on `main`, the placement of S11, and the name of the content-region
marker. They are settled here, together with two names that follow from them (the summary check,
the port and folder of the browser tests); the owner can object before approving. The two questions
this raised are answered: D12 and D13 above.

| Item                                                      | Choice                                                                                                                                                                                                                                                                                                                                                   | Alternatives considered                                                                                                                                                                                                            | Why                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P05 and `actions/configure-pages`                         | The workflow default stays `contents: read`. The `verify` job declares `contents: read` and `pages: read`. `deploy` declares `pages: write` and `id-token: write` and nothing else. The summary check declares no permission. The `configure-pages` step runs only on the Node 26 leg and only when the event is not `pull_request`.                     | A separate job that only looks the origin up (keeps `verify` at `contents: read`, costs a job start on every run and a dependency of `verify`); composing the origin from the owner name (wrong for a custom domain).              | Read in the source of `configure-pages` v6.0.0: with the default `enablement: false` its only API call is `GET /repos/{owner}/{repo}/pages`, which GitHub's permission reference lists under Pages, read. `pages: read` exposes the Pages settings of the repository and nothing else. Permissions are per job, so the Node 24 leg holds it too and never uses it.                                       |
| Fork pull requests                                        | No pull request, from a fork or not, calls the Pages API: the step is skipped for the event, the build runs with `SITE_URL` unset, `deploy` is skipped.                                                                                                                                                                                                  | Looking the origin up on pull requests too.                                                                                                                                                                                        | GitHub's documentation: `permissions` can add read access for forked repositories and normally cannot grant write. `pages: read` on `verify` is therefore harmless on a fork pull request, and the answer to "can it run on a fork" stops mattering, as section 2.2 of the specification intended.                                                                                                       |
| Build shared by `e2e` and `deploy`                        | One upload. The Node 26 leg of `verify` uploads `dist/` once with `actions/upload-pages-artifact` (artifact `github-pages`, kept 7 days as today's `dist` artifact). `e2e` downloads that artifact and unpacks its tar into `dist/`; `deploy` hands the same artifact to `actions/deploy-pages`. The plain `dist` upload of today's `ci.yml` is removed. | Two uploads of the same directory: a plain `dist` artifact for `e2e` and the Pages artifact for `deploy` (no unpack step, no knowledge of the Pages artifact layout, but two artifacts that are equal only by construction).       | The tested bytes are the published bytes, literally. Read in `upload-pages-artifact` v5.0.0: the artifact is one file `artifact.tar` made from the directory, uploaded through `upload-artifact` v7. If a later major changes that layout, `e2e` fails and blocks the deploy, which is the safe side. Hidden files are left out of the tar; `dist/` has none.                                            |
| Rule on `main` (D11, manual step M4)                      | A repository ruleset, not a classic branch protection rule. Target: the default branch. One rule: required status checks, with the single check `gate`, "require branches to be up to date" off. Bypass list empty. Parameters in section 7.                                                                                                             | A classic branch protection rule with "Require status checks" and "Do not allow bypassing"; both at once (they layer, the stricter wins).                                                                                          | Verified today: the repository has no ruleset and no classic rule, so nothing is migrated. Rulesets are available for public repositories on the free plan, are readable by anyone with read access, can be switched off without being deleted, and can be created with one API call from JSON that the README can carry for forks. An empty bypass list binds the owner too, which is what D11 accepts. |
| Summary check name                                        | Job id `gate`, check name `gate`.                                                                                                                                                                                                                                                                                                                        | `ci`, `CI gate`, `all-checks`.                                                                                                                                                                                                     | The required check is selected by this name in M4; one lowercase word equal to the job id leaves nothing to mistype, and it is the word the project rule file already uses for `npm run check`.                                                                                                                                                                                                          |
| S11 placement                                             | Beside the plugin: a new module `conf/sitemap.js` with the pure functions (validating `SITE_URL`, building the sitemap, adding the `Sitemap:` line). `conf/appMetaPlugin.js` stays the only reader of `SITE_URL` and wires them into the build.                                                                                                          | Inside `conf/appMetaPlugin.js`; a second plugin `conf/sitemapPlugin.js` (two readers of `SITE_URL`).                                                                                                                               | The repository already splits pure logic from wiring (`conf/appMeta.js` and `conf/appMetaPlugin.js`); pure functions in their own module are tested without Vite, and US8's 80 % target for the plugin file is not blurred by them.                                                                                                                                                                      |
| Content-region marker (7.1)                               | `data-region="content"` on a `<div>` that `layout` emits between header and footer. The page's own `<main>` stays inside the page template, as today.                                                                                                                                                                                                    | `id="content"` (a global id that page content can collide with); a bare `data-content`; `layout` emitting `<main data-region="content">` (moves `<main>` and its page-specific classes out of every page template and the README). | The code hooks behaviour through data attributes (`data-language`, `data-field`, `data-action`, `data-focus-key`), and "region" is the word ADR-0011 and `renderInto` already use. Keeping `<main>` in the page keeps X01, the README procedure for a new page and the existing tests untouched.                                                                                                         |
| Browser-test port and folder (2.2 leaves the number open) | Port 7777 with `--strictPort`, never reusing a running server. Tests in `e2e/*.spec.js`.                                                                                                                                                                                                                                                                 | Vite's default preview port 4173 (often taken by another project); tests under `tests/` (Vitest collects that folder).                                                                                                             | Distinct from 9999 and 8888; a taken port fails the run instead of attaching to a foreign server. `*.spec.js` outside `tests/` keeps Vitest and Playwright from collecting each other's files.                                                                                                                                                                                                           |

Three smaller readings of the specification, stated so they can be objected to:

- **An empty `SITE_URL` counts as unset.** On pull requests CI passes the variable as an empty
  string (the lookup step is skipped), so S08 has to hold for `SITE_URL=` as well as for no
  variable.
- **`SITE_URL` with a path, a query or a fragment fails the build**, like a missing scheme does.
  S10 asks for "an absolute `http` or `https` origin; anything else fails". Trailing slashes are
  stripped first (US5 AC-04). The check throws only when Vite runs a build, so `npm test` and
  `npm run dev` are not affected by a malformed value.
- **Page entry modules are excluded from unit coverage by discovery, not by a list** (T11). The
  exclusion is derived from the `<script type="module">` of every root `*.html`. With a hand-kept
  list, adding a page by the README procedure would put a new untested entry file under the
  thresholds and could fail `npm run check`.

## 4. Stories

Each story lists its tasks in order. "Tests first" names the test written, and seen failing, before
the change. "Done when" is the check that closes the task. Every criterion names its task and its
verification. "After the merge" lists what rule 14 hands to the next story.

### US1 - Toolchain on the latest majors

As a developer starting a project from the template, I want every dependency on its latest major
and the build config free of deprecated options, so that I do not begin with an upgrade backlog.

- Issue `#TBD` (F3). Branch `feature/<issue>-toolchain-latest-majors`. Estimate L.
- Depends on: manual steps M0 and M1.
- Requirements: U01, U02, U03, U04, U05, U13; section 7.3 of the specification. No screen.
- ADR: ADR-0021 Rolldown-native build options; ADR-0022 Supported Node versions.
- Affected: `package.json`, `package-lock.json`, `.npmrc` (new), `.nvmrc`, `.gitignore`,
  `eslint.config.js`, `vite.config.js`, `vitest.config.js`, `conf/chunkSplitter.js`,
  `.github/workflows/ci.yml`, `tests/*`, `README.md`, `docs/architecture.md`, `CLAUDE.md`.
- After the merge: nothing.

Tasks:

- **T1.1 Baseline and `.gitignore`** (U05). Record the baseline before any change: the build
  listing with hashes stripped, the coverage summary, `npm outdated`. Then repair `.gitignore`:
  `.envcoverage` becomes `.env` and `coverage`, add `.vitest/`; add `.vitest/**` to the ESLint
  ignores. Tests first: `git check-ignore .env coverage/x .vitest/x` prints nothing today. Done
  when: the same command prints the three paths.
- **T1.2 Node policy** (U03, U13). `engines.node` `>=24.15.0`; `.nvmrc` `24`; new `.npmrc` with
  `engine-strict=true`; the `ci.yml` matrix `[24, 26]` and its comment; the Node sentence and the
  tree comment of the README; the risk row of `docs/architecture.md`. In `CLAUDE.md`: the Node
  line loses its "until US1 is merged" clause, and the ADR rule is made precise: "older ADR files
  stay untouched" means ADR-0001 to ADR-0014 and any ADR of this refresh once the story that
  completes it is merged; ADR-0019 and ADR-0020 are completed across two stories (section 2.3 of
  the specification). Write ADR-0022. Done when: `engines`, `.nvmrc`, the matrix, the workflow
  comment and the README name the same versions; `npm ci` passes on Node 24.
- **T1.3 Minor and patch upgrades** (U01), one commit per family: Vite; ESLint and `@eslint/js`;
  Tailwind and `@tailwindcss/vite`; Prettier, lint-staged, globals, `@types/node`,
  `rollup-plugin-visualizer`, `eslint-config-prettier`. A Prettier upgrade that reformats files
  carries the reformat in its own commit. Tests first: the existing suite is the test. Done when:
  `npm run check` and `npm run build` pass after each family.
- **T1.4 Rolldown-native options** (U02). `build.rolldownOptions` and `output.codeSplitting`
  replace `rollupOptions` and `manualChunks`; the helper in `conf/chunkSplitter.js` keeps naming
  one `vendor` chunk. Write ADR-0021. Tests first: adjust `tests/build-helpers.test.js` if the
  helper's return contract changes (the group name function returns a string or `null`). Done
  when: `git grep -nE "rollupOptions|manualChunks|advancedChunks" -- vite.config.js conf` is
  empty; the build listing equals the baseline: one `js/vendor-*.js`, the same page chunks.
- **T1.5 Vitest family to 5** (`vitest`, `@vitest/coverage-v8`, `@vitest/ui`) and what section 7.3
  lists: `clearMocks` now on by default (one spy in `tests/page.test.js`), coverage `include` and
  `exclude` relative to the project root, artifacts in `.vitest/`, the README line for
  `npm run test:ui`. Tests first: the existing suite. Done when: `npm run test:coverage` passes,
  lists the same files as the baseline, and leaves `git status` clean.
- **T1.6 jsdom to 31.** Adapt the mechanics of the focus and caret tests if jsdom's asynchronous
  focus change requires it; no assertion is removed or loosened. If an assertion cannot be kept,
  stop and ask. Tests first: the existing focus and caret tests in `tests/dom.test.js` and
  `tests/page.test.js`. Done when: `npm test` passes; the test diff shows no removed or weakened
  `expect`.
- **T1.7 i18next to 27** and `i18next-browser-languagedetector` to its latest;
  `i18next-http-backend` to its latest too (4.1.2 today; it is outdated, U01 says every
  dependency, and US3 removes it). Fix type errors from i18next 27's stricter types without
  casting them away. Tests first: `tests/i18n.test.js`, `tests/page.test.js`. Done when:
  `npm run check` and `npm run build` pass.
- **T1.8 Close-out.** `npm outdated` is empty; the stack table and the Testing part of the README
  and the toolchain risk row of `docs/architecture.md` name what is installed. Done when:
  `npm outdated` prints nothing; `npm run check` passes.
- **T1.9 Floor evidence.** `npm ci` on Node 24.15.0 exactly and on a Node 22, each in a subshell
  of the version manager (`nvm exec`), never changing the owner's default; `node_modules` is
  reinstalled on Node 24 afterwards. Then the pull request run on both legs. Done when: 24.15.0
  exits 0; Node 22 exits non-zero with `EBADENGINE` and the range `>=24.15.0`; both `verify` legs
  are green.

Acceptance criteria:

- AC-01: `npm outdated` reports nothing on the day the pull request is opened. Tasks T1.3,
  T1.5-T1.8. Verify: `npm outdated`.
- AC-02: `npm run check` and `npm run build` pass on Node 24 and on Node 26. Task T1.9. Verify:
  the `verify` run of the pull request, both legs.
- AC-03: no deprecated build option remains; one `js/vendor-*.js`; the same page chunks. Task
  T1.4. Verify: the `git grep` of T1.4; baseline listing against the new listing;
  `tests/build-helpers.test.js`.
- AC-04 (edge): `npm ci` succeeds on Node 24.15.0 exactly with `engine-strict` on; the five places
  agree with D5. Tasks T1.2, T1.9. Verify: `nvm exec 24.15.0 npm ci`; read `engines`, `.nvmrc`,
  the matrix, the workflow comment, the README.
- AC-05 (edge): the focus and caret tests pass under jsdom 31 with no assertion removed or
  loosened. Task T1.6. Verify: `npm test`; review of the test diff.
- AC-06 (error): `.env`, `coverage/` and `.vitest/` are ignored; a coverage run leaves the tree
  clean. Tasks T1.1, T1.5. Verify: `git check-ignore .env coverage/x .vitest/x`;
  `npm run test:coverage && git status --short`.
- AC-07 (error): on Node 22 a plain `npm ci` stops with `EBADENGINE` and names `>=24.15.0`. Tasks
  T1.2, T1.9. Verify: `nvm exec 22 npm ci`; exit code and output.

### US6 - Deploy gated by CI

As the owner, I want the site published only from a commit that passed the whole gate, built once.

- Issue `#TBD` (F3). Branch `feature/<issue>-gated-deploy`. Estimate M.
- Depends on: US1.
- Requirements: P01-P07; D3, D11, D13; the job layout of section 2.2 of the specification. No
  screen.
- ADR: ADR-0017 Deploy is a gated job of CI.
- Affected: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml` (deleted), `vite.config.js`
  (one comment), `README.md`, `docs/architecture.md`.
- After the merge (first step of US2): the run on `main` shows `deploy` starting only after every
  `verify` leg succeeded, and the site updates (second half of AC-02); the published home page
  carries absolute Open Graph image URLs (AC-05). The sitemap half of AC-05 is seen after US5 is
  merged (first step of US7). AC-03 is read from the first red run on `main`, whenever it happens,
  and until then stays in the handoff as pending.

The workflow after this story (US7 adds `e2e`):

- **`verify`**: every event; matrix Node 24 and 26, `fail-fast: false`; permissions
  `contents: read` and `pages: read`. Install, lint, format check, type check, meta sync check,
  tests with coverage. Node 24 leg: build at the root. Node 26 leg: read the Pages origin (not on
  `pull_request`; a failed lookup fails the leg, D13), build with `BASE_PATH` set to
  `${{ github.event.repository.name }}` and `SITE_URL` set to the origin, upload the Pages
  artifact.
- **`gate`**: needs `verify`; runs always, also after a failure or a cancellation; no permission.
  Fails unless the result of every needed job is exactly `success`.
- **`deploy`**: needs `verify`; only on a push to `main` or a `workflow_dispatch` on `main`;
  permissions `pages: write` and `id-token: write`. Only `actions/deploy-pages`: no checkout, no
  install, no build. Concurrency group `pages`, never cancelled. Environment `github-pages`.
- Workflow-level concurrency keeps its group per ref and cancels a run in progress only when the
  event is `pull_request` (P04).

Tasks:

- **T6.1 The workflow** (risky; one review by `sdd-reviewer` after it). In one task, because the
  three jobs only make sense together: `verify` with every action on the major of P06, its job
  permissions, the Pages origin step with its two conditions and nothing that lets it fail
  quietly (D13: no `continue-on-error`, no variable switch), the two build variants,
  `actions/upload-pages-artifact` on the Node 26 leg, the plain `dist` upload removed, workflow
  concurrency per P04; the `gate` job (P07); the `deploy` job (P01, P02, P04, P05); the deletion
  of `deploy.yml`. Done when: `npm run format` passes on the file;
  `git ls-files .github/workflows` lists `ci.yml` only; the review against P01-P07, D13 and
  section 3.2 has no open "Agree" finding.
- **T6.2 Evidence runs before the merge**, each on the owner's word: the pull request run; one
  commit with a deliberate lint error and its revert; one `workflow_dispatch` on the story branch.
  Done when: the runs show what the first half of AC-02 and AC-04, AC-06 and AC-09 ask for.
- **T6.3 Documentation and ADR-0017.** The Deployment part and the project tree of the README:
  the deploy is a job of `ci.yml`; the two exits for a repository without Pages (D13): enable
  Pages, or delete the `deploy` job and the Pages lookup step. The paragraph says that the upload
  of the Pages artifact stays (the browser tests of US7 download it; it needs no Pages) and that
  without the lookup the build gets an empty `SITE_URL`, which counts as unset. The comment in
  `vite.config.js` that names "the deploy workflow"; the crawler row of `docs/architecture.md`.
  ADR-0017 records D3, D13 with the same two exits, the job layout, the permissions and the
  artifact choice of section 3.2. Done when:
  `git grep -n "deploy.yml" -- README.md docs/architecture.md vite.config.js` is empty;
  `npm run check` passes.

Acceptance criteria:

- AC-01: `deploy.yml` is gone; `ci.yml` defines `verify` and `deploy`; `deploy` needs `verify`.
  Task T6.1. Verify: read the workflow; the graph of a run.
- AC-02: `deploy` is skipped on a pull request and starts on `main` only after every `verify` leg
  succeeded. Task T6.2 for the pull request half; the `main` half after the merge (rule 14).
  Verify: the two runs of the story's own pull request and merge.
- AC-03 (error): a failed `verify` leg on `main` means no deploy; the site stays as it was. Task
  T6.1. Verify: `needs` in the workflow; the graph of the first red run on `main`, not provoked.
- AC-04: `deploy` has no checkout, install or build; the run shows one build of the published
  `dist/`. Tasks T6.1, T6.2. Verify: read the workflow and the run log.
- AC-05: the published site carries absolute Open Graph image URLs (and a sitemap once US5 is
  merged). After the merge (rule 14). Verify: `curl` the deployed home page after the run on
  `main`; the sitemap after US5.
- AC-06 (edge): a `workflow_dispatch` on another branch runs `verify` and skips `deploy`. Task
  T6.2. Verify: the `if:` of `deploy`; one dispatch on the story branch.
- AC-07 (edge): a second push to `main` does not cancel a running deploy. Task T6.1. Verify:
  inspection of both concurrency blocks.
- AC-08: only `deploy` holds `pages: write` and `id-token: write`; every action is at the major of
  P06. Task T6.1. Verify: read the workflow; `git grep -n "uses:" .github/workflows/ci.yml`.
- AC-09 (error): with one `verify` leg failing, `gate` is red, not skipped and not green. Tasks
  T6.1, T6.2. Verify: the run of the deliberate lint error.
- AC-10 (error), added by this plan for D13: where the Pages lookup fails, the Node 26 leg and
  `gate` fail; nothing lets the lookup fail quietly; the README names the two exits and keeps the
  artifact upload. Tasks T6.1, T6.3. Verify:
  `git grep -n "continue-on-error" -- .github/workflows/ci.yml` is empty; read the lookup step and
  the Deployment part of the README. Not provoked here, where Pages is enabled.

Notes: the story cannot be verified without pushing; T6.2 says which pushes. US6 is merged before
US4, so the first deploy that contains a `404.html` comes from the merged workflow (manual step
M3).

### US2 - Shell and content region

As a developer, I want `update()` to replace only my page's content, so that the code does what
`src/lib/dom.js` says and a state change never disturbs the header or footer.

- Issue `#TBD` (F3). Branch `feature/<issue>-shell-content-region`. Estimate M.
- Depends on: US1. Starts with the observations US6 handed over (rule 14).
- Requirements: R01-R05, X01; D1. No screen.
- ADR: ADR-0015 Shell and content region.
- Affected: `src/bootstrap.js`, `src/templates/index.js`, `src/templates/nav.js`, `src/lib/dom.js`
  (comments), `src/main.js` (comment), `tests/page.test.js`, `tests/templates.test.js`,
  `README.md`, `docs/architecture.md`.
- After the merge: nothing.

Tasks:

- **T2.1 The region in `layout`.** `layout` emits `<div data-region="content">` between header and
  footer, around the given content. Tests first, in `tests/templates.test.js`: exactly one
  `[data-region="content"]`, after `<header`, before `<footer`, holding the content. Done when:
  the new test and the existing layout tests pass.
- **T2.2 `startApp`** (R01-R03). The shell render sets `<html lang>` and the title and runs on
  start and on `languageChanged`; `update()` renders the page content first and then replaces
  only the region, through `renderInto` and `withPreservedView`; listeners stay delegated on
  `root`; the signature is unchanged (X01). Tests first, in `tests/page.test.js`: AC-02 (header
  and footer are the same nodes, `toBe`), AC-04 (a focused language button is still the active
  node), AC-07 (a throwing `renderContent` propagates and `root.innerHTML` is unchanged). Done
  when: the three new tests and every existing test pass; `npm run typecheck` passes; no call to
  `startApp` changed.
- **T2.3 Language buttons keep focus** (R04). `data-focus-key` per language in
  `src/templates/nav.js`. Tests first, in `tests/page.test.js`, with a second language seeded
  through `addResourceBundle` (no network): AC-03, AC-05, AC-06. Done when: the three new tests
  pass; the language is reset after each test.
- **T2.4 Comments, documentation and ADR-0015** (R05, X03). The doc comments of `src/lib/dom.js`,
  `src/bootstrap.js`, `src/main.js`; "State and updates" and the Updates row of the README; the
  runtime paragraph and both `withPreservedFocus` mentions of `docs/architecture.md`. Done when:
  `git grep -n withPreservedFocus -- README.md docs/architecture.md src` is empty;
  `npm run check` passes.

Acceptance criteria:

- AC-01: existing calls and existing tests work without changing a call to `startApp`. Task T2.2.
  Verify: `npm run typecheck`; `npm test`; `git diff main -- src/main.js src/about.js` shows
  comments only.
- AC-02: after `update()`, header and footer are the same nodes and the content shows the new
  state. Task T2.2. Verify: unit test with `toBe`.
- AC-03: after a language change everything is in the new language; `<html lang>`, title and
  `aria-current` follow. Task T2.3. Verify: unit test with a second language.
- AC-04 (edge): with a language button focused, `update()` leaves `document.activeElement` on that
  same node. Task T2.2. Verify: unit test.
- AC-05 (edge): a language change while a `data-focus-key` field is focused keeps focus and caret.
  Task T2.3. Verify: unit test.
- AC-06 (edge): activating a focused language button leaves focus on the button of the new
  language. Task T2.3. Verify: unit test; repeated in three engines by US7 AC-03.
- AC-07 (error): a throwing `renderContent` propagates and leaves shell and content as they were;
  a missing `#app` still throws. Task T2.2. Verify: unit test; the existing "refuses to start
  without a mount point" test.

### US3 - Locales as hashed dynamic imports

As a visitor, I want my language to arrive as a cacheable hashed file, and as a developer I want one
fewer dependency and no second copy of the fallback locale in the output.

- Issue `#TBD` (F3). Branch `feature/<issue>-hashed-locale-chunks`. Estimate M.
- Depends on: US1.
- Requirements: I01-I07, X02; D2. No screen.
- ADR: ADR-0016 Locales as hashed dynamic imports.
- Affected: `src/i18n.js`, `src/locales/**` (moved from `public/locales/**`),
  `conf/chunkSplitter.js`, `vite.config.js`, `package.json`, `package-lock.json`,
  `tests/i18n.test.js`, `tests/locales.test.js`, `tests/build-helpers.test.js`, `README.md`,
  `docs/architecture.md`.
- After the merge: nothing.

Tasks:

- **T3.1 `createI18n({ loaders })`** (I03, I05). `src/i18n.js` exports a factory that receives the
  loader map and returns the configured i18next instance; inside it the backend object declares
  `callbackApi: false` and its `read(language, namespace)` returns a promise; a failed load is
  reported once to the console and handed to i18next as an error. The factory is exported and not
  yet used by the module itself. Tests first, in `tests/i18n.test.js`, with fake loaders: a load
  resolves; a rejecting loader does not throw, raises no unhandled rejection, leaves fallback
  text, logs once (AC-06); `?lng=de` resolves to the fallback with no loader called and `uk-UA`
  resolves to `uk` (AC-07); with `debug: true` no deprecation is logged (AC-10). Done when: the
  new tests pass.
- **T3.2 The switch** (I01-I03, I06, I07). `git mv public/locales src/locales`; the fallback as a
  static import; the other languages through `import.meta.glob` with the fallback left out of the
  glob; the module's own instance is `createI18n` called with that glob, so the code under test in
  T3.1 is the code that ships; `i18next-http-backend`, its import and `backend.loadPath` removed;
  the `escapeValue` comment and the file header corrected; `tests/locales.test.js` reads
  `src/locales/`. Tests first, in `tests/i18n.test.js`: on the module's instance,
  `changeLanguage('uk')` returns the value written in `src/locales/uk/common.json` (AC-04); a
  translation containing markup reaches the DOM as text (AC-09). Done when: the tests pass;
  `npm ls i18next-http-backend` is empty; `public/locales/` does not exist; a build has no
  `dist/locales/`; `grep -l "framework tax" dist/js/*` names one file.
- **T3.3 Locale chunk names** (I04). A pure naming helper in `conf/` that gives a non-fallback
  locale module the name `locale-<lng>-<ns>` and leaves every other module, the fallback
  included, alone; wired into `vite.config.js`. Then the two demonstrations: a one-string edit in
  `uk` and its revert (AC-05); one key removed from one locale and its revert (AC-08). Tests
  first, in `tests/build-helpers.test.js`: the helper names `src/locales/uk/common.json`, and
  returns `null` for the fallback locale, for `src/` modules and for `node_modules`. Done when:
  the build lists `js/locale-uk-common-<hash>.js` and `js/locale-ru-common-<hash>.js`; around the
  edit the `vendor` and `ru` file names are unchanged; `tests/locales.test.js` named the removed
  key; `git status` is clean.
- **T3.4 Documentation and ADR-0016.** "Internationalisation", "Make it yours", the project tree
  and the i18n row of the README (paths, two i18next packages, adding and removing a language,
  the vendor numbers this story changes); the runtime diagram, the "locale file 404s" row and
  both "`textContent` for translations" statements of `docs/architecture.md`. ADR-0016 names the
  stale-chunk risk and the break for forks that fetched `/locales/...`. Done when:
  `git grep -il i18next-http-backend -- . ':!docs/adr' ':!docs/plans'` is empty;
  `git grep -n "public/locales" -- README.md docs/architecture.md src tests` is empty;
  `npm run check` passes.

Acceptance criteria:

- AC-01: `i18next-http-backend` is absent from `package.json`, the lockfile, the source and the
  current docs. Tasks T3.2, T3.4. Verify: `npm ls i18next-http-backend`; the `git grep` of T3.4.
- AC-02: `public/locales/` does not exist; a build emits no `dist/locales/`. Task T3.2. Verify:
  `ls public dist`.
- AC-03: synchronous init; fallback keys need no dynamic import; fallback strings are in exactly
  one emitted file. Task T3.2. Verify: the existing `tests/i18n.test.js`;
  `grep -l "framework tax" dist/js/*`.
- AC-04: `changeLanguage('uk')` loads `uk`; `t()` returns the value of
  `src/locales/uk/common.json`. Task T3.2. Verify: unit test.
- AC-05: one hashed chunk per non-fallback language with the code in its name; a one-string edit
  leaves the others. Task T3.3. Verify: build listing; two builds around the edit, file names
  compared.
- AC-06 (error): a rejecting loader: no throw, no unhandled rejection, fallback text, one log
  line. Task T3.1. Verify: unit test through `createI18n`; repeated in three engines by US7 AC-06.
- AC-07 (edge): `?lng=de` resolves to the fallback with no import attempted; `uk-UA` resolves to
  `uk`. Task T3.1. Verify: unit test through `createI18n` with loaders that record their calls.
- AC-08 (edge): removing one key from one locale fails `tests/locales.test.js`, which names the
  key. Task T3.3. Verify: demonstrated once, then reverted; the output goes into the report of
  the story.
- AC-09: the comment matches I07; a translation containing markup reaches the DOM as text. Task
  T3.2. Verify: review; unit test with a value such as `<img src=x onerror=...>`.
- AC-10 (edge): with `debug: true`, initialisation logs no deprecation about the backend's calling
  convention. Task T3.1. Verify: unit test capturing the logger.

Notes: i18next itself is already on 27 after US1 (T1.7); the "upgrade to 27" half of I01 is
delivered there. How the chunk name is applied (a `codeSplitting` group with a name function, or a
`chunkFileNames` function) is the implementer's choice; the emitted name is the requirement. The
fallback locale must not receive a chunk of its own: it stays inside the bundle (ADR-0012).

### US4 - 404 page

As a visitor who follows a dead link, I want a page that says so, in my language, with a way home;
as a developer, I want my local servers to treat a dead link the way the host will.

- Issue `#TBD` (F3). Branch `feature/<issue>-404-page`. Estimate M.
- Depends on: US1; ordered after US3 (shared locale files and `vite.config.js`).
- Requirements: S01-S05, S12-S14; D7. Wireframe W01 (section 6 of the specification).
- ADR: ADR-0020 404 page, sitemap, generated robots.txt - created here with the 404 part.
- Affected: `404.html` (new), its entry module and template under `src/` (new),
  `src/templates/index.js`, `src/locales/*/common.json`, `conf/notFound.js` and
  `conf/notFoundPlugin.js` (new), `conf/index.js`, `vite.config.js`, `tests/*`, `README.md`,
  `docs/architecture.md`.
- After the merge (first step of US5): manual step M3, which is AC-06.

Tasks:

- **T4.1 The decision as a pure function** in `conf/notFound.js` (S13, S14): is this request an
  unknown path. Inputs: method, `Accept`, the path after Vite removed the base, the set of known
  pages. Tests first, in a new test file: `/nope` and `/deep/er/nope.html` are unknown; `/`,
  `/index.html`, `/about.html`, `/about` are not; a request whose `Accept` lacks `text/html` is
  not; a method other than GET or HEAD is not; with no 404 page in the set, nothing is. Done
  when: the new tests pass.
- **T4.2 The page** (S01-S04, W01). `404.html` with the `noindex` meta tag and its own entry
  module; a template with heading, body line and a home link built from
  `import.meta.env.BASE_URL`; the keys for title, body and link in `en`, `uk` and `ru`. The copy
  in the three languages is shown to the owner in the report. Tests first: `tests/templates.test.js`
  (the template renders the three keys and a home link that starts with the base);
  `tests/locales.test.js` already enforces the three locales. Done when: the tests pass;
  `npm run build` emits `dist/404.html` with no page list edited; only `dist/404.html` contains
  `noindex`.
- **T4.3 `appType: 'mpa'` and the plugin** (S05, S12) in `conf/notFoundPlugin.js`: hooks for the
  dev and the preview server that answer an unknown path with the 404 page and status 404; in dev
  the page goes through Vite's HTML transform; without a `404.html` the plugin does nothing.
  Exported from `conf/index.js`, added in `vite.config.js` only. Tests first: a unit test of the
  plugin's request handler with a fake request and response (an unknown path gets status 404 and
  the page; a known page and a missing script are passed on). Done when: the tests pass;
  `npm run check` and `npm run build` pass.
- **T4.4 Evidence against real servers**, started on spare ports with `--strictPort` and stopped
  by PID: the `curl` matrix of AC-05 and AC-07 for dev and preview, at the root and with
  `BASE_PATH=my-repo`; the sub-path build inspection of AC-04; the scratch run of AC-08 (the page
  renamed away, then back). Done when: statuses and bodies are as AC-04, AC-05, AC-07 and AC-08
  ask; no server is left running; `git status` is clean.
- **T4.5 Documentation and ADR-0020 (404 part).** A new part of the README for the 404 page and
  for what `appType: 'mpa'` changes locally; the project tree; a failure-mode row and the build
  diagram of `docs/architecture.md`. ADR-0020 amends ADR-0014, ADR-0008 and ADR-0010 as section
  2.3 of the specification says. Done when: `npm run check` passes.

Acceptance criteria:

- AC-01: a build emits `dist/404.html` with no page list edited anywhere. Task T4.2. Verify: build
  listing; `git diff main -- vite.config.js conf/htmlEntries.js` registers no page.
- AC-02: the page renders the shell, a heading, a body line and a home link; the keys exist in
  `en`, `uk`, `ru`. Task T4.2. Verify: template unit test; `tests/locales.test.js`.
- AC-03: `dist/404.html` contains the `noindex` meta tag; the other pages do not. Task T4.2.
  Verify: `grep -l noindex dist/*.html`.
- AC-04 (edge): built with `BASE_PATH=my-repo`, every `src` and `href` of the page starts with
  `/my-repo/`. Task T4.4. Verify: `BASE_PATH=my-repo npm run build`, then inspect
  `dist/404.html`; automated by US7 AC-10.
- AC-05 (error): dev and preview answer `/<base>nope` and `/<base>deep/er/nope.html` with 404 and
  the page, for both bases. Tasks T4.1, T4.4. Verify: unit test of the pure function;
  `curl -i -H 'Accept: text/html'` against both servers, both bases.
- AC-06 (manual): after the first deploy, a missing path under the Pages URL returns the 404 page
  with status 404. After the merge (rule 14), manual step M3. Verify: the owner or the implementer
  requests such a URL; the Pages API field `custom_404` (today `false`) is `true`.
- AC-07 (edge): existing pages and `/about` answer 200 with their own page; a missing script
  answers 404 without the page's markup. Tasks T4.1, T4.4. Verify: unit test of the pure
  function; `curl` against the preview server.
- AC-08 (edge): without `404.html` the dev server starts, the build passes, an unknown path gets
  Vite's plain 404, no error logged. Tasks T4.3, T4.4. Verify: unit test of the "no 404 page"
  branch; one scratch run.

### US5 - Sitemap and robots.txt

As the owner of a deployed site, I want a sitemap generated from the pages that exist and announced
in `robots.txt`, without maintaining either by hand.

- Issue `#TBD` (F3). Branch `feature/<issue>-sitemap-robots`. Estimate M.
- Depends on: US4 (the page that is excluded). Starts with the observation US4 handed over.
- Requirements: S06-S11. No screen.
- ADR: ADR-0020 - completed here with the sitemap and robots.txt part.
- Affected: `conf/sitemap.js` (new), `conf/appMetaPlugin.js`, `conf/index.js`, new test files,
  `README.md`, `docs/architecture.md`, `docs/adr/0020-*`.
- After the merge (first step of US7): the published `sitemap.xml` lists URLs that start with the
  Pages URL and `robots.txt` ends with the `Sitemap:` line (the sitemap half of US6 AC-05).

Tasks:

- **T5.1 The pure functions** in `conf/sitemap.js` (S06-S10; S11 as settled in section 3.2):
  validate and normalise `SITE_URL`; build the sitemap from the origin, the base and the entry
  names (index as the directory URL, the others with `.html`, `404` left out, sorted, no
  `<lastmod>`); add the `Sitemap:` line to the text of `robots.txt`. Tests first, in a new test
  file: the two URLs of AC-01; trailing slashes (AC-04); `example.test`, `ftp://example.test` and
  a URL with a path each throw an error containing `SITE_URL` (AC-05); `blog` appears and `404`
  never does (AC-06); unset and empty give no sitemap and an unchanged `robots.txt` (S08). Done
  when: the new tests pass.
- **T5.2 The wiring** in `conf/appMetaPlugin.js`. The validation throws only when Vite's command
  is `build` (in `configResolved` or `buildStart`), so `npm test`, which loads the plugin through
  `vitest.config.js`, and `npm run dev` are not affected by a malformed value; outside a build
  the value is used as today. In a build the validated value replaces today's inline trimming, so
  a malformed value also stops wrong Open Graph URLs; the entry names come from the resolved
  build input; with `SITE_URL` set the build emits `sitemap.xml` and a `robots.txt` made from
  `public/robots.txt`. Nothing is written outside `dist/`. Tests first: a unit test of the plugin
  hook with a malformed value, once with the command `build` (throws, the message contains
  `SITE_URL`) and once with `serve` (does not throw). Done when: the tests pass; the build runs of
  AC-01 to AC-03, AC-05 and AC-07 give the stated results; `SITE_URL=example.test npm test`
  passes.
- **T5.3 Documentation and ADR-0020 (sitemap part).** A new part of the README (what `SITE_URL`
  now switches on, that `robots.txt` is only read at the root of a host, so a project site
  submits the sitemap URL itself); the environment-variable paragraph; a failure-mode row and the
  build diagram of `docs/architecture.md`. ADR-0020 gains the sitemap and `robots.txt` part and
  records that `SITE_URL` is validated only in a build, with the reason (the test runner and the
  dev server load the same plugin). Done when: `npm run check` passes.

Acceptance criteria:

- AC-01: with `SITE_URL=https://example.test` and `BASE_PATH=my-repo` the sitemap lists exactly
  the home and about URLs. Tasks T5.1, T5.2. Verify: unit test;
  `SITE_URL=https://example.test BASE_PATH=my-repo npm run build`, then read `dist/sitemap.xml`.
- AC-02: the same build keeps `User-agent: *` and `Allow: /` and ends `robots.txt` with the
  `Sitemap:` line. Task T5.2. Verify: read `dist/robots.txt`.
- AC-03 (edge): with `SITE_URL` unset (or empty) the build exits 0, emits no sitemap and no
  `Sitemap:` line. Tasks T5.1, T5.2. Verify: `npm run build` and `SITE_URL= npm run build`;
  `ls dist/sitemap.xml`; `grep -c Sitemap dist/robots.txt`.
- AC-04 (edge): `SITE_URL=https://example.test///` gives the same output as without the slashes.
  Task T5.1. Verify: unit test.
- AC-05 (error): `SITE_URL=example.test` and `SITE_URL=ftp://example.test` each fail the build
  with a message naming `SITE_URL`. Tasks T5.1, T5.2. Verify: unit tests; one build run per value,
  exit code and message.
- AC-06: a new `blog.html` appears in the sitemap with no configuration edited; `404.html` never
  does. Task T5.1. Verify: unit test over a list of entry names.
- AC-07 (edge): two builds of the same commit give byte-identical `sitemap.xml` and `robots.txt`.
  Task T5.2. Verify: build twice with the variables of AC-01; `shasum` of both files both times.

Notes: read in the source of the installed Vite 8.2.2, the public folder is copied at the start of
rendering, before the bundle is written, so a `robots.txt` emitted by the plugin lands after the
copy. This was read, not run. If the emitted file does not replace the copy, the fallback is to
write both files into the output folder after the bundle is written; never into `public/`.

### US7 - Browser smoke tests and accessibility checks

As a developer, I want every page opened in real browsers on every change, so that a page that does
not render, a language that does not load, lost focus or an accessibility violation fails CI.

- Issue `#TBD` (F3). Branch `feature/<issue>-browser-tests`. Estimate L.
- Depends on: US2, US3, US4, US6; manual step M2. Starts with the observation US5 handed over.
- Requirements: T01-T08, T12-T14, X02; D6. Wireframe W01 (the 404 page is one of the three pages
  under test).
- ADR: ADR-0019 Browser tests, accessibility, coverage floor - created here with the browser part.
- Affected: `package.json`, `package-lock.json`, `playwright.config.js` (new), `e2e/*.spec.js`
  (new), `.gitignore`, `eslint.config.js`, `jsconfig.json`, `.github/workflows/ci.yml`, templates
  or styles if axe finds violations, `README.md`, `docs/architecture.md`.
- After the merge (first step of US8): the run on `main` shows the three `e2e` legs before
  `deploy`. Then the owner does manual step M4.

Tasks:

- **T7.1 Tooling and configuration** (T01-T04, T06, T07). The two devDependencies;
  `playwright.config.js` with exactly the projects `chromium`, `firefox`, `webkit`, the base URL
  from `BASE_PATH`, a preview server on port 7777 that Playwright starts and stops and never
  reuses, traces kept on failure, no retries; the script `test:e2e` (build, then test);
  `playwright-report/` and `test-results/` ignored by git and ESLint; `e2e` type-checked and
  linted. Done when: `npm run check` passes; the `git grep` of AC-09 is empty.
- **T7.2 The smoke test** of the three pages: header, main with a non-empty `<h1>`, footer, no
  console error, no page error. The 404 page is opened directly as `404.html`, which answers 200;
  the status 404 of an unknown nested path is checked only by AC-10 in T7.6. Tests first: this
  test is the first test of the suite. Done when: `npm run test:e2e` exits 0 in three engines;
  nothing listens on 7777 afterwards; `git status` is clean.
- **T7.3 Language switch from the keyboard** (T14) and its failure path. Tests first: AC-03 and
  AC-06. Done when: both tests pass in three engines.
- **T7.4 Typing keeps focus.** Tests first: AC-04. Done when: the test passes in three engines.
- **T7.5 axe** on each page in the light and in the dark colour scheme with the WCAG 2.0, 2.1 and
  2.2 A and AA tags (T05); the exact tag names are read from the installed `axe-core`. Violations
  are fixed in templates or styles in this task; a fix that needs a visual redesign is a question
  for the owner. Tests first: AC-05; it may fail on today's pages, which have never been checked.
  Done when: zero violations: 3 pages, 2 schemes, 3 engines.
- **T7.6 The 404 path in a browser and the sub-path run.** Tests first: AC-10; the 404 answer of
  the document itself is expected, "no failed request" is about what the page loads. Done when:
  the test passes in three engines; `BASE_PATH=my-repo npm run test:e2e` passes.
- **T7.7 CI** (risky; review by `sdd-reviewer` after it; T12, T13). The job `e2e` after `verify`,
  one leg per engine, `fail-fast: false`, Node 26. The job sets
  `BASE_PATH: ${{ github.event.repository.name }}`, the same expression as the Node 26 build step
  of `verify`, so the preview server and the tests use the base the artifact was built with. Each
  leg installs, downloads the Pages artifact and unpacks it into `dist/`, installs its own engine
  with system dependencies, runs its own project without building, and uploads report and traces
  under the engine's name when it fails. `deploy` and `gate` each need `verify` and `e2e`. The
  job adds no permission. Done when: `npm run format` passes on the file; the review against T12,
  T13, P05, P07 and the equality of the two `BASE_PATH` expressions has no open "Agree" finding.
- **T7.8 Evidence runs before the merge**, each on the owner's word: the pull request run; one
  commit with a test that fails in one engine only, and its revert. Done when: the runs show what
  AC-08 and AC-11 ask for.
- **T7.9 Documentation and ADR-0019 (browser part).** "Testing" (browser tests, the one-time
  browser download, `--project`, that Playwright's WebKit is not Safari, that a private fork pays
  for CI minutes), the scripts table, the stack table and the project tree of the README; the
  accessibility row and the risks of `docs/architecture.md`. Re-read the README paragraph of D13
  about a repository without Pages against the workflow as it is now: deleting the `deploy` job
  and the Pages lookup step must leave `e2e` working, because the artifact upload stays. ADR-0019
  amends ADR-0006. Done when: `npm run check` passes; the D13 paragraph matches the workflow.

Acceptance criteria:

- AC-01: `npm run test:e2e` exits 0 in three engines, leaves no server running and a clean tree.
  Tasks T7.1, T7.2. Verify: run it; `lsof -i :7777` is empty; `git status --short` is empty.
- AC-02: each page shows header, main with a non-empty `<h1>`, footer; no console error, no page
  error. Task T7.2. Verify: Playwright test per page, three projects.
- AC-03: activating `uk` from the keyboard requests the `uk` chunk; `<h1>` equals `hero.title` of
  `uk`; `<html lang>` is `uk`; focus is on the `uk` button. Task T7.3. Verify: Playwright test
  observing the request and the DOM.
- AC-04: typing `Ada` one key at a time keeps the field focused; the value is `Ada`; the greeting
  contains `Ada`. Task T7.4. Verify: Playwright test.
- AC-05: axe reports zero violations on each page, in light and in dark, in each engine. Task
  T7.5. Verify: Playwright test with `AxeBuilder`.
- AC-06 (error): with the request for the `uk` chunk aborted, the page keeps its English text and
  raises no page error. Task T7.3. Verify: Playwright test using request interception.
- AC-07 (edge): the suite passes against a build made with `BASE_PATH=my-repo`, which is how CI
  runs it: the `e2e` job sets `BASE_PATH` with the same expression as the Node 26 build step.
  Tasks T7.6, T7.7. Verify: `BASE_PATH=my-repo npm run test:e2e`; the CI run;
  `git grep -n "BASE_PATH" .github/workflows/ci.yml` shows the same expression in both jobs.
- AC-08 (error): a test failing in one engine turns that leg and `gate` red; the other legs
  finish; no deploy; the report is downloadable. Task T7.8. Verify: the run of the deliberate
  failure; the artifact list of that run.
- AC-09 (edge): exactly three projects; no `channel`, `launchPersistentContext` or
  `connectOverCDP`; a port other than 9999 and 8888. Task T7.1. Verify: read the configuration;
  `git grep -nE "channel|launchPersistentContext|connectOverCDP" -- playwright.config.js e2e`.
- AC-10 (edge): a nested unknown path answers 404, shows the styled 404 page with no failed
  request, and its home link leads home. Task T7.6. Verify: Playwright test reading the response
  status and following the link.
- AC-11: the run shows `verify` with two legs, `e2e` with three legs after it, no browser step in
  `verify`, one build step. Tasks T7.7, T7.8. Verify: the graph and the logs of the story's pull
  request.

Notes: locally `test:e2e` always builds first (T02); in CI the legs call Playwright directly so the
downloaded build is never rebuilt.

### US8 - Coverage thresholds

As a maintainer, I want CI to fail when unit-test coverage drops, so that the floor only rises.

- Issue `#TBD` (F3). Branch `feature/<issue>-coverage-thresholds`. Estimate M.
- Depends on: US2, US3, US4, US5, US7 (the floor is measured on final code). Starts with the
  observation US7 handed over.
- Requirements: T09, T10, T11, T15; D9; the last row of section 2.2 of the specification (`check`
  equals `verify`). No screen.
- ADR: ADR-0019 - completed here with the coverage part.
- Affected: `vitest.config.js`, `conf/htmlEntries.js`, `conf/index.js`, `package.json` (the
  `check` script), new and extended test files, `README.md`, `docs/adr/0019-*`.
- After the merge: nothing.

Tasks:

- **T8.1 Page entries treated alike** (T11). A pure helper beside `findHtmlEntries` that returns
  the module each root `*.html` loads; `vitest.config.js` excludes exactly those from coverage
  instead of the single hard-coded `src/main.js`. Tests first: a unit test of the helper over
  sample HTML (one script per page, a page without a module script, a script outside `src/`).
  Done when: the coverage table lists `src/**` and `conf/**` minus the page entries, compared
  with `git ls-files src conf`.
- **T8.2 Close the gaps** (T15). Tests that call the hooks of `conf/appMetaPlugin.js` directly
  (the virtual module, the placeholders, the injected tags, the title rule, absolute URLs with
  `SITE_URL`), and `findHtmlEntries` against a real temporary directory outside the working
  tree. These tests are the task. Done when: `conf/appMetaPlugin.js` and `conf/htmlEntries.js`
  each report at least 80 % of statements and of functions.
- **T8.3 Measure, then set `coverage.thresholds`** (T09, D9). Each value is the measured one
  rounded down to a multiple of 5 and at least 80 / 85 / 65 / 80. A measured value below its
  minimum means more tests, not a lower number; if that is not reachable, stop and ask. Done
  when: `npm run test:coverage` exits 0; a run with one test file left out exits non-zero and
  names the metric; both sets of numbers are reported.
- **T8.4 `check` runs what `verify` runs** (T10, section 2.2): lint, format check, type check,
  meta sync check, tests with coverage, build. The Husky hooks stay as they are. Done when: the
  commands of `check` and the steps of `verify` are the same list; the run of AC-02 fails through
  `npm run check` too.
- **T8.5 Documentation and ADR-0019 (coverage part).** "Testing" and the scripts table of the
  README (the floor, what `check` contains, that a new page's entry is excluded automatically);
  ADR-0019 gains the threshold rule of D9 and where it is enforced. Done when: `npm run check`
  passes.

Acceptance criteria:

- AC-01: `npm run test:coverage` exits 0 and every metric is at or above its threshold. Task T8.3.
  Verify: run it; read the summary.
- AC-02 (error): with one test file left out, the coverage run exits non-zero and names the metric
  below its threshold. Task T8.3. Verify:
  `npx vitest run --coverage --exclude tests/dom.test.js`; if that file does not breach a floor,
  the file that does, named in the report.
- AC-03: `npm run check` fails for the same reason CI would. Task T8.4. Verify: AC-02 repeated
  through `npm run check`.
- AC-04 (edge): the coverage file list is exactly `src/**` and `conf/**` minus the page entries.
  Task T8.1. Verify: the coverage table against `git ls-files src conf`.
- AC-05: each threshold is the measured value rounded down to a multiple of 5 and at least
  80 / 85 / 65 / 80; both are reported. Task T8.3. Verify: the coverage summary against
  `vitest.config.js`; the numbers in the report of the story.
- AC-06 (edge): `conf/appMetaPlugin.js` and `conf/htmlEntries.js` each report at least 80 % of
  statements and functions. Task T8.2. Verify: the two rows of the coverage table.

### US9 - Renovate

As a maintainer, I want update pull requests to arrive grouped and the safe ones to merge
themselves, so that the template does not fall behind again.

- Issue `#TBD` (F3). Branch `feature/<issue>-renovate`. Estimate S.
- Depends on: US6, US7; manual step M4, which the owner did after US7.
- Requirements: U06-U12, X05; D4, D10, D11, D14. No screen.
- ADR: ADR-0018 Renovate keeps dependencies current.
- Affected: `.github/renovate.json` (new), `README.md`, `docs/architecture.md` (the toolchain risk
  row).
- After the merge (taken up in T10.6, or left in the handoff of F6 if nothing has arrived yet):
  the owner installs the App (manual step M5); then the Dependency Dashboard lists the six groups
  (second half of AC-02); the first Renovate pull request shows the commit and title form of
  AC-09; the first red one is not merged (AC-04); the first major update and the first `i18next`
  update wait for the owner (AC-06).

Tasks:

- **T9.1 The configuration** (risky; review by `sdd-reviewer` after it; U06-U08, U11).
  `.github/renovate.json`: extends the recommended preset; one weekly schedule;
  `minimumReleaseAge` of 3 days at the top level, so it applies to every rule; the six groups of
  U07 (GitHub Actions by manager); exactly one rule with `automerge`, limited to
  `devDependencies` and to the update types minor and patch; no `ignoreTests`. Commit format
  (D14): every commit subject and pull request title Renovate writes is `chore: <lowercase text>`
  with no scope, and no commit body is configured. The option names are **to verify** in this
  task, against the Renovate version of T9.2, before they are written: `semanticCommits`,
  `semanticCommitType`, `semanticCommitScope`, `commitMessageLowerCase`, `commitMessagePrefix`,
  `commitBody`, and how they combine with the `:semanticPrefixFixDepsChoreOthers` preset that
  `config:recommended` pulls in. Nothing else in the repository refers to Renovate (U09). Done
  when: `git grep -il renovate` lists the configuration and documents only; the review against
  U07, U08, U11, D14 and AC-03, AC-06, AC-09 has no open "Agree" finding.
- **T9.2 Validation** (AC-01). `renovate-config-validator --strict` on the file, run once through
  `npx` on a Node that Renovate 45 accepts (24.22.3 or newer on line 24). Renovate does not
  become a dependency of the project. Done when: the validator exits 0; its output is in the
  report of the story.
- **T9.3 Documentation and ADR-0018.** A new part of the README with the owner's steps (U10): the
  App, the ruleset on `main` with its JSON (the check `gate` with the `integration_id` of GitHub
  Actions) and the one API call that creates it, auto-merge, the note that a private repository
  on the free plan has neither rulesets nor required checks; the toolchain risk row of
  `docs/architecture.md`. ADR-0018 records D4, D10, D11, D14 and the ruleset choice of section
  3.2. Done when: `npm run check` passes.
- **T9.4 Read the rule back, before the merge.** M4 was done after US7, so the ruleset and the
  setting exist while this story is open. Done when:
  `gh api repos/{owner}/{repo}/rules/branches/main` lists the required check `gate`;
  `gh api repos/{owner}/{repo} --jq .allow_auto_merge` prints `true`; the JSON in the README of
  T9.3 equals the ruleset that is in force.

Acceptance criteria:

- AC-01: the configuration passes `renovate-config-validator --strict`. Task T9.2. Verify: one run
  through `npx`; the output kept.
- AC-02: the six groups are defined; each family package of `package.json` matches its group. Task
  T9.1. Verify: read the configuration against `package.json`. After the merge and M5 (rule 14):
  the Dependency Dashboard lists the groups.
- AC-03: automerge is enabled by exactly one rule, limited to devDependencies and to patch and
  minor. Task T9.1. Verify: read the configuration;
  `git grep -c automerge .github/renovate.json`.
- AC-04 (error): a Renovate pull request whose CI is red is not merged. Tasks T9.1, T9.4. Verify:
  no `ignoreTests`; the ruleset read in T9.4 requires `gate`. After the merge (rule 14): observed
  on the first such pull request.
- AC-05 (edge): with the App not installed, CI is green and no job, script or hook references
  Renovate. Task T9.1. Verify: the story's own CI run;
  `git grep -i renovate -- .github/workflows .husky scripts package.json` is empty.
- AC-06 (edge): a major update and any update of `i18next` open a pull request without automerge.
  Task T9.1. Verify: read the rules. After the merge (rule 14): observed on the first such pull
  request.
- AC-07: one weekly schedule and a minimum release age of 3 days, applied to every package rule.
  Tasks T9.1, T9.2. Verify: read the configuration; the validator output.
- AC-08 (manual): the rule on `main` requires `gate` and the repository allows auto-merge. Manual
  step M4, task T9.4. Verify: the two `gh api` reads of T9.4, before the merge.
- AC-09 (edge), added by this plan for D14: every commit subject and pull request title Renovate
  writes is one line, a lowercase Conventional Commit without a scope (for example
  `chore: update vitest to v5`), and its commits have no body; a grouped update and a GitHub
  Actions update have the same form. Tasks T9.1, T9.2. Verify: read the configuration (type
  `chore`, no scope, lowercase, no body); the validator output. After the merge (rule 14): on the
  first Renovate pull request `git log -1 --format=%B` of its branch prints one line matching
  `^chore: [^A-Z]+$`, and the title equals it.

Notes: the recommended preset alone would write subjects such as `chore(deps): ...` and
`fix(deps): ...`; D14 replaces them (section 3.1). The format cannot be tried locally: a dry run of
Renovate needs a token, which no session handles. It is read from the configuration, checked by the
validator, and confirmed on the first pull request. The commit GitHub itself writes when a pull
request is merged is not written by Renovate and is not changed by this story.

### US10 - Documentation consistency pass

As a reader of the README, I want every statement, number and path to match the code.

- Issue `#TBD` (F3). Branch `feature/<issue>-docs-consistency`. Estimate M.
- Depends on: US1-US9.
- Requirements: M01-M05, X03; D12. No screen.
- ADR: none written; ADR-0015 to ADR-0022 are audited.
- Affected: `README.md`, `docs/architecture.md`, `CLAUDE.md`, `docs/handoff.md`; an ADR of this
  refresh only if the audit finds a gap.
- After the merge: nothing; what is still pending from earlier stories is in the handoff of F6.

Tasks:

- **T10.1 README pass** (M01, M03). Every size, file count and version measured from a final
  `npm run build` and from `package.json`; the stack table; the scripts table against `npm run`;
  the project tree against `git ls-files`; every part M01 names. Done when: the stale-string
  `git grep` of AC-01 is empty for the README; the numbers and their measurements are in the
  report of the story.
- **T10.2 `docs/architecture.md` pass** (M02). Both diagrams, the non-functional table, the
  failure modes, the risks, the stale lines M02 lists. Done when: the `git grep` of AC-01 is
  empty for the file.
- **T10.3 ADR audit** (M04). Eight new files, each with the six headings and with what it amends;
  ADR-0001 to ADR-0014 byte-identical to `main` before the refresh. Done when:
  `git diff --stat 620be33 -- docs/adr` shows eight added files and no modified one.
- **T10.4 Links, format and Node versions.** A one-off check, not committed, that every relative
  link in `README.md`, `CLAUDE.md` and `docs/**` resolves; `npm run format`; every hit of the
  Node 22 search read. Done when: no broken link; `npm run format` passes;
  `git grep -nE "22\.12|Node 22" -- . ':!docs/adr' ':!docs/plans'` has no hit that claims
  support.
- **T10.5 Walk-through** (AC-06). On the story branch with a clean tree, follow the README
  literally to add a page and to add a language; build with `SITE_URL` set; run `npm run check`;
  then remove the scratch files. Done when: the page is built and in the sitemap; the language
  loads; `npm run check` passes with the scratch page present; `git status` is clean afterwards.
- **T10.6 `CLAUDE.md`, `docs/handoff.md`, D12 and what is still pending** (M05). `CLAUDE.md` and
  `docs/handoff.md` brought up to date with the finished refresh. D12: `CLAUDE.md` written so that
  every line stays true in a project created from the template (no issue or pull request number,
  no pointer to the refresh documents); `docs/handoff.md` opens by saying that it is the
  template's own; "Make it yours" in the README gains the step to delete `docs/plans/`, reset
  `docs/handoff.md` and review `CLAUDE.md`. The observations earlier stories handed over under
  rule 14 and that are still pending (those of US9 first) are made now if they can be, and
  otherwise listed in the handoff as pending with what to look for. Done when: `CLAUDE.md` names
  no unfinished story; the `git grep` of AC-08 is empty; `wc -c docs/handoff.md` prints at most
  3072; `npm run check` passes.

Acceptance criteria:

- AC-01: README and architecture contain none of the six stale strings. Tasks T10.1, T10.2.
  Verify:
  `git grep -nE "public/locales|deploy\.yml|i18next-http-backend|withPreservedFocus|rollupOptions|manualChunks" -- README.md docs/architecture.md`
  is empty.
- AC-02: every size, file count and version in the README equals the final build and
  `package.json`. Task T10.1. Verify: build; compare line by line; the comparison in the report of
  the story.
- AC-03: the project tree lists exactly the tracked top-level layout; the scripts table lists
  exactly the scripts. Task T10.1. Verify: `git ls-files`; `npm run`.
- AC-04: eight new ADR files with the six headings, each naming what it amends; no older ADR
  changed. Task T10.3. Verify: the `git diff --stat` of T10.3; read the files.
- AC-05 (edge): every relative link in `README.md`, `CLAUDE.md` and `docs/**` points to an
  existing file; `npm run format` passes. Task T10.4. Verify: the one-off link check;
  `npm run format`.
- AC-06 (edge): following the README literally, "add a page" and "add a language" both work. Task
  T10.5. Verify: one walk-through, then discarded.
- AC-07 (edge): no current document names Node 22 as supported; the five places name the same
  versions. Task T10.4. Verify: the `git grep` of T10.4; every hit read.
- AC-08 (edge), added by this plan for D12: "Make it yours" names the step for a new project
  (delete `docs/plans/`, reset `docs/handoff.md`, review `CLAUDE.md`); `CLAUDE.md` holds no issue
  or pull request number and no path to a dated plan; `docs/handoff.md` opens by saying that it
  is the template's own. Task T10.6. Verify:
  `git grep -nE "#[0-9]+|docs/plans/2026" -- CLAUDE.md` is empty; read the README step and the
  opening of `docs/handoff.md`.

## 5. After the stories: review and handoff

- **F5.** `sdd-reviewer` reviews the whole feature against this plan and the criteria above, in two
  passes (does it do the plan and nothing more; then code quality). Findings are numbered, ordered
  by severity, each with file and line, and sorted with the owner into Agree, Adjust and Reject.
  The reviews after T6.1, T7.7 and T9.1 happen inside their stories and do not replace this one.
- **F6.** `docs/handoff.md` is updated, with every observation of rule 14 that is still pending;
  the project's page in the owner's notes is updated as the global rule asks.

## 6. Proposed issues for F3 (not created)

Nothing is created until the owner says "create". Labels are limited to the ones the repository has
today (`bug`, `documentation`, `enhancement`, `duplicate`, `good first issue`, `help wanted`,
`invalid`, `question`, `wontfix`); the repository has no milestone and no label for a phase or a
topic, so the epic is the parent. `bug` is added where a story also fixes a defect that section 8 of
the specification lists under "Found". The account is a user account, so the type is carried by
the title and the description template, not by GitHub's issue types.

| #   | Type  | Title                                                            | Parent | Labels               | Estimate | Depends on              | Story |
| --- | ----- | ---------------------------------------------------------------- | ------ | -------------------- | -------- | ----------------------- | ----- |
| 1   | Epic  | Starter refresh: latest toolchain, gated deploy, browser tests   | -      | `enhancement`        | -        | -                       | -     |
| 2   | Story | Upgrade the toolchain to the latest majors and enforce Node 24   | Epic   | `enhancement`, `bug` | L        | -                       | US1   |
| 3   | Story | Deploy to Pages from a CI job gated by the checks                | Epic   | `enhancement`        | M        | US1                     | US6   |
| 4   | Story | Re-render only the content region on `update()`                  | Epic   | `enhancement`, `bug` | M        | US1                     | US2   |
| 5   | Story | Load locales as hashed dynamic imports and drop the HTTP backend | Epic   | `enhancement`        | M        | US1                     | US3   |
| 6   | Story | Add a 404 page and serve it locally the way the host does        | Epic   | `enhancement`, `bug` | M        | US1, US3                | US4   |
| 7   | Story | Generate `sitemap.xml` and the `Sitemap:` line of `robots.txt`   | Epic   | `enhancement`        | M        | US4                     | US5   |
| 8   | Story | Browser smoke tests and axe checks in three engines              | Epic   | `enhancement`        | L        | US2, US3, US4, US6      | US7   |
| 9   | Story | Enforce coverage thresholds in the gate                          | Epic   | `enhancement`        | M        | US2, US3, US4, US5, US7 | US8   |
| 10  | Story | Keep dependencies current with Renovate                          | Epic   | `enhancement`        | S        | US6, US7                | US9   |
| 11  | Story | Bring README, architecture and rule files in line with the code  | Epic   | `documentation`      | M        | US1-US9                 | US10  |

Each story issue uses the Story template of the skill: the story sentence, scope, the changes with
requirement ids, W01 or "no screen", the acceptance criteria of this plan as a checklist, tests,
estimate, "is blocked by" links, and this plan with the story number as material. The "Depends on"
column names stories here; the issue numbers replace them once they exist, and are written back
into section 4 and into the branch names. Issue #6 (US0) was titled in commit style
(`chore: ...`); the titles above follow the skill (short, concrete, no internal numbering).

## 7. Manual steps of the owner

| Step | When                                             | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0   | Before F3 and F4                                 | Approve this plan. Then, in this order: merge pull request #7 (the specification, into `main`); delete its branch `docs/starter-refresh-spec`, which makes GitHub retarget #8 to `main`, or retarget #8 by hand; merge #8 (US0); only after that open the pull request of this plan, against `main`, and merge it. Checked today: #7 and #8 are open, #8 targets the branch of #7, and `main` holds none of the three, while every story branch starts from `main`. Say "create" for the issues of section 6.                                                                                                                                                                                                                                                                                                                                            |
| M1   | Before US1                                       | Switch the local Node to 24. A release at or above 24.22.3 also runs the Renovate validator of US9. For T1.9 a 24.15.0 exactly and a Node 22 must be available to the version manager (checked today: `nvm` has a 22 line, no 24.15.0 and nothing at or above 24.22.3). After US1 `npm ci` stops on Node 22.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| M2   | In US7, after T7.1 added the dependency          | Once per machine: `npx playwright install chromium firefox webkit`. It downloads three browsers into Playwright's own cache outside the repository; the installed Chrome, Firefox and Safari are not used.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| M3   | After US4 is merged and deployed                 | Open a missing path under the Pages URL and see the 404 page with status 404 (US4 AC-06); the Pages API field `custom_404` turns `true`. The result is recorded by US5 (rule 14).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| M4   | After US7 is merged and `gate` has run on `main` | Create the ruleset for `main` and switch on auto-merge (D11). Ruleset: target branch, enforcement active, include the default branch, no bypass actor, one rule "Require status checks to pass" with the check `gate`, its source pinned to GitHub Actions through `integration_id`, and "require branches to be up to date" off. The id is 15368 on today's check runs of `main` (app `github-actions`); read it again at M4 from a `gate` check run: `gh api repos/{owner}/{repo}/commits/main/check-runs --jq '.check_runs[] \| {name, app: .app.id}'`. Auto-merge: Settings, General, "Allow auto-merge", or `gh repo edit --enable-auto-merge`. The README of US9 carries the JSON and the API call; T9.4 reads the result back. From here on a direct push to `main` is refused, the owner's included, so handoff updates travel in pull requests. |
| M5   | After US9 is merged, and after M4                | Install the Renovate GitHub App on the repository (D4). M4 comes first so that the first Renovate pull request is already held by the required check. What then arrives is observed under rule 14.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| M6   | During F4                                        | Every commit, push, pull request, merge, rebase push and `workflow_dispatch` needs the owner's word. US6 and US7 cannot be verified without pushing: T6.2 and T7.8 list the runs they need, including one deliberately red commit each, reverted before the merge.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -    | Nothing to do                                    | Pages itself: its source is already "GitHub Actions" (checked today through the Pages API).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

The ruleset form of the GitHub settings pre-selects "Restrict deletions" and "Block force pushes".
D11 does not ask for them and nothing in this plan depends on them; keeping them on `main` is the
owner's choice at M4.

## 8. Issue numbers and branches (filled in F3)

| Story | Issue  | Branch                                    |
| ----- | ------ | ----------------------------------------- |
| US1   | `#TBD` | `feature/<issue>-toolchain-latest-majors` |
| US6   | `#TBD` | `feature/<issue>-gated-deploy`            |
| US2   | `#TBD` | `feature/<issue>-shell-content-region`    |
| US3   | `#TBD` | `feature/<issue>-hashed-locale-chunks`    |
| US4   | `#TBD` | `feature/<issue>-404-page`                |
| US5   | `#TBD` | `feature/<issue>-sitemap-robots`          |
| US7   | `#TBD` | `feature/<issue>-browser-tests`           |
| US8   | `#TBD` | `feature/<issue>-coverage-thresholds`     |
| US9   | `#TBD` | `feature/<issue>-renovate`                |
| US10  | `#TBD` | `feature/<issue>-docs-consistency`        |

## 9. Verified in F2

The context7 documentation service was not authorised in this session. The facts below come from
the installed packages, the npm registry, package tarballs unpacked outside the repository, the
GitHub API and the sources and documentation of the upstream repositories, all on 2026-12-07.

| Fact                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Source                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Latest versions equal the numbers of U01. In addition `i18next-http-backend` is outdated (4.0.1 installed, 4.1.2 latest). `@playwright/test` 1.65.2, `@axe-core/playwright` 4.14.1 (Node 22.12 or newer), `renovate` 45.16.3 (Node 24.22.3 or newer on line 24).                                                                                                                                                                                                                                                                           | npm registry                                         |
| Latest action releases: `checkout` v7.0.1, `setup-node` v7.2.0, `upload-artifact` v7.0.2, `download-artifact` v8.0.2, `configure-pages` v6.0.0, `upload-pages-artifact` v5.0.0, `deploy-pages` v5.0.1. The majors of P06 stand.                                                                                                                                                                                                                                                                                                            | GitHub releases API                                  |
| `configure-pages` v6.0.0 with the default `enablement: false` makes one API call, `GET /repos/{owner}/{repo}/pages`, and fails the step when that call fails.                                                                                                                                                                                                                                                                                                                                                                              | Its `action.yml` and `src/`                          |
| That endpoint needs the permission Pages, read. `pages` accepts `read`, `write`, `none`; a permission not listed in a job becomes `none`; read permissions can be added for forked repositories.                                                                                                                                                                                                                                                                                                                                           | GitHub documentation sources (`github/docs`)         |
| `deploy-pages` needs at minimum `pages: write` and `id-token: write`, and by default deploys the artifact named `github-pages`.                                                                                                                                                                                                                                                                                                                                                                                                            | Its README and `action.yml` at v5.0.1                |
| `upload-pages-artifact` v5.0.0 tars the directory into `artifact.tar` (without `.git`, `.github` and hidden files), uploads it as `github-pages` through `upload-artifact` v7 and keeps it 1 day unless told otherwise.                                                                                                                                                                                                                                                                                                                    | Its `action.yml`                                     |
| `setup-node` v7.2.0 keeps the inputs `node-version` and `cache`; `download-artifact` v8.0.2 takes `name` and `path` and unpacks by default.                                                                                                                                                                                                                                                                                                                                                                                                | Their `action.yml`                                   |
| The repository: no ruleset, no classic protection of `main`, `allow_auto_merge` false, a template repository, public, owned by a user account; Pages builds from a workflow and `custom_404` is false; pull requests #7 (into `main`) and #8 (into the branch of #7) are open. The existing check runs on `main` are named after their jobs (`Node 24`, `Build`, `Deploy`) and come from the app `github-actions`, id 15368.                                                                                                               | `gh api`                                             |
| Rulesets are available in public repositories on the free plan, layer with classic rules, are visible with read access and have a bypass list. The ruleset API takes `target`, `enforcement`, `conditions.ref_name.include` (with `~DEFAULT_BRANCH`) and a `required_status_checks` rule with `context` and `strict_required_status_checks_policy`.                                                                                                                                                                                        | GitHub documentation sources and REST reference data |
| i18next 27.2.11: a backend declares `callbackApi`; `false` means `read(language, namespace)` returns a promise or a value; without it i18next logs a deprecation. The same warning exists for a language detector only when it is asynchronous.                                                                                                                                                                                                                                                                                            | The package tarball: `index.d.ts` and the source     |
| Vitest 5.1.2 keeps `./coverage` as the default report folder, has `coverage.thresholds`, and defaults `clearMocks` to true.                                                                                                                                                                                                                                                                                                                                                                                                                | The package tarball                                  |
| Vite 8.2.2: plugin post hooks of the dev and the preview server run after the HTML fallback and before Vite's own 404; with `appType: 'mpa'` the fallback rewrites `/about` to `/about.html` and leaves an unknown path alone; the public folder is copied before the bundle is written. Both servers remove the base from the request before any plugin hook sees it: `node_modules/vite/dist/node/chunks/node.js:26638` (dev server installs the base middleware), `:17727` (the middleware strips the base), `:35847` (preview server). | `node_modules/vite` source                           |
| rolldown 1.2.6: `output.codeSplitting.groups[].name` may be a function of the module id that returns a string or `null`.                                                                                                                                                                                                                                                                                                                                                                                                                   | `node_modules/rolldown` types                        |
| Renovate 45.16.3: the options `schedule`, `minimumReleaseAge`, `automerge`, `platformAutomerge` (default true), `matchDepTypes`, `matchUpdateTypes`, `matchPackageNames`, `matchManagers`, `groupName`, `ignoreTests` (default false) exist; `.github/renovate.json` is a recognised file name; `config:recommended` includes semantic commit prefixes and the dependency dashboard.                                                                                                                                                       | Renovate source at the tag                           |

Of the "not verified" list of the specification this closes: the permissions of `configure-pages`,
the `callbackApi` contract, Vitest 5's report folder, the Renovate option names, and the question
of rulesets on `main`.

## 10. To decide

Nothing is open. The two questions of version 0.1 were answered by the owner on 2026-12-07; the
decisions and the options that were put to him are in section 3.1.

| Question of version 0.1                              | Answer                                                                                 | Decision |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------- | -------- |
| Q1 What a project created from the template inherits | Option A: a step in "Make it yours" and a `CLAUDE.md` that stays true in a new project | D12      |
| Q2 A repository without GitHub Pages                 | Option A: strict, a failed lookup fails `verify`                                       | D13      |

Open to objection before approval, not questions: the choices of section 3.2, the type `chore` for
every Renovate commit (section 3.1), that D12 gets no ADR, and the classification of T7.7 and T9.1
as risky.

## 11. Not verified

- That GitHub Pages serves a project site's `404.html` with status 404 for a nested missing path
  (US4 AC-06, manual step M3).
- That GitHub offers auto-merge, and that Renovate's platform automerge arms, on a pull request
  held only by a ruleset's required check. The documentation says auto-merge appears on pull
  requests that cannot be merged immediately and gives a classic rule as its example. Checked at
  M4 and on the first Renovate pull request; if it does not hold, a classic rule is the fallback
  and the owner is asked.
- That the `integration_id` of GitHub Actions is still 15368 when the ruleset is created. It was
  read today from the check runs of `main`; M4 reads it again from a `gate` check run.
- That GitHub retargets pull request #8 to `main` when the branch of #7 is deleted after its merge
  (from memory of GitHub's documentation, not re-read). M0 names the manual retarget as the other
  way.
- How Renovate merges when native auto-merge is unavailable, and that the hosted App runs the
  version whose source was read.
- That a pull request from a fork can upload the Pages artifact. The repository has no fork and no
  such run; uploads use the run's own token, not the permissions of the workflow (from memory).
- That a newer run waiting in the same concurrency group replaces an older waiting run and never a
  running one (from memory of GitHub's documentation, not re-read).
- That an asset emitted by a plugin as `robots.txt` replaces the copy from `public/` (read in the
  Vite 8.2.2 source, not run), and every Vite fact of section 9 on 8.4.1, which is not installed
  yet.
- The upgrades themselves: Vitest 5, jsdom 31 and i18next 27 are not installed. What jsdom 31's
  focus change does to the tests, whether i18next 27's stricter types touch this JSDoc code, and
  whether `i18next-http-backend` 4.1.2 works with i18next 27 for the one story in which both are
  installed are found out in US1.
- That `i18next-browser-languagedetector` 8.3.1 raises no deprecation under i18next 27 (its source
  was not read; the warning exists only for asynchronous detectors).
- Whether the current pages pass axe in any engine, and the exact axe tag names for WCAG 2.2.
- The CLI and configuration surface of `@playwright/test` 1.65 (`webServer`, `--project`,
  `install --with-deps`) was not read at that version; the package was not installed.
- The size and install time of the three browsers on the CI runner, and so the duration of an
  `e2e` leg.
- Whether GitHub sub-issues are available in this user-owned repository; if not, the epic carries
  a task list.
- The Renovate option names that give D14 its form (`semanticCommits`, `semanticCommitType`,
  `semanticCommitScope`, `commitMessageLowerCase`, `commitMessagePrefix`, `commitBody`) and their
  defaults; only the options listed in section 9 were read. Verified in T9.1 and T9.2.
- Which merge method Renovate's automerge uses and what the commit on `main` then looks like. D14
  is checked on the commit Renovate writes and on the pull request title.
- The support status of Node 25.

## 12. Requirement coverage

Every requirement of the specification, every choice of its section 2.2 that has no requirement id
and the three decisions of section 3.1, with the story and the tasks that deliver it. G01-G04
belong to US0, which is done.

| Requirement | Story | Tasks                                              | Requirement                                          | Story    | Tasks                        |
| ----------- | ----- | -------------------------------------------------- | ---------------------------------------------------- | -------- | ---------------------------- |
| G01-G04     | US0   | done (#6, #8)                                      | S12                                                  | US4      | T4.3, T4.4                   |
| X01         | US2   | T2.2                                               | S13                                                  | US4      | T4.1, T4.3                   |
| X02         | all   | rule 6; T3.2, T7.1                                 | S14                                                  | US4      | T4.1                         |
| X03         | all   | rule 5; the documentation task of each story; US10 | P01                                                  | US6      | T6.1; T7.7                   |
| X04         | all   | rule 7; T5.2, T8.2                                 | P02                                                  | US6      | T6.1                         |
| X05         | all   | rule 8; T9.1                                       | P03                                                  | US6      | T6.1                         |
| U01         | US1   | T1.3, T1.5-T1.8                                    | P04                                                  | US6      | T6.1                         |
| U02         | US1   | T1.4                                               | P05                                                  | US6      | T6.1; T7.7                   |
| U03         | US1   | T1.2                                               | P06                                                  | US6      | T6.1; T7.7                   |
| U04         | US1   | T1.5, T1.6, T1.7                                   | P07                                                  | US6      | T6.1; T7.7                   |
| U05         | US1   | T1.1                                               | T01                                                  | US7      | T7.1, T7.2                   |
| U13         | US1   | T1.2, T1.9                                         | T02                                                  | US7      | T7.1, T7.7                   |
| U06         | US9   | T9.1                                               | T03                                                  | US7      | T7.1, T7.6                   |
| U07         | US9   | T9.1                                               | T04                                                  | US7      | T7.1                         |
| U08         | US9   | T9.1                                               | T05                                                  | US7      | T7.5                         |
| U09         | US9   | T9.1                                               | T06                                                  | US7      | T7.1                         |
| U10         | US9   | T9.3                                               | T07                                                  | US7      | T7.1, T7.7                   |
| U11         | US9   | T9.1, T9.2                                         | T08                                                  | US7      | rule 1; T7.7                 |
| U12         | US9   | M4, T9.3, T9.4                                     | T12                                                  | US7      | T7.7                         |
| R01         | US2   | T2.2                                               | T13                                                  | US7      | T7.7                         |
| R02         | US2   | T2.1, T2.2                                         | T14                                                  | US7      | T7.3, T7.4                   |
| R03         | US2   | T2.2                                               | T09                                                  | US8      | T8.3                         |
| R04         | US2   | T2.3                                               | T10                                                  | US8      | T8.3, T8.4                   |
| R05         | US2   | T2.4                                               | T11                                                  | US8      | T8.1                         |
| I01         | US3   | T3.2 (27: T1.7)                                    | T15                                                  | US8      | T8.2                         |
| I02         | US3   | T3.2                                               | M01                                                  | US10     | T10.1                        |
| I03         | US3   | T3.1, T3.2                                         | M02                                                  | US10     | T10.2                        |
| I04         | US3   | T3.3                                               | M03                                                  | US10     | T10.1                        |
| I05         | US3   | T3.1                                               | M04                                                  | US10     | T10.3; each ADR in its story |
| I06         | US3   | T3.2, T3.3                                         | M05                                                  | US10     | T10.6                        |
| I07         | US3   | T3.2                                               | 2.2: job layout, `deploy` needs `e2e`                | US6, US7 | T6.1, T7.7                   |
| S01         | US4   | T4.2                                               | 2.2: published build from the Node 26 leg            | US6      | T6.1                         |
| S02         | US4   | T4.2                                               | 2.2: `SITE_URL` only where the origin is known       | US6      | T6.1                         |
| S03         | US4   | T4.2                                               | 2.2: one summary check                               | US6, US7 | T6.1, T7.7                   |
| S04         | US4   | T4.2, T4.4                                         | 2.2: `.nvmrc` 24, `.npmrc` `engine-strict`           | US1      | T1.2                         |
| S05         | US4   | T4.3                                               | 2.2: locale files in `src/locales/`, in-repo backend | US3      | T3.1, T3.2                   |
| S06         | US5   | T5.1, T5.2                                         | 2.2: the plugin answers the request itself           | US4      | T4.3                         |
| S07         | US5   | T5.1, T5.2                                         | 2.2: own port for the browser tests                  | US7      | T7.1                         |
| S08         | US5   | T5.1, T5.2                                         | 2.2: `check` runs what `verify` runs                 | US8      | T8.4                         |
| S09         | US5   | T5.1                                               | W01                                                  | US4      | T4.2                         |
| S10         | US5   | T5.1, T5.2                                         | D1-D11 as ADR-0015 to ADR-0022                       | US1-US9  | the ADR task of each story   |
| S11         | US5   | T5.1, T5.2                                         | D12                                                  | US10     | T10.6                        |
|             |       |                                                    | D13                                                  | US6, US7 | T6.1, T6.3; T7.9             |
|             |       |                                                    | D14                                                  | US9      | T9.1, T9.2, T9.4             |
