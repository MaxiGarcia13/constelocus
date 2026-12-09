import type { LocationSource } from '@/hooks/use-observer';
import { useTranslation } from 'react-i18next';
import { LanguageSwitch } from '@/components/controls/language-switch';
import { useLocationLabel } from '@/hooks/use-location-label';
import { cn } from '@/lib/cn';

interface AppHeaderProps {
  label: string;
  source: LocationSource;
  coordSummary: string;
  onOpenLocation: () => void;
  onDetectLocation: () => void;
  compass: {
    supported: boolean;
    enabled: boolean;
    toggle: () => void;
  };
}

export function AppHeader({
  label,
  source,
  coordSummary,
  onOpenLocation,
  onDetectLocation,
  compass,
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

        <div className="flex shrink-0 items-center gap-1 lg:gap-2">
          <LanguageSwitch />
          <button
            type="button"
            className="flex max-w-28 items-center gap-1 rounded-full px-2 py-1 text-left hover:bg-surface-container-high lg:max-w-none lg:gap-2"
            onClick={onOpenLocation}
            aria-label={t('header.locationAria', { label: locationLabel })}
          >
            <span className="material-symbols-outlined shrink-0 text-base text-on-surface-variant" aria-hidden>
              location_on
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm text-on-surface">{locationLabel}</span>
              <span className="hidden font-mono text-xs text-on-surface-variant tabular-nums lg:block">
                {coordSummary}
              </span>
            </span>
          </button>
          <button
            type="button"
            aria-label={t('header.detectLocation')}
            className="flex size-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
            onClick={onDetectLocation}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>my_location</span>
          </button>
          {compass.supported
            ? (
                <button
                  type="button"
                  aria-label={t('header.toggleCompass')}
                  aria-pressed={compass.enabled}
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full transition',
                    compass.enabled
                      ? 'bg-primary/15 text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-high',
                  )}
                  onClick={compass.toggle}
                >
                  <span className="material-symbols-outlined text-base" aria-hidden>explore</span>
                </button>
              )
            : null}
        </div>
      </div>
    </header>
  );
}
