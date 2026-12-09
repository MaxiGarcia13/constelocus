import type { ReactNode } from 'react';
import type { ConstellationSighting } from '@/domain/tonight';
import { GlassPanel } from '@/components/ui/glass-panel';
import { whereToLook } from '@/domain/directions';
import { cn } from '@/lib/cn';

interface MobileSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sighting: ConstellationSighting | null;
  children: ReactNode;
}

export function MobileSheet({ open, onOpenChange, sighting, children }: MobileSheetProps) {
  const summary = sighting
    ? whereToLook({
        altitudeDegrees: sighting.altitudeDegrees,
        azimuthDegrees: sighting.azimuthDegrees,
      })
    : 'Open explore to search tonight’s sky';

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
                <div className="mx-auto h-1 w-10 rounded-full bg-fog-dim/50" />
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs tracking-wide text-fog-dim uppercase">Looking at</p>
                    <p className="truncate font-display text-xl text-amber sm:text-2xl">
                      {sighting?.constellation.name ?? 'Tonight’s sky'}
                    </p>
                    <p className="mt-1 truncate text-sm text-fog-dim sm:mt-2">{summary}</p>
                  </div>
                  <span className="shrink-0 rounded-xl bg-amber/15 px-4 py-2 text-sm text-amber">
                    Explore
                  </span>
                </div>
              </button>
            </GlassPanel>
          )
        : (
            <GlassPanel className="flex h-full min-h-0 flex-col overflow-hidden rounded-b-none border-b-0">
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-glass-border p-4">
                <button
                  type="button"
                  className="flex flex-1 flex-col items-center gap-2"
                  onClick={() => onOpenChange(false)}
                  aria-expanded={true}
                >
                  <span className="h-1 w-10 rounded-full bg-fog-dim/50" />
                  <span className="text-sm text-amber">Show sky</span>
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
