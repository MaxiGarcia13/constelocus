import { useCallback, useEffect, useRef, useState } from 'react';
import {
  canUseDeviceOrientation,
  headingFromOrientationEvent,
  smoothHeadingDegrees,
} from '@/domain/heading';

export type CompassStatus = 'idle' | 'pending' | 'active' | 'denied' | 'unavailable';

const COMPASS_PREF_KEY = 'constelocus.compass.enabled';

type DeviceOrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied' | 'default'>;
};

function readPreferredEnabled(): boolean {
  try {
    return localStorage.getItem(COMPASS_PREF_KEY) !== 'false';
  } catch {
    return true;
  }
}

function writePreferredEnabled(value: boolean) {
  try {
    localStorage.setItem(COMPASS_PREF_KEY, value ? 'true' : 'false');
  } catch {
    // Private mode / blocked storage — preference stays in memory only.
  }
}

function requiresOrientationPermission(): boolean {
  if (typeof DeviceOrientationEvent === 'undefined') {
    return false;
  }
  const Orientation = DeviceOrientationEvent as DeviceOrientationConstructor;
  return typeof Orientation.requestPermission === 'function';
}

export function useDeviceHeading() {
  const supported = canUseDeviceOrientation();
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState<CompassStatus>('idle');
  const [headingDegrees, setHeadingDegrees] = useState<number | null>(null);
  const [preferred, setPreferred] = useState(true);
  const smoothedRef = useRef<number | null>(null);
  const receivedRef = useRef(false);

  const disable = useCallback(() => {
    writePreferredEnabled(false);
    setPreferred(false);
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

    writePreferredEnabled(true);
    setPreferred(true);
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
    if (!supported) {
      setStatus('unavailable');
      return;
    }

    const wantsCompass = readPreferredEnabled();
    setPreferred(wantsCompass);
    if (!wantsCompass) {
      return;
    }

    // iOS requires a user gesture for requestPermission — wait for settings toggle.
    if (requiresOrientationPermission()) {
      return;
    }

    void enable();
  }, [supported, enable]);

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

  const active = enabled && status === 'active';

  return {
    supported,
    enabled: active,
    preferred,
    status,
    headingDegrees: active
      ? headingDegrees
      : null,
    needsGesture: supported && preferred && !active && requiresOrientationPermission()
      && status !== 'denied' && status !== 'unavailable',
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
