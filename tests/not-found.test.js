import { describe, expect, it } from 'vitest';

import { isUnknownPath } from '../conf/index.js';

const PAGES = ['404', 'about', 'index'];

/**
 * @param {Partial<Parameters<typeof isUnknownPath>[0]>} [overrides]
 * @returns {boolean}
 */
const ask = (overrides = {}) =>
  isUnknownPath({
    method: 'GET',
    accept: 'text/html,application/xhtml+xml',
    path: '/nope',
    pages: PAGES,
    ...overrides,
  });

describe('isUnknownPath', () => {
  it.each(['/nope', '/deep/er/nope.html', '/about/', '/index.htm', '/nope?x=1', '/nope#top'])(
    'treats %s as an unknown path',
    (path) => {
      expect(ask({ path })).toBe(true);
    },
  );

  it.each(['/', '/index.html', '/about.html', '/about', '/404.html', '/about.html?x=1'])(
    'leaves the page %s alone',
    (path) => {
      expect(ask({ path })).toBe(false);
    },
  );

  it('compares the decoded path, so a page with a non-ASCII or spaced name is still a page', () => {
    const pages = ['404', 'über', 'my page'];

    expect(ask({ pages, path: '/%C3%BCber.html' })).toBe(false);
    expect(ask({ pages, path: '/%C3%BCber' })).toBe(false);
    expect(ask({ pages, path: '/my%20page.html' })).toBe(false);
    expect(ask({ pages, path: '/%C3%BCber-not.html' })).toBe(true);
  });

  it('leaves a malformed percent-encoding to the server', () => {
    expect(ask({ path: '/%E0%A4%A.html' })).toBe(false);
  });

  it('ignores a request that does not ask for a document', () => {
    expect(ask({ path: '/missing.js', accept: '*/*' })).toBe(false);
    expect(ask({ path: '/missing.png', accept: 'image/avif,image/webp,*/*' })).toBe(false);
    expect(ask({ accept: undefined })).toBe(false);
  });

  it('accepts any Accept header that lists text/html, in any case', () => {
    expect(ask({ accept: 'TEXT/HTML' })).toBe(true);
    expect(ask({ accept: 'application/json, text/html;q=0.5' })).toBe(true);
  });

  it('handles GET and HEAD only', () => {
    expect(ask({ method: 'HEAD' })).toBe(true);
    expect(ask({ method: 'get' })).toBe(true);
    expect(ask({ method: 'POST' })).toBe(false);
    expect(ask({ method: undefined })).toBe(false);
  });

  it('does nothing in a project without a 404 page', () => {
    expect(ask({ pages: ['about', 'index'] })).toBe(false);
    expect(ask({ pages: [] })).toBe(false);
  });
});
