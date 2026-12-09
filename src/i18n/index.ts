import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from '@/i18n/locales/en.json';
import es from '@/i18n/locales/es.json';

export const SUPPORTED_LOCALES = ['en', 'es'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    fallbackLng: 'en',
    supportedLngs: [...SUPPORTED_LOCALES],
    nonExplicitSupportedLngs: true,
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
  });

function syncDocumentLang(locale: string) {
  document.documentElement.lang = locale.startsWith('es')
    ? 'es'
    : 'en';
}

syncDocumentLang(i18n.resolvedLanguage ?? i18n.language);
i18n.on('languageChanged', syncDocumentLang);

export default i18n;

export function resolveAppLocale(language: string | undefined): AppLocale {
  return language?.toLowerCase().startsWith('es')
    ? 'es'
    : 'en';
}
