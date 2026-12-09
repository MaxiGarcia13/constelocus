import { GlassPanel } from '@/components/ui/glass-panel'
import type { CompassStatus } from '@/hooks/use-device-heading'

type CompassToggleProps = {
  supported: boolean
  enabled: boolean
  status: CompassStatus
  headingDegrees: number | null
  onToggle: () => void
}

function statusCopy(status: CompassStatus, enabled: boolean): string {
  if (status === 'pending') {
    return 'Waiting for compass…'
  }
  if (status === 'denied') {
    return 'Compass permission denied'
  }
  if (status === 'unavailable') {
    return 'No compass on this device'
  }
  if (enabled) {
    return 'Map rotates with the phone'
  }
  return 'Keep north at the top'
}

export function CompassToggle({
  supported,
  enabled,
  status,
  headingDegrees,
  onToggle,
}: CompassToggleProps) {
  if (!supported) {
    return null
  }

  return (
    <GlassPanel className="px-4 py-2">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs tracking-wide text-fog-dim uppercase">Orientation</p>
          <p className="truncate text-sm text-fog">
            {enabled && headingDegrees !== null
              ? `Compass · ${Math.round(headingDegrees)}°`
              : enabled
                ? 'Compass'
                : 'Chart · N up'}
          </p>
          <p className="mt-1 truncate text-xs text-fog-dim">{statusCopy(status, enabled)}</p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-xl bg-amber/15 px-4 py-2 text-sm text-amber transition hover:bg-amber/25"
          onClick={onToggle}
        >
          {enabled ? 'Chart' : 'Compass'}
        </button>
      </div>
    </GlassPanel>
  )
}
