import { describe, expect, it } from 'vitest';

import {
  addSitemapLine,
  buildSitemap,
  entryNames,
  parseSiteUrl,
  sitemapUrl,
} from '../conf/sitemap.js';

/** @param {string} xml */
const locs = (xml) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

describe('parseSiteUrl', () => {
  it('returns an empty string when the value is unset, empty or blank', () => {
    expect(parseSiteUrl(undefined)).toBe('');
    expect(parseSiteUrl('')).toBe('');
    expect(parseSiteUrl('   ')).toBe('');
  });

  it.each([
    ['https://example.test', 'https://example.test'],
    ['http://example.test', 'http://example.test'],
    ['https://Example.test:8080', 'https://example.test:8080'],
    ['  https://example.test  ', 'https://example.test'],
  ])('accepts the origin %s', (input, expected) => {
    expect(parseSiteUrl(input)).toBe(expected);
  });

  it('strips trailing slashes, so the output is the same as without them', () => {
    expect(parseSiteUrl('https://example.test///')).toBe(parseSiteUrl('https://example.test'));
  });

  it.each([
    'example.test',
    'ftp://example.test',
    'https:example.test',
    'https://example.test/docs',
    'https://example.test/docs/',
    'https://example.test?x=1',
    'https://example.test#top',
    'https://user:secret@example.test',
    'https://',
  ])('throws an error that names SITE_URL for %s', (input) => {
    expect(() => parseSiteUrl(input)).toThrow(/SITE_URL/);
  });

  it('does not put the rejected value into the message when it may carry credentials', () => {
    expect(() => parseSiteUrl('https://user:secret@example.test')).not.toThrow(/secret/);
  });
});

describe('sitemapUrl', () => {
  it('joins the origin, the base and sitemap.xml', () => {
    expect(sitemapUrl('https://example.test', '/my-repo/')).toBe(
      'https://example.test/my-repo/sitemap.xml',
    );
    expect(sitemapUrl('https://example.test', '/')).toBe('https://example.test/sitemap.xml');
  });
});

describe('buildSitemap', () => {
  const origin = 'https://example.test';

  it('lists the home page as the directory URL and the others with .html', () => {
    const xml = buildSitemap({ origin, base: '/my-repo/', pages: ['index', 'about'] });

    expect(locs(xml)).toEqual([
      'https://example.test/my-repo/',
      'https://example.test/my-repo/about.html',
    ]);
  });

  it('follows the sitemaps.org schema 0.9', () => {
    const xml = buildSitemap({ origin, base: '/', pages: ['index'] });

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml.endsWith('</urlset>\n')).toBe(true);
  });

  it('has no <lastmod>', () => {
    expect(buildSitemap({ origin, base: '/', pages: ['index', 'about'] })).not.toContain('lastmod');
  });

  it('lists a new page without any configuration, and never the 404 page', () => {
    const xml = buildSitemap({ origin, base: '/', pages: ['index', '404', 'about', 'blog'] });

    expect(locs(xml)).toEqual([
      'https://example.test/',
      'https://example.test/about.html',
      'https://example.test/blog.html',
    ]);
  });

  it('gives the same file whatever the order of the pages', () => {
    const one = buildSitemap({ origin, base: '/', pages: ['blog', 'index', 'about'] });
    const two = buildSitemap({ origin, base: '/', pages: ['about', 'blog', 'index'] });

    expect(one).toBe(two);
  });

  it('encodes a page name that is not URL-safe', () => {
    const xml = buildSitemap({ origin, base: '/', pages: ['über', 'a&b'] });

    expect(locs(xml)).toEqual([
      'https://example.test/%C3%BCber.html',
      'https://example.test/a%26b.html',
    ]);
  });

  it('escapes the XML characters of the base', () => {
    const xml = buildSitemap({ origin, base: '/a&b/', pages: ['index'] });

    expect(locs(xml)).toEqual(['https://example.test/a&amp;b/']);
  });

  it('is empty when there is no origin, so no sitemap is emitted', () => {
    expect(buildSitemap({ origin: '', base: '/', pages: ['index'] })).toBe('');
  });
});

describe('addSitemapLine', () => {
  const robots = 'User-agent: *\nAllow: /\n';

  it('keeps the rules and ends the file with the Sitemap line', () => {
    expect(addSitemapLine(robots, 'https://example.test/sitemap.xml')).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://example.test/sitemap.xml\n',
    );
  });

  it('adds the missing final newline first', () => {
    expect(addSitemapLine('User-agent: *\nAllow: /', 'https://example.test/sitemap.xml')).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://example.test/sitemap.xml\n',
    );
  });

  it('writes only the line when the file is empty', () => {
    expect(addSitemapLine('', 'https://example.test/sitemap.xml')).toBe(
      'Sitemap: https://example.test/sitemap.xml\n',
    );
  });

  it('leaves the text unchanged when there is no URL, never writing a relative or empty value', () => {
    expect(addSitemapLine(robots, '')).toBe(robots);
  });
});

describe('entryNames', () => {
  it('reads the names of an input map', () => {
    expect(entryNames({ index: '/p/index.html', about: '/p/about.html' })).toEqual([
      'index',
      'about',
    ]);
  });

  it('reads the file names of a list or a single path', () => {
    expect(entryNames(['/p/index.html', '/p/blog.html'])).toEqual(['index', 'blog']);
    expect(entryNames('/p/index.html')).toEqual(['index']);
  });

  it('is empty when there is no input', () => {
    expect(entryNames(undefined)).toEqual([]);
  });
});
