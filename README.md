# vanilla-vite-template

A Vite starter for **static, content-first sites** — landing pages, documentation, marketing pages,
small multi-page sites — built without a framework: plain JavaScript templating, Tailwind CSS v4,
i18next, and Vitest, wired together, type-checked, and nothing more.

A production build of the two pages it ships with is **131 kB across 13 files** (26 kB of gzipped
JavaScript, 3.9 kB of gzipped CSS).

### What it is not

It is not an application shell. There is no client-side router, no state management, and no
component model — navigation is real page loads ([ADR-0010](docs/adr/0010-multi-page-by-default.md)),
and state lives in one region that re-renders when it changes
([ADR-0011](docs/adr/0011-region-updates-not-a-renderer.md)). If the thing being built has many
interdependent stateful views, reach for a framework instead; this template will fight you.

## Stack

| Concern    | Choice                                                                         |
| ---------- | ------------------------------------------------------------------------------ |
| Build      | Vite 8 (rolldown bundler, oxc minifier, Lightning CSS), multi-page             |
| Templating | Tagged template literals with automatic escaping (`src/lib/html.js`)           |
| Updates    | One `update()` per page; only the content region is replaced                   |
| Styles     | Tailwind CSS v4 via `@tailwindcss/vite`, configured in CSS; plain CSS globals  |
| i18n       | i18next, fallback language bundled, the rest loaded as hashed chunks on demand |
| Tests      | Vitest 5 + jsdom 31, V8 coverage                                               |
| Types      | JavaScript with JSDoc, checked by `tsc --noEmit`                               |
| Quality    | ESLint 10 (flat config), Prettier, Husky + lint-staged, GitHub Actions         |

Every non-obvious choice is recorded in [`docs/adr/`](docs/adr/); the system view is in
[`docs/architecture.md`](docs/architecture.md).

## Getting started

```bash
git clone https://github.com/eternalvision/vanilla-vite-template.git my-project
cd my-project
npm install
npm run dev
```

The dev server listens on **http://localhost:9999** and is exposed on the local network
(`vite --host`).

Requires Node.js **24.15 or newer**; `.npmrc` sets `engine-strict`, so `npm ci` stops on an older Node. CI runs the full gate on Node 24 and 26.

## Make it yours

Project identity lives in **`package.json` only** — `name`, `description`, `author`, `repository`,
and `license`. Everything else derives from it
([ADR-0007](docs/adr/0007-project-identity-from-package-json.md)):

| Consumer                                         | How it gets there                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Footer credit and repository link                | `virtual:app-meta` module, injected by `conf/appMetaPlugin.js`                 |
| HTML title, description, author, Open Graph tags | `%APP_NAME%` / `%APP_DESCRIPTION%` / `%APP_AUTHOR%` / `%APP_URL%` placeholders |
| `LICENSE` copyright holder                       | `npm run sync:meta`                                                            |
| `public/site.webmanifest` name and description   | `npm run sync:meta`                                                            |

So, after forking:

```bash
# 1. edit name / description / author / repository in package.json
# 2. propagate it into the files that cannot read it at runtime
npm run sync:meta
```

`npm run sync:meta:check` fails when those files drift from `package.json`; it runs in
`npm run check` and in CI. The licence _year_ is never rewritten — the start year is a fact about
your project.

Left to change by hand, because they are content rather than identity:

- `app.name` and `app.title` in `src/locales/*/common.json`
- `short_name` in `public/site.webmanifest` (it has its own length limit)
- `public/logo.svg` and `public/og-image.png` (1200×630, used for link previews)

To read the identity from your own code:

```js
import { APP_META } from 'virtual:app-meta';

console.log(APP_META.name, APP_META.repositoryUrl);
```

## Scripts

