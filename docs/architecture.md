# Architecture

## Requirements

### Functional

- Render static pages from composable, testable template modules.
- Support more than one page without a client-side router, and without build configuration.
- Keep a page up to date as state changes, without destroying focus, caret or scroll position.
- Translate at render time, with interpolation and plurals, and switch language without a reload.
- Provide unit testing, linting, formatting, and type checking out of the box.

### Non-functional

| Concern         | Target                                                                   | How it is met                                                                                                                                    |
| --------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bundle size     | < 200 kB uncompressed for the pages that ship                            | No framework, no icon packs, one vendor chunk ([ADR-0003](adr/0003-icons-and-flags-out-of-core.md), [ADR-0005](adr/0005-single-vendor-chunk.md)) |
| Security        | No `unsafe-eval`; no unescaped interpolation                             | Tagged-template escaping, which covers translations too ([ADR-0001](adr/0001-drop-handlebars-for-tagged-templates.md))                           |
| First paint     | Real text, not empty elements                                            | Fallback locale bundled ([ADR-0012](adr/0012-bundle-the-fallback-locale.md))                                                                     |
| Reproducibility | A build never mutates its input                                          | Autofix lives in hooks ([ADR-0006](adr/0006-quality-gates.md))                                                                                   |
| Accessibility   | Visible focus, honoured `prefers-reduced-motion`, focus survives updates | `src/styles/app.css`, `aria-current` on the switcher, `data-focus-key` ([ADR-0011](adr/0011-region-updates-not-a-renderer.md))                   |
| Maintainability | One configuration surface per concern                                    | CSS-first Tailwind ([ADR-0002](adr/0002-tailwind-v4-via-vite-plugin.md)), no preprocessor ([ADR-0009](adr/0009-drop-sass.md))                    |
| Forkability     | Project identity has exactly one home                                    | `package.json` feeds the bundle, the HTML, `LICENSE`, and the manifest ([ADR-0007](adr/0007-project-identity-from-package-json.md))              |
| Portability     | One build serves a domain root or a sub-path                             | `BASE_PATH` build input, `import.meta.env.BASE_URL` in templates ([ADR-0008](adr/0008-configurable-base-path-and-pages-deploy.md))               |

### Constraints

- Vanilla JavaScript — no framework, no compile step at the source level ([ADR-0004](adr/0004-type-checked-jsdoc.md)).
- Static hosting: no server, no build-time data fetching.
- Content-first sites. Many interdependent stateful views are explicitly out of scope
  ([ADR-0010](adr/0010-multi-page-by-default.md), [ADR-0011](adr/0011-region-updates-not-a-renderer.md)).

## Runtime structure

```mermaid
graph TD
    HTML["*.html<br/>#app"] --> Entry["src/main.js · src/about.js<br/>state + listeners"]
    Entry --> Boot["src/bootstrap.js<br/>startApp → update()"]
    Boot --> Styles["tailwind.css + styles/app.css"]
    Boot --> I18n["src/i18n.js<br/>i18next, fallback bundled"]
    Boot --> Layout["templates/index.js<br/>layout({ t, content })"]
    Layout --> Parts["header · nav · home | about · footer"]
    Parts --> HtmlLib["lib/html.js<br/>escaping tagged template"]
    Boot --> Dom["lib/dom.js<br/>render + focus/caret/scroll"]
    I18n -->|"import() on first use"| Locales[("src/locales<br/>locale-{lng}-{ns} chunks")]
    I18n -->|"languageChanged"| Boot
```

Templates call `t()` as they render, so there is no separate translation pass. The shell (header, footer, `<html lang>`, title) renders on start and on `languageChanged`. A state
change goes through `update()`, which replaces only `[data-region="content"]` and restores focus,
caret and scroll position; the header and the footer stay the same nodes
([ADR-0015](adr/0015-shell-and-content-region.md)). Interaction runs through delegated listeners on
the root, so re-rendering never unbinds a handler.

## Build structure

