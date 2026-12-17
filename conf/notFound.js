/** Name of the 404 page among the discovered pages (`404.html` in the project root). */
export const NOT_FOUND_PAGE = '404';

/**
 * Decides whether a request is a document request for a path that no page answers, which is when
 * a static host serves its `404.html`. The local servers use it to behave the same way (ADR-0020).
 *
 * Only document requests (`Accept` lists `text/html`) with the method GET or HEAD count, so a
 * missing script, style or image keeps the server's plain 404. A page is known by its name
 * (`about`) as `/about.html` and as the extension-less `/about`; the index page is also `/`. In a
 * project without a 404 page nothing is unknown, because there is nothing to answer with.
 *
 * @param {{
 *   method: string | undefined,
 *   accept: string | undefined,
 *   path: string,
 *   pages: readonly string[],
 * }} request `path` is the URL after the base path was removed; a query or fragment is ignored and
 * percent-encoding is decoded, so a page named `über` is found at `/%C3%BCber.html`
 * @returns {boolean}
 */
export const isUnknownPath = ({ method, accept, path, pages }) => {
  if (!pages.includes(NOT_FOUND_PAGE)) return false;

  const verb = (method ?? '').toUpperCase();

  if (verb !== 'GET' && verb !== 'HEAD') return false;
  if (!(accept ?? '').toLowerCase().includes('text/html')) return false;

  let pathname;

  try {
    pathname = decodeURIComponent(path.split(/[?#]/, 1)[0]);
  } catch {
    // a malformed percent-encoding is not ours to judge; the server answers it
    return false;
  }

  if (pathname === '/') return false;

  return !pages.some((name) => pathname === `/${name}.html` || pathname === `/${name}`);
};
