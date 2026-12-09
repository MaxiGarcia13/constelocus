import type { HorizontalCoords } from '@/domain/observe';
import { DEG_TO_RAD } from '@/domain/angles';

export interface Point2D {
  x: number;
  y: number;
}

export interface ProjectionFrame {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  radius: number;
}

const CARDINAL_EDGE_PAD = 28

export function createProjectionFrame(width: number, height: number): ProjectionFrame {
  // Leave room so N/E/S/W labels drawn outside the horizon stay on-canvas.
  const radius = Math.max(40, Math.min(width, height) / 2 - CARDINAL_EDGE_PAD);
  return {
    width,
    height,
    centerX: width / 2,
    centerY: height / 2,
    radius,
  };
}

export function projectHorizontal(
  coords: HorizontalCoords,
  frame: ProjectionFrame,
): Point2D | null {
  if (coords.altitudeDegrees < 0) {
    return null;
  }

  const zenithDistance = 90 - coords.altitudeDegrees;
  const r = frame.radius * Math.tan((zenithDistance / 2) * DEG_TO_RAD);
  const azimuthRad = coords.azimuthDegrees * DEG_TO_RAD;

  return {
    x: frame.centerX + r * Math.sin(azimuthRad),
    y: frame.centerY - r * Math.cos(azimuthRad),
  };
}

export function isNearCenter(point: Point2D, frame: ProjectionFrame, maxFraction = 0.15): boolean {
  const dx = point.x - frame.centerX;
  const dy = point.y - frame.centerY;
  return Math.hypot(dx, dy) <= frame.radius * maxFraction;
}

export function isNearRim(point: Point2D, frame: ProjectionFrame, minFraction = 0.85): boolean {
  const dx = point.x - frame.centerX;
  const dy = point.y - frame.centerY;
  return Math.hypot(dx, dy) >= frame.radius * minFraction;
}
