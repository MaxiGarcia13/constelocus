import type { ReactNode } from 'react';
import type { SkyMapDisplayOptions } from '@/components/sky/sky-canvas';
import type { Observer } from '@/domain/observe';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SkyCanvas } from '@/components/sky/sky-canvas';
import { SurfacePanel } from '@/components/ui/surface-panel';
import { EMPTY_INSETS, minVisibleAltitude } from '@/domain/project';
import { hitTestConstellation } from '@/domain/sky-hit';
import { buildSkyModel } from '@/domain/sky-model';
import { useAnimatedOffset } from '@/hooks/use-animated-offset';
import { useSkyCameraGestures } from '@/hooks/use-sky-camera-gestures';
import { useSkySpin } from '@/hooks/use-sky-spin';
import { cn } from '@/lib/cn';
import { clampSkyPan, clampSkyZoom, stepSkyZoom } from '@/lib/sky-zoom';

interface SkyMapPanelProps {
  observer: Observer;
  date: Date;
  selectedConstellationId: string | null;
  headingDegrees: number | null;
  visibleCount: number;
  display: SkyMapDisplayOptions;
  onDisplayChange: (next: SkyMapDisplayOptions) => void;
  onSelectConstellation: (id: string | null) => void;
  offsetMinutes: number;
  onOffsetChange: (minutes: number) => void;
  onResetTime: () => void;
  dock?: ReactNode;
}

const CARDINAL_EDGE_PAD = 20;

