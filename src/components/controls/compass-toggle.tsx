import type { CompassStatus } from '@/hooks/use-device-heading';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

interface CompassToggleProps {
  supported: boolean;
  enabled: boolean;
  status: CompassStatus;
  headingDegrees: number | null;
  needsGesture?: boolean;
  onToggle: () => void;
}

export function CompassToggle({
  supported,
  enabled,
  status,
  headingDegrees,
  needsGesture = false,
  onToggle,
}: CompassToggleProps) {
  const { t } = useTranslation();

  if (!supported) {
    return null;
  }

  const statusMessage = needsGesture
    ? t('compass.needsGesture')
    : status === 'pending'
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
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold tracking-wide text-outline uppercase">
        {t('compass.orientation')}
      </p>
      <div className="flex items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface-container-low p-4">
        <div className="min-w-0">
          <p className="truncate text-sm text-on-surface">{headingLabel}</p>
          <p className="mt-2 truncate text-xs text-on-surface-variant">{statusMessage}</p>
        </div>
        <button
          type="button"
          className={cn(
            'shrink-0 rounded-md px-4 py-2 text-sm font-semibold transition',
            enabled || needsGesture
              ? 'bg-primary text-on-primary hover:bg-secondary'
              : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest',
          )}
          onClick={onToggle}
        >
          {needsGesture
            ? t('compass.allow')
            : enabled
              ? t('compass.chart')
              : t('compass.compass')}
        </button>
      </div>
    </div>
  );
}
