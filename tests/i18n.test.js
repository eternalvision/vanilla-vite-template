import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { html } from '@/lib/html.js';
import { renderInto } from '@/lib/dom.js';
import i18next, { createI18n, FALLBACK_LANGUAGE, SUPPORTED_LANGUAGES } from '@/i18n.js';

/** @param {import('i18next').i18n} instance */
const whenReady = (instance) =>
  instance.isInitialized
    ? Promise.resolve()
    : new Promise((resolve) => instance.on('initialized', resolve));

/** @param {string} search */
const setQuery = (search) => window.history.replaceState(null, '', `/${search}`);

/**
 * Loaders shaped like the `import.meta.glob` map, recording what was asked for.
 *
 * @param {Record<string, Record<string, unknown>>} bundles language to common.json content
 */
const fakeLoaders = (bundles) => {
  const calls = /** @type {string[]} */ ([]);
  const loaders = Object.fromEntries(
    Object.entries(bundles).map(([language, bundle]) => [
      `./locales/${language}/common.json`,
      () => {
        calls.push(language);
        return Promise.resolve(bundle);
      },
    ]),
  );

  return { loaders, calls };
};

beforeEach(() => {
  localStorage.clear();
  document.cookie = 'i18next=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  setQuery('');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('i18n', () => {
  it('is initialized synchronously, because the fallback language is bundled', () => {
    // this is what removes the flash of untranslated markup on first paint
    expect(i18next.isInitialized).toBe(true);
  });

  it('resolves fallback keys without a network round trip', () => {
    expect(i18next.t('hero.title')).not.toBe('hero.title');
    expect(i18next.t('app.name')).toBe('vanilla-vite-template');
  });

  it('returns the key itself for something that does not exist', () => {
    expect(i18next.t('nope.missing')).toBe('nope.missing');
  });

  it('declares the fallback among the supported languages', () => {
    expect(SUPPORTED_LANGUAGES).toContain(FALLBACK_LANGUAGE);
  });
});

describe('createI18n', () => {
  it('loads a language through its loader', async () => {
    const { loaders, calls } = fakeLoaders({ uk: { greeting: 'Привіт' } });
    const instance = createI18n({ loaders });

    await whenReady(instance);
    await instance.changeLanguage('uk');

    expect(calls).toEqual(['uk']);
    expect(instance.t('greeting')).toBe('Привіт');
  });

  it('survives a rejecting loader: no throw, fallback text, one log line', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);

    const loaders = {
      './locales/uk/common.json': () => Promise.reject(new Error('chunk 404')),
    };
    const instance = createI18n({ loaders });

    const failed = vi.fn();
    instance.on('failedLoading', failed);

    await whenReady(instance);
    await expect(instance.changeLanguage('uk')).resolves.toBeTypeOf('function');
    await new Promise((resolve) => setTimeout(resolve, 0));
    process.off('unhandledRejection', unhandled);

    expect(instance.t('app.name')).toBe('vanilla-vite-template');
    expect(error).toHaveBeenCalledTimes(1);
    // the failure reaches i18next as an error, not as an empty bundle
    expect(failed).toHaveBeenCalledTimes(1);
    expect(unhandled).not.toHaveBeenCalled();
  });

  it('treats a language without a loader as a failed load, once', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const instance = createI18n({ loaders: {} });

    await whenReady(instance);
    await instance.changeLanguage('uk');

    expect(instance.t('app.name')).toBe('vanilla-vite-template');
    expect(error).toHaveBeenCalledTimes(1);
  });

  it('resolves an unsupported ?lng= to the fallback and calls no loader', async () => {
    setQuery('?lng=de');
    // a loader for `de` exists, so only `supportedLngs` keeps it from being called
    const { loaders, calls } = fakeLoaders({
      uk: { greeting: 'Привіт' },
      de: { greeting: 'Hallo' },
    });
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const instance = createI18n({ loaders });

    await whenReady(instance);

    expect(instance.resolvedLanguage).toBe(FALLBACK_LANGUAGE);
    expect(calls).toEqual([]);
    expect(error).not.toHaveBeenCalled();
  });

  it('resolves a regional code to its language', async () => {
    setQuery('?lng=uk-UA');
    const { loaders, calls } = fakeLoaders({ uk: { greeting: 'Привіт' } });
    const instance = createI18n({ loaders });

    await whenReady(instance);

    expect(calls).toEqual(['uk']);
    expect(instance.resolvedLanguage).toBe('uk');
    expect(instance.t('greeting')).toBe('Привіт');
  });

  it('logs no deprecation about the backend calling convention in debug mode', async () => {
    vi.stubEnv('MODE', 'development');
    const lines = /** @type {string[]} */ ([]);
    const record = (/** @type {unknown[]} */ ...args) => lines.push(args.join(' '));

    vi.spyOn(console, 'log').mockImplementation(record);
    vi.spyOn(console, 'warn').mockImplementation(record);
    const { loaders } = fakeLoaders({ uk: { greeting: 'Привіт' } });
    const instance = createI18n({ loaders });

    await whenReady(instance);
    await instance.changeLanguage('uk');

    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter((line) => /deprecat/i.test(line))).toEqual([]);
  });
});

describe('the module instance', () => {
  afterEach(async () => {
    await i18next.changeLanguage(FALLBACK_LANGUAGE);
  });

  it('loads a language from src/locales and translates with its values', async () => {
    // jsdom rewrites import.meta.url to an http URL, so resolve from the project root
    const file = join(process.cwd(), 'src', 'locales', 'uk', 'common.json');
    const uk = JSON.parse(readFileSync(file, 'utf8'));
    const en = JSON.parse(readFileSync(file.replace('/uk/', '/en/'), 'utf8'));

    await i18next.changeLanguage('uk');

    expect(i18next.resolvedLanguage).toBe('uk');
    expect(i18next.t('hero.title')).toBe(uk.hero.title);
    expect(uk.hero.title).not.toBe(en.hero.title);
  });

  it('puts a translation that contains markup into the DOM as text', () => {
    const payload = '<img src=x onerror="window.pwned = true">';

    i18next.addResource(FALLBACK_LANGUAGE, 'common', 'test.markup', payload);
    i18next.addResource(FALLBACK_LANGUAGE, 'common', 'test.greeting', 'Hi {{name}}');
    const target = document.createElement('div');

    renderInto(
      target,
      html`<p>${i18next.t('test.markup')}</p>
        <p>${i18next.t('test.greeting', { name: payload })}</p>`,
    );

    expect(target.querySelector('img')).toBeNull();
    expect(target.querySelectorAll('p')[0].textContent).toBe(payload);
    expect(target.querySelectorAll('p')[1].textContent).toBe(`Hi ${payload}`);
  });
});
