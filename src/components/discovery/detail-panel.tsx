import type { ConstellationSighting } from '@/domain/tonight';
import { GlassPanel } from '@/components/ui/glass-panel';
import { visibilityLabel, whereToLook } from '@/domain/directions';
import { formatPeakTime } from '@/domain/tonight';

interface DetailPanelProps {
  sighting: ConstellationSighting | null;
  onJumpToBestTime?: (peakAt: Date) => void;
}

export function DetailPanel({ sighting, onJumpToBestTime }: DetailPanelProps) {
  if (!sighting) {
    return (
      <GlassPanel className="p-4">
        <p className="text-xs tracking-wide text-fog-dim uppercase">Where to look</p>
        <p className="mt-2 text-sm text-fog-dim">
          Select a constellation from the list or search to highlight it on the sky.
        </p>
      </GlassPanel>
    );
  }

  const coords = {
    altitudeDegrees: sighting.altitudeDegrees,
    azimuthDegrees: sighting.azimuthDegrees,
  };
  const canJumpToPeak
    = sighting.peakAltitudeDegrees > 0
      && sighting.status !== 'visible'
      && typeof onJumpToBestTime === 'function';

  return (
    <GlassPanel className="p-4" data-testid="detail-panel">
      <p className="text-xs tracking-wide text-fog-dim uppercase">Where to look</p>
      <h2 className="mt-2 font-display text-3xl text-amber">{sighting.constellation.name}</h2>
      <p className="mt-2 text-sm text-fog">{whereToLook(coords)}</p>
      <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-fog-dim">Status</dt>
          <dd className="text-fog">{visibilityLabel(sighting.status)}</dd>
        </div>
        <div>
          <dt className="text-fog-dim">Bearing</dt>
          <dd className="text-fog">
            {Math.round(sighting.azimuthDegrees)}
            °
          </dd>
        </div>
        <div>
          <dt className="text-fog-dim">Elevation</dt>
          <dd className="text-fog">
            {Math.round(sighting.altitudeDegrees)}
            °
          </dd>
        </div>
        <div>
          <dt className="text-fog-dim">Brightest</dt>
          <dd className="text-fog">{sighting.brightestStar.name}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm text-fog-dim">{sighting.constellation.mythology}</p>
      <p className="mt-4 text-sm text-fog">
        Best viewing tonight around
        {' '}
        {formatPeakTime(sighting.peakAt)}
        {sighting.peakAltitudeDegrees > 0
          ? ` (${Math.round(sighting.peakAltitudeDegrees)}° elevation)`
          : ' (stays low or below the horizon)'}
        .
      </p>
      {canJumpToPeak
        ? (
            <button
              type="button"
              className="mt-4 w-full rounded-xl bg-amber/15 px-4 py-2 text-sm text-amber transition hover:bg-amber/25"
              onClick={() => onJumpToBestTime(sighting.peakAt)}
            >
              Show sky at best time
            </button>
          )
        : null}
    </GlassPanel>
  );
}
