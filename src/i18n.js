/**
 * i18next setup for the browser.
 *
 * The fallback language is bundled, so the first paint has real text instead of
 * empty elements waiting on a network round trip. Every other language is
 * fetched from `/locales/{{lng}}/{{ns}}.json` on demand.
 *
 * The bundled copy is imported from `public/` on purpose: the same file is both
 * served statically (for the HTTP backend) and inlined (for the first paint).
 * It costs about 0.4 kB gzipped and removes a render-blocking request.
 */

import i18next from 'i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

import fallbackCommon from '../public/locales/en/common.json';

/** Languages shipped with the template. Add a folder under `public/locales` to extend. */
export const SUPPORTED_LANGUAGES = /** @type {const} */ (['en', 'uk', 'ru']);

export const FALLBACK_LANGUAGE = 'en';

export const DEFAULT_NAMESPACE = 'common';

/** Matches `<lng>/<ns>.json` at the end of a loader key, whatever prefix the glob gives it. */
const LOADER_KEY = /([^/]+)\/([^/]+)\.json$/;

/**
 * @typedef {Record<string, () => Promise<unknown>>} LocaleLoaders
 * Dynamic imports keyed by file path, the shape `import.meta.glob` returns. Each key ends in
 * `<language>/<namespace>.json` and each loader resolves to that file's content.
 */

/**
 * Builds an i18next backend that reads translations through dynamic imports.
 *
 * `callbackApi: false` declares that `read` returns a promise, so i18next does not guess the
 * calling convention from the parameter count. A failed load is logged once and handed to
 * i18next as an error: the page keeps the fallback text.
 *
 * @param {LocaleLoaders} loaders
 */
const createLoaderBackend = (loaders) => {
  const byLanguage = new Map(
    Object.entries(loaders).flatMap(([key, load]) => {
      const match = LOADER_KEY.exec(key);

      return match ? [[`${match[1]}/${match[2]}`, load]] : [];
    }),
  );

  return {
    type: /** @type {const} */ ('backend'),
    callbackApi: false,
    init: () => {},
    /**
     * @param {string} language
     * @param {string} namespace
     */
    read: async (language, namespace) => {
      try {
        const load = byLanguage.get(`${language}/${namespace}`);

        if (!load) {
          throw new Error('no loader for this language and namespace');
        }

        return await load();
      } catch (error) {
        console.error(`i18n: loading "${namespace}" for "${language}" failed`, error);
        throw error;
      }
    },
  };
};

/**
 * Creates and initialises an i18next instance whose non-fallback languages come from `loaders`.
 *
 * The fallback language is bundled by the caller's build, never loaded through `loaders`, so
 * initialisation completes synchronously when the detected language is the fallback.
 *
 * @param {{ loaders: LocaleLoaders }} options
 * @returns {import('i18next').i18n}
 */
export const createI18n = ({ loaders }) => {
  const instance = i18next.createInstance();

  instance
    .use(createLoaderBackend(loaders))
    .use(LanguageDetector)
    .init({
      fallbackLng: FALLBACK_LANGUAGE,
      supportedLngs: [...SUPPORTED_LANGUAGES],
      // strips region subtags, so `en-US` resolves to `en`
      load: 'languageOnly',
      ns: [DEFAULT_NAMESPACE],
      defaultNS: DEFAULT_NAMESPACE,
      // noisy in dev, silent in tests
      debug: import.meta.env.DEV && import.meta.env.MODE !== 'test',
      resources: {
        [FALLBACK_LANGUAGE]: { [DEFAULT_NAMESPACE]: fallbackCommon },
      },
      // bundled resources cover the fallback only; the loaders supply the rest
      partialBundledLanguages: true,
      interpolation: {
        // the DOM is written through textContent, so i18next escaping is redundant
        escapeValue: false,
      },
      detection: {
        order: ['querystring', 'localStorage', 'cookie', 'navigator'],
        lookupQuerystring: 'lng',
        caches: ['localStorage', 'cookie'],
      },
    });

  return instance;
};

/** @type {Promise<import('i18next').TFunction>} */
export const i18nReady = i18next
  .use(HttpBackend)
  .use(LanguageDetector)
  .init({
    fallbackLng: FALLBACK_LANGUAGE,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    // strips region subtags, so `en-US` resolves to `en`
    load: 'languageOnly',
    ns: [DEFAULT_NAMESPACE],
    defaultNS: DEFAULT_NAMESPACE,
    // noisy in dev, silent in tests
    debug: import.meta.env.DEV && import.meta.env.MODE !== 'test',
    resources: {
      [FALLBACK_LANGUAGE]: { [DEFAULT_NAMESPACE]: fallbackCommon },
    },
    // bundled resources cover the fallback only; the backend still fetches the rest
    partialBundledLanguages: true,
    interpolation: {
      // the DOM is written through textContent, so i18next escaping is redundant
      escapeValue: false,
    },
    backend: {
      loadPath: `${import.meta.env.BASE_URL}locales/{{lng}}/{{ns}}.json`,
    },
    detection: {
      order: ['querystring', 'localStorage', 'cookie', 'navigator'],
      lookupQuerystring: 'lng',
      caches: ['localStorage', 'cookie'],
    },
  });

export default i18next;