```mermaid
graph LR
    Src["src/**"] --> Vite["Vite 8 (rolldown + oxc)"]
    Conf["conf/assetFileNamer.js · chunkSplitter.js · localeChunkNamer.js<br/>basePath.js · htmlEntries.js · notFound.js"] --> Vite
    Pkg[("package.json")] --> Meta["conf/appMetaPlugin.js"]
    Meta -->|"virtual:app-meta<br/>injected &lt;head&gt;"| Vite
    Sitemap["conf/sitemap.js"] -->|"SITE_URL set: sitemap.xml<br/>robots.txt + Sitemap line"| Meta
    Pkg -->|"npm run sync:meta"| Static["LICENSE<br/>public/site.webmanifest"]
    TW["@tailwindcss/vite"] --> Vite
    NF["conf/notFoundPlugin.js"] -->|"unknown path: 404 page, status 404<br/>(dev and preview)"| Vite
    Vite --> Pages["dist/index.html<br/>dist/about.html<br/>dist/404.html"]
    Vite --> JS["dist/js/{index,about,404,bootstrap,vendor,locale-*}-*.js"]
    Vite --> CSS["dist/styles/*.css"]
    Vite --> Seo["dist/sitemap.xml<br/>dist/robots.txt (only with SITE_URL)"]
    Public["public/**"] -->|"copied verbatim<br/>(robots.txt replaced when SITE_URL is set)"| Dist["dist/"]
```

## Failure modes

| Failure                                               | Behaviour                                                           | Mitigation                                                                                                                                                           |
| ----------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#app` missing from an HTML entry                     | The entry throws immediately                                        | Explicit `throw` naming the cause, instead of a silent `console.error`                                                                                               |
| A locale chunk fails to load                          | i18next falls back to the bundled `en`                              | One console error, no unhandled rejection; `fallbackLng`, `supportedLngs`, bundled fallback ([ADR-0016](adr/0016-locales-as-hashed-dynamic-imports.md))              |
| A translation contains markup                         | Rendered as literal text                                            | The `html` tag escapes every interpolated value, translations included (covered by a test)                                                                           |
| A template interpolates user input                    | Escaped                                                             | `html` escapes by default; bypassing it requires an explicit `raw()`                                                                                                 |
| A region re-renders while a field is focused          | Focus and caret are restored                                        | `withPreservedView` + `data-focus-key` (covered by tests)                                                                                                            |
| A stale element reference is reused                   | Silent no-op on the detached node                                   | Documented; the demo re-queries after every update                                                                                                                   |
| A dependency bloats the bundle                        | Build warns above 500 kB per chunk                                  | `npm run analyze` produces a treemap at `dist/stats.html`                                                                                                            |
| `LICENSE` or the manifest is edited by hand           | They drift from `package.json`                                      | `npm run sync:meta:check` fails the gate locally and in CI                                                                                                           |
| `package.json` has no `repository`                    | Footer link would be empty                                          | `normalizeRepositoryUrl` returns `''` and the footer omits the link                                                                                                  |
| App served from a sub-path                            | Root-absolute asset URLs would 404                                  | `%APP_BASE%` in HTML, `import.meta.env.BASE_URL` in templates, self-relative manifest paths                                                                          |
| An address no page answers                            | Host serves `404.html` with status 404; dev and preview do the same | `404.html`, `appType: 'mpa'` and `conf/notFoundPlugin.js`; only document requests, never a missing script or image ([ADR-0020](adr/0020-404-page-sitemap-robots.md)) |
| Link preview requested by a crawler                   | Relative image URLs are ignored by crawlers                         | `%APP_URL%` resolves to an absolute URL when `SITE_URL` is set, which the Pages build of CI (Node 26 leg of `verify`) does                                           |
| `SITE_URL` is malformed (no scheme, a path, `ftp://`) | The build fails                                                     | `parseSiteUrl` in `conf/sitemap.js`, run by `appMetaPlugin` in a build only; the message names the variable ([ADR-0020](adr/0020-404-page-sitemap-robots.md))        |
| `SITE_URL` is unset or empty                          | No sitemap, no `Sitemap:` line, relative Open Graph URLs            | The build still succeeds; the CI build for Pages always sets it                                                                                                      |

## Risks

| Risk                                                                                     | Impact                                | Mitigation                                                                  |
| ---------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------- |
| `raw()` used on untrusted input                                                          | XSS                                   | Single call site to audit; documented in `src/lib/html.js` and ADR-0001     |
| A project outgrows region re-rendering                                                   | Jank, lost DOM state, ad-hoc renderer | ADR-0011 states the boundary; the README documents the lit-html swap        |
| Pinned to a fast-moving toolchain (Vite 8 / rolldown, Vitest 5, ESLint 10, TypeScript 7) | Breaking changes on upgrade           | Caret ranges, CI on Node 24 and 26, and the full gate on every change       |
| Rollup-era plugins assumed to work under rolldown                                        | Build breaks on a plugin upgrade      | Only two build plugins are used, both first-party or rolldown-aware         |
| Tailwind v4 CSS-first config is newer than most examples online                          | Confusion when copying v3 snippets    | ADR-0002 states the decision; `@theme` usage is shown in `src/tailwind.css` |