function MapToggle({
  label,
  active,
  onClick,
  wide = false,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  wide?: boolean;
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
  );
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
  offsetMinutes,
  onOffsetChange,
  onResetTime,
  dock = null,
}: SkyMapPanelProps) {
  const { t } = useTranslation();
  const [layersOpen, setLayersOpen] = useState(false);
  const layersRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const animatedOffsetMinutes = useAnimatedOffset(offsetMinutes);
  const skyDate = new Date(date.getTime() + (animatedOffsetMinutes - offsetMinutes) * 60_000);
  const displayRef = useRef(display);
  const selectRef = useRef(onSelectConstellation);
  const skyRef = useRef({ observer, date: skyDate, headingDegrees });
  const horizonRadiusRef = useRef(100);
  displayRef.current = display;
  selectRef.current = onSelectConstellation;
  skyRef.current = { observer, date: skyDate, headingDegrees };

  useEffect(() => {
    const node = previewRef.current;
    if (!node) {
      return;
    }
    function updateRadius() {
      const rect = node!.getBoundingClientRect();
      horizonRadiusRef.current = Math.max(36, Math.min(rect.width, rect.height) / 2 - CARDINAL_EDGE_PAD);
    }
    updateRadius();
    const resizeObserver = new ResizeObserver(updateRadius);
    resizeObserver.observe(node);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!layersOpen) {
      return;
    }
    function onPointerDown(event: PointerEvent) {
      if (!layersRef.current?.contains(event.target as Node)) {
        setLayersOpen(false);
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [layersOpen]);

  function patch(partial: Partial<SkyMapDisplayOptions>) {
    onDisplayChange({
      ...displayRef.current,
      ...partial,
    });
  }

  function setCamera(camera: { zoom: number; panX: number; panY: number }) {
    patch(camera);
  }

  function setZoom(zoom: number) {
    const nextZoom = clampSkyZoom(zoom);
    patch({
      zoom: nextZoom,
      panX: nextZoom <= 1
        ? 0
        : displayRef.current.panX,
      panY: nextZoom <= 1
        ? 0
        : displayRef.current.panY,
    });
  }

  function resetView() {
    patch({ zoom: 1, panX: 0, panY: 0 });
    onResetTime();
  }

  function handleSkyTap(point: { x: number; y: number }) {
    const node = previewRef.current;
    if (!node) {
      return;
    }
    const rect = node.getBoundingClientRect();
    const { observer: skyObserver, date: skyDate, headingDegrees: heading } = skyRef.current;
    const camera = displayRef.current;
    const model = buildSkyModel(
      skyObserver,
      skyDate,
      rect.width,
      rect.height,
      EMPTY_INSETS,
      heading ?? 0,
      minVisibleAltitude(camera.zoom),
    );
    const pan = clampSkyPan(camera.panX, camera.panY, camera.zoom, model.frame.radius);
    const hitId = hitTestConstellation(
      model,
      { zoom: camera.zoom, panX: pan.panX, panY: pan.panY },
      point.x,
      point.y,
    );
    selectRef.current(hitId);
  }

  const spinSky = useSkySpin({
    offsetMinutes,
    onOffsetChange,
    headingDegrees,
    horizonRadiusRef,
  });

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
    onSpin: spinSky,
  });

  return (
    <SurfacePanel
      tone="lowest"
      framed={false}
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden lg:gap-4 lg:rounded-md lg:border lg:border-outline-variant lg:p-4"
    >
      <div
        className="flex shrink-0 flex-col gap-2 px-2 pt-2 lg:flex-row lg:items-center lg:justify-between lg:px-0 lg:pt-0"
        ref={layersRef}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="material-symbols-outlined shrink-0 text-primary" aria-hidden>
            explore
          </span>
          <p className="truncate font-display text-sm font-semibold text-on-surface">
            {t('sky.mapTitle', { count: visibleCount })}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono text-xs text-on-surface-variant tabular-nums">
            {display.zoom.toFixed(1)}
            x
          </span>
          <button
            type="button"
            aria-label={t('sky.resetView')}
            className="rounded px-2 py-1 text-xs font-semibold text-on-surface-variant hover:text-primary"
            onClick={resetView}
          >
            {t('sky.reset')}
          </button>
          <button
            type="button"
            aria-label={t('sky.zoomOut')}
            className="flex size-8 items-center justify-center rounded-full text-on-surface hover:bg-surface-container-high hover:text-primary"
            onClick={() => setZoom(stepSkyZoom(display.zoom, -1))}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>remove</span>
          </button>
          <button
            type="button"
            aria-label={t('sky.zoomIn')}
            className="flex size-8 items-center justify-center rounded-full text-on-surface hover:bg-surface-container-high hover:text-primary"
            onClick={() => setZoom(stepSkyZoom(display.zoom, 1))}
          >
            <span className="material-symbols-outlined text-base" aria-hidden>add</span>
          </button>
          <div className="relative">
            <button
              type="button"
              aria-expanded={layersOpen}
              aria-label={t('sky.layers')}
              className="flex size-8 items-center justify-center rounded-full text-on-surface hover:bg-surface-container-high hover:text-primary"
              onClick={() => setLayersOpen((open) => !open)}
            >
              <span className="material-symbols-outlined text-base" aria-hidden>layers</span>
            </button>
            {layersOpen
              ? (
                  <div className="absolute top-full right-0 z-10 mt-1 flex w-36 flex-col gap-2 rounded-md bg-surface-container-high p-2 shadow-lg">
                    <MapToggle
                      label={t('sky.lines')}
                      wide
                      active={display.showLines}
                      onClick={() => patch({ showLines: !display.showLines })}
                    />
                    <MapToggle
                      label={t('sky.labels')}
                      wide
                      active={display.showLabels}
                      onClick={() => patch({ showLabels: !display.showLabels })}
                    />
                    <MapToggle
                      label={t('sky.grid')}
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

      <div
        ref={previewRef}
        className="relative mx-auto min-h-0 w-full max-w-full flex-1 cursor-grab touch-none overflow-hidden bg-surface-dim active:cursor-grabbing lg:rounded-md"
      >
        <SkyCanvas
          observer={observer}
          date={skyDate}
          selectedConstellationId={selectedConstellationId}
          headingDegrees={headingDegrees}
          display={display}
        />

        {dock}
      </div>
    </SurfacePanel>
  );
}
