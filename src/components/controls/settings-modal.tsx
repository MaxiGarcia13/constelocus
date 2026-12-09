import type { Observer } from '@/domain/observe';
import type { CompassStatus } from '@/hooks/use-device-heading';
import type { GeoErrorCode, LocationSource } from '@/hooks/use-observer';
import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CompassToggle } from '@/components/controls/compass-toggle';
import { LanguageSwitch } from '@/components/controls/language-switch';
import { locationPresets } from '@/data/location-presets';
import { useLocationLabel } from '@/hooks/use-location-label';
import { cn } from '@/lib/cn';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  source: LocationSource;
  geoError: GeoErrorCode | null;
  onSelect: (observer: Observer, label: string) => void;
  onDetectLocation: () => void;
  compass: {
    supported: boolean;
    enabled: boolean;
    status: CompassStatus;
    headingDegrees: number | null;
    needsGesture: boolean;
    toggle: () => void;
  };
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function SettingsModal({
  open,
  onClose,
  label,
  source,
  geoError,
  onSelect,
  onDetectLocation,
  compass,
}: SettingsModalProps) {
  const { t } = useTranslation();
  const locationLabel = useLocationLabel(source, label);
  const titleId = useId();
  const [query, setQuery] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [coordError, setCoordError] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    setQuery('');
    setCoordError(false);
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const presets = useMemo(() => {
    const normalized = normalize(query.trim());
    return locationPresets.filter(
      (preset) => !normalized || normalize(preset.label).includes(normalized),
    );
  }, [query]);

  if (!open) {
    return null;
  }

  function applyCoordinates() {
    const lat = Number(latitude);
    const lon = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setCoordError(true);
      return;
    }
    onSelect({ latitudeDegrees: lat, longitudeDegrees: lon }, `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`);
    onClose();
  }

  const geoErrorMessage = geoError === 'unsupported'
    ? t('location.geoUnsupported')
    : geoError === 'unavailable'
      ? t('location.geoUnavailable')
      : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-surface-dim/90 p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[min(90dvh,40rem)] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-lg border border-outline-variant bg-surface-container p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="font-display text-lg font-semibold text-on-surface">
            {t('settings.title')}
          </h2>
          <button
            type="button"
            aria-label={t('settings.close')}
            className="flex size-8 items-center justify-center rounded-full text-on-surface-variant hover:text-primary"
            onClick={onClose}
          >
            <span className="material-symbols-outlined" aria-hidden>close</span>
          </button>
        </div>

        <div className="flex flex-col items-start gap-2">
          <p className="text-xs font-semibold tracking-wide text-outline uppercase">
            {t('language.selector')}
          </p>
          <LanguageSwitch />
        </div>

        <CompassToggle
          supported={compass.supported}
          enabled={compass.enabled}
          status={compass.status}
          headingDegrees={compass.headingDegrees}
          needsGesture={compass.needsGesture}
          onToggle={compass.toggle}
        />

        <div className="flex flex-col gap-4 border-t border-outline-variant pt-4">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wide text-outline uppercase">
              {t('location.title')}
            </p>
            <p className="text-sm text-on-surface-variant">
              {t('location.current')}
              {' '}
              <span className="text-on-surface">{locationLabel}</span>
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-secondary-container px-4 py-2 text-sm font-semibold text-on-secondary-container transition hover:bg-surface-container-highest"
            onClick={() => {
              onDetectLocation();
              onClose();
            }}
          >
            <span className="material-symbols-outlined" aria-hidden>my_location</span>
            {t('location.detect')}
          </button>

          {geoErrorMessage
            ? <p className="text-xs text-error">{geoErrorMessage}</p>
            : null}

          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wide text-outline uppercase">{t('location.presets')}</p>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('location.filterCities')}
              className="rounded-md border border-outline-variant bg-surface-container-low px-4 py-2 text-sm text-on-surface outline-none placeholder:text-outline focus:border-primary"
            />
            <ul className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto">
              {presets.map((preset) => (
                <li key={preset.label}>
                  <button
                    type="button"
                    className={cn(
                      'w-full rounded-md border border-outline-variant p-2 text-left text-sm transition',
                      preset.label === label
                        ? 'bg-primary/15 text-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
                    )}
                    onClick={() => {
                      onSelect(preset.observer, preset.label);
                      onClose();
                    }}
                  >
                    {preset.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2 border-t border-outline-variant pt-4">
            <p className="text-xs font-semibold tracking-wide text-outline uppercase">
              {t('location.coordinates')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-2 text-xs text-on-surface-variant">
                {t('location.latitude')}
                <input
                  inputMode="decimal"
                  value={latitude}
                  onChange={(event) => setLatitude(event.target.value)}
                  className="rounded-md border border-outline-variant bg-surface-container-low p-2 font-mono text-sm text-on-surface outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-2 text-xs text-on-surface-variant">
                {t('location.longitude')}
                <input
                  inputMode="decimal"
                  value={longitude}
                  onChange={(event) => setLongitude(event.target.value)}
                  className="rounded-md border border-outline-variant bg-surface-container-low p-2 font-mono text-sm text-on-surface outline-none focus:border-primary"
                />
              </label>
            </div>
            {coordError
              ? <p className="text-xs text-error">{t('location.coordError')}</p>
              : null}
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition hover:bg-secondary"
              onClick={applyCoordinates}
            >
              {t('location.applyCoordinates')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
