import type { SkyModel } from '@/domain/sky-model';
import type { SkyCamera } from '@/lib/sky-zoom';
import { constellationsById } from '@/data/constellations';
import { DEG_TO_RAD } from '@/domain/angles';
import { screenAzimuth } from '@/domain/heading';
import { mapSkyPoint } from '@/lib/sky-zoom';

const CARDINAL_AZIMUTHS = [
  { key: 'n', azimuth: 0 },
  { key: 'e', azimuth: 90 },
  { key: 's', azimuth: 180 },
  { key: 'w', azimuth: 270 },
] as const;

const ALT_GRID_DEGREES = [30, 60];
const FREE_LABEL_MAX_MAGNITUDE = 2;
const MAX_FREE_STAR_LABELS = 10;
const ALWAYS_LABEL_STAR_IDS = new Set(['alp-umi']);

export type CardinalLabels = Record<(typeof CARDINAL_AZIMUTHS)[number]['key'], string>;

export interface DrawSkyOptions {
  model: SkyModel;
  selectedConstellationId: string | null;
  accent: string;
  fog: string;
  line: string;
  highlight: string;
  headingDegrees?: number;
  showLines?: boolean;
  showLabels?: boolean;
  showAltGrid?: boolean;
  camera?: SkyCamera;
  cardinalLabels?: CardinalLabels;
  constellationLabel?: string | null;
}

function starRadius(magnitude: number, zoom: number): number {
  return Math.max(0.8, 3.6 - magnitude * 0.55) * Math.sqrt(zoom);
}

export function drawSky(
  ctx: CanvasRenderingContext2D,
  {
    model,
    selectedConstellationId,
    accent,
    fog,
    line,
    highlight,
    headingDegrees = 0,
    showLines = true,
    showLabels = true,
    showAltGrid = false,
    constellationLabel = null,
    camera = { zoom: 1, panX: 0, panY: 0 },
    cardinalLabels = { n: 'N', e: 'E', s: 'S', w: 'W' },
  }: DrawSkyOptions,
): void {
  const { frame, projectedStars, lines } = model;
  const selectedMembers = new Set(
    selectedConstellationId
      ? (constellationsById[selectedConstellationId]?.memberStarIds ?? [])
      : [],
  );

  ctx.clearRect(0, 0, frame.width, frame.height);

  const gradient = ctx.createRadialGradient(
    frame.centerX,
    frame.centerY,
    frame.radius * 0.1,
    frame.centerX,
    frame.centerY,
    frame.radius * 1.2,
  );
  gradient.addColorStop(0, '#241917');
  gradient.addColorStop(0.55, '#1b110f');
  gradient.addColorStop(1, '#160c0a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, frame.width, frame.height);

  ctx.save();
  ctx.beginPath();
  ctx.arc(frame.centerX, frame.centerY, frame.radius, 0, Math.PI * 2);
  ctx.clip();

  if (showAltGrid) {
    for (const altitude of ALT_GRID_DEGREES) {
      const zenithDistance = 90 - altitude;
      const r = frame.radius * Math.tan((zenithDistance / 2) * DEG_TO_RAD);
      if (r <= 0 || r >= frame.radius) {
        continue;
      }
      ctx.beginPath();
      ctx.arc(
        frame.centerX + camera.panX,
        frame.centerY + camera.panY,
        r * camera.zoom,
        0,
        Math.PI * 2,
      );
      ctx.strokeStyle = 'rgba(166, 139, 133, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  if (showLines) {
    for (const segment of lines) {
      const from = mapSkyPoint(segment.from.x, segment.from.y, frame.centerX, frame.centerY, camera);
      const to = mapSkyPoint(segment.to.x, segment.to.y, frame.centerX, frame.centerY, camera);
      const selected = segment.constellationId === selectedConstellationId;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = selected ? highlight : line;
      ctx.lineWidth = selected ? 2 : 1;
      ctx.stroke();
    }
  }

  const brightestSelectedId = selectedConstellationId
    ? constellationsById[selectedConstellationId]?.brightestStarId
    : undefined;
  const freeLabelIds = new Set(
    projectedStars
      .filter((item) => {
        if (ALWAYS_LABEL_STAR_IDS.has(item.star.id)) {
          return true;
        }
        if (selectedMembers.has(item.star.id)) {
          return false;
        }
        return item.star.magnitude <= FREE_LABEL_MAX_MAGNITUDE;
      })
      .sort((left, right) => {
        const leftPriority = ALWAYS_LABEL_STAR_IDS.has(left.star.id) ? 0 : 1;
        const rightPriority = ALWAYS_LABEL_STAR_IDS.has(right.star.id) ? 0 : 1;
        if (leftPriority !== rightPriority) {
          return leftPriority - rightPriority;
        }
        return left.star.magnitude - right.star.magnitude;
      })
      .slice(0, MAX_FREE_STAR_LABELS)
      .map((item) => item.star.id),
  );
  if (brightestSelectedId) {
    freeLabelIds.add(brightestSelectedId);
  }

  const mappedSelected: Array<{ x: number; y: number }> = [];
  for (const item of projectedStars) {
    const selected = selectedMembers.has(item.star.id);
    const point = mapSkyPoint(item.point.x, item.point.y, frame.centerX, frame.centerY, camera);
    if (selected) {
      mappedSelected.push(point);
    }
    const radius = starRadius(item.star.magnitude, camera.zoom) * (selected ? 1.35 : 1);
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = selected ? highlight : fog;
    ctx.fill();

    if (showLabels && freeLabelIds.has(item.star.id)) {
      ctx.fillStyle = selected ? highlight : accent;
      ctx.font = '500 11px Commissioner, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(item.star.name, point.x + 6, point.y - 4);
    }
  }

  if (showLabels && selectedConstellationId && mappedSelected.length > 0) {
    const xs = mappedSelected.map((point) => point.x);
    const ys = mappedSelected.map((point) => point.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const top = Math.min(...ys);
    const name = constellationLabel
      ?? constellationsById[selectedConstellationId]?.name
      ?? selectedConstellationId;
    ctx.fillStyle = highlight;
    ctx.font = '600 14px "Mona Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(name, cx, top - 10);
  }

  ctx.restore();

  ctx.beginPath();
  ctx.arc(frame.centerX, frame.centerY, frame.radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(87, 66, 61, 0.9)';
  ctx.lineWidth = 1;
  ctx.stroke();

  for (const { key, azimuth } of CARDINAL_AZIMUTHS) {
    const rad = screenAzimuth(azimuth, headingDegrees) * DEG_TO_RAD;
    const labelRadius = Math.max(0, frame.radius - 16);
    const x = frame.centerX + Math.sin(rad) * labelRadius;
    const y = frame.centerY - Math.cos(rad) * labelRadius;
    ctx.fillStyle = accent;
    ctx.font = '600 12px "Mona Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cardinalLabels[key], x, y);
  }
}
