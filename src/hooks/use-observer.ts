import type { Observer } from '@/domain/observe';
import { useEffect, useState } from 'react';

const DEFAULT_OBSERVER: Observer = {
  latitudeDegrees: 40.7128,
  longitudeDegrees: -74.006,
};

export type LocationSource = 'default' | 'geo' | 'manual';

export function useObserver() {
  const [observer, setObserver] = useState<Observer>(DEFAULT_OBSERVER);
  const [label, setLabel] = useState('New York, USA');
  const [source, setSource] = useState<LocationSource>('default');
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setObserver({
          latitudeDegrees: position.coords.latitude,
          longitudeDegrees: position.coords.longitude,
        });
        setLabel('Your location');
        setSource('geo');
        setGeoError(null);
      },
      () => {
        setGeoError('Location unavailable — using New York');
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }, []);

  function setManual(next: Observer, nextLabel: string) {
    setObserver(next);
    setLabel(nextLabel);
    setSource('manual');
    setGeoError(null);
  }

  return {
    observer,
    label,
    source,
    geoError,
    setManual,
  };
}
