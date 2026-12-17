/**
 * i18next setup for the browser.
 *
 * The fallback language is a static import: it lands in the bundle, so the first paint has real
 * text instead of empty elements waiting on a network round trip. Every other language is a
 * dynamic import of `src/locales/<lng>/<ns>.json`, which the build emits as a hashed chunk named
 * `locale-<lng>-<ns>` and the browser fetches when that language is first used.
 */

import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import fallbackCommon from './locales/en/common.json';

/** Languages shipped with the template. Add a folder under `src/locales` to extend. */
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
        // markup is assigned through innerHTML, and the `html` tag in src/lib/html.js escapes every
        // interpolated value, translations included; i18next escaping would escape twice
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

/**
 * Every language except the fallback, as lazy dynamic imports. The pattern is a literal because
 * `import.meta.glob` is resolved at build time; the second pattern leaves the fallback out, so it
 * stays in the bundle and gets no chunk of its own. Renaming the fallback means editing this glob, the static import above,
 * `FALLBACK_LANGUAGE` and `BUNDLED_LANGUAGE` in `conf/localeChunkNamer.js`.
 */
const loaders = import.meta.glob(['./locales/*/*.json', '!./locales/en/**'], { import: 'default' });

const i18n = createI18n({ loaders });

/** Settles once the language the detector picked has loaded (at once for the fallback). */
export const i18nReady = /** @type {Promise<import('i18next').TFunction>} */ (
  i18n.isInitialized
    ? Promise.resolve(i18n.t)
    : new Promise((resolve) => i18n.on('initialized', () => resolve(i18n.t)))
);

export default i18n;
