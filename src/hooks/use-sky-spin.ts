import type { RefObject } from 'react';
import { useCallback, useRef } from 'react';
import { dragToSpinMinutes } from '@/domain/sky-spin';
import { SKY_TIME_MAX_OFFSET, SKY_TIME_MIN_OFFSET } from '@/hooks/use-sky-time';

interface UseSkySpinOptions {
  offsetMinutes: number;
  onOffsetChange: (minutes: number) => void;
  headingDegrees: number | null;
  horizonRadiusRef: RefObject<number>;
}

export function useSkySpin({
  offsetMinutes,
  onOffsetChange,
  headingDegrees,
  horizonRadiusRef,
}: UseSkySpinOptions): (dragPixels: number) => void {
  const latestRef = useRef({ offsetMinutes, onOffsetChange, headingDegrees });
  latestRef.current = { offsetMinutes, onOffsetChange, headingDegrees };
  // Sub-minute drag is carried over so slow drags still move time instead of rounding to zero.
  const carryRef = useRef(0);

  return useCallback((dragPixels: number) => {
    const { offsetMinutes: current, onOffsetChange: apply, headingDegrees: heading } = latestRef.current;
    const deltaMinutes = carryRef.current
      + dragToSpinMinutes(dragPixels, horizonRadiusRef.current || 0, heading ?? 0);
    const wholeMinutes = Math.trunc(deltaMinutes);
    carryRef.current = deltaMinutes - wholeMinutes;
    if (wholeMinutes === 0) {
      return;
    }
    const next = Math.min(SKY_TIME_MAX_OFFSET, Math.max(SKY_TIME_MIN_OFFSET, current + wholeMinutes));
    latestRef.current.offsetMinutes = next;
    apply(next);
  }, [horizonRadiusRef]);
}
