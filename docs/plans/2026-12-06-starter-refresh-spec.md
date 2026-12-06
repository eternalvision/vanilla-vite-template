# Starter refresh - specification

| Field      | Value                                                                                                                |
| ---------- | -------------------------------------------------------------------------------------------------------------------- |
| Version    | 1.1                                                                                                                  |
| Status     | approved by the owner on 2026-12-07, every choice of section 2.2 included                                            |
| Date       | 2026-12-06, revised 2026-12-07                                                                                       |
| Phase      | F1 specification (no plan, no code, no issues yet)                                                                   |
| Tracker    | GitHub Issues of `eternalvision/vanilla-vite-template`; US0 is issue #6; the epic and story issues are created in F3 |
| Assignment | Owner's brief of 2026-12-06 (chat): "this must be and become a very convenient starter on the latest versions"       |
| Materials  | None outside this file; the one new screen is wireframe W01 in section 6                                             |
| Decisions  | Recorded as ADRs in `docs/adr/` (project convention); the repository has no `docs/decisions.md`                      |

Changelog:

- 1.0 (2026-12-06): first draft.
- 1.1 (2026-12-07): the owner's answers to questions Q1-Q7 of version 1.0 recorded as decisions
  D5-D11; prerequisite story US0 added; browser tests in three engines as their own CI job; local
  404 middleware; Node floor 24.15.0; section 9 has no open question left. Requirement and
  criterion ids of 1.0 are kept; new ones are appended, so some ids are not in reading order.
- 1.1 approved by the owner on 2026-12-07 (chat: "Approved").

Every statement about the current code was checked in the repository on 2026-12-06. Anything that
could not be checked is marked **not verified** and collected in section 10.

## 1. Purpose

The template works, but four things stand between it and "a very convenient starter on the latest
versions":

- **It contradicts itself.** `src/lib/dom.js` documents "the layout is rendered once", while
  `startApp` in `src/bootstrap.js` re-renders the whole `layout` on every `update()`. The comment
  on `escapeValue: false` in `src/i18n.js` says the DOM is written through `textContent`; it is
  written through `innerHTML` with escaping by the `html` tag.
- **A broken build can be published.** `.github/workflows/deploy.yml` deploys on every push to
  `main` independently of `.github/workflows/ci.yml`, and builds a second time.
- **It is behind.** Vitest 4 (latest 5), jsdom 30 (31), i18next 26 (27), plus minors; nothing keeps
  it current after this pass.
- **A static site is missing static-site basics and browser-level checks.** No `404.html`, no
  sitemap, no test that runs in a real browser, no accessibility check, no coverage floor.

The refresh closes all four. It does not change what the template is: a framework-free, multi-page,
content-first starter (ADR-0010, ADR-0011).

## 2. Decisions

### 2.1 Decided by the owner

D1-D4 come from the brief of 2026-12-06, which records only the outcome; their alternatives were
written down by the author of this specification so that the future ADRs have them. D5-D11 are the
owner's answers of 2026-12-07 to the questions of version 1.0, relayed to the author by the
coordinating session; their alternatives are the options that were put to the owner. D9, D10 and
D11 are recommendations of version 1.0 that the owner accepted by not objecting.

