import { useCallback, useEffect, useRef, useState } from 'react';
import {
  canUseDeviceOrientation,
  headingFromOrientationEvent,
  smoothHeadingDegrees,
} from '@/domain/heading';

export type CompassStatus = 'idle' | 'pending' | 'active' | 'denied' | 'unavailable';

type DeviceOrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied' | 'default'>;
};

export function useDeviceHeading() {
  const supported = canUseDeviceOrientation();
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState<CompassStatus>('idle');
  const [headingDegrees, setHeadingDegrees] = useState<number | null>(null);
  const smoothedRef = useRef<number | null>(null);
  const receivedRef = useRef(false);

  const disable = useCallback(() => {
    setEnabled(false);
    setStatus('idle');
    setHeadingDegrees(null);
    smoothedRef.current = null;
    receivedRef.current = false;
  }, []);

  const enable = useCallback(async () => {
    if (!supported) {
      setStatus('unavailable');
      return;
    }

    setStatus('pending');
    receivedRef.current = false;

    const Orientation = DeviceOrientationEvent as DeviceOrientationConstructor;
    if (typeof Orientation.requestPermission === 'function') {
      try {
        const permission = await Orientation.requestPermission();
        if (permission !== 'granted') {
          setStatus('denied');
          setEnabled(false);
          return;
        }
      } catch {
        setStatus('denied');
        setEnabled(false);
        return;
      }
    }

    setEnabled(true);
    setStatus('active');

    window.setTimeout(() => {
      if (!receivedRef.current) {
        setStatus('unavailable');
        setEnabled(false);
        setHeadingDegrees(null);
      }
    }, 2500);
  }, [supported]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    function onOrientation(event: DeviceOrientationEvent) {
      const next = headingFromOrientationEvent(
        event as DeviceOrientationEvent & { webkitCompassHeading?: number },
      );
      if (next === null) {
        return;
      }

      receivedRef.current = true;
      const smoothed = smoothHeadingDegrees(smoothedRef.current, next);
      smoothedRef.current = smoothed;
      setHeadingDegrees(smoothed);
      setStatus('active');
    }

    window.addEventListener('deviceorientation', onOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', onOrientation, true);
    };
  }, [enabled]);

  return {
    supported,
    enabled: enabled && status === 'active',
    status,
    headingDegrees: enabled && status === 'active'
      ? headingDegrees
      : null,
    enable,
    disable,
    toggle: () => {
      if (enabled && status === 'active') {
        disable();
        return;
      }
      void enable();
    },
  };
}
