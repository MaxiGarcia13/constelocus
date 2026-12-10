import type { SkyModel } from '@/domain/sky-model';
import type { SkyCamera } from '@/lib/sky-zoom';
import { mapSkyPoint } from '@/lib/sky-zoom';

interface SkyObjectStyle {
  fog: string;
  line: string;
  highlight: string;
}

function starRadius(magnitude: number, zoom: number): number {
  return Math.max(0.8, 3.6 - magnitude * 0.55) * Math.sqrt(zoom);
}

export function drawConstellationLines(
  ctx: CanvasRenderingContext2D,
  model: SkyModel,
  camera: SkyCamera,
  selectedConstellationId: string | null,
  { line, highlight }: SkyObjectStyle,
): void {
  const { frame, lines } = model;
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

export function drawStarDots(
  ctx: CanvasRenderingContext2D,
  model: SkyModel,
  camera: SkyCamera,
  selectedMembers: Set<string>,
  { fog, highlight }: SkyObjectStyle,
): void {
  const { frame, projectedStars } = model;
  for (const item of projectedStars) {
    const selected = selectedMembers.has(item.star.id);
    const point = mapSkyPoint(item.point.x, item.point.y, frame.centerX, frame.centerY, camera);
    const radius = starRadius(item.star.magnitude, camera.zoom) * (selected ? 1.35 : 1);
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = selected ? highlight : fog;
    ctx.fill();
  }
}
