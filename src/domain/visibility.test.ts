import { describe, expect, it } from 'vitest';
import { classifyAltitude, RISING_SOON_FLOOR_DEGREES } from '@/domain/visibility';

describe('classifyAltitude', () => {
  it('marks positive altitudes as visible', () => {
    expect(classifyAltitude(12, true)).toBe('visible');
    expect(classifyAltitude(0.1, false)).toBe('visible');
  });

  it('marks near-horizon rising targets as rising-soon', () => {
    expect(classifyAltitude(-4, true)).toBe('rising-soon');
    expect(classifyAltitude(RISING_SOON_FLOOR_DEGREES, true)).toBe('rising-soon');
  });

  it('marks deep or non-rising targets as below-horizon', () => {
    expect(classifyAltitude(-4, false)).toBe('below-horizon');
    expect(classifyAltitude(-20, true)).toBe('below-horizon');
  });
});
