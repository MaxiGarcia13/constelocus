import type { LocationSource } from '@/hooks/use-observer';
import { useTranslation } from 'react-i18next';
import { useLocationLabel } from '@/hooks/use-location-label';

interface AppHeaderProps {
  label: string;
  source: LocationSource;
  coordSummary: string;
  onOpenSettings: () => void;
}

export function AppHeader({
  label,
  source,
  coordSummary,
  onOpenSettings,
}: AppHeaderProps) {
  const { t } = useTranslation();
  const locationLabel = useLocationLabel(source, label);

  return (
    <header className="shrink-0 bg-surface-dim/80 backdrop-blur-md lg:border-b lg:border-outline-variant lg:bg-surface/90">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 p-2 lg:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate font-display text-base font-bold tracking-tight text-on-surface lg:text-xl">
            Constelocus
          </h1>
        </div>

        <button
          type="button"
          className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-surface-container-high"
          onClick={onOpenSettings}
          aria-label={t('header.openSettings')}
        >
          <span className="material-symbols-outlined shrink-0 text-base leading-none text-on-surface-variant" aria-hidden>
            location_on
          </span>
          <span className="flex min-w-0 max-w-28 flex-col gap-0 leading-tight lg:max-w-56">
            <span className="truncate text-sm text-on-surface">{locationLabel}</span>
            <span className="hidden truncate font-mono text-xs text-on-surface-variant tabular-nums lg:block">
              {coordSummary}
            </span>
          </span>
          <span className="material-symbols-outlined shrink-0 text-base leading-none text-on-surface-variant" aria-hidden>
            more_vert
          </span>
        </button>
      </div>
    </header>
  );
}
