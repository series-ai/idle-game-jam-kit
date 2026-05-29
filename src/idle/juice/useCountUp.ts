/**
 * useCountUp — animate a displayed number toward `target`.
 *
 * On mount the display equals the target (no distracting count-from-zero on
 * load). A single, long-lived rAF loop then eases the display toward whatever
 * the latest target is — read from a ref, not the effect closure — so the
 * animation never restarts. That matters because soft currency changes every
 * frame while an automated generator runs: a per-change tween would restart
 * 60×/sec and visibly stall behind the real balance. This loop just follows the
 * moving target with a small, bounded trail, and still eases discrete jumps
 * (buys, collects) the same way.
 *
 * Falls back to the live target with no animation in environments without rAF
 * (jsdom tests, SSR).
 */
import { useEffect, useRef, useState } from 'react';
import { approach } from './countup';

/** tau = durationMs / this, so ~98% of a discrete jump is closed by durationMs. */
const SETTLE_DIVISOR = 4;

export function useCountUp(target: number, durationMs = 600): number {
  const [display, setDisplay] = useState(target);
  const targetRef = useRef(target);
  const displayRef = useRef(target);
  targetRef.current = target; // always the latest, read inside the loop

  const hasRaf = typeof requestAnimationFrame === 'function';

  useEffect(() => {
    if (!hasRaf) return;
    const tau = Math.max(durationMs, 1) / SETTLE_DIVISOR;
    let raf = 0;
    let last = 0;
    let primed = false;
    const loop = (now: number) => {
      if (!primed) {
        last = now;
        primed = true;
      }
      const dt = now - last;
      last = now;
      if (displayRef.current !== targetRef.current) {
        const next = approach(displayRef.current, targetRef.current, dt, tau);
        displayRef.current = next;
        setDisplay(next);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [durationMs, hasRaf]);

  return hasRaf ? display : target;
}
