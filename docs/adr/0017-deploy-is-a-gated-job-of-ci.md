# ADR-0017: Deploy is a gated job of CI

## Status

Accepted — 2026-12-17. Amends [ADR-0008](0008-configurable-base-path-and-pages-deploy.md): the last
decision bullet there (a separate `deploy.yml`) is replaced by this one; the rest of ADR-0008 stands.
Amends [ADR-0006](0006-quality-gates.md): the CI list there gains the Pages build, the `gate` check
and the `deploy` job.

## Context

`deploy.yml` ran on every push to `main` next to `ci.yml`, with its own install and build. A commit
could be published while its checks were red, and the published bytes were not the build of the run
whose checks passed. Both workflows also pinned older majors of the actions.

## Decision

- The deploy is a job of `.github/workflows/ci.yml`; `deploy.yml` is deleted.
- Jobs: `verify` (matrix Node 24 and 26, `fail-fast: false`), `gate` and `deploy`.
- The Node 26 leg of `verify` reads the Pages origin with `actions/configure-pages`, builds with
  `BASE_PATH` set to the repository name and `SITE_URL` set to that origin, and uploads `dist/`
  once with `actions/upload-pages-artifact` (artifact `github-pages`, kept 7 days). That one
  artifact is what `deploy` publishes and, from US7 on, what `e2e` downloads. The Node 24 leg builds
  at the root. A pull request never reads the origin, so its build has `SITE_URL` unset
  (an empty value counts as unset).
- `deploy` needs `verify`, runs only for a push to `main` or a manual run on `main`, and only calls
  `actions/deploy-pages` on the uploaded artifact: no checkout, install or build. It keeps the
  concurrency group `pages` with `cancel-in-progress: false`; the workflow cancels a run in
  progress only on a pull request.
- `gate` needs `verify`, always runs and fails unless every job it needs finished with exactly
  `success`, so a skipped or cancelled leg is red. It is the single check the rule on `main` will
  require (D11, US7 adds `e2e` to what it needs).
- Permissions: the workflow default is `contents: read`; `verify` adds `pages: read` (the origin
  lookup); only `deploy` holds `pages: write` and `id-token: write`; `gate` holds none.
- A repository without GitHub Pages is strict (D13): the origin lookup may not fail quietly, so the
  Node 26 leg and `gate` are red on `main` and on manual runs. The two exits are to enable Pages or
  to delete the `deploy` job and the lookup step. The artifact upload stays in both cases; with the
  lookup gone the build gets an empty `SITE_URL`.

## Alternatives considered

- **Keep `deploy.yml` and trigger it on `workflow_run` of CI** — a second workflow that rebuilds, so
  the published bytes still differ from the tested ones, and the trigger runs from the default
  branch with extra privileges.
- **Two uploads, a plain `dist` artifact for the tests and the Pages artifact for the deploy** — no
  unpacking, but two artifacts that are equal only by construction.
- **A tolerant lookup (the step may fail and the build goes on without `SITE_URL`)** — one build
  would be published with relative Open Graph URLs and no sitemap while the run looks green.
- **A repository variable that switches the Pages steps on** — one more manual step and a deploy
  that silently does not happen when the variable is forgotten.
- **A reusable workflow called from both a CI and a deploy workflow** — keeps two entry points and
  still needs the artifact handed from one to the other; the gate would live in a different run
  from the publish.
- **A separate job that only looks the origin up** — keeps `verify` at `contents: read`, but costs a
  job start on every run and a dependency of `verify`.

## Consequences

- Positive: nothing is published unless every leg of the gate passed, and the site is the build
  made once in the run whose checks passed (from US7 on also the bytes the browser tests saw); least privilege per job; one place to read the whole pipeline.
- Negative: a repository without Pages sees a red `main` until one of the two exits is taken; the
  Node 24 leg holds `pages: read` too although only the Node 26 leg uses it (permissions are per
  job).

## Trade-offs

A louder failure for a fork that has not enabled Pages, in exchange for never publishing a
half-configured build.
