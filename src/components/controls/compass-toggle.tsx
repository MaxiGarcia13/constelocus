import type { CompassStatus } from '@/hooks/use-device-heading';
import { useTranslation } from 'react-i18next';
import { GlassPanel } from '@/components/ui/glass-panel';

interface CompassToggleProps {
  supported: boolean;
  enabled: boolean;
  status: CompassStatus;
  headingDegrees: number | null;
  onToggle: () => void;
}

export function CompassToggle({
  supported,
  enabled,
  status,
  headingDegrees,
  onToggle,
}: CompassToggleProps) {
  const { t } = useTranslation();

  if (!supported) {
    return null;
  }

  const statusMessage = status === 'pending'
    ? t('compass.pending')
    : status === 'denied'
      ? t('compass.denied')
      : status === 'unavailable'
        ? t('compass.unavailable')
        : enabled
          ? t('compass.enabled')
          : t('compass.disabled');

  const headingLabel = enabled && headingDegrees !== null
    ? t('compass.compassHeading', {
        degrees: Math.round(headingDegrees),
      })
    : enabled
      ? t('compass.compass')
      : t('compass.chartNorthUp');

  return (
    <GlassPanel className="px-4 py-2">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs tracking-wide text-on-surface-variant uppercase">{t('compass.orientation')}</p>
          <p className="truncate text-sm text-on-surface">{headingLabel}</p>
          <p className="mt-1 truncate text-xs text-on-surface-variant">{statusMessage}</p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-md bg-accent/15 px-4 py-2 text-sm text-accent transition hover:bg-accent/25"
          onClick={onToggle}
        >
          {enabled
            ? t('compass.chart')
            : t('compass.compass')}
        </button>
      </div>
    </GlassPanel>
  );
}
