import type { ReactNode } from 'react';
import type { ConstellationSighting } from '@/domain/tonight';
import { useTranslation } from 'react-i18next';
import { GlassPanel } from '@/components/ui/glass-panel';
import { formatConstellationName } from '@/i18n/format-catalog';
import { formatWhereToLook } from '@/i18n/format-directions';
import { cn } from '@/lib/cn';

interface MobileSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sighting: ConstellationSighting | null;
  children: ReactNode;
}

export function MobileSheet({ open, onOpenChange, sighting, children }: MobileSheetProps) {
  const { t } = useTranslation();
  const summary = sighting
    ? formatWhereToLook(t, {
        altitudeDegrees: sighting.altitudeDegrees,
        azimuthDegrees: sighting.azimuthDegrees,
      })
    : t('explore.openExplore');

  return (
    <div
      className={cn(
        'pointer-events-auto absolute inset-x-0 bottom-0 z-20 flex max-h-[min(82dvh,100%)] flex-col lg:hidden',
        open ? 'h-[min(82dvh,100%)]' : 'h-auto',
      )}
    >
      {!open
        ? (
            <GlassPanel className="mx-4 mb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-hidden">
              <button
                type="button"
                className="flex w-full flex-col gap-2 px-4 py-3 text-left sm:py-4"
                onClick={() => onOpenChange(true)}
                aria-expanded={false}
              >
                <div className="mx-auto h-1 w-10 rounded-full bg-outline/50" />
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs tracking-wide text-on-surface-variant uppercase">{t('explore.lookingAt')}</p>
                    <p className="truncate font-display text-xl text-accent sm:text-2xl">
                      {sighting
                        ? formatConstellationName(t, sighting.constellation.id)
                        : t('explore.tonightsSky')}
                    </p>
                    <p className="mt-1 truncate text-sm text-on-surface-variant sm:mt-2">{summary}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-accent/15 px-4 py-2 text-sm text-accent">
                    {t('explore.title')}
                  </span>
                </div>
              </button>
            </GlassPanel>
          )
        : (
            <GlassPanel className="flex h-full min-h-0 flex-col overflow-hidden rounded-b-none border-b-0">
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-outline-variant p-4">
                <button
                  type="button"
                  className="flex flex-1 flex-col items-center gap-2"
                  onClick={() => onOpenChange(false)}
                  aria-expanded={true}
                >
                  <span className="h-1 w-10 rounded-full bg-outline/50" />
                  <span className="text-sm text-accent">{t('explore.showSky')}</span>
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {children}
              </div>
            </GlassPanel>
          )}
    </div>
  );
}
