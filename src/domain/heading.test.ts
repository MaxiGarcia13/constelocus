import { describe, expect, it } from 'vitest';
import {
  headingFromOrientationEvent,
  screenAzimuth,
  smoothHeadingDegrees,
} from '@/domain/heading';

describe('screenAzimuth', () => {
  it('puts the facing direction at the top of the chart', () => {
    expect(screenAzimuth(120, 120)).toBe(0);
    expect(screenAzimuth(210, 120)).toBe(90);
  });
});

describe('smoothHeadingDegrees', () => {
  it('returns the first sample unchanged', () => {
    expect(smoothHeadingDegrees(null, 350)).toBe(350);
  });

  it('blends across the 0° wrap', () => {
    const smoothed = smoothHeadingDegrees(350, 10, 0.5);
    expect(Math.min(smoothed, 360 - smoothed)).toBeLessThan(15);
  });
});

describe('headingFromOrientationEvent', () => {
  it('prefers webkitCompassHeading when present', () => {
    expect(headingFromOrientationEvent({ alpha: 40, webkitCompassHeading: 123 })).toBe(123);
  });

  it('maps absolute alpha to compass heading', () => {
    expect(headingFromOrientationEvent({ absolute: true, alpha: 90 })).toBe(270);
  });
});
