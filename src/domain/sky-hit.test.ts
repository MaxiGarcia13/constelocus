import type { SkyModel } from '@/domain/sky-model';
import { describe, expect, it } from 'vitest';
import { hitTestConstellation } from '@/domain/sky-hit';

function modelFixture(): SkyModel {
  return {
    frame: {
      width: 200,
      height: 200,
      centerX: 100,
      centerY: 100,
      radius: 80,
    },
    projectedStars: [
      {
        star: {
          id: 'alp-lyr',
          name: 'Vega',
          raHours: 18.6156,
          decDegrees: 38.7837,
          magnitude: 0.03,
        },
        point: { x: 120, y: 90 },
        altitudeDegrees: 40,
        azimuthDegrees: 90,
      },
    ],
    lines: [
      {
        constellationId: 'uma',
        from: { x: 40, y: 40 },
        to: { x: 60, y: 40 },
      },
    ],
    tonight: [],
  };
}

describe('hitTestConstellation', () => {
  const camera = { zoom: 1, panX: 0, panY: 0 };

  it('selects a constellation from a nearby star', () => {
    expect(hitTestConstellation(modelFixture(), camera, 122, 91)).toBe('lyr');
  });

  it('selects a constellation from a nearby line when no star is close', () => {
    expect(hitTestConstellation(modelFixture(), camera, 50, 42)).toBe('uma');
  });

  it('returns null when the tap misses stars and lines', () => {
    expect(hitTestConstellation(modelFixture(), camera, 20, 20)).toBeNull();
  });
});
