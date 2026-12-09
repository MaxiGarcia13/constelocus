import { DEG_TO_RAD, RAD_TO_DEG, wrapDegrees } from '@/domain/angles';

export function screenAzimuth(skyAzimuthDegrees: number, headingDegrees: number): number {
  return wrapDegrees(skyAzimuthDegrees - headingDegrees);
}

export function smoothHeadingDegrees(
  previousDegrees: number | null,
  nextDegrees: number,
  alpha = 0.25,
): number {
  if (previousDegrees === null) {
    return wrapDegrees(nextDegrees);
  }

  const prevRad = previousDegrees * DEG_TO_RAD;
  const nextRad = nextDegrees * DEG_TO_RAD;
  const x = (1 - alpha) * Math.cos(prevRad) + alpha * Math.cos(nextRad);
  const y = (1 - alpha) * Math.sin(prevRad) + alpha * Math.sin(nextRad);
  return wrapDegrees(Math.atan2(y, x) * RAD_TO_DEG);
}

interface OrientationLike {
  absolute?: boolean;
  alpha?: number | null;
  webkitCompassHeading?: number;
}

export function headingFromOrientationEvent(event: OrientationLike): number | null {
  if (typeof event.webkitCompassHeading === 'number' && !Number.isNaN(event.webkitCompassHeading)) {
    return wrapDegrees(event.webkitCompassHeading);
  }

  if (typeof event.alpha !== 'number' || Number.isNaN(event.alpha)) {
    return null;
  }

  // Common web mapping: alpha 0 ≈ north when absolute; convert to compass heading.
  return wrapDegrees(360 - event.alpha);
}

export function canUseDeviceOrientation(): boolean {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
}
