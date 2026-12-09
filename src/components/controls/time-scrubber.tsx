import { useTranslation } from 'react-i18next';
import { SurfacePanel } from '@/components/ui/surface-panel';
import { SKY_TIME_MAX_OFFSET, SKY_TIME_MIN_OFFSET } from '@/hooks/use-sky-time';

interface TimeScrubberProps {
  date: Date;
  offsetMinutes: number;
  isNow: boolean;
  onOffsetChange: (minutes: number) => void;
  onReset: () => void;
}

const STEP_MINUTES = 15;

export function TimeScrubber({
  date,
  offsetMinutes,
  isNow,
  onOffsetChange,
  onReset,
}: TimeScrubberProps) {
  const { t, i18n } = useTranslation();
  const timeLabel = date.toLocaleString(i18n.language, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <SurfacePanel tone="low" framed={false} className="flex shrink-0 flex-col gap-2 rounded-md bg-surface-container-low p-4 lg:border lg:border-outline-variant">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wide text-outline uppercase">{t('time.tonight')}</p>
          <p className="font-mono text-sm text-on-surface tabular-nums">
            {timeLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="rounded border border-outline-variant bg-surface-container-high px-2 py-1 font-mono text-xs text-on-surface"
            onClick={() => onOffsetChange(Math.max(SKY_TIME_MIN_OFFSET, offsetMinutes - 60))}
          >
            −1h
          </button>
          <button
            type="button"
            className="rounded border border-outline-variant bg-surface-container-high px-2 py-1 font-mono text-xs text-on-surface"
            onClick={() => onOffsetChange(Math.min(SKY_TIME_MAX_OFFSET, offsetMinutes + 60))}
          >
            +1h
          </button>
          <button
            type="button"
            disabled={isNow}
            className="inline-flex items-center gap-1 rounded bg-secondary-container px-2 py-1 text-xs font-semibold text-on-secondary-container disabled:opacity-40"
            onClick={onReset}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>schedule</span>
            {t('time.rightNow')}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="font-mono text-xs text-on-surface-variant tabular-nums">−12h</span>
        <input
          aria-label={t('time.scrubAria')}
          type="range"
          min={SKY_TIME_MIN_OFFSET}
          max={SKY_TIME_MAX_OFFSET}
          step={STEP_MINUTES}
          value={offsetMinutes}
          onChange={(event) => onOffsetChange(Number(event.target.value))}
          className="sky-scrubber w-full"
        />
        <span className="font-mono text-xs text-on-surface-variant tabular-nums">+18h</span>
      </div>
    </SurfacePanel>
  );
}
