/**
 * Prestige math (docs/idle-design.md rule 5).
 *
 * Prestige currency is a permanent multiplier substrate earned by soft-resetting
 * a run. The default formulas are the genre canon; creators tune them per game.
 */

/** Prestige currency added by a reset: floor(sqrt(lifetimeSoftEarned / 1000)). */
export function prestigeCurrencyEarned(lifetimeSoftEarned: number): number {
  if (lifetimeSoftEarned <= 0) return 0;
  return Math.floor(Math.sqrt(lifetimeSoftEarned / 1000));
}

/** Permanent production multiplier from a prestige-currency balance: 1 + balance × 0.1. */
export function prestigeMultiplier(totalPrestigeCurrency: number): number {
  return 1 + totalPrestigeCurrency * 0.1;
}

/**
 * Whether a reset is worth offering. True once the run would earn at least
 * `minimum` prestige currency (default 1).
 */
export function canPrestige(lifetimeSoftEarned: number, minimum = 1): boolean {
  return prestigeCurrencyEarned(lifetimeSoftEarned) >= minimum;
}
