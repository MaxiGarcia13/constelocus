import { useCallback, useEffect, useState } from 'react';

export const SKY_TIME_MIN_OFFSET = -12 * 60;
export const SKY_TIME_MAX_OFFSET = 18 * 60;

const LIVE_TICK_MS = 60_000;

export function useSkyTime() {
  const [offsetMinutes, setOffsetMinutes] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const date = new Date(nowMs + offsetMinutes * 60_000);
  const isNow = offsetMinutes === 0;

  useEffect(() => {
    if (!isNow) {
      return;
    }
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, LIVE_TICK_MS);
    return () => window.clearInterval(id);
  }, [isNow]);

  const resetToNow = useCallback(() => {
    setNowMs(Date.now());
    setOffsetMinutes(0);
  }, []);

  const jumpToDate = useCallback((target: Date) => {
    const base = Date.now();
    setNowMs(base);
    const minutes = Math.round((target.getTime() - base) / 60_000);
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
