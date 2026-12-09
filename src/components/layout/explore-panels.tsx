import { CompassToggle } from '@/components/controls/compass-toggle'
import { LocationPanel } from '@/components/controls/location-panel'
import { TimeScrubber } from '@/components/controls/time-scrubber'
import { DetailPanel } from '@/components/discovery/detail-panel'
import { SearchBar } from '@/components/discovery/search-bar'
import { TonightList } from '@/components/discovery/tonight-list'
import type { Observer } from '@/domain/observe'
import type { ConstellationSighting } from '@/domain/tonight'
import type { CompassStatus } from '@/hooks/use-device-heading'

type ExplorePanelsProps = {
  label: string
  geoError: string | null
  onSelectLocation: (observer: Observer, label: string) => void
  tonight: ConstellationSighting[]
  selectedId: string | null
  selectedSighting: ConstellationSighting | null
  onSelectConstellation: (id: string) => void
  onSelectStar: (starId: string) => void
  onJumpToBestTime: (peakAt: Date) => void
  date: Date
  offsetMinutes: number
  isNow: boolean
  onOffsetChange: (minutes: number) => void
  onResetTime: () => void
  showTimeScrubber?: boolean
  compassSupported: boolean
  compassEnabled: boolean
  compassStatus: CompassStatus
  compassHeading: number | null
  onToggleCompass: () => void
}

export function ExplorePanels({
  label,
  geoError,
  onSelectLocation,
  tonight,
  selectedId,
  selectedSighting,
  onSelectConstellation,
  onSelectStar,
  onJumpToBestTime,
  date,
  offsetMinutes,
  isNow,
  onOffsetChange,
  onResetTime,
  showTimeScrubber = true,
  compassSupported,
  compassEnabled,
  compassStatus,
  compassHeading,
  onToggleCompass,
}: ExplorePanelsProps) {
  return (
    <div className="flex flex-col gap-4">
      <LocationPanel label={label} geoError={geoError} onSelect={onSelectLocation} />
      <CompassToggle
        supported={compassSupported}
        enabled={compassEnabled}
        status={compassStatus}
        headingDegrees={compassHeading}
        onToggle={onToggleCompass}
      />
      <SearchBar onSelectConstellation={onSelectConstellation} onSelectStar={onSelectStar} />
      <TonightList items={tonight} selectedId={selectedId} onSelect={onSelectConstellation} />
      <DetailPanel sighting={selectedSighting} onJumpToBestTime={onJumpToBestTime} />
      {showTimeScrubber
        ? (
            <TimeScrubber
              date={date}
              offsetMinutes={offsetMinutes}
              isNow={isNow}
              onOffsetChange={onOffsetChange}
              onReset={onResetTime}
            />
          )
        : null}
    </div>
  );
}
