/**
 * Prestige math (docs/idle-design.md rule 5).
 *
 * Prestige currency is a permanent multiplier substrate earned by soft-resetting
 * a run. The default formulas are the genre canon; creators tune them per game.
 */

/** Default soft-earned divisor inside the prestige sqrt formula. */
export const DEFAULT_PRESTIGE_DIVISOR = 1000;
/** Default production multiplier added per point of prestige currency. */
export const DEFAULT_MULTIPLIER_PER_POINT = 0.1;

/**
 * Prestige currency added by a reset: floor(sqrt(lifetimeSoftEarned / divisor)).
 * `divisor` is creator-tunable (lower → faster prestige growth).
 */
export function prestigeCurrencyEarned(
  lifetimeSoftEarned: number,
  divisor: number = DEFAULT_PRESTIGE_DIVISOR,
): number {
  if (lifetimeSoftEarned <= 0) return 0;
  return Math.floor(Math.sqrt(lifetimeSoftEarned / divisor));
}

/**
 * Permanent production multiplier from a prestige-currency balance:
 * 1 + balance × perPoint. `perPoint` is creator-tunable.
 */
export function prestigeMultiplier(
  totalPrestigeCurrency: number,
  perPoint: number = DEFAULT_MULTIPLIER_PER_POINT,
): number {
  return 1 + totalPrestigeCurrency * perPoint;
}

/**
 * Whether a reset is worth offering. True once the run would earn at least
 * `minimum` prestige currency (default 1).
 */
export function canPrestige(
  lifetimeSoftEarned: number,
  minimum = 1,
  divisor: number = DEFAULT_PRESTIGE_DIVISOR,
): boolean {
  return prestigeCurrencyEarned(lifetimeSoftEarned, divisor) >= minimum;
}
