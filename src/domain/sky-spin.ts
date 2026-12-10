import { DEG_TO_RAD } from '@/domain/angles';

export const SPIN_MINUTES_PER_RADIUS = 60;

export function dragToSpinMinutes(
  dragPixels: number,
  horizonRadius: number,
  headingDegrees = 0,
): number {
  if (horizonRadius <= 0) {
    return 0;
  }
  // Stars drift from east to west; flip when the heading puts east on the left of the map.
  const eastOnRight = Math.cos(headingDegrees * DEG_TO_RAD) >= 0;
  const direction = eastOnRight
    ? -1
    : 1;
  return direction * (dragPixels / horizonRadius) * SPIN_MINUTES_PER_RADIUS;
}
