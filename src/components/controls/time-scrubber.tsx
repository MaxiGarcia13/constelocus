import { useEffect, useRef, useState } from 'react'
import { SurfacePanel } from '@/components/ui/surface-panel'
import { SKY_TIME_MAX_OFFSET, SKY_TIME_MIN_OFFSET } from '@/hooks/use-sky-time'
import { cn } from '@/lib/cn'

interface TimeScrubberProps {
  date: Date
  offsetMinutes: number
  isNow: boolean
  onOffsetChange: (minutes: number) => void
  onReset: () => void
}

const STEP_MINUTES = 15
const ANIMATE_MS = 400

export function TimeScrubber({
  date,
  offsetMinutes,
  isNow,
  onOffsetChange,
  onReset,
}: TimeScrubberProps) {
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
    <SurfacePanel tone="low" framed={false} className="flex shrink-0 flex-col gap-2 rounded-md bg-surface-container-low p-4 lg:border lg:border-outline-variant">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wide text-outline uppercase">Tonight</p>
          <p className="font-mono text-sm tabular-nums text-on-surface">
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
            aria-pressed={animating}
            className={cn(
              'inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition',
              animating
                ? 'bg-primary text-on-primary'
                : 'bg-secondary-container text-on-secondary-container',
            )}
            onClick={() => setAnimating((value) => !value)}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>
              {animating ? 'pause' : 'play_arrow'}
            </span>
            Animate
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
            onClick={() => {
              setAnimating(false)
              onReset()
            }}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>schedule</span>
            Right Now
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="font-mono text-xs tabular-nums text-on-surface-variant">−12h</span>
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
          className="sky-scrubber w-full"
        />
        <span className="font-mono text-xs tabular-nums text-on-surface-variant">+18h</span>
      </div>
    </SurfacePanel>
  )
}
