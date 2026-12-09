import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { resolveAppLocale } from '@/i18n';
import { LocaleContext } from '@/i18n/locale-context';

export function LocaleProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const locale = resolveAppLocale(i18n.resolvedLanguage ?? i18n.language);

  function setLocale(next: typeof locale) {
    if (next !== locale) {
      void i18n.changeLanguage(next);
    }
  }

  return (
    <LocaleContext value={{ locale, setLocale }}>
      {children}
    </LocaleContext>
  );
}
