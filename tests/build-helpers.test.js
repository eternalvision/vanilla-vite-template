import { describe, expect, it } from 'vitest';

import { FALLBACK_LANGUAGE } from '@/i18n.js';

import { BUNDLED_LANGUAGE } from '../conf/localeChunkNamer.js';
import { assetFileNamer, chunkSplitter, localeChunkNamer } from '../conf/index.js';

describe('assetFileNamer', () => {
  it.each([
    ['styles/index.css', 'styles/'],
    ['logo.svg', 'icons/'],
    ['photo.WEBP', 'images/'],
    ['inter.woff2', 'fonts/'],
    ['data.bin', 'assets/'],
  ])('routes %s into %s', (name, expected) => {
    expect(assetFileNamer({ names: [name] })).toMatch(new RegExp(`^${expected}`));
  });

  it('falls back to assets/ when the bundler emits no name', () => {
    expect(assetFileNamer({})).toMatch(/^assets\//);
  });
});

describe('chunkSplitter', () => {
  it('puts third-party modules into one vendor chunk', () => {
    expect(chunkSplitter('/repo/node_modules/i18next/dist/esm/i18next.js')).toBe('vendor');
  });

  it('leaves application modules to the bundler', () => {
    expect(chunkSplitter('/repo/src/app.js')).toBeNull();
  });
});

describe('localeChunkNamer', () => {
  it('names a non-fallback locale module after its language and namespace', () => {
    expect(localeChunkNamer('/repo/src/locales/uk/common.json')).toBe('locale-uk-common');
    expect(localeChunkNamer('/repo/src/locales/ru/common.json')).toBe('locale-ru-common');
  });

  it('understands Windows separators', () => {
    expect(localeChunkNamer('C:\\repo\\src\\locales\\uk\\common.json')).toBe('locale-uk-common');
  });

  it('leaves the fallback locale to the bundle', () => {
    expect(localeChunkNamer(`/repo/src/locales/${FALLBACK_LANGUAGE}/common.json`)).toBeNull();
  });

  it('bundles the language that src/i18n.js treats as the fallback', () => {
    expect(BUNDLED_LANGUAGE).toBe(FALLBACK_LANGUAGE);
  });

  it('leaves application modules and third-party code alone', () => {
    expect(localeChunkNamer('/repo/src/i18n.js')).toBeNull();
    expect(localeChunkNamer('/repo/node_modules/i18next/dist/esm/i18next.js')).toBeNull();
    expect(localeChunkNamer('/repo/node_modules/some-pkg/src/locales/uk/common.json')).toBeNull();
  });
});
