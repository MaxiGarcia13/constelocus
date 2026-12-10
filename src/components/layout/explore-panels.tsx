import type { ConstellationSighting } from '@/domain/tonight';
import { DetailPanel } from '@/components/discovery/detail-panel';
import { SearchBar } from '@/components/discovery/search-bar';
import { TonightList } from '@/components/discovery/tonight-list';

interface ExplorePanelsProps {
  tonight: ConstellationSighting[];
  selectedId: string | null;
  selectedSighting: ConstellationSighting | null;
  onSelectConstellation: (id: string) => void;
  onToggleConstellation: (id: string) => void;
  onClearSelection: () => void;
  onSelectStar: (starId: string) => void;
  onJumpToBestTime: (peakAt: Date) => void;
}

export function ExplorePanels({
  tonight,
  selectedId,
  selectedSighting,
  onSelectConstellation,
  onToggleConstellation,
  onClearSelection,
  onSelectStar,
  onJumpToBestTime,
}: ExplorePanelsProps) {
  return (
    <div className="flex size-full min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain lg:gap-4">
      <div className="shrink-0">
        <SearchBar onSelectConstellation={onSelectConstellation} onSelectStar={onSelectStar} />
      </div>
      <div className="shrink-0">
        <DetailPanel
          sighting={selectedSighting}
          onJumpToBestTime={onJumpToBestTime}
          onClearSelection={onClearSelection}
        />
      </div>
      <div className="flex min-h-48 flex-1 flex-col">
        <TonightList items={tonight} selectedId={selectedId} onSelect={onToggleConstellation} />
      </div>
    </div>
  );
}
