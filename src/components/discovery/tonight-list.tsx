import type { ConstellationSighting } from '@/domain/tonight';
import { GlassPanel } from '@/components/ui/glass-panel';
import { tonightListLabel } from '@/domain/tonight';

interface TonightListProps {
  items: ConstellationSighting[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function TonightList({ items, selectedId, onSelect }: TonightListProps) {
  return (
    <GlassPanel className="p-4">
      <p className="text-xs tracking-wide text-fog-dim uppercase">Tonight</p>
      <ul className="mt-4 flex max-h-48 flex-col gap-2 overflow-y-auto">
        {items.length === 0
          ? (
              <li className="text-sm text-fog-dim">No prominent constellations above the horizon tonight.</li>
            )
          : (
              items.map((item) => {
                const selected = item.constellation.id === selectedId;
                return (
                  <li key={item.constellation.id}>
                    <button
                      type="button"
                      className={`w-full rounded-xl px-4 py-2 text-left transition ${
                        selected ? 'bg-amber/15 text-amber' : 'text-fog hover:bg-white/5'
                      }`}
                      onClick={() => onSelect(item.constellation.id)}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm">{item.constellation.name}</span>
                        <span className="text-xs text-fog-dim">{tonightListLabel(item)}</span>
                      </div>
                    </button>
                  </li>
                );
              })
            )}
      </ul>
    </GlassPanel>
  );
}
