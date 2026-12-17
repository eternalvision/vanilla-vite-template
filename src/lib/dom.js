/**
 * Targeted DOM updates.
 *
 * The shell (header, footer) renders on start and when the language changes.
 * When page state changes, `startApp` re-renders only the content region
 * (`[data-region="content"]`) through `renderInto` — replacing markup discards
 * focus, caret position, and scroll state inside it, so the update runs inside
 * `withPreservedView`. Use `renderInto` on a smaller region of your own the same
 * way when the content region is still too large to replace.
 *
 * This is deliberately not a rendering framework: there is no diffing and no
 * reactivity. It covers a region small enough that replacing it is cheap. If an
 * app outgrows that, swap in a real renderer (see the README).
 */

/**
 * Replaces the contents of one element with rendered markup.
 *
 * @param {Element} target
 * @param {import('./html.js').RawHtml} markup
 * @returns {void}
 */
export const renderInto = (target, markup) => {
  target.innerHTML = markup.value;
};

/**
 * Reads the focus state worth restoring across a re-render. An element opts in
 * by carrying `data-focus-key`; anything else is not restored, because there is
 * no stable way to find it again.
 *
 * @param {Document | ShadowRoot} [scope]
 * @returns {{ key: string, start: number | null, end: number | null } | null}
 */
export const captureFocus = (scope = document) => {
  const active = scope.activeElement;

  if (!(active instanceof HTMLElement) || !active.dataset.focusKey) return null;

  const isTextField = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement;

  return {
    key: active.dataset.focusKey,
    start: isTextField ? active.selectionStart : null,
    end: isTextField ? active.selectionEnd : null,
  };
};

/**
 * Puts focus (and the caret, for text fields) back on the element carrying the
 * captured key. A missing element is not an error — the region may have chosen
 * not to render it any more.
 *
 * @param {ParentNode} root
 * @param {ReturnType<typeof captureFocus>} focus
 * @returns {void}
 */
export const restoreFocus = (root, focus) => {
  if (!focus) return;

  const target = root.querySelector(`[data-focus-key="${CSS.escape(focus.key)}"]`);

  if (!(target instanceof HTMLElement)) return;

  target.focus();

  if (
    focus.start !== null &&
    (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)
  ) {
    target.setSelectionRange(focus.start, focus.end);
  }
};

/**
 * Runs a DOM-replacing update with the reader's place kept: keyboard focus, the
 * caret inside a text field, and the scroll position.
 *
 * @param {ParentNode} root scope to look the focused element up in afterwards
 * @param {() => void} update
 * @returns {void}
 */
export const withPreservedView = (root, update) => {
  const focus = captureFocus();
  const { scrollX, scrollY } = window;

  update();

  restoreFocus(root, focus);

  // only scroll when the update actually moved the page
  if (window.scrollX !== scrollX || window.scrollY !== scrollY) window.scrollTo(scrollX, scrollY);
};
