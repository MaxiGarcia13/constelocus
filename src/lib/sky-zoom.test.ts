import { describe, expect, it } from 'vitest';
import {
  clampSkyPan,
  clampSkyZoom,
  mapSkyPoint,
  SKY_ZOOM_MAX,
  SKY_ZOOM_MIN,
  stepSkyZoom,
  zoomSkyCameraToward,
} from '@/lib/sky-zoom';

describe('skyZoom', () => {
  it('clamps to the allowed range', () => {
    expect(clampSkyZoom(0.1)).toBe(SKY_ZOOM_MIN);
    expect(clampSkyZoom(9)).toBe(SKY_ZOOM_MAX);
    expect(clampSkyZoom(1.234)).toBe(1.23);
  });

  it('steps zoom by tenths within bounds', () => {
    expect(stepSkyZoom(1, 1)).toBe(1.1);
    expect(stepSkyZoom(SKY_ZOOM_MIN, -1)).toBe(SKY_ZOOM_MIN);
    expect(stepSkyZoom(SKY_ZOOM_MAX, 1)).toBe(SKY_ZOOM_MAX);
  });

  it('clears pan at zoom 1 and clamps pan when zoomed in', () => {
    expect(clampSkyPan(40, 0, 1, 100)).toEqual({ panX: 0, panY: 0 });
    expect(clampSkyPan(200, 0, 2, 100)).toEqual({ panX: 100, panY: 0 });
  });

  it('maps points with zoom and pan from the sky center', () => {
    expect(mapSkyPoint(110, 100, 100, 100, { zoom: 2, panX: 5, panY: -3 })).toEqual({
      x: 125,
      y: 97,
    });
  });

  it('keeps the focus point stable when zooming toward it', () => {
    const before = { zoom: 1, panX: 0, panY: 0 };
    const after = zoomSkyCameraToward(before, 2, 150, 100, 100, 100, 200);
    const worldX = 100 + (150 - 100 - before.panX) / before.zoom;
    const worldY = 100 + (100 - 100 - before.panY) / before.zoom;
    expect(mapSkyPoint(worldX, worldY, 100, 100, after)).toEqual({ x: 150, y: 100 });
  });
});
