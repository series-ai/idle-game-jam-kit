/**
 * Count-up easing — the math behind the currency tick-up animation
 * (docs/idle-design.md: "always-in-motion"). Pure so it can be tested without
 * rAF; the useCountUp hook drives it over real time.
 */

/** Ease-out quadratic: fast start, gentle settle. Input clamped to [0,1]. */
export function easeOutQuad(t: number): number {
  const c = Math.min(Math.max(t, 0), 1);
  return 1 - (1 - c) * (1 - c);
}

/** Eased value between `from` and `to` at `elapsedMs` of a `durationMs` tween. */
export function countUpValue(
  from: number,
  to: number,
  elapsedMs: number,
  durationMs: number,
): number {
  if (durationMs <= 0) return to;
  return from + (to - from) * easeOutQuad(elapsedMs / durationMs);
}
