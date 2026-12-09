import type { Observer } from '@/domain/observe';
import type { GeoErrorCode } from '@/hooks/use-observer';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SearchBox } from '@/components/ui/search-box';
import { locationPresets } from '@/data/location-presets';

interface LocationPanelProps {
  label: string;
  geoError: GeoErrorCode | null;
  onSelect: (observer: Observer, label: string) => void;
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function LocationPanel({ label, geoError, onSelect }: LocationPanelProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const options = useMemo(() => {
    const normalized = normalize(query.trim());
    return locationPresets
      .filter((preset) => !normalized || normalize(preset.label).includes(normalized))
      .map((preset) => ({ id: preset.label, label: preset.label }));
  }, [query]);

  const geoErrorMessage = geoError === 'unsupported'
    ? t('location.geoUnsupported')
    : geoError === 'unavailable'
      ? t('location.geoUnavailable')
      : null;

  return (
    <div className="flex flex-col gap-2">
      <SearchBox
        label={t('location.label')}
        placeholder={t('location.searchCities')}
        query={query}
        onQueryChange={setQuery}
        options={options}
        selectedId={label}
        selectedLabel={label}
        emptyMessage={t('search.empty')}
        onSelect={(id) => {
          const preset = locationPresets.find((item) => item.label === id);
          if (preset) {
            onSelect(preset.observer, preset.label);
          }
        }}
      />
      {geoErrorMessage
        ? <p className="px-4 text-xs text-error">{geoErrorMessage}</p>
        : null}
    </div>
  );
}
