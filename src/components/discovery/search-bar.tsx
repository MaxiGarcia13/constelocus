import { useMemo, useState } from 'react';
import { GlassPanel } from '@/components/ui/glass-panel';
import { searchCatalog } from '@/domain/sky-model';

interface SearchBarProps {
  onSelectConstellation: (id: string) => void;
  onSelectStar: (starId: string) => void;
}

export function SearchBar({ onSelectConstellation, onSelectStar }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchCatalog(query), [query]);

  return (
    <GlassPanel className="p-4">
      <label className="block">
        <span className="text-xs tracking-wide text-fog-dim uppercase">Search</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Orion, Vega, Cassiopeia…"
          className="mt-2 w-full rounded-xl border border-glass-border bg-transparent px-4 py-2 text-sm text-fog outline-none placeholder:text-fog-dim focus:border-amber/40"
        />
      </label>
      {results.length > 0
        ? (
            <ul className="mt-2 flex flex-col gap-2">
              {results.map((result) => (
                <li key={`${result.type}-${result.id}`}>
                  <button
                    type="button"
                    className="w-full rounded-xl px-4 py-2 text-left text-sm text-fog transition hover:bg-white/5"
                    onClick={() => {
                      if (result.type === 'constellation') {
                        onSelectConstellation(result.id);
                      } else {
                        onSelectStar(result.id);
                      }
                      setQuery('');
                    }}
                  >
                    <span className="text-fog">{result.name}</span>
                    <span className="ml-2 text-xs text-fog-dim">{result.type}</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        : null}
    </GlassPanel>
  );
}
