import type { ConstellationSighting } from '@/domain/tonight'
import { StatusBadge } from '@/components/ui/status-badge'
import { SurfacePanel } from '@/components/ui/surface-panel'
import { cardinalAbbreviation, whereToLook } from '@/domain/directions'
import { formatPeakTime } from '@/domain/tonight'

interface DetailPanelProps {
  sighting: ConstellationSighting | null
  onJumpToBestTime?: (peakAt: Date) => void
  onClearSelection?: () => void
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-md bg-surface-container-low p-2">
      <p className="text-xs text-on-surface-variant">{label}</p>
      <p className="font-mono text-sm tabular-nums text-on-surface">{value}</p>
    </div>
  )
}

export function DetailPanel({ sighting, onJumpToBestTime, onClearSelection }: DetailPanelProps) {
  if (!sighting) {
    return (
      <SurfacePanel framed={false} className="flex flex-col gap-2 p-2 lg:gap-4 lg:p-4">
        <p className="text-xs font-semibold tracking-wide text-outline uppercase">Where to Look</p>
        <p className="text-sm text-on-surface-variant">
          Select a constellation from the list or search to highlight it on the sky.
        </p>
      </SurfacePanel>
    )
  }

  const canJumpToPeak
    = sighting.peakAltitudeDegrees > 0
      && sighting.status !== 'visible'
      && typeof onJumpToBestTime === 'function'

  const bearing = `${Math.round(sighting.azimuthDegrees)}° ${cardinalAbbreviation(sighting.azimuthDegrees)}`
  const elevation = `${Math.round(sighting.altitudeDegrees)}° Alt`
  const brightest = `${sighting.brightestStar.name} (${sighting.brightestStar.magnitude.toFixed(2)} mag)`

  return (
    <SurfacePanel framed={false} className="flex flex-col gap-2 p-2 lg:gap-4 lg:p-4" data-testid="detail-panel" tone="low">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-outline uppercase">Where to Look</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-on-surface lg:text-2xl">
            {sighting.constellation.name}
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Constellation ·
            {' '}
            {sighting.constellation.genitive}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge status={sighting.status} />
          {onClearSelection
            ? (
                <button
                  type="button"
                  aria-label="Clear selection"
                  className="flex size-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  onClick={onClearSelection}
                >
                  <span className="material-symbols-outlined text-base" aria-hidden>close</span>
                </button>
              )
            : null}
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-md bg-surface-container-high p-2 lg:gap-4 lg:p-4">
        <span className="material-symbols-outlined shrink-0 text-primary" aria-hidden>navigation</span>
        <p className="text-sm text-on-surface">{whereToLook({
          altitudeDegrees: sighting.altitudeDegrees,
          azimuthDegrees: sighting.azimuthDegrees,
        })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MetricCard label="Compass Bearing" value={bearing} />
        <MetricCard label="Elevation Angle" value={elevation} />
        <MetricCard label="Brightest Star" value={brightest} />
        <MetricCard label="Best Tonight" value={formatPeakTime(sighting.peakAt)} />
      </div>

      <div className="flex flex-col gap-1 pt-2 lg:gap-2 lg:pt-4">
        <p className="font-display text-sm font-semibold text-on-surface">Origin & How to Spot It</p>
        <p className="line-clamp-3 text-sm text-on-surface-variant lg:line-clamp-4">
          {sighting.constellation.mythology}
        </p>
      </div>

      {canJumpToPeak
        ? (
            <button
              type="button"
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition hover:bg-secondary"
              onClick={() => onJumpToBestTime(sighting.peakAt)}
            >
              <span className="material-symbols-outlined text-base" aria-hidden>center_focus_strong</span>
              Show sky at best time
            </button>
          )
        : null}
    </SurfacePanel>
  )
}
