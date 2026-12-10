import type { HorizontalCoords } from '@/domain/observe';
import { DEG_TO_RAD } from '@/domain/angles';
import { screenAzimuth } from '@/domain/heading';

export interface Point2D {
  x: number;
  y: number;
}

export interface ProjectionInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ProjectionFrame {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  radius: number;
}

export const EMPTY_INSETS: ProjectionInsets = { top: 0, right: 0, bottom: 0, left: 0 };

export const CARDINAL_EDGE_PAD = 28;

export function createProjectionFrame(
  width: number,
  height: number,
  insets: ProjectionInsets = EMPTY_INSETS,
): ProjectionFrame {
  const innerWidth = Math.max(1, width - insets.left - insets.right);
  const innerHeight = Math.max(1, height - insets.top - insets.bottom);
  const centerX = insets.left + innerWidth / 2;
  const centerY = insets.top + innerHeight / 2;
  const radius = Math.max(36, Math.min(innerWidth, innerHeight) / 2 - CARDINAL_EDGE_PAD);

  return {
    width,
    height,
    centerX,
    centerY,
    radius,
  };
}

// Stereographic radius at 0.7x zoom reaches about -20°; keep headroom for stars near the viewport edge.
export const BELOW_HORIZON_MIN_ALTITUDE = -30;

export function minVisibleAltitude(zoom: number): number {
  return zoom < 1
    ? BELOW_HORIZON_MIN_ALTITUDE
    : 0;
}

export function projectHorizontal(
  coords: HorizontalCoords,
  frame: ProjectionFrame,
  headingDegrees = 0,
  minAltitudeDegrees = 0,
): Point2D | null {
  if (coords.altitudeDegrees < minAltitudeDegrees) {
    return null;
  }

  const zenithDistance = 90 - coords.altitudeDegrees;
  const r = frame.radius * Math.tan((zenithDistance / 2) * DEG_TO_RAD);
  const azimuthRad = screenAzimuth(coords.azimuthDegrees, headingDegrees) * DEG_TO_RAD;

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

export function skyInsetsForViewport(width: number, height: number): ProjectionInsets {
  // Match the lg sidebar breakpoint so tablets keep a clear sky + bottom sheet.
  const desktop = width >= 1024;
  if (desktop) {
    return {
      top: 80,
      right: Math.min(440, Math.max(280, width * 0.34)),
      bottom: 160,
      left: 28,
    };
  }

  return {
    top: 96,
    right: 16,
    bottom: Math.min(200, Math.max(148, height * 0.26)),
    left: 16,
  };
}
