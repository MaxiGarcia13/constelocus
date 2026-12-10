import { DEG_TO_RAD } from '@/domain/angles';
import { screenAzimuth } from '@/domain/heading';

const CARDINAL_AZIMUTHS = [
  { key: 'n', azimuth: 0, major: true },
  { key: 'ne', azimuth: 45, major: false },
  { key: 'e', azimuth: 90, major: true },
  { key: 'se', azimuth: 135, major: false },
  { key: 's', azimuth: 180, major: true },
  { key: 'sw', azimuth: 225, major: false },
  { key: 'w', azimuth: 270, major: true },
  { key: 'nw', azimuth: 315, major: false },
] as const;

export type CardinalLabels = Record<(typeof CARDINAL_AZIMUTHS)[number]['key'], string>;

const BEZEL_GAP = 5;
const MAJOR_LABEL_OFFSET = 17;
const MINOR_LABEL_OFFSET = 15;

const RIM_OUTER = 'rgba(222, 192, 185, 0.55)';
const RIM_INNER = 'rgba(166, 139, 133, 0.35)';
const RIM_DASHED = 'rgba(166, 139, 133, 0.55)';
const TICK_CARDINAL = '#ffb4a4';
const TICK_MAJOR = 'rgba(222, 192, 185, 0.55)';
const TICK_MINOR = 'rgba(166, 139, 133, 0.25)';
const LABEL_MAJOR = '#ffb4a4';
const LABEL_MINOR = '#a68b85';

interface Circle {
  x: number;
  y: number;
  radius: number;
}

function circlePath(ctx: CanvasRenderingContext2D, { x, y, radius }: Circle): void {
  ctx.moveTo(x + radius, y);
  ctx.arc(x, y, radius, 0, Math.PI * 2);
}

function strokeDegreeTicks(
  ctx: CanvasRenderingContext2D,
  viewport: Circle,
  headingDegrees: number,
): void {
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = screenAzimuth(deg, headingDegrees) * DEG_TO_RAD;
    const isCardinal = deg % 90 === 0;
    const isMajor = deg % 45 === 0;
    const isMid = deg % 15 === 0;
    let tickLen = 2.5;
    if (isCardinal) {
      tickLen = 8;
    } else if (isMajor) {
      tickLen = 6;
    } else if (isMid) {
      tickLen = 4;
    }
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    let stroke = TICK_MINOR;
    if (isCardinal) {
      stroke = TICK_CARDINAL;
    } else if (isMajor) {
      stroke = TICK_MAJOR;
    }

    ctx.beginPath();
    ctx.moveTo(
      viewport.x + sin * viewport.radius,
      viewport.y - cos * viewport.radius,
    );
    ctx.lineTo(
      viewport.x + sin * (viewport.radius + tickLen),
      viewport.y - cos * (viewport.radius + tickLen),
    );
    ctx.strokeStyle = stroke;
    ctx.lineWidth = isCardinal
      ? 1.75
      : 1;
    ctx.lineCap = 'butt';
    ctx.stroke();
  }
}

export function strokeSkyRims(
  ctx: CanvasRenderingContext2D,
  viewport: Circle,
  horizon: Circle | null,
  headingDegrees: number,
): void {
  strokeDegreeTicks(ctx, viewport, headingDegrees);

  ctx.beginPath();
  circlePath(ctx, viewport);
  ctx.strokeStyle = RIM_OUTER;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  if (viewport.radius > BEZEL_GAP + 2) {
    ctx.beginPath();
    ctx.arc(viewport.x, viewport.y, viewport.radius - BEZEL_GAP, 0, Math.PI * 2);
    ctx.strokeStyle = RIM_INNER;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (horizon && horizon.radius < viewport.radius) {
    ctx.beginPath();
    circlePath(ctx, horizon);
    ctx.strokeStyle = RIM_DASHED;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawCardinalLabels(
  ctx: CanvasRenderingContext2D,
  viewport: Circle,
  headingDegrees: number,
  labels: CardinalLabels,
): void {
  for (const { key, azimuth, major } of CARDINAL_AZIMUTHS) {
    const rad = screenAzimuth(azimuth, headingDegrees) * DEG_TO_RAD;
    const offset = major
      ? MAJOR_LABEL_OFFSET
      : MINOR_LABEL_OFFSET;
    const labelRadius = viewport.radius + offset;

    ctx.fillStyle = major
      ? LABEL_MAJOR
      : LABEL_MINOR;
    ctx.font = major
      ? '700 12px "Mona Sans", sans-serif'
      : '500 9px "Red Hat Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      labels[key],
      viewport.x + Math.sin(rad) * labelRadius,
      viewport.y - Math.cos(rad) * labelRadius,
    );
  }
}
