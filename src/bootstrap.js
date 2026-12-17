/**
 * Shared page wiring: global styles, the shell, translations, and the language
 * switcher. Every page calls `startApp` with its own content and gets back an
 * `update()` to call whenever its state changes.
 *
 * The shell (header, footer, `<html lang>`, title) renders on start and when the
 * language changes. `update()` replaces only the content region, so a state
 * change never touches the header or the footer. Listeners are delegated on
 * `root` and survive both renders.
 */

import '@/tailwind.css';
import '@/styles/app.css';

import i18next, { SUPPORTED_LANGUAGES } from '@/i18n.js';
import { renderInto, withPreservedView } from '@/lib/dom.js';
import { layout } from '@/templates';

/**
 * @typedef {object} PageContext
 * @property {import('i18next').TFunction} t translate, with interpolation and plurals
 * @property {string} language active language code
 * @property {readonly string[]} languages languages offered by the switcher
 * @property {number} year current year, for the footer
 */

/**
 * Renders a page and keeps it in sync with the active language.
 *
 * `update()` re-renders the page content only; a language change re-renders the
 * shell too. A throwing `renderContent` propagates and leaves the page as it was.
 *
 * @param {(context: PageContext) => import('@/lib/html.js').RawHtml} renderContent
 * @param {{ titleKey?: string }} [options]
 * @returns {{ root: HTMLElement, update: () => void }}
 */
export const startApp = (renderContent, { titleKey = 'app.title' } = {}) => {
  const root = document.getElementById('app');

  if (!root) {
    throw new Error('Mount point "#app" not found in the HTML entry point');
  }

  /** @returns {PageContext} */
  const context = () => ({
    t: i18next.t.bind(i18next),
    language: i18next.resolvedLanguage ?? i18next.language,
    languages: SUPPORTED_LANGUAGES,
    year: new Date().getFullYear(),
  });

  /**
   * Renders header, content region and footer, and sets `<html lang>` and the
   * title. Runs on start and when the language changes, the only moments the
   * shell's own text can change. The content is rendered first, so a throwing
   * `renderContent` leaves the page as it was.
   */
  const renderShell = () => {
    const page = context();
    const content = renderContent(page);

    document.documentElement.lang = page.language;
    document.title = page.t(titleKey);

    withPreservedView(root, () => {
      renderInto(root, layout({ ...page, content }));
    });
  };

  /**
   * Re-renders the content region only; header and footer stay the same nodes.
   */
  const update = () => {
    const content = renderContent(context());
    const region = root.querySelector('[data-region="content"]');

    if (!region) {
      throw new Error('Content region "[data-region=content]" not found; was the shell rendered?');
    }

    withPreservedView(root, () => {
      renderInto(region, content);
    });
  };

  root.addEventListener('click', (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = /** @type {HTMLElement | null} */ (target.closest('[data-language]'));

    if (button?.dataset.language) void i18next.changeLanguage(button.dataset.language);
  });

  i18next.on('languageChanged', renderShell);
  renderShell();

  return { root, update };
};
