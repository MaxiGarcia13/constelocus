import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { SkyCanvas, type SkyMapDisplayOptions } from '@/components/sky/sky-canvas'
import { SurfacePanel } from '@/components/ui/surface-panel'
import { hitTestConstellation } from '@/domain/sky-hit'
import type { Observer } from '@/domain/observe'
import { EMPTY_INSETS } from '@/domain/project'
import { buildSkyModel } from '@/domain/sky-model'
import { useSkyCameraGestures } from '@/hooks/use-sky-camera-gestures'
import { clampSkyPan, clampSkyZoom, stepSkyZoom } from '@/lib/sky-zoom'
import { cn } from '@/lib/cn'

type SkyMapPanelProps = {
  observer: Observer
  date: Date
  selectedConstellationId: string | null
  headingDegrees: number | null
  visibleCount: number
  display: SkyMapDisplayOptions
  onDisplayChange: (next: SkyMapDisplayOptions) => void
  onSelectConstellation: (id: string | null) => void
  dock?: ReactNode
}

const CARDINAL_EDGE_PAD = 20

function MapToggle({
  label,
  active,
  onClick,
  wide = false,
}: {
  label: string
  active: boolean
  onClick: () => void
  wide?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded px-2 py-1 text-xs font-semibold transition-colors duration-100',
        wide && 'w-full min-w-28 px-4 py-2 text-left',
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
  onSelectConstellation,
  dock = null,
}: SkyMapPanelProps) {
  const [layersOpen, setLayersOpen] = useState(false)
  const layersRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const displayRef = useRef(display)
  const selectRef = useRef(onSelectConstellation)
  const skyRef = useRef({ observer, date, headingDegrees })
  const horizonRadiusRef = useRef(100)
  displayRef.current = display
  selectRef.current = onSelectConstellation
  skyRef.current = { observer, date, headingDegrees }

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
    const resizeObserver = new ResizeObserver(updateRadius)
    resizeObserver.observe(node)
    return () => resizeObserver.disconnect()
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

  function handleSkyTap(point: { x: number; y: number }) {
    const node = previewRef.current
    if (!node) {
      return
    }
    const rect = node.getBoundingClientRect()
    const { observer: skyObserver, date: skyDate, headingDegrees: heading } = skyRef.current
    const model = buildSkyModel(
      skyObserver,
      skyDate,
      rect.width,
      rect.height,
      EMPTY_INSETS,
      heading ?? 0,
    )
    const camera = displayRef.current
    const pan = clampSkyPan(camera.panX, camera.panY, camera.zoom, model.frame.radius)
    const hitId = hitTestConstellation(
      model,
      { zoom: camera.zoom, panX: pan.panX, panY: pan.panY },
      point.x,
      point.y,
    )
    selectRef.current(hitId)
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
    onTap: handleSkyTap,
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
      <div className="hidden shrink-0 items-center gap-2 lg:flex">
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

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-2">
          <p className="rounded-full bg-surface-dim/70 px-2 py-1 font-mono text-xs tabular-nums text-on-surface-variant backdrop-blur-sm lg:hidden">
            {visibleCount}
            {' '}
            visible
          </p>
          <div className="pointer-events-auto ml-auto flex items-center gap-1.5" ref={layersRef}>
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
            {zoomControls}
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
                    <div className="absolute top-full right-0 z-10 mt-1 flex w-36 flex-col gap-2 rounded-md bg-surface-dim/90 p-2 shadow-lg backdrop-blur-md">
                      <MapToggle
                        label="Lines"
                        wide
                        active={display.showLines}
                        onClick={() => patch({ showLines: !display.showLines })}
                      />
                      <MapToggle
                        label="Labels"
                        wide
                        active={display.showLabels}
                        onClick={() => patch({ showLabels: !display.showLabels })}
                      />
                      <MapToggle
                        label="Grid"
                        wide
                        active={display.showAltGrid}
                        onClick={() => patch({ showAltGrid: !display.showAltGrid })}
                      />
                    </div>
                  )
                : null}
            </div>
          </div>
        </div>

        {dock}
      </div>
    </SurfacePanel>
  )
}
