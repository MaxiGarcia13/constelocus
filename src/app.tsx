import { useEffect, useMemo, useState } from 'react'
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

const DEFAULT_DISPLAY: SkyMapDisplayOptions = {
  showLines: true,
  showLabels: true,
  showAltGrid: false,
  zoom: 1,
}

export function App() {
  const { observer, label, geoError, setManual, requestLocation } = useObserver()
  const { date, offsetMinutes, setOffsetMinutes, resetToNow, jumpToDate, isNow } = useSkyTime()
  const compass = useDeviceHeading()
  const [selectedConstellationId, setSelectedConstellationId] = useState<string | null>(null)
  const [hasUserSelected, setHasUserSelected] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)
  const [exploreOpen, setExploreOpen] = useState(false)
  const [display, setDisplay] = useState<SkyMapDisplayOptions>(DEFAULT_DISPLAY)

  const tonight = useMemo(() => listTonightModel(observer, date), [observer, date])
  const visibleCount = useMemo(
    () => tonight.filter((item) => item.status === 'visible').length,
    [tonight],
  )

  useEffect(() => {
    if (hasUserSelected) {
      return
    }
    setSelectedConstellationId(tonight[0]?.constellation.id ?? null)
  }, [tonight, hasUserSelected])

  const selectedSighting = useMemo(() => {
    if (!selectedConstellationId) {
      return null
    }
    return getConstellationSighting(selectedConstellationId, observer, date)
  }, [selectedConstellationId, observer, date])

  function selectConstellation(id: string, revealSky = false) {
    setHasUserSelected(true)
    setSelectedConstellationId(id)
    if (revealSky) {
      setExploreOpen(false)
    }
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
    onSelectStar: selectStar,
    onJumpToBestTime: (peakAt: Date) => {
      jumpToDate(peakAt)
      setExploreOpen(false)
    },
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-surface text-on-surface">
      <header className="shrink-0 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high text-primary">
              <span className="material-symbols-outlined text-base" aria-hidden>nights_stay</span>
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold tracking-tight text-on-surface sm:text-xl">
                Constelocus
              </h1>
              <p className="hidden truncate text-xs text-on-surface-variant sm:block">
                Night-vision sky chart & constellation guide
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="flex max-w-40 items-center gap-2 rounded-md border border-outline-variant bg-surface-container px-2 py-1 text-left sm:max-w-none"
              onClick={() => setLocationOpen(true)}
            >
              <span className="material-symbols-outlined shrink-0 text-base text-on-surface-variant" aria-hidden>
                location_on
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm text-on-surface">{label}</p>
                <p className="hidden font-mono text-xs tabular-nums text-on-surface-variant sm:block">
                  {coordSummary}
                </p>
              </div>
            </button>
            <button
              type="button"
              aria-label="Detect current location"
              className="flex size-8 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high text-on-surface transition hover:text-primary"
              onClick={requestLocation}
            >
              <span className="material-symbols-outlined text-base" aria-hidden>my_location</span>
            </button>
            <button
              type="button"
              className="hidden rounded border border-outline-variant bg-surface-container-high px-2 py-1 text-sm font-semibold text-on-surface transition hover:bg-surface-container-highest sm:inline-flex"
              onClick={() => setLocationOpen(true)}
            >
              Change Location
            </button>
            {compass.supported
              ? (
                  <button
                    type="button"
                    aria-pressed={compass.enabled}
                    className={`rounded border px-2 py-1 text-sm font-semibold transition ${
                      compass.enabled
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-outline-variant bg-surface-container-high text-on-surface'
                    }`}
                    onClick={compass.toggle}
                  >
                    Compass
                  </button>
                )
              : null}
          </div>
        </div>
      </header>

      <main className="relative mx-auto flex min-h-0 w-full max-w-7xl flex-1 overflow-hidden p-2 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-4 lg:p-4">
        <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-hidden pb-20 lg:gap-4 lg:pb-0">
          <SkyMapPanel
            observer={observer}
            date={date}
            selectedConstellationId={selectedConstellationId}
            headingDegrees={compass.headingDegrees}
            visibleCount={visibleCount}
            display={display}
            onDisplayChange={setDisplay}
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

        {!exploreOpen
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