| Command                          | What it does                                                          |
| -------------------------------- | --------------------------------------------------------------------- |
| `npm run dev`                    | Dev server with HMR on port 9999                                      |
| `npm run build`                  | Production build into `dist/` — builds only, never edits sources      |
| `npm run analyze`                | Build with sourcemaps and a bundle treemap at `dist/stats.html`       |
| `npm run preview`                | Serve `dist/` on port 8888                                            |
| `npm run lint` / `lint:fix`      | ESLint                                                                |
| `npm run format` / `format:fix`  | Prettier check / write                                                |
| `npm run typecheck`              | `tsc --noEmit` over JSDoc-annotated sources                           |
| `npm test`                       | Vitest, single run                                                    |
| `npm run test:watch` / `test:ui` | Interactive Vitest; `test:ui` prints a tokenised URL, open that one   |
| `npm run test:coverage`          | Coverage report (text, HTML, lcov)                                    |
| `npm run sync:meta`              | Propagate `package.json` identity into `LICENSE` and the web manifest |
| `npm run sync:meta:check`        | Fail if those files drift from `package.json` (runs in CI)            |
| `npm run check`                  | lint + format + typecheck + sync check + test — the gate CI runs      |

## Project structure

```
├── .github/workflows/
│   └── ci.yml                 # verify (Node 24 + 26), gate, deploy to GitHub Pages
├── .husky/                    # pre-commit (lint-staged), pre-push (typecheck + tests)
├── .npmrc                     # engine-strict: npm refuses an unsupported Node (ADR-0022)
├── conf/                      # build helpers used by vite.config.js
│   ├── appMeta.js             # project identity read from package.json
│   ├── appMetaPlugin.js       # virtual:app-meta + the injected <head>
│   ├── assetFileNamer.js      # output folder per asset type
│   ├── basePath.js            # BASE_PATH normalization
│   ├── chunkSplitter.js       # single vendor chunk
│   ├── localeChunkNamer.js    # locale-<lng>-<ns> chunk names
│   ├── notFound.js            # is this request an unknown path (pure function)
│   ├── notFoundPlugin.js      # dev and preview answer unknown paths with the 404 page
│   ├── sitemap.js             # SITE_URL check, sitemap and the Sitemap line (pure functions)
│   └── htmlEntries.js         # every *.html in the root becomes a page
├── docs/
│   ├── architecture.md        # requirements, diagrams, failure modes, risks
│   └── adr/                   # architecture decision records
├── public/
│   ├── logo.svg
│   ├── og-image.png           # 1200×630 link preview
│   ├── robots.txt
│   └── site.webmanifest
├── scripts/
│   └── syncMeta.js            # writes package.json identity into LICENSE + manifest
├── src/
│   ├── lib/
│   │   ├── html.js            # escaping tagged template literal
│   │   └── dom.js             # rendering + focus, caret and scroll preservation
│   ├── templates/             # header, nav, home, about, notFound, footer, layout
│   ├── styles/app.css         # global rules Tailwind's preflight does not cover
│   ├── tailwind.css           # Tailwind entry, @theme tokens
│   ├── i18n.js                # i18next setup, fallback locale bundled
│   ├── locales/{en,uk,ru}/    # translation namespaces, one JSON file each
│   ├── bootstrap.js           # startApp: shell, translations, update()
│   ├── main.js                # home page entry
│   ├── about.js               # about page entry
│   └── notFound.js            # 404 page entry
├── tests/                     # Vitest specs
├── types/                     # ambient declarations (virtual:app-meta)
├── index.html                 # 9 lines; the head is injected
├── about.html
├── 404.html                   # served by the host for an unknown path
├── jsconfig.json              # aliases + checkJs
├── vite.config.js
└── vitest.config.js
```

## Templating

Templates are functions returning markup from the `html` tag. Interpolated values are HTML-escaped
unless wrapped in `raw()`:

```js
import { html } from '@/lib/html.js';

export const card = ({ title, items }) => html`
  <article>
    <h2>${title}</h2>
    <ul>
      ${items.map((item) => html`<li>${item}</li>`)}
    </ul>
  </article>
`;
```

Rules worth knowing:

- `null`, `undefined`, and `false` render as an empty string, so ``${flag && html`…`}`` works.
  The flip side: never interpolate a boolean into an attribute — `aria-current="${isActive}"`
  produces `aria-current=""`. Spell the value out, as `src/templates/nav.js` does.
- Arrays are concatenated — no `.join('')` needed.
- `raw(value)` skips escaping. Use it only for markup you produced yourself.
- The result is a `RawHtml` object; take `.value` when you need the string.
- Prettier formats `html` templates as HTML, so do not depend on their exact whitespace.

## Pages

Every `*.html` file in the project root is a page — there is no build config to edit. To add `blog`:

