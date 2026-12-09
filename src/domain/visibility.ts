import type { Observer } from '@/domain/observe';
import { altitudeAt, equatorialToHorizontal } from '@/domain/observe';

export type VisibilityStatus = 'visible' | 'rising-soon' | 'below-horizon';

export const RISING_SOON_FLOOR_DEGREES = -10;

export function classifyAltitude(altitudeDegrees: number, rising: boolean): VisibilityStatus {
  if (altitudeDegrees > 0) {
    return 'visible';
  }
  if (rising && altitudeDegrees >= RISING_SOON_FLOOR_DEGREES) {
    return 'rising-soon';
  }
  return 'below-horizon';
}

export function isRising(
  raHours: number,
  decDegrees: number,
  observer: Observer,
  date: Date,
  sampleMinutes = 20,
): boolean {
  const now = altitudeAt(raHours, decDegrees, observer, date);
  const later = altitudeAt(
    raHours,
    decDegrees,
    observer,
    new Date(date.getTime() + sampleMinutes * 60_000),
  );
  return later > now;
}

export function visibilityForEquatorial(
  raHours: number,
  decDegrees: number,
  observer: Observer,
  date: Date,
): VisibilityStatus {
  const { altitudeDegrees } = equatorialToHorizontal(raHours, decDegrees, observer, date);
  return classifyAltitude(
    altitudeDegrees,
    isRising(raHours, decDegrees, observer, date),
  );
}

export function peakAltitudeTonight(
  raHours: number,
  decDegrees: number,
  observer: Observer,
  date: Date,
): { peakAt: Date; altitudeDegrees: number } {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  let bestAt = start;
  let bestAlt = Number.NEGATIVE_INFINITY;

  for (let minute = 0; minute < 24 * 60; minute += 10) {
    const sample = new Date(start.getTime() + minute * 60_000);
    const altitudeDegrees = altitudeAt(raHours, decDegrees, observer, sample);
    if (altitudeDegrees > bestAlt) {
      bestAlt = altitudeDegrees;
      bestAt = sample;
    }
  }

  return { peakAt: bestAt, altitudeDegrees: bestAlt };
}
