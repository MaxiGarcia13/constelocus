import type { ConstellationSighting } from '@/domain/tonight'
import { SurfacePanel } from '@/components/ui/surface-panel'
import { whereToLook } from '@/domain/directions'
import { cn } from '@/lib/cn'

interface TonightListProps {
  items: ConstellationSighting[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function TonightList({ items, selectedId, onSelect }: TonightListProps) {
  return (
    <SurfacePanel tone="low" className="flex h-full min-h-0 flex-col gap-2 overflow-hidden p-2 lg:gap-4 lg:p-4">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <p className="font-display text-sm font-semibold text-on-surface">Prominent Tonight</p>
        <p className="text-xs text-on-surface-variant">Sorted by elevation</p>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain">
        {items.length === 0
          ? (
              <li className="text-sm text-on-surface-variant">
                No prominent constellations above the horizon tonight.
              </li>
            )
          : (
              items.map((item) => {
                const selected = item.constellation.id === selectedId
                return (
                  <li key={item.constellation.id} className="shrink-0">
                    <button
                      type="button"
                      className={cn(
                        'flex w-full items-center justify-between gap-4 rounded-md border border-outline-variant px-4 py-2 text-left transition',
                        selected
                          ? 'bg-surface-container-high text-primary'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
                      )}
                      onClick={() => onSelect(item.constellation.id)}
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-sm font-semibold">{item.constellation.name}</span>
                        <span className="truncate text-xs text-on-surface-variant">
                          {whereToLook({
                            altitudeDegrees: item.altitudeDegrees,
                            azimuthDegrees: item.azimuthDegrees,
                          })}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-accent">
                        Alt
                        {' '}
                        {Math.round(item.altitudeDegrees)}
                        °
                      </span>
                    </button>
                  </li>
                )
              })
            )}
      </ul>
    </SurfacePanel>
  )
}
