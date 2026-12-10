import type { SkyMapDisplayOptions } from '@/components/sky/sky-canvas';
import { useMemo, useState } from 'react';
import { SettingsModal } from '@/components/controls/settings-modal';
import { TimeScrubber } from '@/components/controls/time-scrubber';
import { AppHeader } from '@/components/layout/app-header';
import { ExplorePanels } from '@/components/layout/explore-panels';
import { MobileBottomDock } from '@/components/layout/mobile-bottom-dock';
import { MobileExploreAside } from '@/components/layout/mobile-explore-aside';
import { SkyMapPanel } from '@/components/sky/sky-map-panel';
import {
  constellationIdForStar,
  getConstellationSighting,
  listTonightModel,
} from '@/domain/app-selectors';
import { useDeviceHeading } from '@/hooks/use-device-heading';
import { useObserver } from '@/hooks/use-observer';
import { useSkyTime } from '@/hooks/use-sky-time';

const DEFAULT_DISPLAY: SkyMapDisplayOptions = {
  showLines: true,
  showLabels: true,
  showAltGrid: true,
  zoom: 1,
  panX: 0,
  panY: 0,
};

export function App() {
  const { observer, label, source, geoError, setManual, requestLocation } = useObserver();
  const { date, offsetMinutes, setOffsetMinutes, resetToNow, jumpToDate, isNow } = useSkyTime();
  const compass = useDeviceHeading();
  const [selectedConstellationId, setSelectedConstellationId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [display, setDisplay] = useState<SkyMapDisplayOptions>(DEFAULT_DISPLAY);

  const tonight = useMemo(() => listTonightModel(observer, date), [observer, date]);
  const visibleCount = useMemo(
    () => tonight.filter((item) => item.status === 'visible').length,
    [tonight],
  );

  const selectedSighting = useMemo(() => {
    if (!selectedConstellationId) {
      return null;
    }
    return getConstellationSighting(selectedConstellationId, observer, date);
  }, [selectedConstellationId, observer, date]);

  function selectConstellation(id: string, revealSky = false) {
    setSelectedConstellationId(id);
    if (revealSky) {
      setExploreOpen(false);
    }
  }

  function toggleConstellation(id: string) {
    setSelectedConstellationId((current) => (current === id
      ? null
      : id));
  }

  function clearSelection() {
    setSelectedConstellationId(null);
  }

  function selectStar(starId: string) {
    const constellationId = constellationIdForStar(starId);
    if (constellationId) {
      selectConstellation(constellationId, true);
    }
  }

  const latHemisphere = observer.latitudeDegrees >= 0
    ? 'N'
    : 'S';
  const lonHemisphere = observer.longitudeDegrees >= 0
    ? 'E'
    : 'W';
  const coordSummary = `${Math.abs(observer.latitudeDegrees).toFixed(2)}° ${latHemisphere}, ${Math.abs(observer.longitudeDegrees).toFixed(2)}° ${lonHemisphere}`;

  const exploreProps = {
    tonight,
    selectedId: selectedConstellationId,
    selectedSighting,
    onSelectConstellation: (id: string) => selectConstellation(id, true),
    onToggleConstellation: toggleConstellation,
    onClearSelection: clearSelection,
    onSelectStar: selectStar,
    onJumpToBestTime: (peakAt: Date) => {
      jumpToDate(peakAt);
      setExploreOpen(false);
    },
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-surface-dim text-on-surface lg:bg-surface">
      <AppHeader
        label={label}
        source={source}
        coordSummary={coordSummary}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="relative mx-auto flex min-h-0 w-full max-w-7xl flex-1 overflow-hidden bg-surface-dim lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-4 lg:bg-transparent lg:p-4">
        <section className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:gap-4">
          <SkyMapPanel
            observer={observer}
            date={date}
            selectedConstellationId={selectedConstellationId}
            headingDegrees={compass.headingDegrees}
            visibleCount={visibleCount}
            display={display}
            onDisplayChange={setDisplay}
            onSelectConstellation={(id) => {
              if (!id) {
                clearSelection();
                return;
              }
              selectConstellation(id);
            }}
            offsetMinutes={offsetMinutes}
            onOffsetChange={setOffsetMinutes}
            onResetTime={resetToNow}
            dock={!exploreOpen
              ? (
                  <MobileBottomDock
                    date={date}
                    offsetMinutes={offsetMinutes}
                    isNow={isNow}
                    onOffsetChange={setOffsetMinutes}
                    onReset={resetToNow}
                    sighting={selectedSighting}
                    onOpenExplore={() => setExploreOpen(true)}
                  />
                )
              : null}
          />
          <div className="hidden shrink-0 lg:block">
            <TimeScrubber
              date={date}
              offsetMinutes={offsetMinutes}
              isNow={isNow}
              onOffsetChange={setOffsetMinutes}
              onReset={resetToNow}
            />
          </div>
        </section>

        <aside className="hidden min-h-0 min-w-0 overflow-hidden lg:flex">
          <ExplorePanels {...exploreProps} />
        </aside>

        <MobileExploreAside open={exploreOpen} onOpenChange={setExploreOpen}>
          <ExplorePanels {...exploreProps} />
        </MobileExploreAside>
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        label={label}
        source={source}
        geoError={geoError}
        onSelect={setManual}
        onDetectLocation={requestLocation}
        compass={{
          supported: compass.supported,
          enabled: compass.enabled,
          status: compass.status,
          headingDegrees: compass.headingDegrees,
          needsGesture: compass.needsGesture,
          toggle: compass.toggle,
        }}
      />
    </div>
  );
}
