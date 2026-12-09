import { useEffect, useMemo, useState } from 'react';
import { TimeScrubber } from '@/components/controls/time-scrubber';
import { ExplorePanels } from '@/components/layout/explore-panels';
import { MobileSheet } from '@/components/layout/mobile-sheet';
import { SkyCanvas } from '@/components/sky/sky-canvas';
import { GlassPanel } from '@/components/ui/glass-panel';
import {
  constellationIdForStar,
  getConstellationSighting,
  listTonightModel,
} from '@/domain/app-selectors';
import { useDeviceHeading } from '@/hooks/use-device-heading'
import { useObserver } from '@/hooks/use-observer'
import { useSkyTime } from '@/hooks/use-sky-time'

export function App() {
  const { observer, label, geoError, setManual } = useObserver()
  const { date, offsetMinutes, setOffsetMinutes, resetToNow, jumpToDate, isNow } = useSkyTime()
  const compass = useDeviceHeading()
  const [selectedConstellationId, setSelectedConstellationId] = useState<string | null>(null)
  const [hasUserSelected, setHasUserSelected] = useState(false)
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)

  const tonight = useMemo(() => listTonightModel(observer, date), [observer, date]);

  useEffect(() => {
    if (hasUserSelected) {
      return;
    }
    setSelectedConstellationId(tonight[0]?.constellation.id ?? null);
  }, [tonight, hasUserSelected]);

  const selectedSighting = useMemo(() => {
    if (!selectedConstellationId) {
      return null;
    }
    return getConstellationSighting(selectedConstellationId, observer, date);
  }, [selectedConstellationId, observer, date]);

  function selectConstellation(id: string, revealSky = false) {
    setHasUserSelected(true);
    setSelectedConstellationId(id);
    if (revealSky) {
      setMobileSheetOpen(false);
    }
  }

  function selectStar(starId: string) {
    const constellationId = constellationIdForStar(starId);
    if (constellationId) {
      selectConstellation(constellationId, true);
    }
  }

  function jumpToBestTime(peakAt: Date) {
    jumpToDate(peakAt);
    setMobileSheetOpen(false);
  }

  const exploreProps = {
    label,
    geoError,
    onSelectLocation: setManual,
    tonight,
    selectedId: selectedConstellationId,
    selectedSighting,
    onSelectConstellation: (id: string) => selectConstellation(id, true),
    onSelectStar: selectStar,
    onJumpToBestTime: jumpToBestTime,
    date,
    offsetMinutes,
    isNow,
    onOffsetChange: setOffsetMinutes,
    onResetTime: resetToNow,
    compassSupported: compass.supported,
    compassEnabled: compass.enabled,
    compassStatus: compass.status,
    compassHeading: compass.headingDegrees,
    onToggleCompass: compass.toggle,
  }

  return (
    <div className="relative h-dvh overflow-hidden bg-sky text-fog">
      <SkyCanvas
        observer={observer}
        date={date}
        selectedConstellationId={selectedConstellationId}
        headingDegrees={compass.headingDegrees}
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(5_5_8/0.55)_100%)]" />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 p-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:p-8 md:pr-112">
        <div className="pointer-events-auto flex items-start justify-between gap-4 md:block md:max-w-md">
          <div className="min-w-0">
            <p className="font-display text-2xl text-amber sm:text-3xl md:text-5xl">Constelocus</p>
            <p className="mt-2 hidden max-w-sm text-sm text-fog-dim md:block">
              Recognize the sky above you — shapes, directions, and tonight’s brightest figures.
            </p>
          </div>
          <button
            type="button"
            className="max-w-[42%] shrink-0 lg:hidden"
            onClick={() => setMobileSheetOpen(true)}
          >
            <GlassPanel className="px-4 py-2 text-left">
              <p className="text-xs tracking-wide text-fog-dim uppercase">Location</p>
              <p className="truncate text-sm text-fog">{label}</p>
            </GlassPanel>
          </button>
        </div>
      </header>

      <aside className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-full max-w-md flex-col p-8 lg:flex">
        <div className="pointer-events-auto flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain">
          <ExplorePanels {...exploreProps} showTimeScrubber={false} />
        </div>
      </aside>

      <footer className="pointer-events-none absolute bottom-0 left-0 z-10 hidden p-8 lg:block lg:max-w-md">
        <div className="pointer-events-auto max-w-sm">
          <TimeScrubber
            date={date}
            offsetMinutes={offsetMinutes}
            isNow={isNow}
            onOffsetChange={setOffsetMinutes}
            onReset={resetToNow}
          />
        </div>
      </footer>

      <MobileSheet
        open={mobileSheetOpen}
        onOpenChange={setMobileSheetOpen}
        sighting={selectedSighting}
      >
        <ExplorePanels {...exploreProps} />
      </MobileSheet>
    </div>
  );
}
