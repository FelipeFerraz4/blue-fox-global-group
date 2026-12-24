export const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English', short: 'EN', htmlLang: 'en', ogLocale: 'en_US', dir: 'ltr' },
  { code: 'pt', label: 'Português', short: 'PT', htmlLang: 'pt-BR', ogLocale: 'pt_BR', dir: 'ltr' },
  { code: 'es', label: 'Español', short: 'ES', htmlLang: 'es', ogLocale: 'es_ES', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', short: 'DE', htmlLang: 'de', ogLocale: 'de_DE', dir: 'ltr' },
  { code: 'it', label: 'Italiano', short: 'IT', htmlLang: 'it', ogLocale: 'it_IT', dir: 'ltr' },
  { code: 'fr', label: 'Français', short: 'FR', htmlLang: 'fr', ogLocale: 'fr_FR', dir: 'ltr' },
  { code: 'ja', label: '日本語', short: 'JA', htmlLang: 'ja', ogLocale: 'ja_JP', dir: 'ltr' },
  { code: 'ko', label: '한국어', short: 'KO', htmlLang: 'ko', ogLocale: 'ko_KR', dir: 'ltr' },
  { code: 'zh', label: '中文', short: 'ZH', htmlLang: 'zh-CN', ogLocale: 'zh_CN', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'AR', htmlLang: 'ar', ogLocale: 'ar_SA', dir: 'rtl' },
  { code: 'he', label: 'עברית', short: 'HE', htmlLang: 'he', ogLocale: 'he_IL', dir: 'rtl' },
] as const;

export type Language = (typeof SUPPORTED_LOCALES)[number]['code'];

export const DEFAULT_LANGUAGE: Language = 'en';

export const LANG_STORAGE_KEY = 'blue_fox_lang';

export function isSupportedLanguage(code: unknown): code is Language {
  return SUPPORTED_LOCALES.some((l) => l.code === code);
}

export function localeInfo(code: Language) {
  return SUPPORTED_LOCALES.find((l) => l.code === code) ?? SUPPORTED_LOCALES[0];
}

/**
 * Maps a browser locale tag (e.g. "pt-BR", "es-419", "iw", "zh-Hans") to one of the 11 supported languages.
 */
export function matchBrowserLanguage(languages: readonly string[]): Language | null {
  for (const raw of languages) {
    if (!raw) continue;
    const base = raw.toLowerCase().split(/[-_]/)[0];
    // Legacy browser code for Hebrew is "iw"
    const normalized = base === 'iw' ? 'he' : base;
    if (isSupportedLanguage(normalized)) {
      return normalized;
    }
  }
  return null;
}
