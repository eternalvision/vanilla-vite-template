# ADR-0020: 404 page, sitemap, generated robots.txt

## Status

Accepted — 2026-12-17, the 404 part (US4); the sitemap and `robots.txt` part (US5), accepted
2026-12-17, follows it in the same file.
Amends [ADR-0010](0010-multi-page-by-default.md): the local servers no longer answer an unknown
path with the home page. Amends [ADR-0014](0014-discover-pages-and-inject-the-head.md): one
discovered page, `404.html`, carries its own `noindex` meta tag. Amends
[ADR-0008](0008-configurable-base-path-and-pages-deploy.md): `SITE_URL` gets a second job (it
switches on the sitemap) and is validated in a build.

## Context

A static host answers an address that no file matches with the site's `404.html`, at any depth,
with status 404. The template had no such page, so a dead link on GitHub Pages showed the host's
bare page. Locally it was worse: with Vite's default `appType: 'spa'` the dev and preview servers
rewrite an unknown path to `index.html` and answer 200, so a dead link looked alive until the site
was deployed.

## Decision

- `404.html` sits in the project root next to the other pages, with its own entry module
  `src/notFound.js` and template `src/templates/notFound.js`. `conf/htmlEntries.js` discovers it
  like any page; no list is edited. It uses the shell and the content region of
  [ADR-0015](0015-shell-and-content-region.md).
- The page carries `<meta name="robots" content="noindex">` in its own head. No other page does.
- The home link is built from `import.meta.env.BASE_URL`, and Vite prefixes every script and style
  URL of the page with the base, because the host serves the file for a missing path at any depth.
- `vite.config.js` sets `appType: 'mpa'`, which stops Vite from rewriting an unknown path to
  `index.html`.
- `conf/notFoundPlugin.js` hooks the dev server and the preview server as a post hook and
  answers an unknown path itself with status 404 and the page. In dev the page goes
  through `server.transformIndexHtml`, so it gets the shared head and the dev client like any page;
  in preview it is read from `dist/`.
- "Is this an unknown path" is a pure function, `isUnknownPath` in `conf/notFound.js`. A request
  counts only when its method is GET or HEAD, its `Accept` lists `text/html`, the path is not `/`
  or a page (`/about.html`, `/about`), and the project has a 404 page. A missing script, style or
  image keeps the server's plain 404; without `404.html` the plugin does nothing.

- `conf/sitemap.js` holds the pure functions: `parseSiteUrl` (an absolute `http` or `https` origin,
  trailing slashes stripped, anything else throws an error that names `SITE_URL` and does not
  repeat the value), `buildSitemap`, `addSitemapLine`, `sitemapUrl` and `entryNames`.
  `conf/appMetaPlugin.js` stays the only reader of `SITE_URL` and wires them in.
- With `SITE_URL` set, a build emits `sitemap.xml` (sitemaps.org schema 0.9) with one `<loc>` per
  discovered page except `404.html`: the home page as the directory URL, the others with `.html`,
  sorted, no `<lastmod>`, so one commit gives the same bytes. The pages come from the resolved build
  input, so a new page needs no registration.
- The same build emits `robots.txt`: the text of `public/robots.txt` plus `Sitemap: <SITE_URL><base>sitemap.xml`
  at the end. The emitted asset replaces the copy made from `public/` (measured on Vite 8.4.2);
  `public/` is never written. Unset or empty `SITE_URL` emits neither file and leaves the copy alone.
- `SITE_URL` is validated only when Vite's command is `build`. The test runner loads the same plugin
  through `vitest.config.js`, and the dev server loads it too; a malformed value must not break
  `npm test` or `npm run dev`. Outside a build the value only loses its trailing slashes, as before.

## Alternatives considered

- **Rewrite the request to `/404.html` and pass it on** — the middleware chain then answers it as a
  found file with status 200. Measured on Vite 8.2.2 in F1; the plugin as built answers 404 on the installed 8.4.2.
- **Keep `appType: 'spa'`** — a plugin never sees the unknown path, because Vite rewrites it first.
- **Leave local behaviour alone and test the page only after a deploy** — dead links stay invisible
  during development.
- **The sitemap logic inside `conf/appMetaPlugin.js`, or a second plugin** — the first blurs the
  pure logic with the wiring; the second makes two readers of `SITE_URL`.
- **Validate `SITE_URL` always** — a stray value in the environment would fail `npm test`.
- **`<lastmod>` from the build time or the commit date** — a different file for the same commit.
- **A hand-kept `Sitemap:` line in `public/robots.txt`** — it cannot know the origin, which only CI
  does.
- **`<meta name="robots">` from the shared head** — would put it on every page; the tag belongs to
  this one page.

## Consequences

- Positive: a dead link is a 404 with a page, in dev, in preview and on the host; a new page needs
  no registration and the 404 page keeps working when pages are added.
- Negative: an extension-less `/about` is served by Vite, not by this plugin; it keeps working
  because Vite answers before the plugin runs. A request with `Accept: */*` (plain `curl`) for an
  unknown path gets Vite's plain 404, not the page.
- The plugin sits in the request path of the dev server, after Vite's static, transform and
  fallback middlewares but before the one that serves HTML pages. A page is protected from a 404 by
  `isUnknownPath` alone (it decodes the path, so `über.html` is still a page), which is why it is
  unit-tested. In dev, an HTML file in a subfolder is an unknown path, as it is on the host.
- A project site (`https://owner.github.io/my-repo/`) is not the root of its host, and crawlers read
  `robots.txt` only at the root, so the `Sitemap:` line there is not found; the README tells the
  owner to submit the sitemap URL. The sitemap itself is valid at its URL.
- A malformed `SITE_URL` now fails the build; before it silently produced wrong Open Graph URLs.
- Verified on the deployed site on 2026-12-17 (AC-06, manual step M3): `/deep/er/nope.html` and
  `/nope` answer 404 with the 404 page (`noindex`); `/404.html` and `/` answer 200. The Pages API
  field `custom_404` still reads `false`; why is not verified, and the behaviour is correct without it.

## Trade-offs

A small plugin in the request path of two servers, in exchange for local servers that answer a dead
link the way the host will. A build that can fail on a bad variable, in exchange for a sitemap and
Open Graph URLs that are never silently wrong.
