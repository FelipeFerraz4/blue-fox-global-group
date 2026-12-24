import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser, Location } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import {
  DEFAULT_LANGUAGE,
  LANG_STORAGE_KEY,
  Language,
  isSupportedLanguage,
  localeInfo,
  matchBrowserLanguage,
} from '../i18n/locales';

import { contentBundle as enBundle } from '../content/en';
import { contentBundle as ptBundle } from '../content/pt';
import { contentBundle as esBundle } from '../content/es';
import { contentBundle as deBundle } from '../content/de';
import { contentBundle as itBundle } from '../content/it';
import { contentBundle as frBundle } from '../content/fr';
import { contentBundle as jaBundle } from '../content/ja';
import { contentBundle as koBundle } from '../content/ko';
import { contentBundle as zhBundle } from '../content/zh';
import { contentBundle as arBundle } from '../content/ar';
import { contentBundle as heBundle } from '../content/he';

export type { Language };
export type ContentBundle = typeof enBundle;

@Injectable({
  providedIn: 'root',
})
export class TranslationService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private initialRedirectChecked = false;

  readonly currentLang = signal<Language>(DEFAULT_LANGUAGE);

  private readonly dictionary: Record<Language, ContentBundle> = {
    en: enBundle,
    pt: ptBundle,
    es: esBundle,
    de: deBundle,
    it: itBundle,
    fr: frBundle,
    ja: jaBundle,
    ko: koBundle,
    zh: zhBundle,
    ar: arBundle,
    he: heBundle,
  };

  readonly currentContent = computed(() => {
    return this.dictionary[this.currentLang()];
  });

  constructor() {
    const initialPath = this.location.path();
    this.syncLanguageFromUrl(initialPath);
    this.detectAndRedirectIfRoot(initialPath);

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.syncLanguageFromUrl(event.urlAfterRedirects || event.url);
      });
  }

  private syncLanguageFromUrl(path: string): void {
    const segments = path.split(/[?#]/)[0].split('/').filter(Boolean);
    const firstSegment = segments[0];
    if (isSupportedLanguage(firstSegment)) {
      if (this.currentLang() !== firstSegment) {
        this.currentLang.set(firstSegment);
      }
      this.applyDocumentAttributes(firstSegment);
    } else {
      this.applyDocumentAttributes(this.currentLang());
    }
  }

  private applyDocumentAttributes(lang: Language): void {
    const info = localeInfo(lang);
    this.document.documentElement.setAttribute('lang', info.htmlLang);
    this.document.documentElement.setAttribute('dir', info.dir);
  }

  /**
   * When a visitor lands on the bare root ("/"), redirect once to their saved preference
   * or browser language (falling back to English).
   */
  private detectAndRedirectIfRoot(path: string): void {
    if (!this.isBrowser || this.initialRedirectChecked) return;
    this.initialRedirectChecked = true;

    const cleanPath = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
    if (cleanPath !== '/') return;

    const preferred = this.resolvePreferredLanguage();
    if (preferred !== DEFAULT_LANGUAGE) {
      this.currentLang.set(preferred);
      this.applyDocumentAttributes(preferred);
      void this.router.navigateByUrl(`/${preferred}`, { replaceUrl: true });
    }
  }

  private resolvePreferredLanguage(): Language {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (isSupportedLanguage(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }

    const browserList =
      typeof navigator !== 'undefined'
        ? navigator.languages?.length
          ? navigator.languages
          : navigator.language
            ? [navigator.language]
            : []
        : [];

    return matchBrowserLanguage(browserList) ?? DEFAULT_LANGUAGE;
  }

  localize(path: string, lang: Language = this.currentLang()): string {
    const clean = path.startsWith('/') ? path : `/${path}`;
    const [pathname, query] = clean.split('?');
    const segments = pathname.split('/').filter(Boolean);

    if (segments.length > 0 && isSupportedLanguage(segments[0])) {
      segments[0] = lang;
    } else {
      segments.unshift(lang);
    }

    const localizedPath = '/' + segments.join('/');
    return query ? `${localizedPath}?${query}` : localizedPath;
  }

  remember(lang: Language): void {
    if (this.isBrowser) {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }

  setLanguage(lang: Language): void {
    const newUrl = this.localize(this.router.url, lang);
    this.currentLang.set(lang);
    this.applyDocumentAttributes(lang);
    this.remember(lang);
    void this.router.navigateByUrl(newUrl);
  }
}
