import { useEffect, useMemo, useState } from 'react'
import { LocationPanel } from '@/components/controls/location-panel'
import { TimeScrubber } from '@/components/controls/time-scrubber'
import { DetailPanel } from '@/components/discovery/detail-panel'
import { SearchBar } from '@/components/discovery/search-bar'
import { TonightList } from '@/components/discovery/tonight-list'
import { SkyCanvas } from '@/components/sky/sky-canvas'
import {
  constellationIdForStar,
  getConstellationSighting,
  listTonightModel,
} from '@/domain/app-selectors'
import { useObserver } from '@/hooks/use-observer'
import { useSkyTime } from '@/hooks/use-sky-time'

export function App() {
  const { observer, label, geoError, setManual } = useObserver()
  const { date, offsetMinutes, setOffsetMinutes, resetToNow, jumpToDate, isNow } = useSkyTime()
  const [selectedConstellationId, setSelectedConstellationId] = useState<string | null>(null)
  const [hasUserSelected, setHasUserSelected] = useState(false)

  const tonight = useMemo(() => listTonightModel(observer, date), [observer, date])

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

  function selectConstellation(id: string) {
    setHasUserSelected(true)
    setSelectedConstellationId(id)
  }

  return (
    <div className="relative h-full min-h-screen overflow-hidden bg-sky text-fog">
      <SkyCanvas
        observer={observer}
        date={date}
        selectedConstellationId={selectedConstellationId}
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(5_5_8/0.55)_100%)]" />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 p-4 md:p-8 md:pr-[28rem]">
        <div className="pointer-events-auto max-w-md">
          <p className="font-display text-4xl text-amber md:text-5xl">Constelocus</p>
          <p className="mt-2 text-sm text-fog-dim">
            Recognize the sky above you — shapes, directions, and tonight’s brightest figures.
          </p>
        </div>
      </header>

      <aside className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-full max-w-md flex-col p-4 pb-40 md:p-8 md:pb-8">
        <div className="pointer-events-auto flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain">
          <LocationPanel label={label} geoError={geoError} onSelect={setManual} />
          <SearchBar
            onSelectConstellation={selectConstellation}
            onSelectStar={(starId) => {
              const constellationId = constellationIdForStar(starId)
              if (constellationId) {
                selectConstellation(constellationId)
              }
            }}
          />
          <TonightList
            items={tonight}
            selectedId={selectedConstellationId}
            onSelect={selectConstellation}
          />
          <DetailPanel sighting={selectedSighting} onJumpToBestTime={jumpToDate} />
        </div>
      </aside>

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4 md:right-auto md:bottom-0 md:left-0 md:max-w-md md:p-8">
        <div className="pointer-events-auto md:max-w-sm">
          <TimeScrubber
            date={date}
            offsetMinutes={offsetMinutes}
            isNow={isNow}
            onOffsetChange={setOffsetMinutes}
            onReset={resetToNow}
          />
        </div>
      </footer>
    </div>
  )
}
