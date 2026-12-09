import type { Observer } from '@/domain/observe';
import { useEffect, useRef } from 'react';
import { drawSky } from '@/components/sky/draw-sky';
import { skyInsetsForViewport } from '@/domain/project';
import { buildSkyModel } from '@/domain/sky-model';

interface SkyCanvasProps {
  observer: Observer;
  date: Date;
  selectedConstellationId: string | null;
}

export function SkyCanvas({ observer, date, selectedConstellationId }: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    function paint() {
      const node = canvasRef.current;
      const context = node?.getContext('2d');
      if (!node || !context) {
        return;
      }

      const rect = node.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      node.width = Math.max(1, Math.floor(rect.width * dpr));
      node.height = Math.max(1, Math.floor(rect.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const insets = skyInsetsForViewport(rect.width, rect.height);
      const model = buildSkyModel(observer, date, rect.width, rect.height, insets);
      drawSky(context, {
        model,
        selectedConstellationId,
        accent: 'rgba(232, 164, 92, 0.85)',
        fog: 'rgba(232, 210, 180, 0.9)',
        line: 'rgba(232, 180, 120, 0.35)',
        highlight: '#e8a45c',
      });
    }

    paint();
    const resizeObserver = new ResizeObserver(paint);
    resizeObserver.observe(canvas);
    window.addEventListener('orientationchange', paint);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('orientationchange', paint);
    };
  }, [observer, date, selectedConstellationId]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-label="Night sky map" />;
}
