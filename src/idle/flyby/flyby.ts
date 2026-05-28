/**
 * Flyby microevent reward math (docs/idle-design.md rule 7).
 *
 * A tapped flyby grants a few seconds of the player's best generator output —
 * small enough that missing it doesn't sting, big enough that catching it feels
 * good. A rewarded ad multiplies it 10×.
 */

/** Seconds of best-generator output granted by a 1× flyby tap. */
export const FLYBY_BASE_SECONDS = 5;
/** Reward multiplier when boosted by a rewarded ad. */
export const FLYBY_AD_MULTIPLIER = 10;

/** Soft-currency reward for a flyby tap. `multiplier` is 1 (tap) or 10 (ad). */
export function flybyReward(bestRatePerSecond: number, multiplier: 1 | 10): number {
  return bestRatePerSecond * FLYBY_BASE_SECONDS * multiplier;
}
