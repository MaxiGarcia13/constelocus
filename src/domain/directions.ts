import type { HorizontalCoords } from '@/domain/observe';
import type { VisibilityStatus } from '@/domain/visibility';
import { wrapDegrees } from '@/domain/angles';

const CARDINALS = [
  'North',
  'Northeast',
  'East',
  'Southeast',
  'South',
  'Southwest',
  'West',
  'Northwest',
] as const;

export function cardinalFromAzimuth(azimuthDegrees: number): (typeof CARDINALS)[number] {
  const index = Math.round(wrapDegrees(azimuthDegrees) / 45) % 8;
  return CARDINALS[index];
}

const CARDINAL_ABBREVIATIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const

export function cardinalAbbreviation(azimuthDegrees: number): (typeof CARDINAL_ABBREVIATIONS)[number] {
  const index = Math.round(wrapDegrees(azimuthDegrees) / 45) % 8
  return CARDINAL_ABBREVIATIONS[index]
}

export function elevationPhrase(altitudeDegrees: number): string {
  if (altitudeDegrees < 10) {
    return 'near the horizon';
  }
  if (altitudeDegrees < 35) {
    return 'about a third of the way up';
  }
  if (altitudeDegrees < 55) {
    return 'about halfway up the sky';
  }
  if (altitudeDegrees < 75) {
    return 'high in the sky';
  }
  return 'nearly overhead';
}

export function whereToLook(coords: HorizontalCoords): string {
  if (coords.altitudeDegrees < 0) {
    return 'Currently below the horizon from your location';
  }
  return `Look ${cardinalFromAzimuth(coords.azimuthDegrees)}, ${elevationPhrase(coords.altitudeDegrees)}`;
}

export function visibilityLabel(status: VisibilityStatus): string {
  if (status === 'visible') {
    return 'Visible now';
  }
  if (status === 'rising-soon') {
    return 'Rising soon';
  }
  return 'Below the horizon';
}
