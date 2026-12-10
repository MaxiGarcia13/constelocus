import { describe, expect, it } from 'vitest';
import { dragToSpinMinutes, SPIN_MINUTES_PER_RADIUS } from '@/domain/sky-spin';

describe('dragToSpinMinutes', () => {
  it('advances time when dragging toward the west edge with north up', () => {
    expect(dragToSpinMinutes(-100, 100)).toBeCloseTo(SPIN_MINUTES_PER_RADIUS);
  });

  it('rewinds time when dragging toward the east edge with north up', () => {
    expect(dragToSpinMinutes(50, 100)).toBeCloseTo(-SPIN_MINUTES_PER_RADIUS / 2);
  });

  it('flips direction when facing south puts east on the left', () => {
    expect(dragToSpinMinutes(-100, 100, 180)).toBeCloseTo(-SPIN_MINUTES_PER_RADIUS);
  });

  it('ignores drags before the horizon is measured', () => {
    expect(dragToSpinMinutes(40, 0)).toBe(0);
  });
});
