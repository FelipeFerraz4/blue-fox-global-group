import { RenderMode, ServerRoute } from '@angular/ssr';
import { SUPPORTED_LOCALES } from './core/i18n/locales';

const LANGUAGES = SUPPORTED_LOCALES.map((l) => l.code);
const PAGES = ['portfolio', 'about', 'founder', 'news', 'contact', 'privacy', 'terms'];
/** Legacy redirects defined in app.routes.ts (e.g. /about -> /en/about). */
const LEGACY_REDIRECTS = ['portfolio', 'about', 'founder', 'news', 'contact'];

const prerenderedPaths = [
  '',
  ...LANGUAGES.flatMap((lang) => [lang, ...PAGES.map((page) => `${lang}/${page}`)]),
  ...LEGACY_REDIRECTS,
];

export const serverRoutes: ServerRoute[] = [
  ...prerenderedPaths.map((path): ServerRoute => ({ path, renderMode: RenderMode.Prerender })),
  // Any other route is rendered on demand by the 404 page with HTTP status 404.
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
