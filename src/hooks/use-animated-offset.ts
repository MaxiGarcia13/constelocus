import { useEffect, useRef, useState } from 'react';

// Duration scales with distance so drag-to-spin (a few minutes per move) stays instant.
const MS_PER_MINUTE_OF_CHANGE = 4;
const MAX_ANIMATION_MS = 500;
const MIN_ANIMATION_MS = 16;

function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useAnimatedOffset(targetMinutes: number): number {
  const [animatedMinutes, setAnimatedMinutes] = useState(targetMinutes);
  const currentRef = useRef(targetMinutes);

  useEffect(() => {
    const from = currentRef.current;
    const distance = targetMinutes - from;
    const duration = Math.min(MAX_ANIMATION_MS, Math.abs(distance) * MS_PER_MINUTE_OF_CHANGE);
    const animate = duration >= MIN_ANIMATION_MS && !prefersReducedMotion();
    const startedAt = performance.now();
    let frameId = 0;

    function step(now: number) {
      const progress = animate
        ? Math.min(1, (now - startedAt) / duration)
        : 1;
      const value = from + distance * easeOutCubic(progress);
      currentRef.current = value;
      setAnimatedMinutes(value);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    }

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetMinutes]);

  return animatedMinutes;
}
