import type { ConstellationSighting } from '@/domain/tonight';
import { useTranslation } from 'react-i18next';
import { StatusBadge } from '@/components/ui/status-badge';
import { SurfacePanel } from '@/components/ui/surface-panel';
import { formatPeakTime } from '@/domain/tonight';
import { formatConstellationName, formatMythology } from '@/i18n/format-catalog';
import { formatCardinalAbbrev, formatWhereToLook } from '@/i18n/format-directions';

interface DetailPanelProps {
  sighting: ConstellationSighting | null;
  onJumpToBestTime?: (peakAt: Date) => void;
  onClearSelection?: () => void;
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-md bg-surface-container-low p-2">
      <p className="text-xs text-on-surface-variant">{label}</p>
      <p className="font-mono text-sm text-on-surface tabular-nums">{value}</p>
    </div>
  );
}

export function DetailPanel({ sighting, onJumpToBestTime, onClearSelection }: DetailPanelProps) {
  const { t, i18n } = useTranslation();

  if (!sighting) {
    return (
      <SurfacePanel framed={false} className="flex flex-col gap-2 p-2 lg:gap-4 lg:p-4">
        <p className="text-xs font-semibold tracking-wide text-outline uppercase">{t('detail.whereToLook')}</p>
        <p className="text-sm text-on-surface-variant">
          {t('detail.emptyHint')}
        </p>
      </SurfacePanel>
    );
  }

  const canJumpToPeak
    = sighting.peakAltitudeDegrees > 0
      && sighting.status !== 'visible'
      && typeof onJumpToBestTime === 'function';

  const bearing = `${Math.round(sighting.azimuthDegrees)}° ${formatCardinalAbbrev(t, sighting.azimuthDegrees)}`;
  const elevation = t('detail.elevationValue', {
    degrees: Math.round(sighting.altitudeDegrees),
  });
  const brightest = `${sighting.brightestStar.name} (${sighting.brightestStar.magnitude.toFixed(2)} mag)`;

  return (
    <SurfacePanel framed={false} className="flex flex-col gap-2 p-2 lg:gap-4 lg:p-4" data-testid="detail-panel" tone="low">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-outline uppercase">{t('detail.whereToLook')}</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-on-surface lg:text-2xl">
            {formatConstellationName(t, sighting.constellation.id)}
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            {t('detail.constellationMeta', { genitive: sighting.constellation.genitive })}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge status={sighting.status} />
          {onClearSelection
            ? (
                <button
                  type="button"
                  aria-label={t('detail.clearSelection')}
                  className="flex size-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  onClick={onClearSelection}
                >
                  <span className="material-symbols-outlined text-base" aria-hidden>close</span>
                </button>
              )
            : null}
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-md bg-surface-container-high p-2 lg:gap-4 lg:p-4">
        <span className="material-symbols-outlined shrink-0 text-primary" aria-hidden>navigation</span>
        <p className="text-sm text-on-surface">
          {formatWhereToLook(t, {
            altitudeDegrees: sighting.altitudeDegrees,
            azimuthDegrees: sighting.azimuthDegrees,
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MetricCard label={t('detail.compassBearing')} value={bearing} />
        <MetricCard label={t('detail.elevationAngle')} value={elevation} />
        <MetricCard label={t('detail.brightestStar')} value={brightest} />
        <MetricCard
          label={t('detail.bestTonight')}
          value={formatPeakTime(sighting.peakAt, i18n.language)}
        />
      </div>

      <div className="flex flex-col gap-1 pt-2 lg:gap-2 lg:pt-4">
        <p className="font-display text-sm font-semibold text-on-surface">{t('detail.originTitle')}</p>
        <p className="text-sm text-on-surface-variant">
          {formatMythology(t, sighting.constellation.id)}
        </p>
      </div>

      {canJumpToPeak
        ? (
            <button
              type="button"
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition hover:bg-secondary"
              onClick={() => onJumpToBestTime(sighting.peakAt)}
            >
              <span className="material-symbols-outlined text-base" aria-hidden>center_focus_strong</span>
              {t('detail.showBestTime')}
            </button>
          )
        : null}
    </SurfacePanel>
  );
}
