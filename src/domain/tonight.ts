import type { Constellation, Star } from '@/data/types';
import type { Observer } from '@/domain/observe';
import type { VisibilityStatus } from '@/domain/visibility';
import { equatorialToHorizontal } from '@/domain/observe';
import {
  peakAltitudeTonight,
  visibilityForEquatorial,

} from '@/domain/visibility';

export interface ConstellationSighting {
  constellation: Constellation;
  status: VisibilityStatus;
  altitudeDegrees: number;
  azimuthDegrees: number;
  brightestStar: Star;
  peakAt: Date;
  peakAltitudeDegrees: number;
}

function representativeStar(constellation: Constellation, starsById: Record<string, Star>): Star {
  const brightest = starsById[constellation.brightestStarId];
  if (brightest) {
    return brightest;
  }
  const first = constellation.memberStarIds
    .map((id) => starsById[id])
    .find((star): star is Star => Boolean(star));
  if (!first) {
    throw new Error(`Constellation ${constellation.id} has no stars`);
  }
  return first;
}

export function sightingForConstellation(
  constellation: Constellation,
  starsById: Record<string, Star>,
  observer: Observer,
  date: Date,
): ConstellationSighting {
  const brightestStar = representativeStar(constellation, starsById);
  const horizontal = equatorialToHorizontal(
    brightestStar.raHours,
    brightestStar.decDegrees,
    observer,
    date,
  );
  const status = visibilityForEquatorial(
    brightestStar.raHours,
    brightestStar.decDegrees,
    observer,
    date,
  );
  const peak = peakAltitudeTonight(
    brightestStar.raHours,
    brightestStar.decDegrees,
    observer,
    date,
  );

  return {
    constellation,
    status,
    altitudeDegrees: horizontal.altitudeDegrees,
    azimuthDegrees: horizontal.azimuthDegrees,
    brightestStar,
    peakAt: peak.peakAt,
    peakAltitudeDegrees: peak.altitudeDegrees,
  };
}

const STATUS_RANK: Record<VisibilityStatus, number> = {
  'visible': 0,
  'rising-soon': 1,
  'below-horizon': 2,
};

export function listTonight(
  constellations: Constellation[],
  starsById: Record<string, Star>,
  observer: Observer,
  date: Date,
): ConstellationSighting[] {
  // Include anything that climbs above the horizon sometime today — not only what is up right now.
  return constellations
    .map((constellation) => sightingForConstellation(constellation, starsById, observer, date))
    .filter((sighting) => sighting.peakAltitudeDegrees > 0)
    .sort((a, b) => {
      const rankDiff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      if (rankDiff !== 0) {
        return rankDiff;
      }
      return a.brightestStar.magnitude - b.brightestStar.magnitude;
    });
}

export function formatPeakTime(peakAt: Date): string {
  return peakAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function tonightListLabel(sighting: ConstellationSighting): string {
  if (sighting.status === 'visible') {
    return 'Visible now';
  }
  if (sighting.status === 'rising-soon') {
    return 'Rising soon';
  }
  return `Later · ${formatPeakTime(sighting.peakAt)}`;
}
