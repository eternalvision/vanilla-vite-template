# ADR-0015: Shell and content region

## Status

Accepted — 2026-12-17. Supersedes the "re-render the page" half of
[ADR-0013](0013-translate-in-templates.md): pages no longer re-render whole through one `update()`;
translating in templates stays. Realises [ADR-0011](0011-region-updates-not-a-renderer.md), whose
text names `withPreservedFocus`; the code has `withPreservedView`.

## Context

`src/lib/dom.js` says that the layout is rendered once and that a state change re-renders the
smallest region that owns it. `startApp` did not do that: every `update()` replaced the whole of
`#app`, header and footer included. Focus on a language button was lost on every update, and
activating a button from the keyboard dropped focus to `<body>` when the shell re-rendered, because
the buttons carried no `data-focus-key`.

## Decision

- `layout` emits `<div data-region="content">` between the header and the footer, around the page
  content. The page's own `<main>` stays inside the page template.
- `startApp` has two renders. The shell render (header, content region, footer, `<html lang>`,
  title) runs on start and on `languageChanged`. `update()` renders the page content first and then
  replaces only the region, through `renderInto` and `withPreservedView`.
- The content is rendered before anything is written, so a throwing `renderContent` propagates and
  leaves the page as it was.
- Listeners stay delegated on `root`. The signature `startApp(renderContent, { titleKey })` and its
  return value `{ root, update }` do not change, so no page needs an edit.
- The language buttons carry `data-focus-key="language-<code>"`, so a language change keeps focus
  on the button of the new language.

## Alternatives considered

- **`id="content"` as the marker** — a global id that page content can collide with.
- **`layout` emitting `<main data-region="content">`** — moves `<main>` and its page-specific
  classes out of every page template and the README procedure for a new page.
- **Keep replacing all of `#app` and document it** — the code would keep contradicting its own
  doc comments, and focus on any shell control would stay lost.
- **Diff the DOM instead of replacing a region** — the mini-framework ADR-0011 exists to avoid.

## Consequences

- Positive: a state change never touches the header or the footer; their nodes and focus survive;
  the doc comments now describe the code.
- Negative: a page that renders its own header-like markup must still live inside the region; node
  identity inside the region is still not stable across an update.
- A shell render still replaces the region, so a language change re-renders the page content once,
  from the new language.

## Trade-offs

One extra wrapper element and a second render path, in exchange for updates that do what the
documentation says.
