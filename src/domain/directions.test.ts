import { describe, expect, it } from 'vitest';
import {
  cardinalKeyFromAzimuth,
  elevationKey,
  visibilityLabelKey,
  whereToLookSpec,
} from '@/domain/directions';

describe('directions', () => {
  it('maps azimuth buckets to cardinal keys', () => {
    expect(cardinalKeyFromAzimuth(0)).toBe('north');
    expect(cardinalKeyFromAzimuth(90)).toBe('east');
    expect(cardinalKeyFromAzimuth(180)).toBe('south');
    expect(cardinalKeyFromAzimuth(270)).toBe('west');
    expect(cardinalKeyFromAzimuth(45)).toBe('northeast');
  });

  it('builds where-to-look specs', () => {
    expect(whereToLookSpec({ altitudeDegrees: 45, azimuthDegrees: 135 })).toEqual({
      kind: 'look',
      cardinal: 'southeast',
      elevation: 'halfway',
    });
    expect(whereToLookSpec({ altitudeDegrees: -5, azimuthDegrees: 90 })).toEqual({
      kind: 'below-horizon',
    });
  });

  it('maps elevation by altitude bands', () => {
    expect(elevationKey(5)).toBe('nearHorizon');
    expect(elevationKey(80)).toBe('overhead');
  });

  it('maps visibility status keys', () => {
    expect(visibilityLabelKey('visible')).toBe('visible');
    expect(visibilityLabelKey('rising-soon')).toBe('risingSoon');
    expect(visibilityLabelKey('below-horizon')).toBe('belowHorizon');
  });
});
