import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { SkyCanvas, type SkyMapDisplayOptions } from '@/components/sky/sky-canvas'
import { SurfacePanel } from '@/components/ui/surface-panel'
import { useSkyCameraGestures } from '@/hooks/use-sky-camera-gestures'
import { clampSkyZoom, stepSkyZoom } from '@/lib/sky-zoom'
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
  dock?: ReactNode
}

const CARDINAL_EDGE_PAD = 20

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
  dock = null,
}: SkyMapPanelProps) {
  const [layersOpen, setLayersOpen] = useState(false)
  const layersRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const displayRef = useRef(display)
  const horizonRadiusRef = useRef(100)
  displayRef.current = display

  useEffect(() => {
    const node = previewRef.current
    if (!node) {
      return
    }
    function updateRadius() {
      const rect = node!.getBoundingClientRect()
      horizonRadiusRef.current = Math.max(36, Math.min(rect.width, rect.height) / 2 - CARDINAL_EDGE_PAD)
    }
    updateRadius()
    const observer = new ResizeObserver(updateRadius)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!layersOpen) {
      return
    }
    function onPointerDown(event: PointerEvent) {
      if (!layersRef.current?.contains(event.target as Node)) {
        setLayersOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [layersOpen])

  function patch(partial: Partial<SkyMapDisplayOptions>) {
    onDisplayChange({ ...displayRef.current, ...partial })
  }

  function setCamera(camera: { zoom: number; panX: number; panY: number }) {
    patch(camera)
  }

  function setZoom(zoom: number) {
    const nextZoom = clampSkyZoom(zoom)
    patch({
      zoom: nextZoom,
      panX: nextZoom <= 1 ? 0 : displayRef.current.panX,
      panY: nextZoom <= 1 ? 0 : displayRef.current.panY,
    })
  }

  function resetCamera() {
    patch({ zoom: 1, panX: 0, panY: 0 })
  }

  useSkyCameraGestures({
    targetRef: previewRef,
    camera: {
      zoom: display.zoom,
      panX: display.panX,
      panY: display.panY,
    },
    horizonRadiusRef,
    onCameraChange: setCamera,
  })

  const zoomControls = (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Zoom out"
        className="flex size-8 items-center justify-center rounded-full bg-surface-dim/70 text-on-surface backdrop-blur-sm hover:text-primary"
        onClick={() => setZoom(stepSkyZoom(display.zoom, -1))}
      >
        <span className="material-symbols-outlined text-base" aria-hidden>remove</span>
      </button>
      <button
        type="button"
        aria-label="Zoom in"
        className="flex size-8 items-center justify-center rounded-full bg-surface-dim/70 text-on-surface backdrop-blur-sm hover:text-primary"
        onClick={() => setZoom(stepSkyZoom(display.zoom, 1))}
      >
        <span className="material-symbols-outlined text-base" aria-hidden>add</span>
      </button>
    </div>
  )

  return (
    <SurfacePanel
      tone="lowest"
      framed={false}
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden lg:gap-4 lg:rounded-md lg:border lg:border-outline-variant lg:p-4"
    >
      <div className="hidden shrink-0 items-center justify-between gap-2 lg:flex">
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
        <div className="flex flex-wrap items-center gap-2">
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
          <div className="ml-2 flex items-center gap-2 border-l border-outline-variant pl-2">
            {zoomControls}
            <span className="min-w-10 text-center font-mono text-xs tabular-nums text-on-surface-variant">
              {display.zoom.toFixed(1)}
              x
            </span>
            <button
              type="button"
              aria-label="Reset view"
              className="rounded px-2 py-1 text-xs font-semibold text-on-surface-variant hover:text-primary"
              onClick={resetCamera}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div
        ref={previewRef}
        className="relative mx-auto min-h-0 w-full max-w-full flex-1 touch-none overflow-hidden bg-surface-dim lg:rounded-md"
      >
        <SkyCanvas
          observer={observer}
          date={date}
          selectedConstellationId={selectedConstellationId}
          headingDegrees={headingDegrees}
          display={display}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-2 lg:hidden">
          <p className="pointer-events-none rounded-full bg-surface-dim/70 px-2 py-1 font-mono text-xs tabular-nums text-on-surface-variant backdrop-blur-sm">
            {visibleCount}
            {' '}
            visible
          </p>
          <div className="pointer-events-auto flex items-center gap-1" ref={layersRef}>
            <div className="relative">
              <button
                type="button"
                aria-expanded={layersOpen}
                aria-label="Map layers"
                className="flex size-8 items-center justify-center rounded-full bg-surface-dim/70 text-on-surface backdrop-blur-sm"
                onClick={() => setLayersOpen((open) => !open)}
              >
                <span className="material-symbols-outlined text-base" aria-hidden>layers</span>
              </button>
              {layersOpen
                ? (
                    <div className="absolute top-full right-0 z-10 mt-1 flex flex-col gap-1 rounded-md bg-surface-dim/90 p-2 shadow-lg backdrop-blur-md">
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
                      <button
                        type="button"
                        className="rounded px-2 py-1 text-xs font-semibold text-on-surface-variant hover:text-primary"
                        onClick={resetCamera}
                      >
                        Reset view
                      </button>
                    </div>
                  )
                : null}
            </div>
            {zoomControls}
          </div>
        </div>

        {dock}
      </div>

      <p className="hidden shrink-0 border-t border-outline-variant pt-2 text-xs text-on-surface-variant lg:block">
        Center is directly overhead (90° Zenith). Outer ring is your horizon (0°). Scroll or pinch to zoom; drag to pan when zoomed in.
      </p>
    </SurfacePanel>
  )
}
