import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { appMetaPlugin } from '../conf/index.js';

/** @type {string[]} */
const folders = [];

afterEach(() => {
  vi.unstubAllEnvs();
  folders.splice(0).forEach((folder) => rmSync(folder, { recursive: true, force: true }));
});

/** @returns {string} a project root holding the `package.json` the plugin reads */
const projectRoot = () => {
  const root = mkdtempSync(join(tmpdir(), 'app-meta-plugin-'));

  folders.push(root);
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'demo' }));

  return root;
};

/**
 * @param {{ siteUrl?: string, publicFiles?: Record<string, string> }} [options]
 * @returns {{ plugin: any, root: string, publicDir: string }}
 */
const createPlugin = ({ siteUrl, publicFiles = {} } = {}) => {
  const root = projectRoot();
  const publicDir = join(root, 'public');

  mkdirSync(publicDir);
  Object.entries(publicFiles).forEach(([name, text]) => writeFileSync(join(publicDir, name), text));

  // `undefined` removes the variable, as when nothing sets it
  vi.stubEnv('SITE_URL', siteUrl);

  return { plugin: appMetaPlugin({ root }), root, publicDir };
};

/**
 * @param {string} publicDir
 * @param {'build' | 'serve'} command
 * @param {string} [base]
 */
const resolvedConfig = (publicDir, command, base = '/') => ({
  command,
  base,
  publicDir,
  build: {
    rolldownOptions: {
      input: { index: '/p/index.html', about: '/p/about.html', 404: '/p/404.html' },
    },
  },
});

/** Runs `generateBundle` and returns the emitted files by name. */
const emitted = (/** @type {any} */ plugin) => {
  /** @type {Record<string, string>} */
  const files = {};

  plugin.generateBundle.call({
    emitFile: (/** @type {{ fileName: string, source: string }} */ file) => {
      files[file.fileName] = file.source;
    },
  });

  return files;
};

describe('appMetaPlugin: SITE_URL validation', () => {
  it.each(['example.test', 'ftp://example.test', 'https://example.test/docs'])(
    'fails a build for %s with a message naming SITE_URL',
    (siteUrl) => {
      const { plugin, publicDir } = createPlugin({ siteUrl });

      expect(() => plugin.configResolved(resolvedConfig(publicDir, 'build'))).toThrow(/SITE_URL/);
    },
  );

  it('does not throw outside a build, so the test runner and the dev server are not affected', () => {
    const { plugin, publicDir } = createPlugin({ siteUrl: 'example.test' });

    expect(() => plugin.configResolved(resolvedConfig(publicDir, 'serve'))).not.toThrow();
  });

  it('uses the validated origin for the absolute URLs of a build', () => {
    const { plugin, publicDir } = createPlugin({ siteUrl: 'https://example.test///' });

    plugin.configResolved(resolvedConfig(publicDir, 'build', '/my-repo/'));

    const { html } = plugin.transformIndexHtml('<a href="%APP_URL%">home</a>');

    expect(html).toBe('<a href="https://example.test/my-repo/">home</a>');
  });

  it('keeps trimming the trailing slashes outside a build, as before', () => {
    const { plugin, publicDir } = createPlugin({ siteUrl: 'https://example.test/' });

    plugin.configResolved(resolvedConfig(publicDir, 'serve'));

    expect(plugin.transformIndexHtml('%APP_URL%').html).toBe('https://example.test/');
  });
});

describe('appMetaPlugin: sitemap and robots.txt', () => {
  const rules = 'User-agent: *\nAllow: /\n';

  it('emits both files when SITE_URL is set', () => {
    const { plugin, publicDir } = createPlugin({
      siteUrl: 'https://example.test',
      publicFiles: { 'robots.txt': rules },
    });

    plugin.configResolved(resolvedConfig(publicDir, 'build', '/my-repo/'));

    const files = emitted(plugin);

    expect(Object.keys(files).sort()).toEqual(['robots.txt', 'sitemap.xml']);
    expect(files['sitemap.xml']).toContain('<loc>https://example.test/my-repo/</loc>');
    expect(files['sitemap.xml']).toContain('<loc>https://example.test/my-repo/about.html</loc>');
    expect(files['sitemap.xml']).not.toContain('404');
    expect(files['robots.txt']).toBe(
      `${rules}\nSitemap: https://example.test/my-repo/sitemap.xml\n`,
    );
  });

  it('writes a robots.txt of the Sitemap line alone when the project has none', () => {
    const { plugin, publicDir } = createPlugin({ siteUrl: 'https://example.test' });

    plugin.configResolved(resolvedConfig(publicDir, 'build'));

    expect(emitted(plugin)['robots.txt']).toBe('Sitemap: https://example.test/sitemap.xml\n');
  });

  it.each([undefined, ''])('emits nothing when SITE_URL is %j', (siteUrl) => {
    const { plugin, publicDir } = createPlugin({ siteUrl, publicFiles: { 'robots.txt': rules } });

    plugin.configResolved(resolvedConfig(publicDir, 'build'));

    expect(emitted(plugin)).toEqual({});
  });
});
