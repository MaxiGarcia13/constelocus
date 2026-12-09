import { useMemo, useState } from 'react'
import { LocationModal } from '@/components/controls/location-modal'
import { TimeScrubber } from '@/components/controls/time-scrubber'
import { ExplorePanels } from '@/components/layout/explore-panels'
import { MobileBottomDock } from '@/components/layout/mobile-bottom-dock'
import { MobileExploreAside } from '@/components/layout/mobile-explore-aside'
import { SkyMapPanel } from '@/components/sky/sky-map-panel'
import type { SkyMapDisplayOptions } from '@/components/sky/sky-canvas'
import {
  constellationIdForStar,
  getConstellationSighting,
  listTonightModel,
} from '@/domain/app-selectors'
import { useDeviceHeading } from '@/hooks/use-device-heading'
import { useObserver } from '@/hooks/use-observer'
import { useSkyTime } from '@/hooks/use-sky-time'
import { cn } from '@/lib/cn'

const DEFAULT_DISPLAY: SkyMapDisplayOptions = {
  showLines: true,
  showLabels: true,
  showAltGrid: true,
  zoom: 1,
  panX: 0,
  panY: 0,
}

export function App() {
  const { observer, label, geoError, setManual, requestLocation } = useObserver()
  const { date, offsetMinutes, setOffsetMinutes, resetToNow, jumpToDate, isNow } = useSkyTime()
  const compass = useDeviceHeading()
  const [selectedConstellationId, setSelectedConstellationId] = useState<string | null>(null)
  const [locationOpen, setLocationOpen] = useState(false)
  const [exploreOpen, setExploreOpen] = useState(false)
  const [display, setDisplay] = useState<SkyMapDisplayOptions>(DEFAULT_DISPLAY)

  const tonight = useMemo(() => listTonightModel(observer, date), [observer, date])
  const visibleCount = useMemo(
    () => tonight.filter((item) => item.status === 'visible').length,
    [tonight],
  )

  const selectedSighting = useMemo(() => {
    if (!selectedConstellationId) {
      return null
    }
    return getConstellationSighting(selectedConstellationId, observer, date)
  }, [selectedConstellationId, observer, date])

  function selectConstellation(id: string, revealSky = false) {
    setSelectedConstellationId(id)
    if (revealSky) {
      setExploreOpen(false)
    }
  }

  function toggleConstellation(id: string) {
    setSelectedConstellationId((current) => (current === id ? null : id))
  }

  function clearSelection() {
    setSelectedConstellationId(null)
  }

  function selectStar(starId: string) {
    const constellationId = constellationIdForStar(starId)
    if (constellationId) {
      selectConstellation(constellationId, true)
    }
  }

  const latHemisphere = observer.latitudeDegrees >= 0 ? 'N' : 'S'
  const lonHemisphere = observer.longitudeDegrees >= 0 ? 'E' : 'W'
  const coordSummary = `${Math.abs(observer.latitudeDegrees).toFixed(2)}° ${latHemisphere}, ${Math.abs(observer.longitudeDegrees).toFixed(2)}° ${lonHemisphere}`

  const exploreProps = {
    tonight,
    selectedId: selectedConstellationId,
    selectedSighting,
    onSelectConstellation: (id: string) => selectConstellation(id, true),
    onToggleConstellation: toggleConstellation,
    onClearSelection: clearSelection,
    onSelectStar: selectStar,
    onJumpToBestTime: (peakAt: Date) => {
      jumpToDate(peakAt)
      setExploreOpen(false)
    },
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-surface-dim text-on-surface lg:bg-surface">
      <header className="shrink-0 bg-surface-dim/80 backdrop-blur-md lg:border-b lg:border-outline-variant lg:bg-surface/90">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-2 py-2 lg:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="material-symbols-outlined shrink-0 text-primary" aria-hidden>
              nights_stay
            </span>
            <h1 className="truncate font-display text-base font-bold tracking-tight text-on-surface lg:text-xl">
              Constelocus
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-1 lg:gap-2">
            <button
              type="button"
              className="flex max-w-28 items-center gap-1 rounded-full px-2 py-1 text-left hover:bg-surface-container-high lg:max-w-none lg:gap-2"
              onClick={() => setLocationOpen(true)}
              aria-label={`Location: ${label}`}
            >
              <span className="material-symbols-outlined shrink-0 text-base text-on-surface-variant" aria-hidden>
                location_on
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm text-on-surface">{label}</span>
                <span className="hidden font-mono text-xs tabular-nums text-on-surface-variant lg:block">
                  {coordSummary}
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-label="Detect current location"
              className="flex size-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
              onClick={requestLocation}
            >
              <span className="material-symbols-outlined text-base" aria-hidden>my_location</span>
            </button>
            {compass.supported
              ? (
                  <button
                    type="button"
                    aria-label="Toggle compass"
                    aria-pressed={compass.enabled}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-full transition',
                      compass.enabled
                        ? 'bg-primary/15 text-primary'
                        : 'text-on-surface-variant hover:bg-surface-container-high',
                    )}
                    onClick={compass.toggle}
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden>explore</span>
                  </button>
                )
              : null}
          </div>
        </div>
      </header>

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
                clearSelection()
                return
              }
              selectConstellation(id)
            }}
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

      <LocationModal
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        label={label}
        geoError={geoError}
        onSelect={setManual}
        onDetectLocation={requestLocation}
      />
    </div>
  )
}
