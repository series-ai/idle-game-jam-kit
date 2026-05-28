/**
 * useCountUp — animate a displayed number toward `target` whenever it changes.
 *
 * On mount the display equals the target (no distracting count-from-zero on
 * load); subsequent changes ease over `durationMs`. Returns the live display
 * value for rendering (callers format it). rAF-driven; falls back to the target
 * immediately in environments without rAF (e.g. jsdom tests).
 */
import { useEffect, useRef, useState } from 'react';
import { countUpValue } from './countup';

export function useCountUp(target: number, durationMs = 600): number {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);
  const prevTarget = useRef(target);

  useEffect(() => {
    if (target === prevTarget.current) return;
    const from = fromRef.current;
    prevTarget.current = target;

    if (typeof requestAnimationFrame !== 'function') {
      fromRef.current = target;
      setDisplay(target);
      return;
    }

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const value = countUpValue(from, target, elapsed, durationMs);
      fromRef.current = value;
      setDisplay(value);
      if (elapsed < durationMs) {
        raf = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
        setDisplay(target);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return display;
}
