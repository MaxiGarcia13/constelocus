import type { SearchBoxOption } from '@/components/ui/search-box';
import { useMemo, useState } from 'react';
import { SearchBox } from '@/components/ui/search-box';
import { constellations } from '@/data/constellations';
import { searchCatalog } from '@/domain/sky-model';

interface SearchBarProps {
  onSelectConstellation: (id: string) => void;
  onSelectStar: (starId: string) => void;
}

function optionId(type: 'constellation' | 'star', id: string): string {
  return `${type}:${id}`;
}

export function SearchBar({ onSelectConstellation, onSelectStar }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const options = useMemo(() => browseOrSearch(query), [query]);

  function selectResult(value: string) {
    const separator = value.indexOf(':');
    const type = value.slice(0, separator);
    const id = value.slice(separator + 1);
    if (type === 'star') {
      onSelectStar(id);
      return;
    }
    onSelectConstellation(id);
  }

  return (
    <SearchBox
      label="Search"
      placeholder="Search Orion, Sirius, Cassiopeia..."
      query={query}
      onQueryChange={setQuery}
      options={options}
      emptyMessage="No matches"
      onSelect={selectResult}
    />
  );
}

function browseOrSearch(query: string): SearchBoxOption[] {
  if (!query.trim()) {
    return [...constellations]
      .sort((left, right) => left.name.localeCompare(right.name))
      .map((constellation) => ({
        id: optionId('constellation', constellation.id),
        label: constellation.name,
      }));
  }

  return searchCatalog(query).map((result) => ({
    id: optionId(result.type, result.id),
    label: result.name,
    detail: result.type === 'star'
      ? 'Star'
      : 'Constellation',
  }));
}
