import type { LocaleContextValue } from '@/i18n/locale-context';
import { use } from 'react';
import { LocaleContext } from '@/i18n/locale-context';

export function useLocale(): LocaleContextValue {
  const value = use(LocaleContext);
  if (!value) {
    throw new Error('useLocale must be used within LocaleProvider');
  }
  return value;
}
