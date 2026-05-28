/**
 * Economy curves — the pure math behind generators, bulk-buy, and the action
 * ribbon's ROI suggestions.
 *
 * Cost grows geometrically: cost(L) = floor(baseCost × multiplier^L), with the
 * multiplier defaulting to 1.15 (range 1.07–1.15 per docs/idle-design.md rule 3).
 * Bulk totals and max-affordable use the closed-form geometric sum so the two
 * stay mutually consistent (the Max button's count always matches its quoted
 * cost).
 *
 * These are the kit's own implementations rather than RundotGameAPI.numbers
 * helpers, so they run in unit tests and dev without the host environment.
 */

/**
 * Floor with a small relative epsilon. `baseCost × multiplier^level` is meant to
 * be the floor of an *idealized* real value, but float64 represents factors like
 * 1.15 imprecisely (100 × 1.15 = 114.999…), so a naive floor undershoots by one
 * at integer boundaries. The relative epsilon rescues values that should be whole
 * without disturbing genuinely fractional costs.
 */
function floorWithEpsilon(value: number): number {
  return Math.floor(value * (1 + 1e-9));
}

/** Cost to purchase a single level `level` (0-indexed). */
export function costForLevel(baseCost: number, multiplier: number, level: number): number {
  return floorWithEpsilon(baseCost * multiplier ** level);
}

/**
 * Total cost to buy `quantity` consecutive levels starting at `currentLevel`.
 * Uses the closed-form geometric series, floored once.
 */
export function totalCostForLevels(
  baseCost: number,
  multiplier: number,
  currentLevel: number,
  quantity: number,
): number {
  if (quantity <= 0) return 0;
  if (multiplier <= 1) {
    return Math.floor(baseCost * quantity);
  }
  const startCost = baseCost * multiplier ** currentLevel;
  const sum = (startCost * (multiplier ** quantity - 1)) / (multiplier - 1);
  return floorWithEpsilon(sum);
}

/**
 * How many consecutive levels `cash` can buy starting at `currentLevel`.
 * Inverse of {@link totalCostForLevels}; never negative.
 */
export function maxAffordableLevels(
  cash: number,
  baseCost: number,
  multiplier: number,
  currentLevel: number,
): number {
  if (cash <= 0) return 0;
  if (multiplier <= 1) {
    return Math.floor(cash / baseCost);
  }
  const startCost = baseCost * multiplier ** currentLevel;
  const ratio = 1 + (cash * (multiplier - 1)) / startCost;
  // +1e-9 rescues exact-affordability boundaries from log/float undershoot.
  const count = Math.floor(Math.log(ratio) / Math.log(multiplier) + 1e-9);
  return count > 0 ? count : 0;
}

/**
 * Units of soft currency produced per second at a given level.
 * Zero at level 0 (the generator is "locked"). `managerBonus` is the fractional
 * automation boost (e.g. 0.5 → +50%).
 */
export function productionPerSecond(
  baseRate: number,
  level: number,
  managerBonus = 0,
): number {
  return baseRate * level * (1 + managerBonus);
}

/** Units produced in one full production cycle of `durationSeconds`. */
export function productionPerCycle(
  baseRate: number,
  level: number,
  durationSeconds: number,
  managerBonus = 0,
): number {
  return productionPerSecond(baseRate, level, managerBonus) * durationSeconds;
}
