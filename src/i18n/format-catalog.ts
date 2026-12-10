import type { TFunction } from 'i18next';

export function formatConstellationName(t: TFunction, id: string): string {
  return t(`constellations.${id}`);
}

export function formatMythology(t: TFunction, id: string): string {
  return t(`mythology.${id}`);
}
