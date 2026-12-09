import { DEG_TO_RAD, HOURS_TO_DEG, RAD_TO_DEG, wrapDegrees, wrapHours } from '@/domain/angles';

export interface Observer {
  latitudeDegrees: number;
  longitudeDegrees: number;
}

export interface HorizontalCoords {
  altitudeDegrees: number;
  azimuthDegrees: number;
}

export function julianDate(date: Date): number {
  return date.getTime() / 86_400_000 + 2440587.5;
}

export function greenwichMeanSiderealTimeHours(date: Date): number {
  const jd = julianDate(date);
  const t = (jd - 2451545.0) / 36525;
  const gmstDegrees
    = 280.46061837
      + 360.98564736629 * (jd - 2451545.0)
      + 0.000387933 * t * t
      - (t * t * t) / 38710000;
  return wrapHours(wrapDegrees(gmstDegrees) / HOURS_TO_DEG);
}

export function localSiderealTimeHours(date: Date, longitudeDegrees: number): number {
  return wrapHours(greenwichMeanSiderealTimeHours(date) + longitudeDegrees / HOURS_TO_DEG);
}

export function equatorialToHorizontal(
  raHours: number,
  decDegrees: number,
  observer: Observer,
  date: Date,
): HorizontalCoords {
  const lstHours = localSiderealTimeHours(date, observer.longitudeDegrees);
  const hourAngleHours = wrapHours(lstHours - raHours);
  const hourAngleRad = hourAngleHours * HOURS_TO_DEG * DEG_TO_RAD;
  const decRad = decDegrees * DEG_TO_RAD;
  const latRad = observer.latitudeDegrees * DEG_TO_RAD;

  const sinAlt
    = Math.sin(decRad) * Math.sin(latRad)
      + Math.cos(decRad) * Math.cos(latRad) * Math.cos(hourAngleRad);
  const altitudeDegrees = Math.asin(Math.min(1, Math.max(-1, sinAlt))) * RAD_TO_DEG;

  const cosAlt = Math.cos(altitudeDegrees * DEG_TO_RAD);
  const cosAz
    = (Math.sin(decRad) - Math.sin(latRad) * Math.sin(altitudeDegrees * DEG_TO_RAD))
      / (Math.cos(latRad) * cosAlt);
  const sinAz = (-Math.cos(decRad) * Math.sin(hourAngleRad)) / cosAlt;
  const azimuthDegrees = wrapDegrees(Math.atan2(sinAz, cosAz) * RAD_TO_DEG);

  return { altitudeDegrees, azimuthDegrees };
}

export function altitudeAt(
  raHours: number,
  decDegrees: number,
  observer: Observer,
  date: Date,
): number {
  return equatorialToHorizontal(raHours, decDegrees, observer, date).altitudeDegrees;
}
