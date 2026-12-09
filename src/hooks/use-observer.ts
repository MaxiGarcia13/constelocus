import type { Observer } from '@/domain/observe'
import { useCallback, useEffect, useState } from 'react'

const DEFAULT_OBSERVER: Observer = {
  latitudeDegrees: 40.7128,
  longitudeDegrees: -74.006,
}

export type LocationSource = 'default' | 'geo' | 'manual'

export function useObserver() {
  const [observer, setObserver] = useState<Observer>(DEFAULT_OBSERVER)
  const [label, setLabel] = useState('New York, USA')
  const [source, setSource] = useState<LocationSource>('default')
  const [geoError, setGeoError] = useState<string | null>(null)

  const applyGeo = useCallback((position: GeolocationPosition) => {
    setObserver({
      latitudeDegrees: position.coords.latitude,
      longitudeDegrees: position.coords.longitude,
    })
    setLabel('Your location')
    setSource('geo')
    setGeoError(null)
  }, [])

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      applyGeo,
      () => {
        setGeoError('Location unavailable — using current setting')
      },
      { enableHighAccuracy: false, timeout: 8000 },
    )
  }, [applyGeo])

  useEffect(() => {
    requestLocation()
  }, [requestLocation])

  function setManual(next: Observer, nextLabel: string) {
    setObserver(next)
    setLabel(nextLabel)
    setSource('manual')
    setGeoError(null)
  }

  return {
    observer,
    label,
    source,
    geoError,
    setManual,
    requestLocation,
  }
}
