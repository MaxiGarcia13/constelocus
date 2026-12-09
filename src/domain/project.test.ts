import { describe, expect, it } from 'vitest';
import {
  createProjectionFrame,
  isNearCenter,
  isNearRim,
  projectHorizontal,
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
});
