/**
 * Pure logic of the sitemap and of the `Sitemap:` line of `robots.txt`
 * (ADR-0020). `appMetaPlugin` reads `SITE_URL` and wires these functions into
 * the build; nothing here touches the environment or the disk, so all of it is
 * tested without Vite.
 */

import { basename } from 'node:path';

import { NOT_FOUND_PAGE } from './notFound.js';

const HOME_PAGE = 'index';

/**
 * Validates `SITE_URL` and returns it as an origin without a trailing slash.
 * An unset, empty or blank value means "no site URL" and gives an empty string.
 * Anything else must be an absolute `http` or `https` origin: a path, a query,
 * a fragment or credentials make the build fail. The message names the
 * variable but never repeats the value, which may carry a secret.
 *
 * @param {string | undefined} value raw value of `SITE_URL`
 * @returns {string} e.g. `https://owner.github.io`, or `''` when unset
 * @throws {Error} when the value is not an origin
 */
export const parseSiteUrl = (value) => {
  const trimmed = (value ?? '').trim();

  if (!trimmed) return '';

  const fail = (/** @type {string} */ reason) =>
    new Error(
      `SITE_URL must be an absolute http or https origin such as https://example.com (${reason})`,
    );

  const withoutSlashes = trimmed.replace(/\/+$/, '');

  if (!/^https?:\/\/[^/]/i.test(withoutSlashes)) throw fail('missing http:// or https://');
  if (/[?#]/.test(withoutSlashes)) throw fail('no query or fragment');

  let url;

  try {
    url = new URL(withoutSlashes);
  } catch {
    throw fail('not a valid URL');
  }

  if (url.username || url.password) throw fail('no credentials');
  if (url.pathname !== '/') throw fail('no path');

  return url.origin;
};

/**
 * Names of the pages in a Rollup input: the keys of a map, or the file names
 * (without `.html`) of a list or of one path.
 *
 * @param {Record<string, string> | readonly string[] | string | undefined} input
 * @returns {string[]}
 */
export const entryNames = (input) => {
  if (!input) return [];
  if (typeof input === 'string') return [basename(input, '.html')];
  if (Array.isArray(input)) return input.map((path) => basename(path, '.html'));

  return Object.keys(input);
};

/**
 * Where the sitemap is published.
 *
 * @param {string} origin validated origin
 * @param {string} base resolved base, starting and ending with a slash
 * @returns {string}
 */
export const sitemapUrl = (origin, base) => `${origin}${base}sitemap.xml`;

/** @param {string} text */
const escapeXml = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

/**
 * The sitemap (sitemaps.org, schema 0.9) of the discovered pages. The home page
 * is the directory URL, the others end in `.html`, the 404 page is left out,
 * and there is no `<lastmod>`, so one commit always gives the same bytes.
 *
 * @param {{ origin: string, base: string, pages: readonly string[] }} options
 * `origin` is validated by {@link parseSiteUrl}; an empty one means "no site URL"
 * @returns {string} the XML, or `''` when there is no origin
 */
export const buildSitemap = ({ origin, base, pages }) => {
  if (!origin) return '';

  const urls = pages
    .filter((name) => name !== NOT_FOUND_PAGE)
    .map((name) =>
      name === HOME_PAGE ? `${origin}${base}` : `${origin}${base}${encodeURIComponent(name)}.html`,
    )
    .sort();

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
};

/**
 * Ends the text of `robots.txt` with the `Sitemap:` line, keeping every rule.
 * An empty URL leaves the text as it is: a relative or empty value is never
 * written.
 *
 * @param {string} robots current text
 * @param {string} url absolute URL of the sitemap, or `''`
 * @returns {string}
 */
export const addSitemapLine = (robots, url) => {
  if (!url) return robots;

  const rules = robots.trimEnd();

  return `${rules ? `${rules}\n\n` : ''}Sitemap: ${url}\n`;
};