| Id  | Date       | Decision                                                                                                                                                                                                                                                                              | Alternatives considered                                                                                                                                                                 |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | 2026-12-06 | **Content region.** The shell (header, footer) renders on start and on language change. A page's `update()` re-renders only the page's content region. The public API of `startApp` stays as close as possible to today's.                                                            | Keep the whole-page re-render of ADR-0013 and correct the comment in `dom.js` instead; a region map per page; lit-html (ADR-0011 already rejects it as a default).                      |
| D2  | 2026-12-06 | **Locales as hashed dynamic imports.** Drop `i18next-http-backend`. Non-fallback locales load through `import.meta.glob` dynamic imports, hashed by Vite. Keep i18next (upgrade to 27) and `i18next-browser-languagedetector`. The fallback locale stays bundled (ADR-0012).          | Keep the HTTP backend and unhashed JSON in `public/`; bundle every language; add `i18next-resources-to-backend` (a new dependency for about ten lines of glue); remove i18next.         |
| D3  | 2026-12-06 | **Deploy gated by CI.** Pages deploy becomes a job of the CI workflow with `needs: verify`, running only on push to `main` and on `workflow_dispatch`. The separate `deploy.yml` is removed. The artifact is built once.                                                              | Keep two workflows (today: a red CI does not stop a deploy); trigger the deploy with `workflow_run` after CI; a reusable workflow called from both.                                     |
| D4  | 2026-12-06 | **Renovate.** Dependency updates through Renovate with a config file in the repository: related packages grouped (Vitest family, Tailwind family, i18next family), automerge for patch and minor updates of devDependencies only when CI is green. The owner installs the GitHub App. | Dependabot (weaker grouping and automerge rules); a manual `npm outdated` pass (the state that produced today's backlog); self-hosted Renovate in a workflow (needs a token to manage). |
| D5  | 2026-12-07 | **Node 24 floor.** `engines` is `>=24.15.0`, the CI matrix is Node 24 and 26, `.nvmrc` moves to 24. The owner switches his local Node from 22.23 (manual step).                                                                                                                       | Floor 22.22.2 with matrix 22, 24, 26; keep `>=22.12.0` and accept engine warnings from jsdom 31.                                                                                        |
| D6  | 2026-12-07 | **Three browser engines.** The Playwright smoke tests and the axe checks run in Chromium, Firefox and WebKit.                                                                                                                                                                         | Chromium only (the recommendation of version 1.0; the owner chose the wider option).                                                                                                    |
| D7  | 2026-12-07 | **Local 404 like production.** A small plugin in `conf/` makes the dev and the preview server answer an unknown path with `404.html` and status 404. The browser tests cover a nested missing path.                                                                                   | Leave Vite's bare 404, open `/404.html` directly in tests and check the real behaviour only after deploy.                                                                               |
| D8  | 2026-12-07 | **Rule file and handoff first.** A separate small task before F3 adds `CLAUDE.md`, with the explicit line that decisions are ADRs in `docs/adr`, not `docs/decisions.md`, and the first `docs/handoff.md`. It is story US0 of this specification.                                     | Fold both into US10; migrate the project to `docs/decisions.md`.                                                                                                                        |
| D9  | 2026-12-07 | **Coverage floor from measurement.** First close the three cheap gaps (the plugin hooks, `findHtmlEntries`, page entries treated alike). Then each threshold is the measured value rounded down to a multiple of 5, never below statements 80, branches 85, functions 65, lines 80.   | Lock 80 / 85 / 65 / 80 now; `thresholds.autoUpdate` (a test run that edits a tracked file, against ADR-0006).                                                                           |
| D10 | 2026-12-07 | **Renovate cadence.** A weekly schedule and a minimum release age of 3 days.                                                                                                                                                                                                          | Pull requests as soon as a version is published.                                                                                                                                        |
| D11 | 2026-12-07 | **Protected `main`.** `main` requires the CI gate to pass, and auto-merge is allowed in the repository. Both are settings the owner changes by hand.                                                                                                                                  | Leave `main` unprotected and rely on Renovate's own waiting rule.                                                                                                                       |

Standing preference applied (project memory, 2026-08-27): every dependency goes to its latest
major and each upgrade is verified empirically, not assumed.

### 2.2 Choices made in this specification inside those decisions

These are placement and mechanism details that follow from D1-D11. They are stated so the owner can
object before approving; they are not open questions.

| Follows | Choice                                                                                                                                                                                                                   | Why                                                                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D2      | Locale files move from `public/locales/<lng>/common.json` to `src/locales/<lng>/common.json`.                                                                                                                            | `import.meta.glob` needs them in the module graph; files left in `public/` would also be copied to `dist/` unhashed, which is the duplication ADR-0012 lists as its own negative.              |
| D2      | The loader is a small i18next backend object inside `src/i18n.js`, built by a factory that receives the loader map. No new runtime dependency.                                                                           | D2 fixes the dependency set to i18next and the detector; a factory makes the failure path testable with a rejecting loader.                                                                    |
| D3, D6  | CI has three kinds of job. `verify`: the gate without browsers, on Node 24 and 26. `e2e`: one leg per browser engine on one Node version, after `verify`, against the build `verify` made. `deploy`: after both.         | Browser tests inside `verify` would run 2 Node versions times 3 engines. As their own matrix they run three legs in parallel and download the build instead of making it again.                |
| D3      | `deploy` needs `verify` **and** `e2e`. D3 says `needs: verify`; with the browser tests in their own job, depending on `verify` alone would publish a build whose browser tests failed.                                   | Keeps the intent of D3: nothing is published from a commit that did not pass the whole gate.                                                                                                   |
| D3      | The Node 26 leg of `verify` builds with `BASE_PATH=<repository name>` and is the only producer of the build that `e2e` tests and `deploy` publishes. The Node 24 leg builds at the root.                                 | "Built once" stays true and the tested files are the published files. The sub-path is the case ADR-0008 names as the one that breaks silently; the root build still proves that case compiles. |
| D3      | `SITE_URL` is set only where the Pages origin is known (push to `main`, `workflow_dispatch`). Pull request builds run with it unset.                                                                                     | Both branches of the sitemap logic (set and unset) are exercised by real CI runs.                                                                                                              |
| D11     | The workflow ends with one summary check that succeeds only when every `verify` and `e2e` leg succeeded. It is the one check the rule on `main` requires.                                                                | Matrix legs are named after Node versions and engines. A required check whose name disappears when the matrix changes blocks every pull request; a skipped job counts as passed.               |
| D5      | `.nvmrc` holds `24`, not `26`.                                                                                                                                                                                           | Working on the lowest supported line is what catches an API that only the newer line has; Node 26 is covered by CI, which also builds the published site on it.                                |
| D5      | A tracked `.npmrc` sets `engine-strict=true`.                                                                                                                                                                            | Checked with npm 12 on Node 22: without it, a root `engines` range that is not met only prints a warning and the install goes on, so the floor would be advice, not a floor.                   |
| D7      | The plugin answers the request itself. It handles only document requests (`Accept: text/html`) that no page matches; a missing script or image keeps Vite's plain 404; if the project has no `404.html` it does nothing. | A prototype showed that rewriting the request to `/404.html` and leaving it to Vite sends status 200.                                                                                          |
| D8      | US0 runs as a small task: one issue of its own, proposed and created ahead of the F3 batch, no plan document, review by another model.                                                                                   | The rule lets a small task skip F1 and F2; implementation sessions start by reading the handoff, so it has to exist before US1.                                                                |
| -       | The browser tests' preview server uses its own port, distinct from 9999 (dev) and 8888 (preview), and is started and stopped by Playwright.                                                                              | A test run must never attach to, or stop, a server the developer is running.                                                                                                                   |
| -       | `npm run check` runs the same commands as the CI `verify` job.                                                                                                                                                           | The README calls `check` "the gate CI runs"; today CI adds coverage and a build that `check` omits.                                                                                            |

### 2.3 ADR impact

No ADR file is written in F1. The project's convention (see ADR-0013, ADR-0014) is that a new ADR
names what it amends and the older file stays untouched; this refresh keeps it.

| New ADR                                               | Records                                                                                                                            | Amends or supersedes                                                                                                                                                               | Written in |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| ADR-0015 Shell and content region                     | D1                                                                                                                                 | Supersedes the "re-render the page" half of ADR-0013 (translating in templates stays). Realises ADR-0011, whose text names `withPreservedFocus`; the code has `withPreservedView`. | US2        |
| ADR-0016 Locales as hashed dynamic imports            | D2, the move to `src/locales/`                                                                                                     | Amends ADR-0012: the fallback stays bundled; "imported from `public/` on purpose" and "exists twice in the output" stop being true.                                                | US3        |
| ADR-0017 Deploy is a gated job of CI                  | D3, the job layout of section 2.2, the summary check                                                                               | Supersedes the last decision bullet of ADR-0008 (`deploy.yml`); `BASE_PATH` and the rest stay. Amends ADR-0006 (the CI list).                                                      | US6        |
| ADR-0018 Renovate keeps dependencies current          | D4, D10, D11: grouping, automerge rules, cadence, the protected branch                                                             | None. Addresses the "pinned to a fast-moving toolchain" risk in `docs/architecture.md`.                                                                                            | US9        |
| ADR-0019 Browser tests, accessibility, coverage floor | D6, D9: Playwright smoke tests and axe in three engines as their own CI job, the threshold rule, what runs in hooks and what in CI | Amends ADR-0006.                                                                                                                                                                   | US7, US8   |
| ADR-0020 404 page, sitemap, generated robots.txt      | D7: `404.html`, `appType: 'mpa'`, the dev and preview plugin, `sitemap.xml` and the `Sitemap:` line driven by `SITE_URL`           | Amends ADR-0014 (one discovered page is excluded from the sitemap), ADR-0008 (`SITE_URL` gains a second job), ADR-0010.                                                            | US4, US5   |
| ADR-0021 Rolldown-native build options                | `build.rolldownOptions` and `output.codeSplitting` replace the deprecated `rollupOptions` and `manualChunks`                       | Amends ADR-0005 and ADR-0010/0014 where they name `build.rollupOptions.input`. The single-vendor-chunk decision itself is unchanged.                                               | US1        |
| ADR-0022 Supported Node versions                      | D5: floor 24.15.0, CI on 24 and 26, `.nvmrc` on 24                                                                                 | None; no ADR records a Node policy today. Replaces the comment in `ci.yml` and the Node line of the README.                                                                        | US1        |

ADR-0001 to ADR-0004, ADR-0007 and ADR-0009 are not affected. D8 needs no ADR: the project rule file
it creates is itself the record.

## 3. Terms

| Term            | Meaning                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| Shell           | Header (logo, link, language switcher) and footer, shared by every page. A function of the language only.      |
| Content region  | The single element between header and footer whose contents the page owns and `update()` replaces.             |
| Fallback locale | `en`, compiled into the JavaScript bundle so the first paint has text (ADR-0012).                              |
| Locale chunk    | A content-hashed JavaScript file emitted by the build for one non-fallback language, loaded on demand.         |
| `verify`        | The CI job that runs the gate without browsers on every Node version of the matrix.                            |
| `e2e`           | The CI job that runs the browser tests, one leg per engine, against the build made by `verify`.                |
| Summary check   | The last CI job, green only when every `verify` and `e2e` leg is green; the check that `main` requires.        |
| Published build | The `dist/` made once per workflow run by the Node 26 leg of `verify`; tested by `e2e`, published by `deploy`. |
| Gate            | Lint, format check, type check, meta sync check, unit tests with coverage, build, browser tests.               |
| Unknown path    | A document request that matches no page of the site.                                                           |
| Edge / error    | Marks an acceptance criterion that covers a failure or boundary case; every story has at least one.            |

## 4. Scope

**In scope:** the eleven items of the brief and the prerequisite of D8, grouped into the eleven
user stories of section 5, plus three defects found while reading the code that sit inside those
items (section 8, "Found").

**Out of scope:**

- A client-side router, server rendering or prerendering, a diffing renderer (ADR-0010, ADR-0011).
- Shell content that depends on page state. The shell stays a function of the language.
- Deriving `SUPPORTED_LANGUAGES` from the folder names; the explicit array and the parity test stay.
- More i18n namespaces than `common`. The loader accepts them; only `common` is tested.
- Recovery from a stale locale chunk after a redeploy (see risks); the page falls back to English.
- Visual regression screenshots, Lighthouse or performance budgets in CI, a service worker.
- Branded browsers (Chrome, Edge, Safari on macOS) and mobile emulation in the browser tests.
- Deploy configuration for hosts other than GitHub Pages; custom domains; CSP headers.
- Migrating to TypeScript sources (ADR-0004).
- Editing ADR-0001 to ADR-0014, or moving the project to the `docs/decisions.md` layout (D8).
- Creating tracker issues, branches, commits (phases F3 and F4).

## 5. Requirements and user stories

One user story is later one branch and one pull request. Requirement ids carry the area: G project
rules, U toolchain and updates, R rendering, I internationalisation, S static site, P pipeline, T
tests, M documentation, X cross-cutting. Acceptance criteria are numbered per story.

### 5.0 Cross-cutting requirements

| Id  | Requirement                                                                                                                                                                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| X01 | `startApp(renderContent, { titleKey })` keeps its parameters and returns `{ root, update }`; `src/main.js` and `src/about.js` need no change to their calls.                            |
| X02 | Runtime dependencies after the refresh are `i18next` and `i18next-browser-languagedetector` only. New devDependencies are limited to `@playwright/test` and `@axe-core/playwright`.     |
| X03 | Each story ships its own tests, the ADR of section 2.3 that records it, and the passages of `README.md` and `docs/architecture.md` it makes untrue. US10 is the final consistency pass. |
| X04 | A build never edits tracked files (ADR-0006). Nothing in this refresh writes into the working tree during `build`, `test` or `check`.                                                   |
| X05 | No secret, token or personal data enters the repository; Renovate runs as the hosted GitHub App, so the workflows need no new secret.                                                   |

### US0 - Project rule file and first handoff (prerequisite, before F3)

As the owner, I want the repository to state its own rules and current state, so that every later
session starts from the repository and not from a chat, and nobody creates `docs/decisions.md`
beside fourteen ADRs.

| Id  | Requirement                                                                                                                                                                                                                                                                                                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G01 | `CLAUDE.md` in the project root: what the project is in a few lines; the explicit line "decisions are ADRs in `docs/adr`, not `docs/decisions.md`"; where specifications and plans live (`docs/plans/`); tracker (GitHub Issues) and development branch (`main`); the gate command; pointers to `docs/architecture.md` and `docs/handoff.md`. |
| G02 | `CLAUDE.md` states only what is specific to this project. It repeats no global rule and holds no secret and no personal data.                                                                                                                                                                                                                 |
| G03 | `docs/handoff.md` in the format of the spec-driven skill, at most 3 kB: state and phase, what is done, the next step, open questions, risks, decisions by id (D1-D11 of this specification until the ADRs exist), materials, the prompt for the next session.                                                                                 |
| G04 | Nothing else changes: no code, no ADR, no `docs/decisions.md`.                                                                                                                                                                                                                                                                                |

US0 is done after this specification is approved and before F3. It is not part of the F3 batch: it
gets one issue of its own (section 2.2).

| AC            | Criterion                                                                                                                                                         | How to verify                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| AC-01         | `CLAUDE.md` exists in the root, is tracked by git, and contains every item of G01, the decisions line among them in one explicit sentence.                        | `git ls-files CLAUDE.md`; `grep -n "docs/adr" CLAUDE.md`; read against G01. |
| AC-02         | `docs/handoff.md` exists with every heading of the skill's handoff template, names the phase current on the day it is written and links this specification.       | Read against the template.                                                  |
| AC-03 (edge)  | `docs/handoff.md` is at most 3 kB.                                                                                                                                | `wc -c docs/handoff.md` prints at most 3072.                                |
| AC-04 (edge)  | The change adds exactly two files. `docs/decisions.md` does not exist and `docs/adr/` is untouched.                                                               | `git diff --stat main` lists `CLAUDE.md` and `docs/handoff.md` only.        |
| AC-05 (error) | `npm run check` passes with the two files present (Prettier checks Markdown), and neither file contains a token, a password, an e-mail address or a private path. | Run `npm run check`; read both files.                                       |
| AC-06 (edge)  | `CLAUDE.md` does not contradict this specification: Node version, gate command and document paths in it equal those decided here.                                 | Read side by side with D5, D8 and section 7.1.                              |

### US1 - Toolchain on the latest majors

As a developer starting a project from the template, I want every dependency on its latest major
and the build config free of deprecated options, so that I do not begin with an upgrade backlog.

| Id  | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U01 | Upgrade every dependency to the latest version, majors included. Known on 2026-12-06: `vitest`, `@vitest/coverage-v8`, `@vitest/ui` 4.1.11 to 5.1.2; `jsdom` 30.0.1 to 31.0.1; `i18next` 26.4.0 to 27.2.11; minors for `vite` (8.4.1), `eslint` (10.16.0), `tailwindcss` and `@tailwindcss/vite` (4.3.5), `prettier`, `lint-staged`, `globals`, `@types/node`, `rollup-plugin-visualizer`, `eslint-config-prettier`, `i18next-browser-languagedetector`. |
| U02 | `vite.config.js` uses `build.rolldownOptions` and `output.codeSplitting`. Verified in the installed Vite 8.2.2 and rolldown 1.2.6 types: `build.rollupOptions` is a deprecated alias, `output.manualChunks` and `output.advancedChunks` are deprecated in favour of `output.codeSplitting`. The output stays one `vendor` chunk.                                                                                                                         |
| U03 | Node (D5): `engines.node` is `>=24.15.0`, `.nvmrc` holds `24`, the CI matrix is 24 and 26, and the README and the comment in `ci.yml` say the same. The reason for the floor is jsdom 31, which requires `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0`; today the project declares `>=22.12.0`, `.nvmrc` 22.12 and a matrix of 22 and 24.                                                                                                                       |
| U04 | Adjust code and tests to the breaking changes that apply (section 7.3), without weakening an assertion.                                                                                                                                                                                                                                                                                                                                                  |
| U13 | The floor is enforced, not advised: a tracked `.npmrc` with `engine-strict=true` makes `npm ci` and `npm install` stop on an unsupported Node with npm's `EBADENGINE` message, which names the required range.                                                                                                                                                                                                                                           |
| U05 | Repair `.gitignore`: the line `.envcoverage` is two entries run together, so today neither `.env` nor `coverage/` is ignored. Add `.vitest/` (Vitest 5 writes its artifacts there).                                                                                                                                                                                                                                                                      |

| AC            | Criterion                                                                                                                                                                                     | How to verify                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| AC-01         | `npm outdated` reports nothing on the day the pull request is opened.                                                                                                                         | Run `npm outdated`; empty output.                                                                             |
| AC-02         | `npm run check` and `npm run build` pass on Node 24 and on Node 26.                                                                                                                           | Green `verify` run on the pull request, both legs.                                                            |
| AC-03         | No `rollupOptions`, `manualChunks` or `advancedChunks` remains in `vite.config.js` or `conf/`; the build emits exactly one `js/vendor-*.js` and the same set of page chunks as before.        | `git grep`; compare the build listing before and after; `tests/build-helpers.test.js` covers the helper kept. |
| AC-04 (edge)  | `npm ci` succeeds on Node 24.15.0 exactly with `engine-strict` on, so every dependency accepts the floor; `engines`, `.nvmrc`, the matrix, the workflow comment and the README agree with D5. | One run on 24.15.0 through a version manager, recorded in the pull request; read the five places.             |
| AC-05 (edge)  | The focus and caret tests in `tests/dom.test.js` and `tests/page.test.js` pass under jsdom 31 with no assertion removed or loosened (jsdom 31 changed focus handling).                        | Review the test diff; tests green.                                                                            |
| AC-06 (error) | `git check-ignore .env coverage/x .vitest/x` prints all three paths; running `npm run test:coverage` leaves `git status` clean.                                                               | Run both commands.                                                                                            |
| AC-07 (error) | On Node 22, a plain `npm ci` exits non-zero with `EBADENGINE` and the required range `>=24.15.0` in its output, instead of installing with a warning.                                         | One run on Node 22, recorded in the pull request.                                                             |

### US2 - Shell and content region

As a developer, I want `update()` to replace only my page's content, so that the code does what
`src/lib/dom.js` says and a state change never disturbs the header or footer.

| Id  | Requirement                                                                                                                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R01 | The shell renders on start and on `languageChanged`; `document.documentElement.lang` and `document.title` are set at the same two moments.                                    |
| R02 | `update()` replaces only the content region, through `renderInto` and `withPreservedView`.                                                                                    |
| R03 | Listeners stay delegated on `root`; nothing is re-bound after a render.                                                                                                       |
| R04 | The language buttons opt into focus restoration (`data-focus-key`). Today they do not, so activating one from the keyboard drops focus to `<body>` when the shell re-renders. |
| R05 | The doc comments of `src/lib/dom.js`, `src/bootstrap.js` and `src/main.js` describe the implemented behaviour.                                                                |

| AC            | Criterion                                                                                                                                                                          | How to verify                                                                |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| AC-01         | The existing calls in `src/main.js` and `src/about.js` and the existing tests in `tests/page.test.js` work without changing a call to `startApp`.                                  | `npm run typecheck`, `npm test`; the diff shows no change at the call sites. |
| AC-02         | After `update()`, the `<header>` and `<footer>` elements are the same nodes as before, and the content shows the new state.                                                        | New unit test comparing node identity with `toBe`.                           |
| AC-03         | After a language change, header, footer and content are all in the new language, `<html lang>` and `document.title` follow, and the active button has `aria-current="true"`.       | New unit test with a second language.                                        |
| AC-04 (edge)  | With a language button focused, `update()` leaves `document.activeElement` on that same node, with no `data-focus-key` involved.                                                   | New unit test.                                                               |
| AC-05 (edge)  | A language change while a `data-focus-key` text field is focused keeps focus and caret position in the re-rendered field.                                                          | New unit test.                                                               |
| AC-06 (edge)  | With focus on a language button, activating it leaves focus on the button of the new language in the re-rendered shell, not on `<body>`.                                           | New unit test; repeated in three engines by US7 AC-03.                       |
| AC-07 (error) | A `renderContent` that throws inside `update()` propagates the error and leaves shell and content exactly as they were. A missing `#app` still throws the error that names `#app`. | New unit test; the existing "refuses to start without a mount point" test.   |

### US3 - Locales as hashed dynamic imports

As a visitor, I want my language to arrive as a cacheable hashed file, and as a developer I want
one fewer dependency and no second copy of the fallback locale in the output.

| Id  | Requirement                                                                                                                                                                                                                       |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I01 | Remove `i18next-http-backend` and the `backend.loadPath` option. Upgrade i18next to 27.                                                                                                                                           |
| I02 | Move the locale files to `src/locales/<lng>/common.json`; `public/locales/` ceases to exist.                                                                                                                                      |
| I03 | The fallback locale is a static import and is initialised synchronously, as today. Other languages load through `import.meta.glob` dynamic imports wrapped as an i18next backend.                                                 |
| I04 | Each locale chunk's file name carries the language code (for example `js/locale-uk-common-<hash>.js`). With today's `chunkFileNames`, both chunks come out as `js/common-<hash>.js` (measured in a prototype).                    |
| I05 | A locale chunk that fails to load leaves the page working in the fallback language, with the failure reported once to the console and no unhandled rejection.                                                                     |
| I06 | `tests/locales.test.js` reads `src/locales/` and keeps enforcing one folder per supported language, identical key sets and no empty value.                                                                                        |
| I07 | Correct the comment on `escapeValue: false`: markup is assigned through `innerHTML`, and every interpolated value, translations included, is escaped by the `html` tag in `src/lib/html.js`; i18next escaping would escape twice. |

Measured in a throwaway copy on Vite 8.2.2 (not committed anywhere): the approach builds, the
vendor chunk drops from 56.60 kB to 49.80 kB (gzip 18.03 kB to 15.68 kB), `dist/` no longer contains
`locales/`, the English strings occur in one emitted file, and a Vitest test in jsdom loads `uk`
through the glob.

| AC            | Criterion                                                                                                                                                                                             | How to verify                                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| AC-01         | `i18next-http-backend` is absent from `package.json`, the lockfile and all source and current docs.                                                                                                   | `npm ls i18next-http-backend` is empty; `git grep -il i18next-http-backend -- . ':!docs/adr' ':!docs/plans'` is empty. |
| AC-02         | `public/locales/` does not exist and a build emits no `dist/locales/`.                                                                                                                                | `ls`; build listing.                                                                                                   |
| AC-03         | i18next is initialised synchronously and fallback keys resolve with no dynamic import. The fallback strings occur in exactly one emitted JavaScript file.                                             | Existing `tests/i18n.test.js`; `grep -l "framework tax" dist/js/*` returns one file.                                   |
| AC-04         | `changeLanguage('uk')` loads the `uk` bundle and `t()` returns the value written in `src/locales/uk/common.json`.                                                                                     | New unit test.                                                                                                         |
| AC-05         | The build emits one hashed chunk per non-fallback language with the language code in its name. Editing one string in one locale leaves the `vendor` chunk and the other locale chunks byte-identical. | Build listing; build twice around a one-string edit and compare file names.                                            |
| AC-06 (error) | With a loader that rejects, the switch does not throw, no unhandled rejection is raised, `t()` returns fallback text, and the failure is logged once.                                                 | New unit test through the backend factory; repeated in three engines by US7 AC-06.                                     |
| AC-07 (edge)  | An unsupported language (`?lng=de`) resolves to the fallback with no import attempted; `uk-UA` resolves to `uk`.                                                                                      | New unit test.                                                                                                         |
| AC-08 (edge)  | Removing one key from one locale makes `tests/locales.test.js` fail and name the key.                                                                                                                 | Demonstrate once during implementation, then revert.                                                                   |
| AC-09         | The comment in `src/i18n.js` matches I07, and a test proves that a translation value containing markup reaches the DOM as text.                                                                       | Review; new or existing unit test with a translation such as `<img src=x onerror=...>`.                                |
| AC-10 (edge)  | With i18next `debug: true`, initialisation logs no deprecation warning about the backend's calling convention (i18next 27 warns for backends without `callbackApi`).                                  | New unit test capturing the logger, or a dev-server console check recorded in the pull request.                        |

### US4 - 404 page

As a visitor who follows a dead link, I want a page that says so, in my language, with a way home;
as a developer, I want my local servers to treat a dead link the way the host will.

| Id  | Requirement                                                                                                                                                                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S01 | Add `404.html` in the project root with its own entry module. It is discovered by `conf/htmlEntries.js` like any page and uses the shell (W01).                                                                                                                     |
| S02 | New translation keys for title, body and the home link, in all three locales.                                                                                                                                                                                       |
| S03 | The page carries `<meta name="robots" content="noindex">`; no other page does.                                                                                                                                                                                      |
| S04 | Every URL the page emits is built from the base path, because a static host serves `404.html` for a missing path at any depth.                                                                                                                                      |
| S05 | Set `appType: 'mpa'` in `vite.config.js`. Verified in Vite 8.2.2: with the default `'spa'`, the dev and preview servers rewrite an unknown path to `index.html` before any plugin can see it, which is wrong for a multi-page site and hides dead links.            |
| S12 | A plugin in `conf/` (D7) makes the dev server and the preview server answer an unknown path with the 404 page and status 404, at the root and under `BASE_PATH`, at any depth. In dev the page goes through Vite's HTML transform, so it works like any other page. |
| S13 | The plugin handles only document requests that no page matches. Existing pages, extension-less page URLs (`/about`), and requests for missing scripts, styles or images behave as without it. In a project without `404.html` it does nothing.                      |
| S14 | The decision "is this an unknown path" is a pure function in `conf/` with unit tests; the plugin only wires it into the two servers. No new dependency.                                                                                                             |

Measured in a throwaway copy on Vite 8.2.2 (not committed anywhere): a plugin of about thirty lines
that hooks both servers after Vite's own middlewares answers `/nope` and `/deep/er/nope.html` with
the 404 page and status 404, in dev and in preview, at the root and under `/my-repo/`, while `/`,
`/about.html` and `/about` keep status 200 and a missing `.js` stays a plain 404. Rewriting the
request to `/404.html` instead of answering it returned status 200.

| AC             | Criterion                                                                                                                                                                                  | How to verify                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| AC-01          | `npm run build` emits `dist/404.html` with no page list edited anywhere.                                                                                                                   | Build listing; `git diff` shows no page registration.                                                 |
| AC-02          | The page renders the shell, a heading, a body line and a link to the home page; the new keys exist in `en`, `uk` and `ru`.                                                                 | Template unit test; `tests/locales.test.js`.                                                          |
| AC-03          | `dist/404.html` contains the `noindex` meta tag; `dist/index.html` and `dist/about.html` do not.                                                                                           | `grep` in `dist/`.                                                                                    |
| AC-04 (edge)   | Built with `BASE_PATH=my-repo`, every `src` and `href` in `dist/404.html` and in its rendered markup starts with `/my-repo/`; none is relative and none is root-absolute outside the base. | Build with the variable and inspect; automated by US7 AC-10.                                          |
| AC-05 (error)  | The dev server and the preview server answer `/<base>nope` and `/<base>deep/er/nope.html` with status 404 and the markup of the 404 page, for the root base and for `BASE_PATH=my-repo`.   | Unit test of the pure function; `curl -i -H 'Accept: text/html'` against both servers, both bases.    |
| AC-06 (manual) | After the first deploy, a missing path under the project's Pages URL returns the 404 page with status 404.                                                                                 | Owner or implementer requests such a URL; the Pages API field `custom_404` (today `false`) is `true`. |
| AC-07 (edge)   | With the plugin active, `/<base>`, `/<base>about.html` and `/<base>about` answer 200 with their own page, and a request for a missing script answers 404 without the 404 page's markup.    | Unit test of the pure function; `curl` against the preview server.                                    |
| AC-08 (edge)   | With `404.html` removed from the project, the dev server starts, the build passes, and an unknown path gets Vite's plain 404 with no error in the server log.                              | One run in a scratch state, recorded in the pull request; unit test of the "no 404 page" branch.      |

### US5 - Sitemap and robots.txt

As the owner of a deployed site, I want a sitemap generated from the pages that exist and announced
in `robots.txt`, without maintaining either by hand.

| Id  | Requirement                                                                                                                                                                                                      |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S06 | When `SITE_URL` is set, the build emits `dist/sitemap.xml` (sitemaps.org schema 0.9) with one `<loc>` per discovered page except `404.html`. The index page is listed as the directory URL, others with `.html`. |
| S07 | When `SITE_URL` is set, `dist/robots.txt` ends with `Sitemap: <SITE_URL><base>sitemap.xml`. The rules already in `public/robots.txt` are kept.                                                                   |
| S08 | When `SITE_URL` is unset, no sitemap is emitted and `robots.txt` has no `Sitemap:` line. A relative or empty `Sitemap:` value is never written.                                                                  |
| S09 | The sitemap has no `<lastmod>`: the same commit always produces the same file.                                                                                                                                   |
| S10 | `SITE_URL` must be an absolute `http` or `https` origin; anything else fails the build with a message that names the variable. Today a malformed value silently produces wrong Open Graph URLs.                  |
| S11 | The logic is a pure function in `conf/` (inside or beside `conf/appMetaPlugin.js`; the plan picks) with unit tests, wired into the build by the plugin.                                                          |

| AC            | Criterion                                                                                                                                                                                        | How to verify                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| AC-01         | With `SITE_URL=https://example.test` and `BASE_PATH=my-repo`, `dist/sitemap.xml` is well-formed and lists exactly `https://example.test/my-repo/` and `https://example.test/my-repo/about.html`. | Unit test of the builder; build and read the file. |
| AC-02         | In the same build, `dist/robots.txt` keeps `User-agent: *` and `Allow: /` and ends with `Sitemap: https://example.test/my-repo/sitemap.xml`.                                                     | Build and read the file.                           |
| AC-03 (edge)  | With `SITE_URL` unset, the build exits 0, `dist/sitemap.xml` does not exist and `dist/robots.txt` contains no `Sitemap:`.                                                                        | Build; `ls`, `grep`.                               |
| AC-04 (edge)  | `SITE_URL=https://example.test///` gives the same output as without the trailing slashes.                                                                                                        | Unit test.                                         |
| AC-05 (error) | `SITE_URL=example.test` and `SITE_URL=ftp://example.test` each fail the build with a non-zero exit and a message containing `SITE_URL`.                                                          | Unit test of the validation; one build run.        |
| AC-06         | A new `blog.html` appears in the sitemap with no configuration edited, and `404.html` never does.                                                                                                | Unit test over a list of entry names.              |
| AC-07 (edge)  | Two builds of the same commit produce byte-identical `sitemap.xml` and `robots.txt`.                                                                                                             | Build twice and compare.                           |

### US6 - Deploy gated by CI

As the owner, I want the site published only from a commit that passed the whole gate, built once.

| Id  | Requirement                                                                                                                                                                                                                                     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P01 | `.github/workflows/ci.yml` gains a `deploy` job with `needs: verify`; `.github/workflows/deploy.yml` is deleted. US7 later adds `e2e` to what `deploy` needs.                                                                                   |
| P02 | `deploy` runs only for a push to `main` or a `workflow_dispatch` on `main`. It contains no checkout, install or build: it publishes the build uploaded by `verify`.                                                                             |
| P03 | The Node 26 leg of `verify` builds with `BASE_PATH=<repository name>` and, where the Pages origin is available, `SITE_URL`; that `dist/` is the published build. The Node 24 leg builds at the root.                                            |
| P04 | A deploy in progress is never cancelled by a newer run: the job keeps the `pages` concurrency group with `cancel-in-progress: false`; workflow-level cancellation applies to pull request runs only.                                            |
| P05 | Least privilege: the workflow default stays `contents: read`; `pages: write` and `id-token: write` are granted to `deploy` only (plus whatever `actions/configure-pages` proves to need, see section 10).                                       |
| P06 | Actions on their latest majors. On 2026-12-06: `checkout` v7, `setup-node` v7, `upload-artifact` v7, `download-artifact` v8, `configure-pages` v6, `upload-pages-artifact` v5, `deploy-pages` v5 (the workflows use v5, v5, v4, -, v5, v4, v4). |
| P07 | The workflow ends with one summary check that always runs and succeeds only when every job of the gate succeeded (`verify` here; US7 adds `e2e`). It never reports success for a skipped or cancelled leg.                                      |

| AC            | Criterion                                                                                                                                                           | How to verify                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| AC-01         | `deploy.yml` is gone; `ci.yml` defines `verify` and `deploy`, and `deploy` declares `needs: verify`.                                                                | Read the workflow; the Actions graph of a run.                                               |
| AC-02         | On a pull request the `deploy` job is skipped. On the push to `main` that merges it, `deploy` starts only after every `verify` leg succeeded, and the site updates. | The two Actions runs of the story's own pull request and merge.                              |
| AC-03 (error) | If any `verify` leg fails on `main`, `deploy` does not run and the published site stays as it was.                                                                  | `needs` in the workflow; confirmed by the graph of the first red run, not provoked.          |
| AC-04         | The `deploy` job has no `actions/checkout`, no `npm ci` and no build step; the run shows exactly one build of the published `dist/`.                                | Read the workflow and the run log.                                                           |
| AC-05         | The published site carries absolute Open Graph image URLs and, once US5 is merged, a sitemap whose URLs start with the Pages URL.                                   | Fetch the deployed pages after the run.                                                      |
| AC-06 (edge)  | A `workflow_dispatch` on a branch other than `main` runs `verify` and skips `deploy`.                                                                               | The `if:` condition; one manual dispatch on the story branch.                                |
| AC-07 (edge)  | A second push to `main` while a deploy is running does not cancel that deploy.                                                                                      | Concurrency settings in the workflow (inspection).                                           |
| AC-08         | Only `deploy` holds `pages: write` and `id-token: write`; every action reference is at the major listed in P06.                                                     | Read the workflow.                                                                           |
| AC-09 (error) | With one `verify` leg failing, the summary check is red, not skipped and not green.                                                                                 | A deliberately failing lint commit on the story branch, removed before merge; the run graph. |

### US7 - Browser smoke tests and accessibility checks

As a developer, I want every page opened in real browsers on every change, so that a page that does
not render, a language that does not load, lost focus or an accessibility violation fails CI.

| Id  | Requirement                                                                                                                                                                                                                                                       |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T01 | Playwright tests with `@axe-core/playwright` cover `index.html`, `about.html` and `404.html`, in Chromium, Firefox and WebKit (D6), as three Playwright projects running the same tests.                                                                          |
| T02 | Tests run against `vite preview` serving `dist/`, on a dedicated port, started and stopped by Playwright. Locally `npm run test:e2e` builds first, so a stale `dist/` is never tested. In CI the suite uses the downloaded published build and never rebuilds it. |
| T03 | Tests navigate relative to the configured base, so the same suite passes at the root and under a sub-path.                                                                                                                                                        |
| T04 | Playwright uses the three browsers it downloads itself, with a fresh profile for every run: no `channel`, no persistent context, no connection to a running browser. The user's Chrome, Firefox or Safari and their profiles are never touched.                   |
| T05 | axe runs with the WCAG 2.0, 2.1 and 2.2 level A and AA rule tags, in the light and in the dark colour scheme (the template styles both, and contrast differs).                                                                                                    |
| T06 | A new script `npm run test:e2e` runs all three engines; one engine can be selected with Playwright's own `--project` flag. Browser tests are not part of the Husky hooks; they run in CI and on demand.                                                           |
| T07 | In CI a failing leg uploads its Playwright report and traces as an artifact named after the engine. `playwright-report/` and `test-results/` are git-ignored.                                                                                                     |
| T08 | No git worktrees are used to run or isolate these tests, locally or in CI.                                                                                                                                                                                        |
| T12 | CI job `e2e` (section 2.2): `needs: verify`, a matrix of the three engines with `fail-fast: false`, one Node version (26). Each leg downloads the published build, installs only its own engine with its system dependencies, and runs only its own project.      |
| T13 | `deploy` needs `verify` and `e2e`; the summary check of P07 covers the `e2e` legs.                                                                                                                                                                                |
| T14 | Focus criteria are written for keyboard activation (focus the control, press Enter or type), because engines differ on whether a mouse click focuses a button.                                                                                                    |

| AC            | Criterion                                                                                                                                                                                                              | How to verify                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| AC-01         | After `npm ci` and the one-time browser download, `npm run test:e2e` exits 0 in all three engines, leaves no server running and leaves `git status` clean.                                                             | Run it; check the port and `git status` afterwards.                            |
| AC-02         | In each engine, each of the three pages shows header, main content with a non-empty `<h1>`, and footer, with no console error and no uncaught page error.                                                              | Playwright test per page, three projects.                                      |
| AC-03         | In each engine, activating the `uk` button from the keyboard requests the `uk` locale chunk, the `<h1>` equals `hero.title` from `src/locales/uk/common.json`, `<html lang>` is `uk`, and focus is on the `uk` button. | Playwright test observing the network request and the DOM.                     |
| AC-04         | In each engine, typing `Ada` one key at a time keeps the name field focused after every key, ends with the value `Ada`, and the greeting contains `Ada`.                                                               | Playwright test.                                                               |
| AC-05         | axe reports zero violations on each page, in light and in dark colour scheme, in each engine.                                                                                                                          | Playwright test with `AxeBuilder`; 3 pages, 2 schemes, 3 engines.              |
| AC-06 (error) | In each engine, with the request for the `uk` locale chunk aborted, the page keeps its English text and raises no uncaught page error.                                                                                 | Playwright test using request interception.                                    |
| AC-07 (edge)  | The suite passes against a build made with `BASE_PATH=my-repo`, which is how CI runs it.                                                                                                                               | Local run with the variable; the CI run.                                       |
| AC-08 (error) | A test failing in one engine only turns that `e2e` leg and the summary check red, the other two legs still finish, `deploy` does not run, and that engine's report is downloadable from the run.                       | A deliberately engine-specific failing test on the story branch, then removed. |
| AC-09 (edge)  | The Playwright configuration defines exactly the projects `chromium`, `firefox` and `webkit`, contains no `channel`, `launchPersistentContext` or `connectOverCDP`, and its port differs from 9999 and 8888.           | Read the configuration; `git grep`.                                            |
| AC-10 (edge)  | In each engine, a nested unknown path (`<base>no/such/page`) answers with status 404, shows the 404 page with its styles applied and no failed request, and its home link leads to the home page.                      | Playwright test reading the response status and following the link.            |
| AC-11         | The CI run shows `verify` with two legs, `e2e` with three legs that start after `verify`, and no browser step inside `verify`; the build step appears only in `verify`.                                                | The Actions graph and logs of the story's pull request.                        |

### US8 - Coverage thresholds

As a maintainer, I want CI to fail when unit-test coverage drops, so that the floor only rises.

Measured on 2026-12-06 (Vitest 4.1.11, 74 tests, `include: src/**, conf/**`, `exclude: src/main.js`):
statements 82.14 %, branches 85.71 %, functions 67.34 %, lines 80.91 %. Almost all of the gap is
three files: `conf/appMetaPlugin.js` (14 % of statements, no function called), `findHtmlEntries` in
`conf/htmlEntries.js`, and the page entry `src/about.js` (0 %).

| Id  | Requirement                                                                                                                                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T09 | `vitest.config.js` declares `coverage.thresholds` for statements, branches, functions and lines, set by the rule of D9: the measured value rounded down to a multiple of 5, never below 80 / 85 / 65 / 80.             |
| T10 | The thresholds are enforced where the gate runs: `npm run test:coverage` in CI on every `verify` leg, and `npm run check` locally.                                                                                     |
| T11 | Page entry modules are treated alike: all of them excluded from unit coverage (they are exercised by US7) or none. Today `src/main.js` is excluded and `src/about.js` is not.                                          |
| T15 | Before the thresholds are set, the gaps are closed with tests (D9): the hooks of `conf/appMetaPlugin.js` (virtual module, placeholders, injected tags, the title rule) and `findHtmlEntries` against a real directory. |

| AC            | Criterion                                                                                                                                                                                                            | How to verify                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| AC-01         | `npm run test:coverage` exits 0 on the story branch and every measured metric is at or above its threshold.                                                                                                          | Run it; read the summary.                                                       |
| AC-02 (error) | With one test file left out of the run, `npm run test:coverage` exits non-zero and names the metric that fell below its threshold.                                                                                   | `npx vitest run --coverage --exclude tests/dom.test.js`; observe the exit code. |
| AC-03         | `npm run check` fails for the same reason CI would: it runs the coverage variant of the tests.                                                                                                                       | Repeat AC-02 through `npm run check`.                                           |
| AC-04 (edge)  | The file list in the coverage report is exactly `src/**` and `conf/**` minus the page entries, under Vitest 5's stricter `include` and `exclude` matching.                                                           | Read the coverage table; compare with `git ls-files src conf`.                  |
| AC-05         | Each threshold equals the measured value of its metric rounded down to a multiple of 5 and is at least 80 / 85 / 65 / 80; the measured and the chosen numbers are both written in the pull request before the merge. | Compare the coverage summary with `vitest.config.js`; read the pull request.    |
| AC-06 (edge)  | `conf/appMetaPlugin.js` and `conf/htmlEntries.js` each report at least 80 % of statements and functions.                                                                                                             | Read the two rows of the coverage table.                                        |

### US9 - Renovate

As a maintainer, I want update pull requests to arrive grouped and the safe ones to merge
themselves, so that the template does not fall behind again.

| Id  | Requirement                                                                                                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| U06 | A Renovate configuration file in the repository, extending the recommended preset.                                                                                                                                             |
| U07 | Groups: Vitest (`vitest`, `@vitest/*`), Tailwind (`tailwindcss`, `@tailwindcss/*`), i18next (`i18next`, `i18next-*`), ESLint (`eslint`, `@eslint/*`), Playwright (`@playwright/test`, `@axe-core/playwright`), GitHub Actions. |
| U08 | Automerge only for patch and minor updates of devDependencies, and only with green CI. Major updates, runtime dependencies and GitHub Actions open a pull request and wait for the owner.                                      |
| U09 | The configuration is inert until the owner installs the Renovate GitHub App: nothing in the workflows or scripts depends on it.                                                                                                |
| U10 | The README names the manual steps of the owner (section 7.4): the App, the rule on `main`, auto-merge.                                                                                                                         |
| U11 | Cadence (D10): one weekly schedule for all updates and a minimum release age of 3 days.                                                                                                                                        |
| U12 | "Only with green CI" is enforced by the repository (D11): the rule on `main` requires the summary check of P07, so GitHub itself refuses to merge a red pull request, whoever opened it.                                       |

| AC             | Criterion                                                                                                                    | How to verify                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| AC-01          | The configuration passes `renovate-config-validator --strict`.                                                               | One run through `npx` on Node 24.22.3 or newer (Renovate 45's own requirement); output kept in the pull request.                |
| AC-02          | The six groups of U07 are defined, and each package of `package.json` that belongs to a family matches its group.            | Read the configuration; after installation, the Dependency Dashboard lists the groups.                                          |
| AC-03          | Automerge is enabled by exactly one rule, limited to devDependencies and to the update types patch and minor.                | Read the configuration.                                                                                                         |
| AC-04 (error)  | A Renovate pull request whose CI is red is not merged.                                                                       | No `ignoreTests` in the configuration; after the manual step, GitHub blocks the merge. Observed on the first such pull request. |
| AC-05 (edge)   | With the App not installed, CI is green and no job, script or hook references Renovate.                                      | The story's own CI run; `git grep -i renovate` shows only the configuration and the docs.                                       |
| AC-06 (edge)   | A major update (for example a future Vitest 6) and any update of `i18next` open a pull request without automerge.            | Read the rules; observed on the first such pull request.                                                                        |
| AC-07          | The configuration holds one weekly schedule and a minimum release age of 3 days, applied to every package rule.              | Read the configuration; the validator output of AC-01.                                                                          |
| AC-08 (manual) | After the owner's manual steps, the rule on `main` lists the summary check as required and the repository allows auto-merge. | `gh api` on the branch rule and on the repository field `allow_auto_merge` (today: no protection, `false`).                     |

### US10 - Documentation consistency pass

As a reader of the README, I want every statement, number and path to match the code.

| Id  | Requirement                                                                                                                                                                                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M01 | `README.md`: stack table, scripts table, project tree, "State and updates", "Internationalisation" (paths, the two remaining i18next packages, adding and removing a language), "Testing" (browser tests, the one-time browser download, coverage floor), "Deployment", Node versions, plus new parts for the 404 page, the sitemap and Renovate. |
| M02 | `docs/architecture.md`: both diagrams, the non-functional table, failure modes and risks. Known stale lines today: "`textContent` for translations" (twice), `withPreservedFocus` (twice), "fetch /locales", "Vitest 4", "CI on Node 22 and 24", "which the deploy workflow does".                                                                |
| M03 | Every number in the README is measured from the final build. Today's text states 164 kB across 14 files, 22 kB and 3.9 kB gzipped, and "44 kB of the 57 kB vendor chunk".                                                                                                                                                                         |
| M04 | ADR-0015 to ADR-0022 exist in the format of the existing ADRs; ADR-0001 to ADR-0014 are unchanged.                                                                                                                                                                                                                                                |
| M05 | `CLAUDE.md` and `docs/handoff.md` (US0) are brought up to date with the finished refresh.                                                                                                                                                                                                                                                         |

| AC           | Criterion                                                                                                                                                              | How to verify                                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| AC-01        | `README.md` and `docs/architecture.md` contain none of: `public/locales`, `deploy.yml`, `i18next-http-backend`, `withPreservedFocus`, `rollupOptions`, `manualChunks`. | `git grep -n` over the two files returns nothing.                                     |
| AC-02        | Every size, file count and version in the README equals what the final `npm run build` and `package.json` show.                                                        | Build, compare line by line; recorded in the pull request.                            |
| AC-03        | The project tree in the README lists exactly the tracked top-level layout, and the scripts table lists exactly the scripts of `package.json`.                          | Compare with `git ls-files` and `npm run`.                                            |
| AC-04        | Eight new ADR files exist, each with Status, Context, Decision, Alternatives considered, Consequences and Trade-offs, each naming what it amends.                      | `git diff --stat docs/adr` shows only additions; read the files.                      |
| AC-05 (edge) | Every relative link in `README.md`, `CLAUDE.md` and `docs/**` points to an existing file, and `npm run format` passes.                                                 | A one-off link check over the Markdown files; `npm run format`.                       |
| AC-06 (edge) | Following the README literally on a clean checkout, "add a page" and "add a language" both work: the page is built and listed in the sitemap, the language loads.      | One walk-through, then discarded; recorded in the pull request.                       |
| AC-07 (edge) | No current document names Node 22 as supported; the README, `CLAUDE.md`, `.nvmrc`, `engines` and `ci.yml` name the same versions.                                      | `git grep -nE "22\.12\|Node 22" -- . ':!docs/adr' ':!docs/plans'`; every hit is read. |

### 5.1 Order

US0 comes first of all: after this specification is approved and before F3. Then US1, alone. US2,
US3, US4 and US6 are independent of each other after US1. US5 needs US4 (the exclusion). US7 needs
US2, US3, US4 and US6. US8 follows the code stories so that the floor is measured on final code.
US9 follows US6 and US7, because automerge relies on the whole gate and on the summary check. US10
is last. The plan (F2) fixes the order and the estimates.

## 6. Wireframes

**W01 - 404 page.** Same shell and content column as the About page; no new component.

```
+--------------------------------------------------------------+
| [logo] vanilla-vite-template           About   [EN][UK][RU]  |  header (shell)
+--------------------------------------------------------------+
|                                                              |
|   Page not found                               <h1>          |
|   One sentence saying the address does not exist.    <p>     |
|                                                              |
|   Back to the home page                        <a>           |  content region
|                                                              |
+--------------------------------------------------------------+
| (c) year, author                         Source on GitHub    |  footer (shell)
+--------------------------------------------------------------+
```

The wording is sample text; the final copy in `en`, `uk` and `ru` is written in US4.

## 7. Data and interfaces

### 7.1 Interfaces that change

| Interface           | Today                                                                | After                                                                                                             |
| ------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `startApp`          | `(renderContent, { titleKey }) => { root, update }`                  | Unchanged signature. `update()` replaces the content region only.                                                 |
| `layout` template   | Header, content, footer concatenated                                 | Emits a marked content region between header and footer; the marker's name is the plan's choice.                  |
| Locale files        | `public/locales/<lng>/common.json`, fetched from `<base>locales/...` | `src/locales/<lng>/common.json`; no public URL, loaded as hashed chunks.                                          |
| i18next plugins     | `i18next-http-backend`, language detector                            | In-repo backend built from a loader map, language detector.                                                       |
| `vite.config.js`    | `build.rollupOptions`, `output.manualChunks`, default `appType`      | `build.rolldownOptions`, `output.codeSplitting`, `appType: 'mpa'`, a chunk name rule for locales, the 404 plugin. |
| Unknown path        | Dev and preview answer with the home page, status 200                | Dev and preview answer with the 404 page, status 404, as GitHub Pages does.                                       |
| `SITE_URL`          | Makes Open Graph image URLs absolute                                 | Also switches on `sitemap.xml` and the `Sitemap:` line; validated.                                                |
| `BASE_PATH`         | Build input                                                          | Unchanged; also read by the browser tests to find the site.                                                       |
| `public/robots.txt` | Copied verbatim                                                      | Source of the rules; the emitted file may gain one line.                                                          |
| Node                | `>=22.12.0`, `.nvmrc` 22.12, CI on 22 and 24                         | `>=24.15.0` enforced by `engine-strict`, `.nvmrc` 24, CI on 24 and 26.                                            |
| npm scripts         | `check` = lint, format, typecheck, sync check, `test`                | `check` = what `verify` runs (coverage run and build included); new `test:e2e`.                                   |
| Workflows           | `ci.yml` (`verify`), `deploy.yml` (`build`, `deploy`)                | `ci.yml` only: `verify` (2 Node legs), `e2e` (3 engine legs), the summary check, `deploy`.                        |
| `vitest.config.js`  | Coverage reported, no floor                                          | `coverage.thresholds`; consistent exclusion of page entries.                                                      |
| Project rules       | None in the repository                                               | `CLAUDE.md` and `docs/handoff.md`.                                                                                |

### 7.2 Files added and removed

Added: `CLAUDE.md`, `docs/handoff.md`, `.npmrc`, `404.html` with its entry module and template,
`src/locales/**` (moved), the 404 plugin and the sitemap module in `conf/`, the Playwright
configuration and tests, the Renovate configuration, eight ADRs. Removed: `public/locales/**`
(moved), `.github/workflows/deploy.yml`, the dependency `i18next-http-backend`.

### 7.3 Breaking changes of the upgrades that touch this code

Read from the upstream release notes on 2026-12-06; none of the three majors was installed in F1.

| Package    | Change                                                                                                                                         | Effect here                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| i18next 27 | Backends without `callbackApi` work but log a deprecation warning in debug mode.                                                               | The new backend declares its calling convention (US3 AC-10).                                               |
| i18next 27 | `returnEmptyString` defaults to `false`; `strictInterpolationChecks` types default to `true`; unsafe language codes are refused.               | Empty values are already forbidden by `tests/locales.test.js`; type impact on JSDoc code **not verified**. |
| Vitest 5   | Requires Node `>=22.12` and Vite `>=6.4`; `clearMocks` on by default; coverage `include` and `exclude` match relative to the project root.     | One spy in `tests/page.test.js`; the coverage file set must be re-read (US8 AC-04).                        |
| Vitest 5   | Reports and artifacts move to `.vitest/`; the UI needs a tokenised URL.                                                                        | `.gitignore` (US1); one README line for `npm run test:ui`.                                                 |
| jsdom 31   | Requires Node `^22.22.2 \|\| ^24.15.0 \|\| >=26`; focus moves away asynchronously from elements that stop being focusable; new CSS engine.     | Node floor (D5); focus tests (US1 AC-05).                                                                  |
| Vite 8     | `rollupOptions`, `manualChunks`, `advancedChunks` deprecated (verified in installed types). A prototype with the new names builds identically. | US1 AC-03.                                                                                                 |

### 7.4 Manual steps of the owner

1. **Before US1:** switch the local Node from 22.23 to 24 (24.15.0 or newer; 24.22.3 or newer also
   runs the Renovate validator of US9). The shell this specification was written in runs v22.23.4.
   After US1, `npm ci` stops on Node 22 (U13), and nothing is tested on it any more.
2. **Once per machine, before running browser tests locally:**
   `npx playwright install chromium firefox webkit`. It downloads three browsers into Playwright's
   own cache, outside the repository; the installed Chrome, Firefox and Safari are not used.
3. **For US9:** install the Renovate GitHub App on the repository (D4). Until then the
   configuration does nothing.
4. **After US7 is merged, for US9 (D11):** create the rule for `main` that requires the summary
   check, and switch on "Allow auto-merge" in the repository settings. Checked on 2026-12-06:
   `main` has no classic branch protection and auto-merge is off. The summary check must have run
   on `main` at least once before it can be selected.
5. **After the first deploy from the merged workflow:** open a missing path under the Pages URL
   (US4 AC-06).
6. Nothing to do for Pages itself: its source is already "GitHub Actions" (checked through the
   Pages API on 2026-12-06).
7. Tracker: say "create" for the issue of US0, and later for the F3 batch.

## 8. Risks

| Risk                                                                                                                                                                      | Impact                                                                      | Mitigation                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Three majors at once; jsdom 31 changes focus behaviour, which is what the template's core tests assert.                                                                   | US1 grows, or tests need rework.                                            | US1 goes first and alone; one package family per commit; assertions may not be loosened (US1 AC-05).                                                                                                                                              |
| Node 22 is dropped (D5). A project started from the template, or a contributor, still on Node 22 cannot install.                                                          | Friction for anyone not yet on Node 24.                                     | The install stops at once with a message that names the required version (US1 AC-07), instead of failing later in a test; stated in "Getting started" of the README.                                                                              |
| `>=24.15.0` also admits Node 25, which jsdom 31 excludes.                                                                                                                 | With `engine-strict`, an install on Node 25 stops on jsdom's range.         | The README names the supported lines as 24 and 26; CI tests exactly those. Node 25 is an odd, short-lived line.                                                                                                                                   |
| `@types/node` stays on its latest major (26) while the floor is 24.                                                                                                       | The type checker accepts an API that Node 24 lacks.                         | Only build helpers and scripts use Node APIs; the Node 24 leg of `verify` runs them all.                                                                                                                                                          |
| Three browser engines (D6) triple the browser work: three downloads with system dependencies and three test runs for every push and every Renovate pull request.          | More CI minutes; a longer wait for the summary check, deploy and automerge. | The engines run as parallel legs of their own job, not multiplied by the Node matrix; each leg installs one engine; the build is downloaded. CI minutes are free for this public repository; a private fork pays for them, which the README says. |
| More engines, more flakiness: a timing-dependent test now has three chances to fail, and a red leg blocks deploy and automerge.                                           | False reds.                                                                 | Smoke scope only; no fixed waits, only web-first assertions; traces uploaded per engine; `fail-fast: false` shows which engine it was.                                                                                                            |
| Playwright's WebKit is not Safari, and its Firefox is a patched build. A green run narrows, but does not prove, behaviour in the branded browsers.                        | False confidence about Safari.                                              | Stated in ADR-0019 and the README; branded browsers are out of scope.                                                                                                                                                                             |
| Engines differ on focus: a mouse click does not focus a button in every engine.                                                                                           | A focus test that passes in one engine fails in another.                    | Focus criteria use keyboard activation (T14).                                                                                                                                                                                                     |
| axe finds violations in the pages as they are today (they have never been checked), possibly different ones per engine.                                                   | US7 includes fixes to templates or styles.                                  | Fixes belong to US7; a finding that needs a visual redesign goes to the owner as a question.                                                                                                                                                      |
| Local setup grows: three browser downloads before the first `npm run test:e2e`.                                                                                           | A slower first run for every fork.                                          | Browser tests are not in the hooks; `--project` runs one engine; the README states the one-time command.                                                                                                                                          |
| The 404 plugin sits in the request path of the dev server.                                                                                                                | A mistake there turns real pages into 404s during development.              | It acts only after Vite's own middlewares found nothing, only on document requests; the pure function is unit-tested (US4 AC-07).                                                                                                                 |
| Hashed locale chunks and a redeploy: a tab opened before a deploy asks for a chunk name that no longer exists. The old unhashed `/locales/uk/common.json` never had this. | The language switch silently stays on English until reload.                 | I05 keeps the page working; stated in ADR-0016 and the README. Recovery is out of scope.                                                                                                                                                          |
| `robots.txt` is only read at the root of a host. On a project site (`<owner>.github.io/<repo>/`) the file and its `Sitemap:` line are ignored by crawlers.                | The sitemap is not discovered on such a deployment.                         | Stated in the README: submit the sitemap URL in the search console, or use a user site or a custom domain.                                                                                                                                        |
| Automerged updates deploy themselves: a merged Renovate pull request is a push to `main`.                                                                                 | An update no test covers reaches the demo site.                             | Only devDependencies automerge; the whole gate in three engines runs first; the 3-day release age of D10.                                                                                                                                         |
| The rule on `main` (D11) also binds the owner: a direct push or a merge with a red gate is refused.                                                                       | A hotfix cannot bypass CI.                                                  | That is the intent of D11; the rule can be lifted in the settings by the owner.                                                                                                                                                                   |
| Renovate opens many pull requests on its first run.                                                                                                                       | Noise.                                                                      | US9 lands after US1, when nothing is outdated.                                                                                                                                                                                                    |
| `appType: 'mpa'` changes a dev-server behaviour some users rely on (any path opens the home page).                                                                        | Surprise for someone who used that by accident.                             | It is the correct behaviour for a multi-page site; recorded in ADR-0020 and the README.                                                                                                                                                           |
| A project that copies locale URLs from the old README (`/locales/uk/common.json`) finds nothing there.                                                                    | Broken external fetches in forks that upgrade.                              | ADR-0016 names it as a breaking change for forks.                                                                                                                                                                                                 |

**Found while reading the code, inside the scope of the items above:**

- `.gitignore` line `.envcoverage`: `.env` and `coverage/` are both unignored today (confirmed with
  `git check-ignore`). A real `.env` could be committed. Fixed in US1 (U05).
- Language buttons carry no `data-focus-key`, so a keyboard user loses focus on every language
  switch. Fixed in US2 (R04).
- Vite's default `appType: 'spa'` makes the dev and preview servers answer unknown paths with the
  home page. Fixed in US4 (S05, S12).

## 9. To decide

Nothing is open. The seven questions of version 1.0 were answered by the owner on 2026-12-07 and
are recorded as D5-D11 in section 2.1:

| Question of version 1.0           | Answer                                                            | Decision |
| --------------------------------- | ----------------------------------------------------------------- | -------- |
| Q1 Node floor and CI matrix       | Floor 24.15.0, matrix 24 and 26                                   | D5       |
| Q2 Coverage thresholds            | Close the gaps, then measured values rounded down, with a minimum | D9       |
| Q3 Browsers for the browser tests | Chromium, Firefox and WebKit (not the recommended Chromium only)  | D6       |
| Q4 Unknown paths in local servers | A plugin in `conf/` for dev and preview                           | D7       |
| Q5 Renovate cadence               | Weekly, 3-day minimum release age                                 | D10      |
| Q6 Required checks on `main`      | Required gate and auto-merge, as a manual step of the owner       | D11      |
| Q7 Project rule file and handoff  | A separate small task before F3 (US0)                             | D8       |

The choices of section 2.2 were approved with the document on 2026-12-07. Two of
them go beyond the wording of a decision and deserve a look: `deploy` needing `e2e` as well as
`verify` (D3 names `verify` only), and the single summary check as the one required check (D11
says "the CI gate").

## 10. Not verified

- That GitHub Pages serves a project site's `404.html` with status 404 for a nested missing path.
  Checked after the first deploy (US4 AC-06).
- Which permissions `actions/configure-pages` needs when it runs inside `verify`, and whether it can
  run on pull requests from forks. Section 2.2 avoids depending on the answer; P05 is settled in F2.
- Whether the current pages pass axe, in any engine. No browser check was run in F1.
- Whether Playwright's WebKit and Firefox builds on Linux focus a button on a mouse click. T14 is
  written so that the answer does not matter.
- The size and install time of the three Playwright browsers and their system dependencies on the
  CI runner, and therefore the real duration of an `e2e` leg.
- How the Pages artifact and the build downloaded by `e2e` are best shared (one upload unpacked by
  both, or two uploads of the same directory). Either keeps "built once"; the plan picks.
- The upgrades themselves. Vitest 5, jsdom 31 and i18next 27 were not installed; section 7.3 comes
  from release notes, and the jsdom notes were read only for 31.0.0.
- The exact `callbackApi` contract of an i18next 27 backend (the changelog mentions it; the
  migration guide was not read).
- Whether i18next 27's stricter interpolation types affect this JSDoc-typed code.
- That Vitest 5 keeps `coverage/` as the default report folder. That `coverage.thresholds` exists in
  5 is confirmed by its migration guide.
- The exact Renovate option names for the schedule and the release age in Renovate 45 (the option
  `minimumReleaseAge` appears in its documentation index), and how Renovate merges when GitHub's
  native auto-merge is unavailable. The configuration is validated in US9.
- Repository rulesets on `main` (only classic branch protection was queried), and whether a ruleset
  or a classic rule fits D11 better; the plan picks.
- The support status of Node 25 (only its last release date, 2026-03-31, was seen).
- The 404 plugin was prototyped on Vite 8.2.2 only, not on 8.4.1.
- The context7 documentation service was not available in this session; library facts come from
  installed type definitions, throwaway prototypes, the npm registry and upstream release notes.

## 11. Approval

Approved by the owner on 2026-12-07 (chat: "Approved"), together with every choice of section 2.2.
The document is binding; decisions D1-D11 are recorded as the ADRs of section 2.3 during
implementation. F2 (the plan) may start.
