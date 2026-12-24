import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { routes } from '../../app.routes';
import { SUPPORTED_LOCALES, matchBrowserLanguage } from '../i18n/locales';
import { TranslationService } from './translation.service';

describe('i18n & TranslationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
  });

  it('should default to English (en) and support all 11 languages', () => {
    const service = TestBed.inject(TranslationService);
    const doc = TestBed.inject(DOCUMENT);

    expect(service.currentLang()).toBe('en');
    expect(SUPPORTED_LOCALES).toHaveLength(11);

    for (const locale of SUPPORTED_LOCALES) {
      service.setLanguage(locale.code);
      expect(service.currentLang()).toBe(locale.code);
      expect(service.currentContent().nav.home).toBeTruthy();
      expect(service.currentContent().ui.footer.privacyPolicy).toBeTruthy();
      expect(doc.documentElement.getAttribute('dir')).toBe(locale.dir);
      expect(doc.documentElement.getAttribute('lang')).toBe(locale.htmlLang);
    }
  });

  it('should map browser languages to supported codes', () => {
    expect(matchBrowserLanguage(['pt-BR', 'en-US'])).toBe('pt');
    expect(matchBrowserLanguage(['es-419'])).toBe('es');
    expect(matchBrowserLanguage(['de-DE'])).toBe('de');
    expect(matchBrowserLanguage(['it-IT'])).toBe('it');
    expect(matchBrowserLanguage(['fr-CA'])).toBe('fr');
    expect(matchBrowserLanguage(['ja'])).toBe('ja');
    expect(matchBrowserLanguage(['ko-KR'])).toBe('ko');
    expect(matchBrowserLanguage(['zh-Hans'])).toBe('zh');
    expect(matchBrowserLanguage(['ar-SA'])).toBe('ar');
    expect(matchBrowserLanguage(['iw'])).toBe('he');
    expect(matchBrowserLanguage(['ru-RU'])).toBeNull();
  });
});
