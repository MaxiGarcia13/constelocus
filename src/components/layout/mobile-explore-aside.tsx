import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

interface MobileExploreAsideProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function MobileExploreAside({
  open,
  onOpenChange,
  children,
}: MobileExploreAsideProps) {
  const { t } = useTranslation();

  return (
    <div className="pointer-events-none absolute inset-0 z-30 lg:hidden">
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-surface-dim/70 transition-opacity duration-200',
          open ? 'pointer-events-auto opacity-100' : 'opacity-0',
        )}
        role="presentation"
        onClick={() => onOpenChange(false)}
        aria-hidden={!open}
      />

      <aside
        className={cn(
          'pointer-events-auto absolute inset-y-0 right-0 flex w-[min(100%,24rem)] max-w-full flex-col border-l border-outline-variant bg-surface shadow-xl transition-transform duration-200 ease-out',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
        aria-hidden={!open}
        aria-label={t('explore.asideAria')}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-outline-variant px-4 py-2">
          <p className="font-display text-sm font-semibold text-on-surface">{t('explore.title')}</p>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded border border-outline-variant bg-surface-container-high px-2 py-1 text-sm font-semibold text-on-surface"
            onClick={() => onOpenChange(false)}
            aria-expanded={open}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>chevron_left</span>
            {t('explore.sky')}
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </aside>
    </div>
  );
}
