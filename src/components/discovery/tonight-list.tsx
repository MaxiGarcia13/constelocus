import type { ConstellationSighting } from '@/domain/tonight';
import { useTranslation } from 'react-i18next';
import { SurfacePanel } from '@/components/ui/surface-panel';
import { formatConstellationName } from '@/i18n/format-catalog';
import { formatWhereToLook } from '@/i18n/format-directions';
import { cn } from '@/lib/cn';

interface TonightListProps {
  items: ConstellationSighting[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function TonightList({ items, selectedId, onSelect }: TonightListProps) {
  const { t } = useTranslation();

  return (
    <SurfacePanel framed={false} tone="low" className="flex h-full min-h-0 flex-col gap-2 overflow-hidden p-2 lg:gap-4 lg:p-4">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <p className="font-display text-sm font-semibold text-on-surface">{t('tonight.title')}</p>
        <p className="text-xs text-on-surface-variant">{t('tonight.sortedByElevation')}</p>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain">
        {items.length === 0
          ? (
              <li className="text-sm text-on-surface-variant">
                {t('tonight.empty')}
              </li>
            )
          : (
              items.map((item) => {
                const selected = item.constellation.id === selectedId;
                return (
                  <li key={item.constellation.id} className="shrink-0">
                    <button
                      type="button"
                      className={cn(
                        'flex w-full items-center justify-between gap-4 rounded-md border border-outline-variant px-4 py-2 text-left transition',
                        selected
                          ? 'border-primary/40 bg-surface-container-high text-primary'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high',
                      )}
                      onClick={() => onSelect(item.constellation.id)}
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-sm font-semibold">
                          {formatConstellationName(t, item.constellation.id)}
                        </span>
                        <span className="truncate text-xs text-on-surface-variant">
                          {formatWhereToLook(t, {
                            altitudeDegrees: item.altitudeDegrees,
                            azimuthDegrees: item.azimuthDegrees,
                          })}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-accent tabular-nums">
                        {t('tonight.alt')}
                        {' '}
                        {Math.round(item.altitudeDegrees)}
                        °
                      </span>
                    </button>
                  </li>
                );
              })
            )}
      </ul>
    </SurfacePanel>
  );
}
