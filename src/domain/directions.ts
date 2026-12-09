import type { HorizontalCoords } from '@/domain/observe';
import type { VisibilityStatus } from '@/domain/visibility';
import { wrapDegrees } from '@/domain/angles';

export const CARDINAL_KEYS = [
  'north',
  'northeast',
  'east',
  'southeast',
  'south',
  'southwest',
  'west',
  'northwest',
] as const;

export type CardinalKey = (typeof CARDINAL_KEYS)[number];

export function cardinalKeyFromAzimuth(azimuthDegrees: number): CardinalKey {
  const index = Math.round(wrapDegrees(azimuthDegrees) / 45) % 8;
  return CARDINAL_KEYS[index];
}

export const ELEVATION_KEYS = [
  'nearHorizon',
  'thirdUp',
  'halfway',
  'high',
  'overhead',
] as const;

export type ElevationKey = (typeof ELEVATION_KEYS)[number];

export function elevationKey(altitudeDegrees: number): ElevationKey {
  if (altitudeDegrees < 10) {
    return 'nearHorizon';
  }
  if (altitudeDegrees < 35) {
    return 'thirdUp';
  }
  if (altitudeDegrees < 55) {
    return 'halfway';
  }
  if (altitudeDegrees < 75) {
    return 'high';
  }
  return 'overhead';
}

export type WhereToLookSpec
  = | { kind: 'below-horizon' }
    | { kind: 'look'; cardinal: CardinalKey; elevation: ElevationKey };

export function whereToLookSpec(coords: HorizontalCoords): WhereToLookSpec {
  if (coords.altitudeDegrees < 0) {
    return { kind: 'below-horizon' };
  }
  return {
    kind: 'look',
    cardinal: cardinalKeyFromAzimuth(coords.azimuthDegrees),
    elevation: elevationKey(coords.altitudeDegrees),
  };
}

export function visibilityLabelKey(
  status: VisibilityStatus,
): 'visible' | 'risingSoon' | 'belowHorizon' {
  if (status === 'visible') {
    return 'visible';
  }
  if (status === 'rising-soon') {
    return 'risingSoon';
  }
  return 'belowHorizon';
}
