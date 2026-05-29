/**
 * Piggy Bank — the kit's first-purchase conversion engine (docs/idle-design.md
 * rule 10). A passive premium-currency accumulator: every generator buy deposits
 * a little, and once it's reasonably full the player can break it (an IAP) to
 * claim the lot. Loss aversion does the selling — by break time the player has
 * mentally claimed what's inside.
 *
 * Pure helpers here; the accumulated balance and the break action live in the
 * game store (deposit is wired into buyGenerator).
 */

/** Premium-currency capacity before overflow (Egg-Inc.-derived). */
export const DEFAULT_PIGGY_CAPACITY = 500;
/** Fraction of capacity required before breaking is allowed. */
export const DEFAULT_BREAK_THRESHOLD = 0.4;
/**
 * Premium released per RunBuck spent breaking the bank. The piggy is the 10x
 * on-ramp: 10 premium per RunBuck, vs the shop converter's flat 1:1. Loss
 * aversion does the selling (docs/idle-design.md rule 10).
 */
export const RUNBUCKS_PER_PREMIUM = 10;

/**
 * RunBucks cost to break a bank holding `amount` premium. Scales with the
 * accumulated amount at {@link RUNBUCKS_PER_PREMIUM} and rounds up so a break is
 * never free.
 */
export function breakCostRunbucks(amount: number): number {
  return Math.ceil(amount / RUNBUCKS_PER_PREMIUM);
}

/** Fill ratio. Can exceed 1 — deposits continue past capacity (overflow pressure). */
export function fillFraction(amount: number, capacity: number): number {
  return amount / capacity;
}

/** Whether the player has accumulated enough to break the bank. */
export function canBreak(
  amount: number,
  capacity: number,
  threshold = DEFAULT_BREAK_THRESHOLD,
): boolean {
  return amount >= capacity * threshold;
}

/** Whether the bank is full or overflowing (drives the "Break to claim!" nudge). */
export function isOverflowing(amount: number, capacity: number): boolean {
  return amount >= capacity;
}
