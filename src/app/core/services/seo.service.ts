import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Title, Meta } from '@angular/platform-browser';
import {
  DEFAULT_LANGUAGE,
  Language,
  SUPPORTED_LOCALES,
  isSupportedLanguage,
  localeInfo,
} from '../i18n/locales';

export interface SeoData {
  title: string;
  description: string;
  image?: string;
  url: string;
  type?: string;
  keywords?: string;
  author?: string;
  robots?: string;
  /** `false` removes canonical and hreflang (e.g. 404 page). Default: true. */
  canonical?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private readonly defaultSiteName = 'Blue Fox Global Group';
  private readonly siteUrl = 'https://bluefoxglobalgroup.com';
  /** 1200x630 share image in public/og-default.jpg. */
  private readonly defaultImage = '/og-default.jpg';

  constructor(
    private titleService: Title,
    private metaService: Meta,
    @Inject(DOCUMENT) private document: Document
  ) {}

  updateMetadata(data: SeoData) {
    const {
      title,
      description,
      image = this.defaultImage,
      url,
      type = 'website',
      keywords,
      author = 'Blue Fox Global Group',
      robots = 'index, follow',
      canonical = true,
    } = data;

    const fullTitle = title.includes(this.defaultSiteName)
      ? title
      : `${title} | ${this.defaultSiteName}`;

    const absoluteImage = /^https?:\/\//.test(image)
      ? image
      : `${this.siteUrl}${image.startsWith('/') ? '' : '/'}${image}`;

    const lang = this.extractLang(url);
    const currentLocaleInfo = localeInfo(lang);
    const alternateLocale =
      lang === DEFAULT_LANGUAGE ? localeInfo('pt').ogLocale : localeInfo(DEFAULT_LANGUAGE).ogLocale;

    // Standard SEO Meta Tags
    this.titleService.setTitle(fullTitle);
    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ name: 'robots', content: robots });
    this.metaService.updateTag({ name: 'author', content: author });

    if (keywords) {
      this.metaService.updateTag({ name: 'keywords', content: keywords });
    }

    // Open Graph Meta Tags
    this.metaService.updateTag({ property: 'og:site_name', content: this.defaultSiteName });
    this.metaService.updateTag({ property: 'og:title', content: fullTitle });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'og:image', content: absoluteImage });
    this.metaService.updateTag({ property: 'og:image:width', content: '1200' });
    this.metaService.updateTag({ property: 'og:image:height', content: '630' });
    this.metaService.updateTag({ property: 'og:image:alt', content: this.defaultSiteName });
    this.metaService.updateTag({ property: 'og:type', content: type });
    this.metaService.updateTag({ property: 'og:url', content: url });
    this.metaService.updateTag({ property: 'og:locale', content: currentLocaleInfo.ogLocale });
    this.metaService.updateTag({ property: 'og:locale:alternate', content: alternateLocale });

    // Twitter Card Meta Tags
    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: fullTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: description });
    this.metaService.updateTag({ name: 'twitter:image', content: absoluteImage });

    if (canonical) {
      this.updateCanonicalUrl(url);
      this.updateHreflangTags(url);
    } else {
      this.removeCanonicalAndHreflang();
    }
  }

  private extractLang(url: string): Language {
    const urlPath = url.replace(/^https?:\/\/[^/]+/, '');
    const firstSegment = urlPath.split('/').filter(Boolean)[0];
    return isSupportedLanguage(firstSegment) ? firstSegment : DEFAULT_LANGUAGE;
  }

  private updateCanonicalUrl(url: string) {
    let link: HTMLLinkElement | null =
      this.document.querySelector("link[rel='canonical']");

    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }

    link.setAttribute('href', url);
  }

  private updateHreflangTags(currentUrl: string) {
    const urlPath = currentUrl.replace(/^https?:\/\/[^/]+/, '');
    const segments = urlPath.split('/').filter(Boolean);

    if (segments.length > 0 && isSupportedLanguage(segments[0])) {
      segments.shift();
    }

    const pathWithoutLang = segments.length > 0 ? '/' + segments.join('/') : '';

    const entries: { lang: string; href: string }[] = [
      ...SUPPORTED_LOCALES.map((l) => ({
        lang: l.htmlLang,
        href: `${this.siteUrl}/${l.code}${pathWithoutLang}`,
      })),
      {
        lang: 'x-default',
        href: `${this.siteUrl}/${DEFAULT_LANGUAGE}${pathWithoutLang}`,
      },
    ];

    entries.forEach(({ lang, href }) => {
      let link: HTMLLinkElement | null =
        this.document.querySelector(`link[rel='alternate'][hreflang='${lang}']`);

      if (!link) {
        link = this.document.createElement('link');
        link.setAttribute('rel', 'alternate');
        link.setAttribute('hreflang', lang);
        this.document.head.appendChild(link);
      }

      link.setAttribute('href', href);
    });
  }

  private removeCanonicalAndHreflang() {
    this.document
      .querySelectorAll("link[rel='canonical'], link[rel='alternate'][hreflang]")
      .forEach((el) => el.remove());
  }
}