1. Copy `index.html` to `blog.html` and point its script at `/src/blog.js`.
2. Create `src/blog.js`:

   ```js
   import { startApp } from '@/bootstrap.js';
   import { html } from '@/lib/html.js';

   startApp(({ t }) => html`<main>${t('blog.title')}</main>`);
   ```

That is the whole procedure. A page's HTML is nine lines, because the shared `<head>` — description,
Open Graph tags, icons, manifest — is injected from `package.json` at build time
([ADR-0014](docs/adr/0014-discover-pages-and-inject-the-head.md)):

```html
<!doctype html>
<html lang="en">
  <head>
    <script type="module" src="/src/blog.js"></script>
  </head>
  <body>
    <div id="app"></div>
    <noscript>This page needs JavaScript enabled to render.</noscript>
  </body>
</html>
```

A page that wants its own static `<title>` can just write one; the injected default steps aside.
`src/bootstrap.js` holds everything pages share — styles, the header/footer shell, the language
switcher — and Vite code-splits it into a chunk every page reuses. Link between pages with the
`.html` extension so the URLs resolve on every static host.

### The 404 page

`404.html` is a page like the others: `conf/htmlEntries.js` finds it, it uses the shell, and its
copy is the `notFound` keys of the three locales. It carries `<meta name="robots" content="noindex">`
and links home from the base path, because a static host serves it for a missing path at any depth
([ADR-0020](docs/adr/0020-404-page-sitemap-robots.md)).

Locally, `appType: 'mpa'` in `vite.config.js` stops Vite from answering an unknown path with the home
page. `conf/notFoundPlugin.js` makes `npm run dev` and `npm run preview` answer it the way the host
does: the 404 page with status 404. The plugin acts only on document requests (`Accept: text/html`)
that no page matches, so a missing script or image stays a plain 404 and `/about` still finds
`about.html`. Delete `404.html` and the plugin does nothing.

## State and updates

State is a plain object. Change it, call `update()`, and the page's content region
(`[data-region="content"]`, between the header and the footer) re-renders with focus, caret and
scroll position preserved. The header and the footer are the same DOM nodes before and after; they
render on start and when the language changes ([ADR-0015](docs/adr/0015-shell-and-content-region.md)):

```js
const state = { name: '', count: 0 };

const app = startApp(({ t }) => home({ t, state }));

app.root.addEventListener('input', (event) => {
  if (event.target.dataset.field !== 'name') return;

  state.name = event.target.value;
  app.update();
});
```

Listeners live on `app.root` and use delegation, so re-rendering never unbinds anything. An element
opts into focus restoration with `data-focus-key`; text fields also keep their caret position. The
home page does exactly this and is covered by tests.

Two consequences: node identity inside the content region is not stable across an update, so
re-query elements rather than holding references; and anything in the region without
`data-focus-key` loses focus when it re-renders. The language buttons carry a `data-focus-key`, so a
language change keeps keyboard focus on the button of the new language.

