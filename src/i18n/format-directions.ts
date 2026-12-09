import type { TFunction } from 'i18next';
import type { HorizontalCoords } from '@/domain/observe';
import type { VisibilityStatus } from '@/domain/visibility';
import {
  cardinalKeyFromAzimuth,
  elevationKey,
  whereToLookSpec,
} from '@/domain/directions';

export function formatWhereToLook(t: TFunction, coords: HorizontalCoords): string {
  const spec = whereToLookSpec(coords);
  if (spec.kind === 'below-horizon') {
    return t('directions.belowHorizon');
  }
  return t('directions.look', {
    cardinal: t(`directions.cardinal.${spec.cardinal}`),
    elevation: t(`directions.elevation.${spec.elevation}`),
  });
}

export function formatCardinalAbbrev(t: TFunction, azimuthDegrees: number): string {
  return t(`directions.abbrev.${cardinalKeyFromAzimuth(azimuthDegrees)}`);
}

export function formatElevationPhrase(t: TFunction, altitudeDegrees: number): string {
  return t(`directions.elevation.${elevationKey(altitudeDegrees)}`);
}

export function formatVisibilityLabel(t: TFunction, status: VisibilityStatus): string {
  if (status === 'visible') {
    return t('visibility.visible');
  }
  if (status === 'rising-soon') {
    return t('visibility.risingSoon');
  }
  return t('visibility.belowHorizon');
}
