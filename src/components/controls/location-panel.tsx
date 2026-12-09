import type { Observer } from '@/domain/observe';
import { useMemo, useState } from 'react';
import { SearchBox } from '@/components/ui/search-box';
import { locationPresets } from '@/data/location-presets';

interface LocationPanelProps {
  label: string;
  geoError: string | null;
  onSelect: (observer: Observer, label: string) => void;
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function LocationPanel({ label, geoError, onSelect }: LocationPanelProps) {
  const [query, setQuery] = useState('');
  const options = useMemo(() => {
    const normalized = normalize(query.trim());
    return locationPresets
      .filter((preset) => !normalized || normalize(preset.label).includes(normalized))
      .map((preset) => ({ id: preset.label, label: preset.label }));
  }, [query]);

  return (
    <div className="flex flex-col gap-2">
      <SearchBox
        label="Location"
        placeholder="Search cities…"
        query={query}
        onQueryChange={setQuery}
        options={options}
        selectedId={label}
        selectedLabel={label}
        emptyMessage="No matches"
        onSelect={(id) => {
          const preset = locationPresets.find((item) => item.label === id);
          if (preset) {
            onSelect(preset.observer, preset.label);
          }
        }}
      />
      {geoError
        ? <p className="px-4 text-xs text-amber-soft">{geoError}</p>
        : null}
    </div>
  );
}
