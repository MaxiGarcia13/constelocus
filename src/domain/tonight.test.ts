import type { Observer } from '@/domain/observe';
import { describe, expect, it } from 'vitest';
import { constellations } from '@/data/constellations';
import { starsById } from '@/data/stars';
import { listTonight } from '@/domain/tonight';

const madrid: Observer = { latitudeDegrees: 40.4168, longitudeDegrees: -3.7038 };
const midLatitude: Observer = { latitudeDegrees: 40, longitudeDegrees: -74 };

describe('listTonight', () => {
  it('returns constellations that peak above the horizon, sorted by current status then brightness', () => {
    const date = new Date(Date.UTC(2024, 0, 15, 2, 0, 0));
    const list = listTonight(constellations, starsById, midLatitude, date);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((item) => item.peakAltitudeDegrees > 0)).toBe(true);
    const visible = list.filter((item) => item.status === 'visible');
    for (let i = 1; i < visible.length; i += 1) {
      expect(visible[i].brightestStar.magnitude).toBeGreaterThanOrEqual(
        visible[i - 1].brightestStar.magnitude,
      );
    }
  });

  it('includes Orion from Madrid at midday in December when the belt is still below the horizon', () => {
    const midday = new Date(Date.UTC(2026, 11, 9, 12, 0, 0));
    const list = listTonight(constellations, starsById, madrid, midday);
    const orion = list.find((item) => item.constellation.id === 'ori');
    expect(orion).toBeDefined();
    expect(orion!.status).toBe('below-horizon');
    expect(orion!.peakAltitudeDegrees).toBeGreaterThan(20);
  });
});
