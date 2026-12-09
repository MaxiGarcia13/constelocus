import type { Observer } from '@/domain/observe';
import { useMemo, useState } from 'react';
import { GlassPanel } from '@/components/ui/glass-panel';
import { locationPresets } from '@/data/location-presets';

interface LocationPanelProps {
  label: string;
  geoError: string | null;
  onSelect: (observer: Observer, label: string) => void;
}

export function LocationPanel({ label, geoError, onSelect }: LocationPanelProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return locationPresets;
    }
    return locationPresets.filter((preset) => preset.label.toLowerCase().includes(normalized));
  }, [query]);

  return (
    <GlassPanel className="px-4 py-2">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 text-left"
        onClick={() => setOpen((value) => !value)}
      >
        <div>
          <p className="text-xs tracking-wide text-fog-dim uppercase">Location</p>
          <p className="text-sm text-fog">{label}</p>
        </div>
        <span className="text-sm text-amber">{open ? 'Hide' : 'Change'}</span>
      </button>
      {geoError
        ? <p className="mt-2 text-xs text-amber-soft">{geoError}</p>
        : null}
      {open
        ? (
            <div className="mt-4 flex flex-col gap-2">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter cities or countries…"
                className="w-full rounded-xl border border-glass-border bg-transparent px-4 py-2 text-sm text-fog outline-none placeholder:text-fog-dim focus:border-amber/40"
                aria-label="Filter locations"
              />
              <div className="flex max-h-48 flex-col gap-2 overflow-y-auto">
                {filtered.length === 0
                  ? (
                      <p className="px-4 py-2 text-sm text-fog-dim">No matches</p>
                    )
                  : (
                      filtered.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          className="rounded-xl px-4 py-2 text-left text-sm text-fog transition hover:bg-white/5"
                          onClick={() => {
                            onSelect(preset.observer, preset.label);
                            setOpen(false);
                            setQuery('');
                          }}
                        >
                          {preset.label}
                        </button>
                      ))
                    )}
              </div>
            </div>
          )
        : null}
    </GlassPanel>
  );
}
