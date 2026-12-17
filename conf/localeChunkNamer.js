/** The bundled language; a test keeps it equal to `FALLBACK_LANGUAGE` in `src/i18n.js`. */
export const BUNDLED_LANGUAGE = 'en';

/**
 * Gives each non-fallback locale file a chunk of its own, named `locale-<lng>-<ns>`.
 *
 * Without a name the bundler calls every locale chunk after the file (`common-<hash>.js`), so
 * `uk` and `ru` cannot be told apart in the build listing or in the network panel. The fallback
 * locale is left out: it stays inside the bundle (ADR-0012).
 *
 * Used as the `name` of one `output.codeSplitting` group: a string places the module in that
 * chunk, `null` declines it.
 *
 * @param {string} id absolute module id
 * @returns {string | null} chunk name, or null to leave placement to the bundler
 */
export const localeChunkNamer = (id) => {
  const path = id.replaceAll('\\', '/');

  if (path.includes('node_modules')) return null;

  const match = /\/src\/locales\/([^/]+)\/([^/]+)\.json$/.exec(path);

  if (!match || match[1] === BUNDLED_LANGUAGE) return null;

  return `locale-${match[1]}-${match[2]}`;
};
