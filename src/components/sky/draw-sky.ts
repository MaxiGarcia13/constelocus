import { constellationsById } from '@/data/constellations'
import { DEG_TO_RAD } from '@/domain/angles'
import { screenAzimuth } from '@/domain/heading'
import type { SkyModel } from '@/domain/sky-model'

const CARDINALS: Array<{ label: string; azimuth: number }> = [
  { label: 'N', azimuth: 0 },
  { label: 'E', azimuth: 90 },
  { label: 'S', azimuth: 180 },
  { label: 'W', azimuth: 270 },
]

export type DrawSkyOptions = {
  model: SkyModel
  selectedConstellationId: string | null
  accent: string
  fog: string
  line: string
  highlight: string
  headingDegrees?: number
}

function starRadius(magnitude: number): number {
  return Math.max(0.8, 3.6 - magnitude * 0.55);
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
  }: DrawSkyOptions,
): void {
  const { frame, projectedStars, lines } = model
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
  gradient.addColorStop(0, '#12101a');
  gradient.addColorStop(0.55, '#08080e');
  gradient.addColorStop(1, '#050508');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, frame.width, frame.height);

  ctx.beginPath();
  ctx.arc(frame.centerX, frame.centerY, frame.radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232, 180, 120, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();

  for (const { label, azimuth } of CARDINALS) {
    const rad = screenAzimuth(azimuth, headingDegrees) * DEG_TO_RAD
    const labelRadius = Math.max(0, frame.radius - 16)
    const x = frame.centerX + Math.sin(rad) * labelRadius
    const y = frame.centerY - Math.cos(rad) * labelRadius
    ctx.fillStyle = accent
    ctx.font = '600 12px Outfit, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x, y)
  }

  for (const segment of lines) {
    const selected = segment.constellationId === selectedConstellationId;
    ctx.beginPath();
    ctx.moveTo(segment.from.x, segment.from.y);
    ctx.lineTo(segment.to.x, segment.to.y);
    ctx.strokeStyle = selected ? highlight : line;
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
  }

  const labelBudget = new Set<string>();
  for (const item of projectedStars) {
    const selected = selectedMembers.has(item.star.id);
    const radius = starRadius(item.star.magnitude) * (selected ? 1.35 : 1);
    ctx.beginPath();
    ctx.arc(item.point.x, item.point.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = selected ? highlight : fog;
    ctx.fill();

    const shouldLabel
      = selected
        || (item.star.magnitude <= 1.2 && labelBudget.size < 10 && !labelBudget.has(item.star.id));
    if (shouldLabel) {
      labelBudget.add(item.star.id);
      ctx.fillStyle = selected ? highlight : accent;
      ctx.font = '500 11px Outfit, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(item.star.name, item.point.x + 6, item.point.y - 4);
    }
  }

  if (selectedConstellationId) {
    const selectedStars = projectedStars.filter((item) => selectedMembers.has(item.star.id));
    if (selectedStars.length > 0) {
      const xs = selectedStars.map((item) => item.point.x);
      const ys = selectedStars.map((item) => item.point.y);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const name = constellationsById[selectedConstellationId]?.name ?? selectedConstellationId;
      ctx.fillStyle = highlight;
      ctx.font = '600 14px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(name, cx, cy - 16);
    }
  }
}
