import type { Observer } from '@/domain/observe';
import { useCallback, useEffect, useState } from 'react';

const DEFAULT_OBSERVER: Observer = {
  latitudeDegrees: 40.7128,
  longitudeDegrees: -74.006,
};

export type LocationSource = 'default' | 'geo' | 'manual';
export type GeoErrorCode = 'unsupported' | 'unavailable';

export function useObserver() {
  const [observer, setObserver] = useState<Observer>(DEFAULT_OBSERVER);
  const [label, setLabel] = useState('New York, USA');
  const [source, setSource] = useState<LocationSource>('default');
  const [geoError, setGeoError] = useState<GeoErrorCode | null>(null);

  const applyGeo = useCallback((position: GeolocationPosition) => {
    setObserver({
      latitudeDegrees: position.coords.latitude,
      longitudeDegrees: position.coords.longitude,
    });
    setLabel('Your location');
    setSource('geo');
    setGeoError(null);
  }, []);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('unsupported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      applyGeo,
      () => {
        setGeoError('unavailable');
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }, [applyGeo]);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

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
    requestLocation,
  };
}
