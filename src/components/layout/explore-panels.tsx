import type { Observer } from '@/domain/observe';
import type { ConstellationSighting } from '@/domain/tonight';
import { LocationPanel } from '@/components/controls/location-panel';
import { TimeScrubber } from '@/components/controls/time-scrubber';
import { DetailPanel } from '@/components/discovery/detail-panel';
import { SearchBar } from '@/components/discovery/search-bar';
import { TonightList } from '@/components/discovery/tonight-list';

interface ExplorePanelsProps {
  label: string;
  geoError: string | null;
  onSelectLocation: (observer: Observer, label: string) => void;
  tonight: ConstellationSighting[];
  selectedId: string | null;
  selectedSighting: ConstellationSighting | null;
  onSelectConstellation: (id: string) => void;
  onSelectStar: (starId: string) => void;
  onJumpToBestTime: (peakAt: Date) => void;
  date: Date;
  offsetMinutes: number;
  isNow: boolean;
  onOffsetChange: (minutes: number) => void;
  onResetTime: () => void;
  showTimeScrubber?: boolean;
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
}: ExplorePanelsProps) {
  return (
    <div className="flex flex-col gap-4">
      <LocationPanel label={label} geoError={geoError} onSelect={onSelectLocation} />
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
