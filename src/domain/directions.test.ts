import { describe, expect, it } from 'vitest';
import {
  cardinalFromAzimuth,
  elevationPhrase,
  visibilityLabel,
  whereToLook,
} from '@/domain/directions';

describe('directions', () => {
  it('maps azimuth buckets to cardinals', () => {
    expect(cardinalFromAzimuth(0)).toBe('North');
    expect(cardinalFromAzimuth(90)).toBe('East');
    expect(cardinalFromAzimuth(180)).toBe('South');
    expect(cardinalFromAzimuth(270)).toBe('West');
    expect(cardinalFromAzimuth(45)).toBe('Northeast');
  });

  it('builds plain-language where-to-look copy', () => {
    expect(whereToLook({ altitudeDegrees: 45, azimuthDegrees: 135 })).toBe(
      'Look Southeast, about halfway up the sky',
    );
    expect(whereToLook({ altitudeDegrees: -5, azimuthDegrees: 90 })).toBe(
      'Currently below the horizon from your location',
    );
  });

  it('phrases elevation by altitude bands', () => {
    expect(elevationPhrase(5)).toBe('near the horizon');
    expect(elevationPhrase(80)).toBe('nearly overhead');
  });

  it('labels visibility status', () => {
    expect(visibilityLabel('visible')).toBe('Visible now');
    expect(visibilityLabel('rising-soon')).toBe('Rising soon');
    expect(visibilityLabel('below-horizon')).toBe('Below the horizon');
  });
});
