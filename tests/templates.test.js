import { describe, expect, it } from 'vitest';

import { about, home, layout, notFound } from '@/templates';

/** Stand-in for i18next: echoes the key, plus any interpolation values. */
const t = /** @type {import('i18next').TFunction} */ (
  /** @type {unknown} */ (
    (/** @type {string} */ key, /** @type {Record<string, unknown>} */ options) =>
      options ? `${key}(${Object.values(options).join(',')})` : key
  )
);

const SHELL = { t, languages: ['en', 'uk'], language: 'en', year: 2026 };

describe('layout', () => {
  it('wraps the given content in the shared shell', () => {
    const markup = layout({ ...SHELL, content: about({ t }) }).value;

    expect(markup).toContain('<header');
    expect(markup).toContain('<footer');
    expect(markup).toContain('about.title');
    expect(markup).not.toContain('hero.title');
  });

  it('puts the content in exactly one region between the header and the footer', () => {
    const markup = layout({ ...SHELL, content: about({ t }) }).value;
    const box = document.createElement('div');

    box.innerHTML = markup;
    const regions = box.querySelectorAll('[data-region="content"]');

    expect(regions).toHaveLength(1);
    expect(regions[0].textContent).toContain('about.title');
    expect(regions[0].querySelector('header, footer')).toBeNull();
    expect(box.querySelector('header')?.closest('[data-region="content"]')).toBeNull();
    expect(box.querySelector('footer')?.closest('[data-region="content"]')).toBeNull();

    const region = markup.indexOf('data-region="content"');

    expect(markup.match(/data-region="content"/g)).toHaveLength(1);
    expect(region).toBeGreaterThan(markup.indexOf('<header'));
    expect(region).toBeLessThan(markup.indexOf('<footer'));
    expect(markup.indexOf('about.title')).toBeGreaterThan(region);
    expect(markup.indexOf('about.title')).toBeLessThan(markup.indexOf('<footer'));
  });

  it('marks the active language and only that one', () => {
    const markup = layout({ ...SHELL, language: 'uk', content: about({ t }) }).value;

    expect(markup).toMatch(/data-language="uk"\s+aria-current="true"/);
    expect(markup).toMatch(/data-language="en"\s+aria-current="false"/);
  });
});

describe('home', () => {
  it('renders the state it is given', () => {
    const markup = home({ t, state: { name: 'Ada', count: 3 } }).value;

    expect(markup).toContain('value="Ada"');
    expect(markup).toContain('demo.greeting(Ada)');
    expect(markup).toContain('demo.clicks(3)');
  });

  it('escapes state, so a name cannot inject markup', () => {
    const markup = home({ t, state: { name: '"><img src=x onerror=alert(1)>', count: 0 } }).value;

    expect(markup).not.toContain('<img src=x');
    expect(markup).toContain('&quot;&gt;&lt;img');
  });

  it('shows a placeholder instead of an empty greeting', () => {
    expect(home({ t, state: { name: '', count: 0 } }).value).toContain('demo.greeting(…)');
  });
});

describe('notFound', () => {
  it('renders a heading, a body line and a link to the home page', () => {
    const box = document.createElement('div');

    box.innerHTML = notFound({ t }).value;

    expect(box.querySelector('h1')?.textContent).toBe('notFound.title');
    expect(box.querySelector('p')?.textContent).toBe('notFound.body');
    expect(box.querySelector('a')?.textContent?.trim()).toBe('notFound.home');
  });

  it('builds the home link from the base path', () => {
    const box = document.createElement('div');

    box.innerHTML = notFound({ t }).value;

    expect(box.querySelector('a')?.getAttribute('href')).toBe(import.meta.env.BASE_URL);
  });

  it('sits in the content region of the shell, like any page', () => {
    const box = document.createElement('div');

    box.innerHTML = layout({ ...SHELL, content: notFound({ t }) }).value;

    expect(box.querySelector('[data-region="content"] h1')?.textContent).toBe('notFound.title');
  });
});
