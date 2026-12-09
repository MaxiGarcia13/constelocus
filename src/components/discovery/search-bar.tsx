import type { TFunction } from 'i18next';
import type { SearchBoxOption } from '@/components/ui/search-box';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SearchBox } from '@/components/ui/search-box';
import { constellations } from '@/data/constellations';
import { searchCatalog } from '@/domain/sky-model';
import { formatConstellationName } from '@/i18n/format-catalog';

interface SearchBarProps {
  onSelectConstellation: (id: string) => void;
  onSelectStar: (starId: string) => void;
}

function optionId(type: 'constellation' | 'star', id: string): string {
  return `${type}:${id}`;
}

export function SearchBar({ onSelectConstellation, onSelectStar }: SearchBarProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const options = useMemo(() => browseOrSearch(query, t), [query, t]);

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
      label={t('search.label')}
      placeholder={t('search.placeholder')}
      query={query}
      onQueryChange={setQuery}
      options={options}
      emptyMessage={t('search.empty')}
      onSelect={selectResult}
    />
  );
}

function browseOrSearch(
  query: string,
  t: TFunction,
): SearchBoxOption[] {
  if (!query.trim()) {
    return [...constellations]
      .map((constellation) => ({
        id: optionId('constellation', constellation.id),
        label: formatConstellationName(t, constellation.id),
      }))
      .sort((left, right) => left.label.localeCompare(right.label, undefined, { sensitivity: 'base' }));
  }

  return searchCatalog(query, (id) => formatConstellationName(t, id)).map((result) => ({
    id: optionId(result.type, result.id),
    label: result.name,
    detail: result.type === 'star'
      ? t('search.star')
      : t('search.constellation'),
  }));
}
