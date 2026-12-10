import type { RefObject } from 'react';
import type { SkyCamera } from '@/lib/sky-zoom';
import { useEffect, useRef } from 'react';
import { clampSkyPan, clampSkyZoom, zoomSkyCameraToward } from '@/lib/sky-zoom';

interface UseSkyCameraGesturesOptions {
  targetRef: RefObject<HTMLElement | null>;
  camera: SkyCamera;
  horizonRadiusRef: RefObject<number>;
  onCameraChange: (camera: SkyCamera) => void;
  onTap?: (point: { x: number; y: number }) => void;
  onSpin?: (dragPixels: number) => void;
}

const TAP_MOVE_THRESHOLD_PX = 8;

function touchDistance(a: Touch, b: Touch): number {
  const dx = a.clientX - b.clientX;
  const dy = a.clientY - b.clientY;
  return Math.hypot(dx, dy);
}

function touchMidpoint(a: Touch, b: Touch): { x: number; y: number } {
  return {
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
  };
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && Boolean(target.closest('button, input, a, [role="button"]'));
}

export function useSkyCameraGestures({
  targetRef,
  camera,
  horizonRadiusRef,
  onCameraChange,
  onTap,
  onSpin,
}: UseSkyCameraGesturesOptions): void {
  const cameraRef = useRef(camera);
  const onCameraChangeRef = useRef(onCameraChange);
  const onTapRef = useRef(onTap);
  const onSpinRef = useRef(onSpin);
  cameraRef.current = camera;
  onCameraChangeRef.current = onCameraChange;
  onTapRef.current = onTap;
  onSpinRef.current = onSpin;

  useEffect(() => {
    const element = targetRef.current;
    if (!(element instanceof HTMLElement)) {
      return;
    }
    const target = element;

    let pinchStartDistance = 0;
    let pinchStartCamera: SkyCamera = { zoom: 1, panX: 0, panY: 0 };
    let pinchStartFocus = { x: 0, y: 0 };
    let pinchActive = false;
    let panning = false;
    let spinning = false;
    let panPointerId: number | null = null;
    let lastClientX = 0;
    let lastClientY = 0;
    let tapPointerId: number | null = null;
    let tapStartX = 0;
    let tapStartY = 0;
    let tapMoved = false;

    function localPoint(clientX: number, clientY: number): { x: number; y: number } {
      const rect = target.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    }

    function skyCenter(): { x: number; y: number } {
      const rect = target.getBoundingClientRect();
      return { x: rect.width / 2, y: rect.height / 2 };
    }

    function publish(next: SkyCamera) {
      const radius = horizonRadiusRef.current || 1;
      const pan = clampSkyPan(next.panX, next.panY, next.zoom, radius);
      onCameraChangeRef.current({
        zoom: clampSkyZoom(next.zoom),
        panX: pan.panX,
        panY: pan.panY,
      });
    }

    function onWheel(event: WheelEvent) {
      if (isInteractiveTarget(event.target)) {
        return;
      }
      event.preventDefault();
      const horizontalSwipe = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (horizontalSwipe) {
        if (cameraRef.current.zoom <= 1) {
          onSpinRef.current?.(-event.deltaX);
        }
        return;
      }
      const factor = Math.exp(-event.deltaY * 0.0015);
      const nextZoom = clampSkyZoom(cameraRef.current.zoom * factor);
      const focus = localPoint(event.clientX, event.clientY);
      const center = skyCenter();
      publish(zoomSkyCameraToward(
        cameraRef.current,
        nextZoom,
        focus.x,
        focus.y,
        center.x,
        center.y,
        horizonRadiusRef.current || 1,
      ));
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      if (isInteractiveTarget(event.target)) {
        return;
      }
      tapPointerId = event.pointerId;
      tapStartX = event.clientX;
      tapStartY = event.clientY;
      tapMoved = false;
      // Mode is fixed at pointer down so zooming mid-drag never turns a pan into a time change.
      spinning = cameraRef.current.zoom <= 1;
      panning = !spinning;
      panPointerId = event.pointerId;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      target.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerId === tapPointerId) {
        const moved = Math.hypot(event.clientX - tapStartX, event.clientY - tapStartY);
        if (moved > TAP_MOVE_THRESHOLD_PX) {
          tapMoved = true;
        }
      }
      if (event.pointerId !== panPointerId || (!panning && !spinning)) {
        return;
      }
      event.preventDefault();
      const dx = event.clientX - lastClientX;
      const dy = event.clientY - lastClientY;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      if (spinning) {
        if (tapMoved) {
          onSpinRef.current?.(dx);
        }
        return;
      }
      publish({
        zoom: cameraRef.current.zoom,
        panX: cameraRef.current.panX + dx,
        panY: cameraRef.current.panY + dy,
      });
    }

    function endPan(event: PointerEvent) {
      if (event.pointerId !== panPointerId) {
        return;
      }
      panning = false;
      spinning = false;
      panPointerId = null;
      if (target.hasPointerCapture(event.pointerId)) {
        target.releasePointerCapture(event.pointerId);
      }
    }

    function onPointerUp(event: PointerEvent) {
      endPan(event);
      if (event.pointerId !== tapPointerId) {
        return;
      }
      const shouldTap = !tapMoved && !pinchActive;
      const point = localPoint(event.clientX, event.clientY);
      tapPointerId = null;
      tapMoved = false;
      if (shouldTap) {
        onTapRef.current?.(point);
      }
    }

    function onPointerCancel(event: PointerEvent) {
      endPan(event);
      if (event.pointerId === tapPointerId) {
        tapPointerId = null;
        tapMoved = false;
      }
    }

    function onTouchStart(event: TouchEvent) {
      if (event.touches.length !== 2) {
        return;
      }
      panning = false;
      spinning = false;
      panPointerId = null;
      tapPointerId = null;
      tapMoved = true;
      pinchActive = true;
      pinchStartDistance = touchDistance(event.touches[0], event.touches[1]);
      pinchStartCamera = { ...cameraRef.current };
      const mid = touchMidpoint(event.touches[0], event.touches[1]);
      pinchStartFocus = localPoint(mid.x, mid.y);
    }

    function onTouchMove(event: TouchEvent) {
      if (event.touches.length !== 2 || pinchStartDistance <= 0) {
        return;
      }
      event.preventDefault();
      const distance = touchDistance(event.touches[0], event.touches[1]);
      const nextZoom = clampSkyZoom(pinchStartCamera.zoom * (distance / pinchStartDistance));
      const mid = touchMidpoint(event.touches[0], event.touches[1]);
      const focus = localPoint(mid.x, mid.y);
      const center = skyCenter();
      const afterZoom = zoomSkyCameraToward(
        pinchStartCamera,
        nextZoom,
        pinchStartFocus.x,
        pinchStartFocus.y,
        center.x,
        center.y,
        horizonRadiusRef.current || 1,
      );
      publish({
        zoom: afterZoom.zoom,
        panX: afterZoom.panX + (focus.x - pinchStartFocus.x),
        panY: afterZoom.panY + (focus.y - pinchStartFocus.y),
      });
    }

    function onTouchEnd(event: TouchEvent) {
      if (event.touches.length < 2) {
        pinchStartDistance = 0;
        pinchActive = false;
      }
    }

    target.addEventListener('wheel', onWheel, { passive: false });
    target.addEventListener('pointerdown', onPointerDown);
    target.addEventListener('pointermove', onPointerMove);
    target.addEventListener('pointerup', onPointerUp);
    target.addEventListener('pointercancel', onPointerCancel);
    target.addEventListener('touchstart', onTouchStart, { passive: true });
    target.addEventListener('touchmove', onTouchMove, { passive: false });
    target.addEventListener('touchend', onTouchEnd);
    target.addEventListener('touchcancel', onTouchEnd);

    return () => {
      target.removeEventListener('wheel', onWheel);
      target.removeEventListener('pointerdown', onPointerDown);
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerup', onPointerUp);
      target.removeEventListener('pointercancel', onPointerCancel);
      target.removeEventListener('touchstart', onTouchStart);
      target.removeEventListener('touchmove', onTouchMove);
      target.removeEventListener('touchend', onTouchEnd);
      target.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [horizonRadiusRef, targetRef]);
}
