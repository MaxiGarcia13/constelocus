import { useEffect, useRef, useState } from 'react'
import type { ConstellationSighting } from '@/domain/tonight'
import { SKY_TIME_MAX_OFFSET, SKY_TIME_MIN_OFFSET } from '@/hooks/use-sky-time'
import { cn } from '@/lib/cn'

type MobileBottomDockProps = {
  date: Date
  offsetMinutes: number
  isNow: boolean
  onOffsetChange: (minutes: number) => void
  onReset: () => void
  sighting: ConstellationSighting | null
  onOpenExplore: () => void
}

const STEP_MINUTES = 15
const ANIMATE_MS = 400

export function MobileBottomDock({
  date,
  offsetMinutes,
  isNow,
  onOffsetChange,
  onReset,
  sighting,
  onOpenExplore,
}: MobileBottomDockProps) {
  const [animating, setAnimating] = useState(false)
  const timerRef = useRef<number | null>(null)
  const offsetRef = useRef(offsetMinutes)
  offsetRef.current = offsetMinutes

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!animating) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
      return
    }
    timerRef.current = window.setInterval(() => {
      const next = Math.min(SKY_TIME_MAX_OFFSET, offsetRef.current + STEP_MINUTES)
      onOffsetChange(next)
      if (next >= SKY_TIME_MAX_OFFSET) {
        setAnimating(false)
      }
    }, ANIMATE_MS)
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [animating, onOffsetChange])

  const timeLabel = date.toLocaleString([], {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-20 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-container p-2 shadow-lg">
        <div className="flex items-center gap-2">
          <p className="w-12 shrink-0 font-mono text-xs tabular-nums text-on-surface">{timeLabel}</p>
          <button
            type="button"
            aria-label="Rewind one hour"
            className="flex size-8 shrink-0 items-center justify-center rounded border border-outline-variant bg-surface-container-high text-on-surface"
            onClick={() => onOffsetChange(Math.max(SKY_TIME_MIN_OFFSET, offsetMinutes - 60))}
          >
            <span className="font-mono text-xs">−1h</span>
          </button>
          <input
            aria-label="Scrub sky time"
            type="range"
            min={SKY_TIME_MIN_OFFSET}
            max={SKY_TIME_MAX_OFFSET}
            step={STEP_MINUTES}
            value={offsetMinutes}
            onChange={(event) => {
              setAnimating(false)
              onOffsetChange(Number(event.target.value))
            }}
            className="sky-scrubber min-w-0 flex-1"
          />
          <button
            type="button"
            aria-label="Advance one hour"
            className="flex size-8 shrink-0 items-center justify-center rounded border border-outline-variant bg-surface-container-high text-on-surface"
            onClick={() => onOffsetChange(Math.min(SKY_TIME_MAX_OFFSET, offsetMinutes + 60))}
          >
            <span className="font-mono text-xs">+1h</span>
          </button>
          <button
            type="button"
            aria-label={animating ? 'Pause animation' : 'Animate sky time'}
            aria-pressed={animating}
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded',
              animating
                ? 'bg-primary text-on-primary'
                : 'bg-secondary-container text-on-secondary-container',
            )}
            onClick={() => setAnimating((value) => !value)}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>
              {animating ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <button
            type="button"
            aria-label="Reset to right now"
            disabled={isNow}
            className="flex size-8 shrink-0 items-center justify-center rounded bg-secondary-container text-on-secondary-container disabled:opacity-40"
            onClick={() => {
              setAnimating(false)
              onReset()
            }}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>schedule</span>
          </button>
        </div>

        <button
          type="button"
          className="flex w-full items-center justify-between gap-2 rounded border border-outline-variant bg-surface-container-low px-2 py-2 text-left"
          onClick={onOpenExplore}
          aria-expanded={false}
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-on-surface">
              {sighting?.constellation.name ?? 'Tonight’s sky'}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-primary px-2 py-1 text-xs font-semibold text-on-primary">
            Explore
            <span className="material-symbols-outlined text-sm" aria-hidden>chevron_right</span>
          </span>
        </button>
      </div>
    </div>
  )
}
