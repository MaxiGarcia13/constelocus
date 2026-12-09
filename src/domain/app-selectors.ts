import type { Observer } from '@/domain/observe';
import type { ConstellationSighting } from '@/domain/tonight';
import { constellations } from '@/data/constellations';
import { starsById } from '@/data/stars';
import {
  findConstellation,
  constellationIdForStar as lookupConstellationForStar,
} from '@/domain/sky-model';
import { listTonight, sightingForConstellation } from '@/domain/tonight';

export function listTonightModel(observer: Observer, date: Date): ConstellationSighting[] {
  return listTonight(constellations, starsById, observer, date);
}

export function getConstellationSighting(
  constellationId: string,
  observer: Observer,
  date: Date,
): ConstellationSighting | null {
  const constellation = findConstellation(constellationId);
  if (!constellation) {
    return null;
  }
  return sightingForConstellation(constellation, starsById, observer, date);
}

export function constellationIdForStar(starId: string): string | undefined {
  return lookupConstellationForStar(starId);
}
