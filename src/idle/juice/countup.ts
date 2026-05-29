/**
 * Frame-rate-independent exponential smoothing — the math behind the currency
 * counter (docs/idle-design.md: "always-in-motion").
 *
 * Unlike a fixed-duration tween, this eases toward a *moving* target without
 * ever restarting, so a value that changes every animation frame (continuous
 * production crediting soft currency) tracks smoothly instead of stalling. Pure
 * so it can be tested without rAF; the useCountUp hook drives it over real time.
 */

/**
 * Fraction of the remaining gap to close over an elapsed step `dtMs`, given a
 * time constant `tauMs`. Frame-rate independent: a 32ms frame closes the same
 * proportion as two 16ms frames. A non-positive `tauMs` means "snap" (1).
 */
export function smoothingFactor(dtMs: number, tauMs: number): number {
  if (tauMs <= 0) return 1;
  return 1 - Math.exp(-Math.max(dtMs, 0) / tauMs);
}

/**
 * Ease `from` toward `to` by one step of `dtMs`. Snaps to `to` once the result
 * is within `epsilon` (sub-unit by default, so the counter settles exactly
 * instead of crawling asymptotically). Works in both directions.
 */
export function approach(
  from: number,
  to: number,
  dtMs: number,
  tauMs: number,
  epsilon = 0.5,
): number {
  const next = from + (to - from) * smoothingFactor(dtMs, tauMs);
  return Math.abs(to - next) < epsilon ? to : next;
}
