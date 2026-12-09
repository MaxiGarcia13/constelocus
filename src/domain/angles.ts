export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;
export const HOURS_TO_DEG = 15;

export function wrapDegrees(degrees: number): number {
  const wrapped = degrees % 360;
  return wrapped < 0
    ? wrapped + 360
    : wrapped;
}

export function wrapHours(hours: number): number {
  const wrapped = hours % 24;
  return wrapped < 0
    ? wrapped + 24
    : wrapped;
}
