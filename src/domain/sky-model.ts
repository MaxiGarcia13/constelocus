import type { Constellation, Star } from '@/data/types';
import type { Observer } from '@/domain/observe';
import type { Point2D, ProjectionInsets } from '@/domain/project';
import type { ConstellationSighting } from '@/domain/tonight';
import { constellations } from '@/data/constellations';
import { stars, starsById } from '@/data/stars';
import { equatorialToHorizontal } from '@/domain/observe';
import { createProjectionFrame, EMPTY_INSETS, projectHorizontal } from '@/domain/project';
import { listTonight, sightingForConstellation } from '@/domain/tonight';

export interface ProjectedStar {
  star: Star;
  point: Point2D;
  altitudeDegrees: number;
  azimuthDegrees: number;
}

export interface ProjectedLine {
  constellationId: string;
  from: Point2D;
  to: Point2D;
}

export interface SkyModel {
  projectedStars: ProjectedStar[];
  lines: ProjectedLine[];
  tonight: ConstellationSighting[];
  frame: ReturnType<typeof createProjectionFrame>;
}

export function buildSkyModel(
  observer: Observer,
  date: Date,
  width: number,
  height: number,
  insets: ProjectionInsets = EMPTY_INSETS,
  headingDegrees = 0,
  minAltitudeDegrees = 0,
): SkyModel {
  const frame = createProjectionFrame(width, height, insets);
  const projectedStars: ProjectedStar[] = [];
  const pointsByStarId = new Map<string, Point2D>();

  for (const star of stars) {
    const horizontal = equatorialToHorizontal(star.raHours, star.decDegrees, observer, date);
    const point = projectHorizontal(horizontal, frame, headingDegrees, minAltitudeDegrees);
    if (!point) {
      continue;
    }
    projectedStars.push({
      star,
      point,
      altitudeDegrees: horizontal.altitudeDegrees,
      azimuthDegrees: horizontal.azimuthDegrees,
    });
    pointsByStarId.set(star.id, point);
  }

  const lines: ProjectedLine[] = [];
  for (const constellation of constellations) {
    for (const [fromId, toId] of constellation.lines) {
      const from = pointsByStarId.get(fromId);
      const to = pointsByStarId.get(toId);
      if (!from || !to) {
        continue;
      }
      lines.push({ constellationId: constellation.id, from, to });
    }
  }

  return {
    projectedStars,
    lines,
    tonight: listTonight(constellations, starsById, observer, date),
    frame,
  };
}

export function getConstellationSighting(
  constellation: Constellation,
  observer: Observer,
  date: Date,
): ConstellationSighting {
  return sightingForConstellation(constellation, starsById, observer, date);
}

export function findConstellation(id: string): Constellation | undefined {
  return constellations.find((constellation) => constellation.id === id);
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

function matchesSearch(name: string, aliases: string[] | undefined, query: string): boolean {
  if (normalizeSearchText(name).includes(query)) {
    return true;
  }
  return (aliases ?? []).some((alias) => normalizeSearchText(alias).includes(query));
}

export function searchCatalog(
  query: string,
  localizeConstellation?: (id: string, fallbackName: string) => string,
): Array<{ type: 'constellation' | 'star'; id: string; name: string }> {
  const normalized = normalizeSearchText(query.trim());
  if (!normalized) {
    return [];
  }

  const constellationHits = constellations
    .filter((constellation) => {
      const localized = localizeConstellation?.(constellation.id, constellation.name) ?? constellation.name;
      return matchesSearch(constellation.name, constellation.aliases, normalized)
        || matchesSearch(localized, undefined, normalized);
    })
    .map((constellation) => {
      const localized = localizeConstellation?.(constellation.id, constellation.name) ?? constellation.name;
      const matchedAlias = constellation.aliases?.find((alias) =>
        normalizeSearchText(alias).includes(normalized),
      );
      return {
        type: 'constellation' as const,
        id: constellation.id,
        name: matchedAlias
          ? `${localized} (${matchedAlias})`
          : localized,
      };
    });

  const starHits = stars
    .filter((star) => matchesSearch(star.name, star.aliases, normalized))
    .map((star) => ({
      type: 'star' as const,
      id: star.id,
      name: star.name,
    }));

  return [
    ...constellationHits,
    ...starHits,
  ].slice(0, 8);
}

export function constellationIdForStar(starId: string): string | undefined {
  return constellations.find((constellation) => constellation.memberStarIds.includes(starId))?.id;
}