For a page too large to re-render wholesale, `renderInto(region, markup)` from `src/lib/dom.js`
replaces one region instead. **When even that is not enough** — many stateful regions, list
reordering, animation across updates — swap the render layer for
[lit-html](https://lit.dev/docs/libraries/standalone-templates/) (~5 kB): its `html` tag is a
drop-in at the call sites, `renderInto` becomes lit-html's `render`, and `data-focus-key` handling
can go, because lit-html patches the DOM in place.

## Internationalisation

Call `t()` in the template. Interpolation, plurals and translated attributes all come from i18next
([ADR-0013](docs/adr/0013-translate-in-templates.md)):

```js
html`
  <h1>${t('hero.title')}</h1>
  <p>${t('demo.greeting', { name })}</p>
  <button aria-label="${t('nav.languages')}">${t('demo.clicks', { count })}</button>
`;
```

Values are escaped by the `html` tag, so a translation — or a user-supplied name inside one — can
never inject markup.

Translations are JSON files under `src/locales/{lng}/{ns}.json`. The fallback language (`en`) is
bundled, so the first paint has real text ([ADR-0012](docs/adr/0012-bundle-the-fallback-locale.md)).
Every other language is a dynamic import that the build emits as its own hashed chunk, for example
`js/locale-uk-common-<hash>.js`, fetched the first time that language is used
([ADR-0016](docs/adr/0016-locales-as-hashed-dynamic-imports.md)). A chunk that fails to load is
logged once (in dev, i18next's debug logger adds a line of its own) and the page stays in the fallback language. A tab left open across a deploy asks for a
chunk name that no longer exists, so its language switch stays on English until the page is
reloaded. Plural forms use i18next's suffixes, and
each language may have as many as its grammar needs:

```json
{
  "demo": {
    "clicks_one": "{{count}} click",
    "clicks_other": "{{count}} clicks"
  }
}
```

**To add a language:** create `src/locales/<code>/common.json` and add `<code>` to
`SUPPORTED_LANGUAGES` in [`src/i18n.js`](src/i18n.js). A test fails if the files disagree about
which keys exist — a missing translation falls back to English silently, which is exactly the kind
of bug that surfaces months later.

**To remove one:** delete its folder and its entry in that same array. The template ships `en`, `uk`
and `ru` as sample content, not as a recommendation.

**To remove i18next entirely** (it is most of the 57 kB vendor chunk): delete `src/i18n.js`,
`src/locales/`, `conf/localeChunkNamer.js` (and its group in `vite.config.js`) and the tests that import
them, drop the two `i18next*` dependencies, replace the `t` in `src/bootstrap.js`'s page context with a
function returning literal strings, and delete the language switcher from `src/templates/nav.js`.

Detection order is querystring (`?lng=uk`), `localStorage`, cookie, then browser settings, and the
choice is cached. Region subtags are stripped, so `en-GB` resolves to `en`.

## Styling

Tailwind v4 is configured from CSS. Design tokens live in `@theme` in
[`src/tailwind.css`](src/tailwind.css):

```css
@theme {
  --color-brand: oklch(0.62 0.19 258);
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
}
```

There is no `tailwind.config.js` — v4 scans the project automatically and honours `.gitignore`.
Use `@source` to add a directory the scanner would otherwise miss.

[`src/styles/app.css`](src/styles/app.css) holds only what Tailwind's preflight does not: font
smoothing, dark-mode body colours, a `prefers-reduced-motion` block, and a visible `:focus-visible`
outline. It is plain CSS on purpose ([ADR-0009](docs/adr/0009-drop-sass.md)); if a project genuinely
needs Sass, `npm i -D sass-embedded`, rename the file to `.scss`, and Vite compiles it with no
further configuration.

### Adding icons

Icon fonts and flag sprites are deliberately not bundled — imported wholesale they added 5.6 MB to
the build (see [ADR-0003](docs/adr/0003-icons-and-flags-out-of-core.md)). To add them, install the
package and import only the variant you use:

```js
// one variant, not the whole family
import 'material-icons/iconfont/outlined.css';
```

For flags, prefer inlining the handful of SVGs you actually render over importing
`flag-icons/css/flag-icons.min.css`, which pulls in every country.

## Testing

Vitest runs in jsdom with `globals: false`, so imports are explicit:

```js
import { describe, expect, it } from 'vitest';
```

Specs live in `tests/` or beside a module as `*.test.js`. Coverage is collected with V8 and reported
as text, HTML (`coverage/index.html`), and lcov; `coverage/` and `.vitest/` are git-ignored, and a
coverage run leaves the working tree clean.

## Types

Sources are JavaScript annotated with JSDoc and checked by TypeScript in `--noEmit` mode:

```js
/**
 * @param {{ languages: readonly string[], language: string }} props
 * @returns {import('@/lib/html.js').RawHtml}
 */
export const nav = ({ languages, language }) => html`…`;
```

`npm run typecheck` runs the check; the `pre-push` hook and CI run it for you.
`maxNodeModuleJsDepth: 0` in `jsconfig.json` keeps the checker out of third-party JavaScript —
without it, `@types/node` pulls the untyped `punycode` package into the program.

## Environment variables

Copy `.env.example` to `.env` and prefix anything that must reach the browser with `VITE_`:

```ini
VITE_API_URL=https://api.example.com
```

Read it as `import.meta.env.VITE_API_URL`. Variables without the prefix stay server-side and are
never inlined into the bundle.

Two build-time variables are read by the Vite config itself, not by client code: `BASE_PATH` (see
below) and `SITE_URL`, which turns Open Graph image paths into the absolute URLs crawlers require and
switches on the sitemap (see [Sitemap and robots.txt](#sitemap-and-robotstxt)).

## Build output

`dist/` is organised by asset type: `js/`, `styles/`, `icons/`, `images/`, `fonts/`, and `assets/`
for everything else — all content-hashed. Third-party code lands in a single `vendor` chunk
([ADR-0005](docs/adr/0005-single-vendor-chunk.md)), each non-fallback language is a
`locale-<lng>-<ns>` chunk, and code shared between pages is split out automatically. Chunks above 500 kB trigger a build warning; `npm run analyze` shows what is inside
them.

## Deployment

The build is a static bundle — any static host works. Serve `dist/`.

### Base path

The public base path is a build input, not a constant
([ADR-0008](docs/adr/0008-configurable-base-path-and-pages-deploy.md)):

```bash
npm run build                          # served from the domain root
BASE_PATH=my-repo npm run build        # served from https://host/my-repo/
```

`BASE_PATH` accepts `my-repo`, `/my-repo`, or `/my-repo/` — all normalize to `/my-repo/`.

When referencing files from `public/` inside JavaScript, build the URL from the base rather than
writing a root-absolute path, which breaks under a sub-path:

```js
html`<img src="${import.meta.env.BASE_URL}logo.svg" alt="" />`;
```

In the HTML entry points, use `%APP_BASE%` for the same reason, and `%APP_URL%` where an absolute
URL is required. The web manifest uses paths relative to itself, so it needs no substitution.

### Sitemap and robots.txt

Set `SITE_URL` to the origin of the deployed site and the build writes `dist/sitemap.xml` and ends
`dist/robots.txt` with a `Sitemap:` line ([ADR-0020](docs/adr/0020-404-page-sitemap-robots.md)):

```bash
SITE_URL=https://example.com BASE_PATH=my-repo npm run build
```

- The sitemap lists every discovered page: the home page as the directory URL, the others with
  `.html`. A new `blog.html` appears with nothing to edit; `404.html` never does. There is no
  `<lastmod>`, so one commit always builds the same file.
- `robots.txt` keeps the rules of `public/robots.txt` and gets `Sitemap: <SITE_URL><base>sitemap.xml`
  at the end. The file in `public/` is never edited.
- `SITE_URL` must be an origin: `http` or `https`, no path, query or fragment. Trailing slashes are
  ignored. Anything else fails the build with a message that names the variable; `npm test` and
  `npm run dev` do not fail on a malformed value; it is checked only in a build.
- Unset or empty, the build emits no sitemap and adds no `Sitemap:` line.

A crawler reads `robots.txt` only at the root of a host. A project site (`https://owner.github.io/my-repo/`)
has no root of its own, so the `Sitemap:` line is not found there: submit
`https://owner.github.io/my-repo/sitemap.xml` yourself in the search engine's webmaster tools. On a
domain root, or a custom domain, the line is enough.

### GitHub Pages

The deploy is a job of `.github/workflows/ci.yml`, not a workflow of its own. The Node 26 leg of
`verify` builds with `BASE_PATH` set to the repository name and `SITE_URL` set to the Pages origin
and uploads `dist/` as the Pages artifact. The `deploy` job runs after every `verify` leg
succeeded, on a push to `main` or a manual run on `main`, and only publishes that artifact: it has
no checkout, install or build. A pull request never deploys and never reads the Pages origin, so
its build runs with `SITE_URL` unset. The `gate` job is the one check that is green only when
everything it needs succeeded.

**One-time setup:** in the repository, open **Settings → Pages** and set **Source** to
**GitHub Actions**. Without it, Pages keeps publishing the repository source, which serves the
unbuilt HTML — placeholders in the title and a 404 for `/src/main.js`.

**A repository without GitHub Pages.** Reading the Pages origin fails the Node 26 leg, and with it
`gate`, on `main` and on manual runs, on purpose: a quiet failure would publish a build with
relative Open Graph URLs and no sitemap. There are two exits:

1. Enable Pages (the one-time setup above).
2. Delete the `deploy` job and the "Read the Pages origin" step of `ci.yml`.

The upload of the Pages artifact stays in both cases: it needs no Pages, and the browser tests
of a later story will use it. Without the lookup step the build receives an empty `SITE_URL`, which counts as unset:
relative Open Graph URLs and no sitemap.

To preview a sub-path build locally:

```bash
BASE_PATH=my-repo npm run build && npx vite preview --base /my-repo/
```

## License

MIT © Alexander Priadchenko
