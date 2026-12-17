import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { createNotFoundMiddleware, notFoundPlugin } from '../conf/index.js';

const PAGE = '<!doctype html><title>Page not found</title>';

/**
 * @param {{ url?: string, method?: string, accept?: string }} [request]
 * @returns {import('node:http').IncomingMessage}
 */
const fakeRequest = ({ url = '/nope', method = 'GET', accept = 'text/html' } = {}) =>
  /** @type {any} */ ({ url, method, headers: { accept } });

/** @returns {{ response: import('node:http').ServerResponse, sent: { status?: number, headers: Record<string, string>, body?: string } }} */
const fakeResponse = () => {
  /** @type {{ status?: number, headers: Record<string, string>, body?: string }} */
  const sent = { headers: {} };
  const response = /** @type {any} */ ({
    setHeader: (/** @type {string} */ name, /** @type {string} */ value) => {
      sent.headers[name.toLowerCase()] = value;
    },
    end: (/** @type {string} */ body) => {
      sent.body = body;
    },
  });

  Object.defineProperty(response, 'statusCode', {
    get: () => sent.status,
    set: (value) => {
      sent.status = value;
    },
  });

  return { response, sent };
};

/**
 * @param {{ pages?: string[], page?: string | null }} [options]
 */
const setup = ({ pages = ['404', 'about', 'index'], page = PAGE } = {}) => {
  const loadPage = vi.fn(async () => page);
  const next = vi.fn();
  const middleware = createNotFoundMiddleware({ listPages: () => pages, loadPage });

  return { middleware, loadPage, next };
};

describe('createNotFoundMiddleware', () => {
  it('answers an unknown path itself with status 404 and the page', async () => {
    const { middleware, next } = setup();
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest({ url: '/deep/er/nope.html' }), response, next);

    expect(next).not.toHaveBeenCalled();
    expect(sent.status).toBe(404);
    expect(sent.body).toBe(PAGE);
    expect(sent.headers['content-type']).toBe('text/html; charset=utf-8');
  });

  it('sends the headers of a HEAD request without a body', async () => {
    const { middleware, next } = setup();
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest({ method: 'HEAD' }), response, next);

    expect(sent.status).toBe(404);
    expect(sent.body).toBeUndefined();
    expect(next).not.toHaveBeenCalled();
  });

  it.each(['/', '/index.html', '/about.html', '/about'])('passes the page %s on', async (url) => {
    const { middleware, loadPage, next } = setup();
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest({ url }), response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(loadPage).not.toHaveBeenCalled();
    expect(sent.status).toBeUndefined();
  });

  it('passes a missing script on, so it stays a plain 404', async () => {
    const { middleware, next } = setup();
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest({ url: '/src/gone.js', accept: '*/*' }), response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(sent.body).toBeUndefined();
  });

  it('does nothing when the project has no 404 page', async () => {
    const { middleware, loadPage, next } = setup({ pages: ['about', 'index'] });
    const { response } = fakeResponse();

    await middleware(fakeRequest(), response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(loadPage).not.toHaveBeenCalled();
  });

  it('passes the request on when the page cannot be loaded', async () => {
    const { middleware, next } = setup({ page: null });
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest(), response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(sent.body).toBeUndefined();
  });

  it('hands an error of the page loader to next', async () => {
    const failure = new Error('transform failed');
    const next = vi.fn();
    const middleware = createNotFoundMiddleware({
      listPages: () => ['404'],
      loadPage: async () => {
        throw failure;
      },
    });
    const { response } = fakeResponse();

    await middleware(fakeRequest(), response, next);

    expect(next).toHaveBeenCalledWith(failure);
  });

  it('treats a failing page listing as a project without a 404 page', async () => {
    const next = vi.fn();
    const middleware = createNotFoundMiddleware({
      listPages: () => {
        throw new Error('ENOENT');
      },
      loadPage: async () => PAGE,
    });
    const { response } = fakeResponse();

    await middleware(fakeRequest(), response, next);

    expect(next).toHaveBeenCalledWith();
  });
});

describe('notFoundPlugin', () => {
  /** @type {string[]} */
  const folders = [];

  /**
   * @param {Record<string, string>} files
   * @returns {string}
   */
  const folderWith = (files) => {
    const folder = mkdtempSync(join(tmpdir(), 'not-found-'));

    folders.push(folder);
    Object.entries(files).forEach(([name, text]) => writeFileSync(join(folder, name), text));

    return folder;
  };

  afterEach(() => {
    folders.splice(0).forEach((folder) => rmSync(folder, { recursive: true, force: true }));
  });

  /**
   * Runs the plugin's hook the way Vite does and returns the middleware it registered.
   *
   * @param {'configureServer' | 'configurePreviewServer'} hook
   * @param {{ root: string, outDir?: string }} project
   * @param {Record<string, unknown>} [server] extra members of the fake server
   */
  const registered = (hook, { root, outDir = 'dist' }, server = {}) => {
    const plugin = /** @type {any} */ (notFoundPlugin());
    const use = vi.fn();

    plugin.configResolved({ root, build: { outDir } });

    const post = plugin[hook]({ middlewares: { use }, ...server });

    // the hook returns a post hook; nothing is registered before it runs
    expect(use).not.toHaveBeenCalled();
    post();

    return /** @type {ReturnType<typeof createNotFoundMiddleware>} */ (use.mock.calls[0][0]);
  };

  it('dev: answers an unknown path with the 404 page after the HTML transform', async () => {
    const root = folderWith({ '404.html': 'source', 'about.html': '' });
    const transformIndexHtml = vi.fn(async () => 'transformed');
    const middleware = registered('configureServer', { root }, { transformIndexHtml });
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest({ url: '/deep/nope' }), response, vi.fn());

    expect(transformIndexHtml).toHaveBeenCalledWith('/404.html', 'source', '/deep/nope');
    expect(sent.status).toBe(404);
    expect(sent.body).toBe('transformed');
  });

  it('dev: does nothing in a project without a 404 page', async () => {
    const root = folderWith({ 'about.html': '' });
    const middleware = registered('configureServer', { root }, { transformIndexHtml: vi.fn() });
    const next = vi.fn();

    await middleware(fakeRequest(), fakeResponse().response, next);

    expect(next).toHaveBeenCalledWith();
  });

  it('preview: reads the page from a relative outDir', async () => {
    const root = folderWith({});
    const outDir = join(root, 'dist');

    // the page list comes from the build output, not from the project root
    mkdirSync(outDir);
    writeFileSync(join(outDir, '404.html'), 'built');

    const middleware = registered('configurePreviewServer', { root });
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest(), response, vi.fn());

    expect(sent.status).toBe(404);
    expect(sent.body).toBe('built');
  });

  it('preview: reads the page from an absolute outDir', async () => {
    const outDir = folderWith({ '404.html': 'built elsewhere' });
    const middleware = registered('configurePreviewServer', { root: '/not/the/project', outDir });
    const { response, sent } = fakeResponse();

    await middleware(fakeRequest(), response, vi.fn());

    expect(sent.status).toBe(404);
    expect(sent.body).toBe('built elsewhere');
  });

  it('preview: passes the request on before the first build', async () => {
    const middleware = registered('configurePreviewServer', {
      root: folderWith({}),
      outDir: 'missing',
    });
    const next = vi.fn();

    await middleware(fakeRequest(), fakeResponse().response, next);

    expect(next).toHaveBeenCalledWith();
  });
});
