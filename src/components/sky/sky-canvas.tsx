import type { CardinalLabels } from '@/components/sky/draw-sky';
import type { Observer } from '@/domain/observe';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { drawSky } from '@/components/sky/draw-sky';
import { EMPTY_INSETS, minVisibleAltitude } from '@/domain/project';
import { buildSkyModel } from '@/domain/sky-model';
import { formatConstellationName } from '@/i18n/format-catalog';
import { clampSkyPan } from '@/lib/sky-zoom';

export interface SkyMapDisplayOptions {
  showLines: boolean;
  showLabels: boolean;
  showAltGrid: boolean;
  zoom: number;
  panX: number;
  panY: number;
}

interface SkyCanvasProps {
  observer: Observer;
  date: Date;
  selectedConstellationId: string | null;
  headingDegrees?: number | null;
  display: SkyMapDisplayOptions;
}

const SKY_COLORS = {
  accent: 'rgba(232, 155, 72, 0.9)',
  fog: 'rgba(243, 222, 217, 0.88)',
  line: 'rgba(166, 139, 133, 0.4)',
  highlight: '#ffb4a4',
} as const;

function paintSky(
  canvas: HTMLCanvasElement,
  {
    observer,
    date,
    selectedConstellationId,
    headingDegrees,
    display,
    cardinalLabels,
    constellationLabel,
  }: {
    observer: Observer;
    date: Date;
    selectedConstellationId: string | null;
    headingDegrees: number | null;
    display: SkyMapDisplayOptions;
    cardinalLabels: CardinalLabels;
    constellationLabel: string | null;
  },
) {
  const context = canvas.getContext('2d');
  if (!context) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  const headingValue = headingDegrees ?? 0;
  const model = buildSkyModel(
    observer,
    date,
    rect.width,
    rect.height,
    EMPTY_INSETS,
    headingValue,
    minVisibleAltitude(display.zoom),
  );
  const pan = clampSkyPan(display.panX, display.panY, display.zoom, model.frame.radius);

  drawSky(context, {
    model,
    selectedConstellationId,
    ...SKY_COLORS,
    headingDegrees: headingValue,
    showLines: display.showLines,
    showLabels: display.showLabels,
    showAltGrid: display.showAltGrid,
    camera: {
      zoom: display.zoom,
      panX: pan.panX,
      panY: pan.panY,
    },
    cardinalLabels,
    constellationLabel,
  });
}

export function SkyCanvas({
  observer,
  date,
  selectedConstellationId,
  headingDegrees = null,
  display,
}: SkyCanvasProps) {
  const { t, i18n } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardinalLabels: CardinalLabels = {
    n: t('sky.cardinal.n'),
    ne: t('sky.cardinal.ne'),
    e: t('sky.cardinal.e'),
    se: t('sky.cardinal.se'),
    s: t('sky.cardinal.s'),
    sw: t('sky.cardinal.sw'),
    w: t('sky.cardinal.w'),
    nw: t('sky.cardinal.nw'),
  };
  const constellationLabel = selectedConstellationId
    ? formatConstellationName(t, selectedConstellationId)
    : null;
  const latestRef = useRef({
    observer,
    date,
    selectedConstellationId,
    headingDegrees,
    display,
    cardinalLabels,
    constellationLabel,
  });
  latestRef.current = {
    observer,
    date,
    selectedConstellationId,
    headingDegrees,
    display,
    cardinalLabels,
    constellationLabel,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let frameId = 0;

    function schedulePaint() {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        const node = canvasRef.current;
        if (!node) {
          return;
        }
        paintSky(node, latestRef.current);
      });
    }

    schedulePaint();
    const resizeObserver = new ResizeObserver(schedulePaint);
    resizeObserver.observe(canvas);
    window.addEventListener('orientationchange', schedulePaint);
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('orientationchange', schedulePaint);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const frameId = requestAnimationFrame(() => {
      paintSky(canvas, latestRef.current);
    });
    return () => cancelAnimationFrame(frameId);
  }, [
    observer,
    date,
    selectedConstellationId,
    headingDegrees,
    display,
    i18n.language,
  ]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-label={t('sky.canvasAria')} />;
}
