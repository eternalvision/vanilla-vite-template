/**
 * "Page not found" entry point, the script of `404.html`. A static host serves that file for an
 * address no page answers, so nothing here may depend on the path being served.
 */

import { startApp } from '@/bootstrap.js';
import { notFound } from '@/templates';

startApp(({ t }) => notFound({ t }), { titleKey: 'notFound.title' });
