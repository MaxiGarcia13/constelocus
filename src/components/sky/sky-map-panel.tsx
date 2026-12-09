import { SkyCanvas, type SkyMapDisplayOptions } from '@/components/sky/sky-canvas'
import { SurfacePanel } from '@/components/ui/surface-panel'
import { cn } from '@/lib/cn'
import type { Observer } from '@/domain/observe'

type SkyMapPanelProps = {
  observer: Observer
  date: Date
  selectedConstellationId: string | null
  headingDegrees: number | null
  visibleCount: number
  display: SkyMapDisplayOptions
  onDisplayChange: (next: SkyMapDisplayOptions) => void
}

function MapToggle({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded px-2 py-1 text-xs font-semibold transition-colors duration-100',
        active
          ? 'bg-primary text-on-primary'
          : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface',
      )}
    >
      {label}
    </button>
  )
}

export function SkyMapPanel({
  observer,
  date,
  selectedConstellationId,
  headingDegrees,
  visibleCount,
  display,
  onDisplayChange,
}: SkyMapPanelProps) {
  function patch(partial: Partial<SkyMapDisplayOptions>) {
    onDisplayChange({ ...display, ...partial })
  }

  return (
    <SurfacePanel tone="lowest" className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-2 lg:gap-4 lg:p-4">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary" aria-hidden>
            explore
          </span>
          <p className="font-display text-sm font-semibold text-on-surface">
            Sky Map
            <span className="ml-2 font-mono text-xs font-normal tabular-nums text-on-surface-variant">
              {visibleCount}
              {' '}
              visible
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          <MapToggle
            label="Lines"
            active={display.showLines}
            onClick={() => patch({ showLines: !display.showLines })}
          />
          <MapToggle
            label="Labels"
            active={display.showLabels}
            onClick={() => patch({ showLabels: !display.showLabels })}
          />
          <MapToggle
            label="Grid"
            active={display.showAltGrid}
            onClick={() => patch({ showAltGrid: !display.showAltGrid })}
          />
          <div className="ml-1 flex items-center gap-1 border-l border-outline-variant pl-1 sm:ml-2 sm:gap-2 sm:pl-2">
            <button
              type="button"
              aria-label="Zoom out"
              className="flex size-8 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high text-on-surface hover:text-primary"
              onClick={() => patch({ zoom: Math.max(0.7, Number((display.zoom - 0.1).toFixed(1))) })}
            >
              <span className="material-symbols-outlined text-base" aria-hidden>remove</span>
            </button>
            <span className="hidden min-w-10 text-center font-mono text-xs tabular-nums text-on-surface-variant sm:inline">
              {display.zoom.toFixed(1)}
              x
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              className="flex size-8 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high text-on-surface hover:text-primary"
              onClick={() => patch({ zoom: Math.min(1.8, Number((display.zoom + 0.1).toFixed(1))) })}
            >
              <span className="material-symbols-outlined text-base" aria-hidden>add</span>
            </button>
            <button
              type="button"
              aria-label="Reset zoom"
              className="hidden rounded px-2 py-1 text-xs font-semibold text-on-surface-variant hover:text-primary sm:inline"
              onClick={() => patch({ zoom: 1 })}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="relative mx-auto min-h-0 w-full max-w-full flex-1 touch-none overflow-hidden rounded-md border border-outline-variant bg-surface-dim">
        <SkyCanvas
          observer={observer}
          date={date}
          selectedConstellationId={selectedConstellationId}
          headingDegrees={headingDegrees}
          display={display}
        />
      </div>

      <p className="hidden shrink-0 border-t border-outline-variant pt-2 text-xs text-on-surface-variant lg:block">
        Center is directly overhead (90° Zenith). Outer ring is your horizon (0°). Select a constellation from the list to highlight it.
      </p>
    </SurfacePanel>
  )
}
