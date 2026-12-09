import type { Observer } from '@/domain/observe';
import { describe, expect, it } from 'vitest';
import { equatorialToHorizontal } from '@/domain/observe';

const greenwich: Observer = { latitudeDegrees: 51.4769, longitudeDegrees: 0 };

describe('equatorialToHorizontal', () => {
  it('places the north celestial pole at altitude equal to observer latitude', () => {
    const observer: Observer = { latitudeDegrees: 40, longitudeDegrees: -74 };
    const coords = equatorialToHorizontal(
      0,
      90,
      observer,
      new Date(Date.UTC(2024, 5, 21, 0, 0, 0)),
    );
    expect(coords.altitudeDegrees).toBeGreaterThan(39);
    expect(coords.altitudeDegrees).toBeLessThan(41);
  });

  it('returns low altitude for a southern deep star from far north', () => {
    const coords = equatorialToHorizontal(
      17.5601,
      -37.1038,
      greenwich,
      new Date(Date.UTC(2024, 0, 15, 0, 0, 0)),
    );
    expect(coords.altitudeDegrees).toBeLessThan(20);
  });

  it('keeps azimuth in 0..360', () => {
    const coords = equatorialToHorizontal(
      11.0621,
      61.751,
      greenwich,
      new Date(Date.UTC(2024, 5, 21, 22, 0, 0)),
    );
    expect(coords.azimuthDegrees).toBeGreaterThanOrEqual(0);
    expect(coords.azimuthDegrees).toBeLessThan(360);
  });
});
