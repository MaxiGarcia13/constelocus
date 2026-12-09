import { GlassPanel } from '@/components/ui/glass-panel';
import { SKY_TIME_MAX_OFFSET, SKY_TIME_MIN_OFFSET } from '@/hooks/use-sky-time';

interface TimeScrubberProps {
  date: Date;
  offsetMinutes: number;
  isNow: boolean;
  onOffsetChange: (minutes: number) => void;
  onReset: () => void;
}

export function TimeScrubber({
  date,
  offsetMinutes,
  isNow,
  onOffsetChange,
  onReset,
}: TimeScrubberProps) {
  return (
    <GlassPanel className="p-4">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-wide text-fog-dim uppercase">Sky time</p>
          <p className="text-sm text-fog">
            {date.toLocaleString([], {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
        </div>
        <button
          type="button"
          className="rounded-xl px-4 py-2 text-sm text-amber disabled:opacity-40"
          disabled={isNow}
          onClick={onReset}
        >
          Now
        </button>
      </div>
      <input
        aria-label="Scrub sky time"
        type="range"
        min={SKY_TIME_MIN_OFFSET}
        max={SKY_TIME_MAX_OFFSET}
        step={10}
        value={offsetMinutes}
        onChange={(event) => onOffsetChange(Number(event.target.value))}
        className="w-full accent-amber"
      />
      <div className="mt-2 flex justify-between text-xs text-fog-dim">
        <span>−12h</span>
        <span>+18h</span>
      </div>
    </GlassPanel>
  );
}
