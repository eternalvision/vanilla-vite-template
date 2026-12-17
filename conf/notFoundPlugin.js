/**
 * Vite plugin that makes the dev server and the preview server treat a dead link the way a static
 * host does: an unknown path gets the 404 page with status 404 (ADR-0020).
 *
 * It needs `appType: 'mpa'` in the config; with the default `'spa'` Vite rewrites an unknown path
 * to `index.html` before any plugin can see it. The plugin runs after Vite's static, transform and
 * fallback middlewares but before the one that serves HTML pages, so what keeps a page from being
 * answered with 404 is `isUnknownPath`, not the order. It answers the request itself:
 * rewriting the URL to `/404.html` and passing it on gives status 200. With no `404.html` in the
 * project it does nothing.
 */

import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { findHtmlEntries } from './htmlEntries.js';
import { isUnknownPath, NOT_FOUND_PAGE } from './notFound.js';

/**
 * @typedef {import('node:http').IncomingMessage} Request
 * @typedef {import('node:http').ServerResponse} Response
 */

/**
 * The request handler, without Vite: a function of the page list and the page loader.
 *
 * @param {{
 *   listPages: () => readonly string[],
 *   loadPage: (url: string) => Promise<string | null>,
 * }} options `listPages` names the pages that exist; `loadPage` returns the 404 page, or null
 * @returns {(request: Request, response: Response, next: (error?: unknown) => void) => Promise<void>}
 */
export const createNotFoundMiddleware =
  ({ listPages, loadPage }) =>
  async (request, response, next) => {
    try {
      const url = request.url ?? '/';
      let pages;

      try {
        pages = listPages();
      } catch {
        // no page list (for example, preview before the first build): nothing to answer with
        return next();
      }

      const unknown = isUnknownPath({
        method: request.method,
        accept: request.headers.accept,
        path: url,
        pages,
      });

      const page = unknown ? await loadPage(url) : null;

      if (page === null) return next();

      response.statusCode = 404;
      response.setHeader('Content-Type', 'text/html; charset=utf-8');

      if (request.method?.toUpperCase() === 'HEAD') {
        response.end();
      } else {
        response.end(page);
      }
    } catch (error) {
      next(error);
    }
  };

/**
 * @param {string} directory
 * @returns {string[]} names of the `*.html` files in it, without the extension
 */
const listPagesIn = (directory) => Object.keys(findHtmlEntries(directory));

/**
 * @param {string} file
 * @returns {Promise<string | null>} the file's text, or null when it does not exist
 */
const readOrNull = async (file) => {
  try {
    return await readFile(file, 'utf8');
  } catch {
    return null;
  }
};

/**
 * @returns {import('vite').Plugin}
 */
export const notFoundPlugin = () => {
  /** @type {import('vite').ResolvedConfig} */
  let config;

  return {
    name: 'not-found',

    configResolved(resolved) {
      config = resolved;
    },

    configureServer(server) {
      const middleware = createNotFoundMiddleware({
        listPages: () => listPagesIn(config.root),
        // the page goes through the same transform as any other page: shared head, Tailwind, HMR
        loadPage: async (url) => {
          const source = await readOrNull(join(config.root, `${NOT_FOUND_PAGE}.html`));

          return source === null
            ? null
            : server.transformIndexHtml(`/${NOT_FOUND_PAGE}.html`, source, url);
        },
      });

      // the returned function runs as a post hook, before Vite serves HTML pages
      return () => {
        server.middlewares.use(middleware);
      };
    },

    configurePreviewServer(server) {
      const outDir = resolve(config.root, config.build.outDir);
      const middleware = createNotFoundMiddleware({
        listPages: () => listPagesIn(outDir),
        loadPage: () => readOrNull(join(outDir, `${NOT_FOUND_PAGE}.html`)),
      });

      return () => {
        server.middlewares.use(middleware);
      };
    },
  };
};
