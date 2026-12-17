# ADR-0020: 404 page, sitemap, generated robots.txt

## Status

Accepted — 2026-12-17, the 404 part (US4). The sitemap and `robots.txt` part is added by US5.
Amends [ADR-0010](0010-multi-page-by-default.md): the local servers no longer answer an unknown
path with the home page. Amends [ADR-0014](0014-discover-pages-and-inject-the-head.md): one
discovered page, `404.html`, carries its own `noindex` meta tag. The amendments of
[ADR-0008](0008-configurable-base-path-and-pages-deploy.md) (`SITE_URL` gets a second job) come
with US5.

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

## Alternatives considered

- **Rewrite the request to `/404.html` and pass it on** — the middleware chain then answers it as a
  found file with status 200. Measured on Vite 8.2.2 in F1; the plugin as built answers 404 on the installed 8.4.2.
- **Keep `appType: 'spa'`** — a plugin never sees the unknown path, because Vite rewrites it first.
- **Leave local behaviour alone and test the page only after a deploy** — dead links stay invisible
  during development.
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
- Not verified until the first deploy: that GitHub Pages serves `404.html` with status 404 for a
  nested missing path (AC-06, manual step M3).

## Trade-offs

A small plugin in the request path of two servers, in exchange for local servers that answer a dead
link the way the host will.
