import type { ConstellationSighting } from '@/domain/tonight';
import { useTranslation } from 'react-i18next';
import { SKY_TIME_MAX_OFFSET, SKY_TIME_MIN_OFFSET } from '@/hooks/use-sky-time';
import { formatConstellationName } from '@/i18n/format-catalog';

interface MobileBottomDockProps {
  date: Date;
  offsetMinutes: number;
  isNow: boolean;
  onOffsetChange: (minutes: number) => void;
  onReset: () => void;
  sighting: ConstellationSighting | null;
  onOpenExplore: () => void;
}

const STEP_MINUTES = 15;

export function MobileBottomDock({
  date,
  offsetMinutes,
  isNow,
  onOffsetChange,
  onReset,
  sighting,
  onOpenExplore,
}: MobileBottomDockProps) {
  const { t, i18n } = useTranslation();
  const timeLabel = date.toLocaleString(i18n.language, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-surface-dim/75 p-2 shadow-[0_8px_24px_rgb(0_0_0/0.45)] ring-1 ring-white/10 backdrop-blur-md">
        <button
          type="button"
          aria-label={t('time.resetNow')}
          disabled={isNow}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant disabled:opacity-40"
          onClick={onReset}
        >
          <span className="material-symbols-outlined text-base" aria-hidden>schedule</span>
        </button>
        <p className="w-10 shrink-0 font-mono text-xs text-on-surface tabular-nums">{timeLabel}</p>
        <input
          aria-label={t('time.scrubAria')}
          type="range"
          min={SKY_TIME_MIN_OFFSET}
          max={SKY_TIME_MAX_OFFSET}
          step={STEP_MINUTES}
          value={offsetMinutes}
          onChange={(event) => onOffsetChange(Number(event.target.value))}
          className="sky-scrubber min-w-0 flex-1"
        />
        <button
          type="button"
          className="inline-flex max-w-36 shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-1 text-xs font-semibold text-on-primary"
          onClick={onOpenExplore}
          aria-expanded={false}
        >
          <span className="truncate">
            {sighting
              ? formatConstellationName(t, sighting.constellation.id)
              : t('explore.title')}
          </span>
          <span className="material-symbols-outlined text-sm" aria-hidden>chevron_right</span>
        </button>
      </div>
    </div>
  );
}
