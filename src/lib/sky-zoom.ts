export const SKY_ZOOM_MIN = 0.7;
export const SKY_ZOOM_MAX = 2.5;

export interface SkyCamera {
  zoom: number;
  panX: number;
  panY: number;
}

export function clampSkyZoom(zoom: number): number {
  return Math.min(SKY_ZOOM_MAX, Math.max(SKY_ZOOM_MIN, Number(zoom.toFixed(2))));
}

export function stepSkyZoom(zoom: number, deltaSteps: number): number {
  return clampSkyZoom(zoom + deltaSteps * 0.1);
}

export function clampSkyPan(
  panX: number,
  panY: number,
  zoom: number,
  horizonRadius: number,
): { panX: number; panY: number } {
  if (zoom <= 1) {
    return { panX: 0, panY: 0 };
  }
  const maxPan = horizonRadius * (zoom - 1);
  const length = Math.hypot(panX, panY);
  if (length <= maxPan || length === 0) {
    return { panX, panY };
  }
  const scale = maxPan / length;
  return { panX: panX * scale, panY: panY * scale };
}

export function mapSkyPoint(
  x: number,
  y: number,
  centerX: number,
  centerY: number,
  camera: SkyCamera,
): { x: number; y: number } {
  return {
    x: centerX + (x - centerX) * camera.zoom + camera.panX,
    y: centerY + (y - centerY) * camera.zoom + camera.panY,
  };
}

export function zoomSkyCameraToward(
  camera: SkyCamera,
  nextZoom: number,
  focusX: number,
  focusY: number,
  centerX: number,
  centerY: number,
  horizonRadius: number,
): SkyCamera {
  const zoom = clampSkyZoom(nextZoom);
  if (zoom <= 1) {
    return { zoom, panX: 0, panY: 0 };
  }

  const ratio = zoom / camera.zoom;
  const panX = focusX - centerX - (focusX - centerX - camera.panX) * ratio;
  const panY = focusY - centerY - (focusY - centerY - camera.panY) * ratio;
  const pan = clampSkyPan(panX, panY, zoom, horizonRadius);
  return { zoom, panX: pan.panX, panY: pan.panY };
}
