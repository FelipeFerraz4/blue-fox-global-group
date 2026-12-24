import { Routes } from '@angular/router';
import { DEFAULT_LANGUAGE, SUPPORTED_LOCALES } from './core/i18n/locales';

const featureRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'portfolio',
    loadComponent: () => import('./features/portfolio/portfolio').then((m) => m.Portfolio),
  },
  {
    path: 'about',
    loadComponent: () => import('./features/governance/governance').then((m) => m.Governance),
  },
  {
    path: 'founder',
    loadComponent: () => import('./features/founder/founder').then((m) => m.FounderComponent),
  },
  {
    path: 'news',
    loadComponent: () => import('./features/news/news').then((m) => m.News),
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
  },
  {
    path: 'privacy',
    loadComponent: () => import('./features/privacy/privacy').then((m) => m.Privacy),
  },
  {
    path: 'terms',
    loadComponent: () => import('./features/terms/terms').then((m) => m.Terms),
  },
];

export const routes: Routes = [
  ...SUPPORTED_LOCALES.map((locale) => ({
    path: locale.code,
    children: featureRoutes,
  })),
  // Default and legacy compatibility redirects (fallback to English)
  {
    path: '',
    pathMatch: 'full',
    redirectTo: DEFAULT_LANGUAGE,
  },
  {
    path: 'portfolio',
    redirectTo: `${DEFAULT_LANGUAGE}/portfolio`,
  },
  {
    path: 'about',
    redirectTo: `${DEFAULT_LANGUAGE}/about`,
  },
  {
    path: 'founder',
    redirectTo: `${DEFAULT_LANGUAGE}/founder`,
  },
  {
    path: 'news',
    redirectTo: `${DEFAULT_LANGUAGE}/news`,
  },
  {
    path: 'contact',
    redirectTo: `${DEFAULT_LANGUAGE}/contact`,
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
