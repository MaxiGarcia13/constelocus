import type { SkyModel } from '@/domain/sky-model';
import type { SkyCamera } from '@/lib/sky-zoom';
import { drawConstellationLines, drawStarDots } from '@/components/sky/draw-sky-objects';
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
const BELOW_HORIZON_ALPHA = 0.35;
const GROUND_FILL = 'rgba(12, 7, 6, 0.55)';
const RIM_STROKE = 'rgba(87, 66, 61, 0.9)';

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

interface Circle {
  x: number;
  y: number;
  radius: number;
}

function circlePath(ctx: CanvasRenderingContext2D, { x, y, radius }: Circle): void {
  ctx.moveTo(x + radius, y);
  ctx.arc(x, y, radius, 0, Math.PI * 2);
}

function freeStarLabelIds(
  model: SkyModel,
  selectedMembers: Set<string>,
  brightestSelectedId: string | undefined,
): Set<string> {
  const ids = new Set(
    model.projectedStars
      .filter((item) => {
        if (item.altitudeDegrees < 0) {
          return false;
        }
        if (ALWAYS_LABEL_STAR_IDS.has(item.star.id)) {
          return true;
        }
        if (selectedMembers.has(item.star.id)) {
          return false;
        }
        return item.star.magnitude <= FREE_LABEL_MAX_MAGNITUDE;
      })
      .sort((left, right) => {
        const leftPriority = ALWAYS_LABEL_STAR_IDS.has(left.star.id)
          ? 0
          : 1;
        const rightPriority = ALWAYS_LABEL_STAR_IDS.has(right.star.id)
          ? 0
          : 1;
        if (leftPriority !== rightPriority) {
          return leftPriority - rightPriority;
        }
        return left.star.magnitude - right.star.magnitude;
      })
      .slice(0, MAX_FREE_STAR_LABELS)
      .map((item) => item.star.id),
  );
  if (brightestSelectedId) {
    ids.add(brightestSelectedId);
  }
  return ids;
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
  const { frame, projectedStars } = model;
  const selectedMembers = new Set(
    selectedConstellationId
      ? (constellationsById[selectedConstellationId]?.memberStarIds ?? [])
      : [],
  );
  const objectStyle = { fog, line, highlight };
  const viewport: Circle = { x: frame.centerX, y: frame.centerY, radius: frame.radius };
  const horizon: Circle = {
    x: frame.centerX + camera.panX,
    y: frame.centerY + camera.panY,
    radius: frame.radius * camera.zoom,
  };
  const showsBelowHorizon = horizon.radius < viewport.radius;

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
  circlePath(ctx, viewport);
  ctx.clip();

  if (showsBelowHorizon) {
    ctx.beginPath();
    circlePath(ctx, viewport);
    circlePath(ctx, horizon);
    ctx.fillStyle = GROUND_FILL;
    ctx.fill('evenodd');
  }

  if (showAltGrid) {
    for (const altitude of ALT_GRID_DEGREES) {
      const zenithDistance = 90 - altitude;
      const r = frame.radius * Math.tan((zenithDistance / 2) * DEG_TO_RAD);
      if (r <= 0 || r >= frame.radius) {
        continue;
      }
      ctx.beginPath();
      ctx.arc(horizon.x, horizon.y, r * camera.zoom, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(166, 139, 133, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.beginPath();
  circlePath(ctx, horizon);
  ctx.clip();
  if (showLines) {
    drawConstellationLines(ctx, model, camera, selectedConstellationId, objectStyle);
  }
  drawStarDots(ctx, model, camera, selectedMembers, objectStyle);
  ctx.restore();

  if (showsBelowHorizon) {
    ctx.save();
    ctx.beginPath();
    circlePath(ctx, viewport);
    circlePath(ctx, horizon);
    ctx.clip('evenodd');
    ctx.globalAlpha = BELOW_HORIZON_ALPHA;
    if (showLines) {
      drawConstellationLines(ctx, model, camera, selectedConstellationId, objectStyle);
    }
    drawStarDots(ctx, model, camera, selectedMembers, objectStyle);
    ctx.restore();
  }

  const brightestSelectedId = selectedConstellationId
    ? constellationsById[selectedConstellationId]?.brightestStarId
    : undefined;
  const labelIds = freeStarLabelIds(model, selectedMembers, brightestSelectedId);

  const mappedSelected: Array<{ x: number; y: number }> = [];
  for (const item of projectedStars) {
    const selected = selectedMembers.has(item.star.id);
    const point = mapSkyPoint(item.point.x, item.point.y, frame.centerX, frame.centerY, camera);
    if (selected) {
      mappedSelected.push(point);
    }
    if (showLabels && labelIds.has(item.star.id) && item.altitudeDegrees >= 0) {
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
  circlePath(ctx, viewport);
  ctx.strokeStyle = RIM_STROKE;
  ctx.lineWidth = 1;
  ctx.stroke();

  if (showsBelowHorizon) {
    ctx.beginPath();
    circlePath(ctx, horizon);
    ctx.strokeStyle = RIM_STROKE;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const labelRadius = Math.max(0, Math.min(viewport.radius, horizon.radius) - 16);
  for (const { key, azimuth } of CARDINAL_AZIMUTHS) {
    const rad = screenAzimuth(azimuth, headingDegrees) * DEG_TO_RAD;
    const x = frame.centerX + Math.sin(rad) * labelRadius;
    const y = frame.centerY - Math.cos(rad) * labelRadius;
    ctx.fillStyle = accent;
    ctx.font = '600 12px "Mona Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cardinalLabels[key], x, y);
  }
}
