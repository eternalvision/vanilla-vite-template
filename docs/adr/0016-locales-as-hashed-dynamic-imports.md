# ADR-0016: Locales as hashed dynamic imports

## Status

Accepted — 2026-12-17. Amends [ADR-0012](0012-bundle-the-fallback-locale.md): the fallback locale
is still bundled for the first paint, but it is now imported from `src/locales/` and the other
languages no longer come from an HTTP backend.

## Context

Every language except the fallback was fetched from `/locales/<lng>/common.json` by
`i18next-http-backend`. The files lived in `public/`, so they were copied unhashed: a cache either
kept a stale translation or revalidated on every visit. The fallback was in the output twice, once
inlined into the bundle and once as `dist/locales/en/common.json`. The backend was a dependency of
its own, and a `fetch` per language that the bundler knew nothing about.

## Decision

- The locale files move to `src/locales/<lng>/<ns>.json`; `public/locales/` ceases to exist.
- `i18next-http-backend` and `backend.loadPath` are removed.
- The fallback is a static import, so initialisation stays synchronous and the first paint has real
  text. The other languages come from `import.meta.glob` with the fallback left out of the pattern,
  so the fallback gets no chunk of its own and exists in exactly one emitted file.
- `createI18n({ loaders })` in `src/i18n.js` builds the instance around a small backend whose
  `read` calls the loader for the language and namespace. The backend declares `callbackApi: false`
  (it returns a promise). The module's own instance is `createI18n` called with the glob, so the
  code the tests exercise is the code that ships.
- A failed load is logged once with `console.error` and handed to i18next as an error. No retry,
  no unhandled rejection; the page keeps the fallback text.
- `conf/localeChunkNamer.js` names each non-fallback locale module `locale-<lng>-<ns>`, applied as
  a second `output.codeSplitting` group beside the vendor group of
  [ADR-0021](0021-rolldown-native-build-options.md). Without it both chunks are `js/common-<hash>.js`.
- `tests/locales.test.js` reads `src/locales/` and keeps its three checks (one folder per supported
  language, identical keys, no empty value).
- The comment on `escapeValue: false` says what is true: markup is assigned through `innerHTML` and
  the `html` tag escapes every interpolated value, translations included.

## Alternatives considered

- **Keep the HTTP backend and hash the files in `public/`** — needs a build step that renames the
  files and tells the client the new names; the bundler already does exactly that for imports.
- **Inline every language** — no network, but each visitor downloads all languages, and the cost
  grows with each one ([ADR-0012](0012-bundle-the-fallback-locale.md) rejected this too).
- **A callback-style backend** — a dynamic import already returns a promise; wrapping it in a
  callback adds nothing. The backend declares `callbackApi: false`, so i18next does not guess the
  convention from the parameter count (a deprecated fallback in i18next 27).
- **Retry a failed chunk** — the usual failure is a chunk that no longer exists after a deploy; a
  retry returns the same 404.

## Consequences

- Positive: one dependency fewer; the vendor chunk shrinks from 64.01 kB (20.50 kB gzipped) to
  56.63 kB (18.00 kB gzipped); each language is a long-lived cacheable file whose name changes only
  when its content does; the fallback strings are in one emitted file.
- Negative, stale chunks: a tab opened before a deploy asks for a chunk name that no longer exists.
  Its language switch stays on the fallback until the page is reloaded. The old unhashed
  `/locales/uk/common.json` never had this. Recovery (reload on a failed chunk) is out of scope.
- Negative, a break for forks: anything that fetched `/locales/<lng>/<ns>.json` itself (a script,
  an external page, a service worker precache) no longer finds the files.
- In dev, with `debug` on, i18next's own logger adds a warning next to the console error, so a failed
  load prints two lines there and one in production.
- A change to one language changes its chunk name, and with it the entry chunks that reference it
  (`bootstrap`, `index`, `about`); the vendor chunk and the other languages keep their names.
- The glob pattern and the fallback code appear as literals in `src/i18n.js` and `conf/`; a test
  keeps `conf/localeChunkNamer.js` equal to `FALLBACK_LANGUAGE`.

## Trade-offs

A stale-tab failure that did not exist before, in exchange for hashed, cacheable locale files, no
second copy of the fallback and one dependency fewer.
