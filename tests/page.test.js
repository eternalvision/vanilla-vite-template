import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import i18next from '@/i18n.js';
import { startApp } from '@/bootstrap.js';
import { home } from '@/templates';

/** @type {import('@/templates/home.js').HomeState} */
let state;

/** @returns {{ root: HTMLElement, update: () => void }} */
const start = () => startApp(({ t }) => home({ t, state }));

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>';
  state = { name: '', count: 0 };
});

const UK = {
  app: { name: 'шаблон', title: 'Шаблон на Vite' },
  nav: { languages: 'Оберіть мову', about: 'Про шаблон' },
  hero: { title: 'Стартер на Vite без податку фреймворку' },
  footer: { source: 'Вихідний код' },
};

/** Seeds `uk` in memory, so a language switch needs no network. */
const seedUk = () => i18next.addResourceBundle('uk', 'common', UK, true, true);

afterEach(async () => {
  // every startApp subscribes and never unsubscribes; drop the ones of finished tests
  i18next.off('languageChanged');
  await i18next.changeLanguage('en');
});

describe('startApp', () => {
  it('refuses to start without a mount point', () => {
    document.body.innerHTML = '';

    expect(() => start()).toThrow(/#app/);
  });

  it('renders the shell and the page on the first call', () => {
    const { root } = start();

    expect(root.querySelector('header')).not.toBeNull();
    expect(root.querySelector('main')).not.toBeNull();
    expect(root.querySelector('footer')).not.toBeNull();
  });

  it('translates through the bundled fallback, not through key strings', () => {
    const { root } = start();

    expect(root.querySelector('h1')?.textContent?.trim()).toBe(
      'A Vite starter without the framework tax',
    );
  });

  it('reflects state changes on update()', () => {
    const app = start();

    state.count = 2;
    app.update();

    expect(app.root.querySelector('[data-action="increment"]')?.textContent?.trim()).toBe(
      '2 clicks',
    );
  });

  it('keeps focus, caret and scroll position across an update', () => {
    const app = start();
    const field = /** @type {HTMLInputElement} */ (app.root.querySelector('[data-field="name"]'));

    field.focus();
    state.name = 'Ada';
    app.update();
    const restored = /** @type {HTMLInputElement} */ (
      app.root.querySelector('[data-field="name"]')
    );
    restored.setSelectionRange(2, 2);

    state.name = 'Adam';
    app.update();

    const current = /** @type {HTMLInputElement} */ (app.root.querySelector('[data-field="name"]'));
    expect(current).not.toBe(restored);
    expect(document.activeElement).toBe(current);
    expect(current.selectionStart).toBe(2);
  });

  it('leaves the header and the footer alone on update() and shows the new state', () => {
    const app = start();
    const header = app.root.querySelector('header');
    const footer = app.root.querySelector('footer');

    state.count = 5;
    app.update();

    expect(app.root.querySelector('header')).toBe(header);
    expect(app.root.querySelector('footer')).toBe(footer);
    expect(app.root.querySelectorAll('[data-action="increment"]')).toHaveLength(1);
    expect(
      app.root.querySelector('[data-region="content"] [data-action="increment"]'),
    ).not.toBeNull();
    expect(app.root.querySelector('[data-action="increment"]')?.textContent?.trim()).toBe(
      '5 clicks',
    );
  });

  it('keeps a focused language button as the active node across update()', () => {
    const app = start();
    const button = /** @type {HTMLElement} */ (app.root.querySelector('[data-language="ru"]'));

    button.focus();
    app.update();

    expect(document.activeElement).toBe(button);
    expect(app.root.contains(button)).toBe(true);
  });

  it('propagates a throwing renderContent and leaves the markup as it was', () => {
    let broken = false;
    const app = startApp(({ t }) => {
      if (broken) throw new Error('render failed');

      return home({ t, state });
    });
    const before = app.root.innerHTML;

    broken = true;

    try {
      expect(() => app.update()).toThrow('render failed');
      expect(app.root.innerHTML).toBe(before);
    } finally {
      broken = false;
    }
  });

  it('keeps the page as it was when the shell render of a language change throws', () => {
    seedUk();
    let broken = false;
    const { root } = startApp(({ t }) => {
      if (broken) throw new Error('render failed');

      return home({ t, state });
    });
    const before = root.innerHTML;

    broken = true;

    try {
      expect(() => i18next.changeLanguage('uk')).toThrow('render failed');
      expect(root.innerHTML).toBe(before);
      expect(document.documentElement.lang).toBe('en');
      expect(document.title).toBe('vanilla-vite-template — a lightweight Vite starter');
    } finally {
      broken = false;
    }
  });

  it('throws a clear error when the content region has been removed', () => {
    const app = start();

    app.root.innerHTML = '';

    expect(() => app.update()).toThrow(/content region/i);
  });

  it('asks i18next to switch language when a switcher button is clicked', () => {
    const changeLanguage = vi.spyOn(i18next, 'changeLanguage').mockResolvedValue(i18next.t);
    const { root } = start();

    /** @type {HTMLElement | null} */ (root.querySelector('[data-language="uk"]'))?.click();

    expect(changeLanguage).toHaveBeenCalledWith('uk');
    changeLanguage.mockRestore();
  });

  it('sets the document language and title', () => {
    start();

    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('vanilla-vite-template — a lightweight Vite starter');
  });
});

describe('language switch', () => {
  it('re-renders everything in the new language and updates lang, title and aria-current', async () => {
    seedUk();
    const { root } = start();

    await i18next.changeLanguage('uk');

    expect(document.documentElement.lang).toBe('uk');
    expect(document.title).toBe('Шаблон на Vite');
    expect(root.querySelector('nav')?.getAttribute('aria-label')).toBe('Оберіть мову');
    expect(root.querySelector('[data-region="content"] h1')?.textContent?.trim()).toBe(
      UK.hero.title,
    );
    expect(root.querySelector('footer')?.textContent).toContain(UK.footer.source);
    expect(root.querySelector('[data-language="uk"]')?.getAttribute('aria-current')).toBe('true');
    expect(root.querySelector('[data-language="en"]')?.getAttribute('aria-current')).toBe('false');
  });

  it('keeps focus and caret in a data-focus-key field across a language change', async () => {
    seedUk();
    state.name = 'Ada';
    const { root } = start();
    const field = /** @type {HTMLInputElement} */ (root.querySelector('[data-field="name"]'));

    field.focus();
    field.setSelectionRange(1, 2);
    await i18next.changeLanguage('uk');

    const current = /** @type {HTMLInputElement} */ (root.querySelector('[data-field="name"]'));
    expect(document.activeElement).toBe(current);
    expect(current.selectionStart).toBe(1);
    expect(current.selectionEnd).toBe(2);
  });

  it('leaves focus on the button of the new language after activating it', async () => {
    seedUk();
    const { root } = start();
    const button = /** @type {HTMLElement} */ (root.querySelector('[data-language="uk"]'));

    button.focus();
    button.click();
    await vi.waitFor(() => expect(document.documentElement.lang).toBe('uk'));

    const active = document.activeElement;
    expect(active).toBe(root.querySelector('[data-language="uk"]'));
    expect(active?.getAttribute('aria-current')).toBe('true');
  });
});
