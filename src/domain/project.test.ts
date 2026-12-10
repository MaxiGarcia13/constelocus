import { describe, expect, it } from 'vitest';
import {
  BELOW_HORIZON_MIN_ALTITUDE,
  createProjectionFrame,
  isNearCenter,
  isNearRim,
  minVisibleAltitude,
  projectHorizontal,
  skyInsetsForViewport,
} from '@/domain/project';

describe('projectHorizontal', () => {
  const frame = createProjectionFrame(800, 800);

  it('maps zenith near the center', () => {
    const point = projectHorizontal({ altitudeDegrees: 90, azimuthDegrees: 0 }, frame);
    expect(point).not.toBeNull();
    expect(isNearCenter(point!, frame)).toBe(true);
  });

  it('maps horizon near the rim', () => {
    const point = projectHorizontal({ altitudeDegrees: 0.5, azimuthDegrees: 90 }, frame);
    expect(point).not.toBeNull();
    expect(isNearRim(point!, frame)).toBe(true);
  });

  it('returns null below the horizon', () => {
    expect(projectHorizontal({ altitudeDegrees: -1, azimuthDegrees: 0 }, frame)).toBeNull();
  });

  it('places below-horizon stars outside the rim when a lower altitude is allowed', () => {
    const point = projectHorizontal({ altitudeDegrees: -10, azimuthDegrees: 180 }, frame, 0, -30)!;
    expect(point).not.toBeNull();
    expect(Math.hypot(point.x - frame.centerX, point.y - frame.centerY)).toBeGreaterThan(frame.radius);
  });

  it('rotates so the facing azimuth sits at the top when a heading is applied', () => {
    const point = projectHorizontal({ altitudeDegrees: 20, azimuthDegrees: 120 }, frame, 120)!;
    expect(point.x).toBeCloseTo(frame.centerX, 0);
    expect(point.y).toBeLessThan(frame.centerY);
  });
});

describe('minVisibleAltitude', () => {
  it('reveals below-horizon sky only when zoomed out past 1x', () => {
    expect(minVisibleAltitude(1)).toBe(0);
    expect(minVisibleAltitude(1.5)).toBe(0);
    expect(minVisibleAltitude(0.7)).toBe(BELOW_HORIZON_MIN_ALTITUDE);
  });
});

describe('createProjectionFrame insets', () => {
  it('keeps the horizon circle inside the padded content box', () => {
    const insets = {
      top: 80,
      right: 400,
      bottom: 160,
      left: 24,
    };
    const frame = createProjectionFrame(1200, 800, insets);
    expect(frame.centerY - frame.radius).toBeGreaterThanOrEqual(insets.top);
    expect(frame.centerY + frame.radius).toBeLessThanOrEqual(800 - insets.bottom);
    expect(frame.centerX + frame.radius).toBeLessThanOrEqual(1200 - insets.right);
  });
});

describe('skyInsetsForViewport', () => {
  it('uses a bottom inset on narrow screens for the mobile sheet', () => {
    const insets = skyInsetsForViewport(390, 844);
    expect(insets.bottom).toBeGreaterThan(120);
    expect(insets.right).toBeLessThan(40);
  });

  it('reserves the desktop sidebar on wide screens', () => {
    const insets = skyInsetsForViewport(1280, 800);
    expect(insets.right).toBeGreaterThan(250);
  });

  it('keeps tablet widths on the mobile inset path', () => {
    const insets = skyInsetsForViewport(834, 1112);
    expect(insets.right).toBeLessThan(40);
    expect(insets.bottom).toBeGreaterThan(120);
  });
});
