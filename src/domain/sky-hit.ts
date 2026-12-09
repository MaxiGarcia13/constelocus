import type { SkyModel } from '@/domain/sky-model';
import type { SkyCamera } from '@/lib/sky-zoom';
import { constellationIdForStar } from '@/domain/sky-model';
import { mapSkyPoint } from '@/lib/sky-zoom';

const STAR_HIT_RADIUS = 16;
const LINE_HIT_RADIUS = 10;

function distanceToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) {
    return Math.hypot(px - ax, py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function hitTestConstellation(
  model: SkyModel,
  camera: SkyCamera,
  screenX: number,
  screenY: number,
): string | null {
  const { frame, projectedStars, lines } = model;
  let bestStarDistance = STAR_HIT_RADIUS;
  let bestStarConstellationId: string | null = null;

  for (const item of projectedStars) {
    const constellationId = constellationIdForStar(item.star.id);
    if (!constellationId) {
      continue;
    }
    const point = mapSkyPoint(item.point.x, item.point.y, frame.centerX, frame.centerY, camera);
    const distance = Math.hypot(screenX - point.x, screenY - point.y);
    if (distance < bestStarDistance) {
      bestStarDistance = distance;
      bestStarConstellationId = constellationId;
    }
  }

  if (bestStarConstellationId) {
    return bestStarConstellationId;
  }

  let bestLineDistance = LINE_HIT_RADIUS;
  let bestLineConstellationId: string | null = null;

  for (const segment of lines) {
    const from = mapSkyPoint(segment.from.x, segment.from.y, frame.centerX, frame.centerY, camera);
    const to = mapSkyPoint(segment.to.x, segment.to.y, frame.centerX, frame.centerY, camera);
    const distance = distanceToSegment(screenX, screenY, from.x, from.y, to.x, to.y);
    if (distance < bestLineDistance) {
      bestLineDistance = distance;
      bestLineConstellationId = segment.constellationId;
    }
  }

  return bestLineConstellationId;
}
