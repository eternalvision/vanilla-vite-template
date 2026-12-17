import { html } from '@/lib/html.js';

/**
 * Content of the 404 page: what a static host serves for an address no page answers. It sits in
 * the same shell and content column as the other pages and links home from the base path, because
 * the host serves it for a missing path at any depth.
 *
 * @param {{ t: import('i18next').TFunction }} props
 * @returns {import('@/lib/html.js').RawHtml}
 */
export const notFound = ({ t }) => html`
  <main class="mx-auto max-w-3xl px-6 py-16">
    <h1 class="text-4xl font-bold tracking-tight text-balance">${t('notFound.title')}</h1>
    <p class="mt-4 text-lg text-slate-600 dark:text-slate-400">${t('notFound.body')}</p>

    <a
      href="${import.meta.env.BASE_URL}"
      class="mt-10 inline-block underline-offset-4 hover:underline">
      ${t('notFound.home')}
    </a>
  </main>
`;
