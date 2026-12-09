import { useCallback, useEffect, useRef, useState } from 'react';

export const SKY_TIME_MIN_OFFSET = -12 * 60;
export const SKY_TIME_MAX_OFFSET = 18 * 60;

const LIVE_TICK_MS = 60_000;

export function useSkyTime() {
  const [offsetMinutes, setOffsetMinutes] = useState(0);
  const [, setClockTick] = useState(0);
  const nowRef = useRef(Date.now());
  const date = new Date(nowRef.current + offsetMinutes * 60_000);

  const isNow = offsetMinutes === 0;

  useEffect(() => {
    if (!isNow) {
      return;
    }
    nowRef.current = Date.now();
    setClockTick((tick) => tick + 1);
    const id = window.setInterval(() => {
      nowRef.current = Date.now();
      setClockTick((tick) => tick + 1);
    }, LIVE_TICK_MS);
    return () => window.clearInterval(id);
  }, [isNow]);

  const resetToNow = useCallback(() => {
    nowRef.current = Date.now();
    setOffsetMinutes(0);
  }, []);

  const jumpToDate = useCallback((target: Date) => {
    const minutes = Math.round((target.getTime() - nowRef.current) / 60_000);
    setOffsetMinutes(Math.min(SKY_TIME_MAX_OFFSET, Math.max(SKY_TIME_MIN_OFFSET, minutes)));
  }, []);

  return {
    date,
    offsetMinutes,
    setOffsetMinutes,
    resetToNow,
    jumpToDate,
    isNow,
  };
}
