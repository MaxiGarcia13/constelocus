import type { AppLocale } from '@/i18n';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/cn';

const OPTIONS: Array<{ locale: AppLocale; label: string; ariaKey: string }> = [
  { locale: 'en', label: 'EN', ariaKey: 'language.switchToEn' },
  { locale: 'es', label: 'ES', ariaKey: 'language.switchToEs' },
];

export function LanguageSwitch({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label={t('language.selector')}
      className={cn(
        'inline-flex w-fit items-center rounded-full border border-outline-variant bg-surface-container-low p-0.5',
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const selected = option.locale === locale;
        return (
          <button
            key={option.locale}
            type="button"
            aria-label={t(option.ariaKey)}
            aria-pressed={selected}
            className={cn(
              'cursor-pointer rounded-full px-4 py-1 font-mono text-xs font-semibold tracking-wide transition',
              selected
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface',
            )}
            onClick={() => setLocale(option.locale)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
