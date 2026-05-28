/**
 * Currency ledger — pure, immutable logic for the kit's three currencies.
 *
 * Three currencies, no more (docs/idle-design.md rule 2): soft (production
 * output), premium (time-skips / piggy-bank source), prestige (permanent
 * multiplier substrate). The type is locked to exactly these three; adding a
 * fourth requires editing the union, which is the intended friction.
 *
 * These functions never mutate their input — they return a new ledger — so the
 * Zustand store and tests can rely on referential change detection.
 */

export type CurrencyId = 'soft' | 'premium' | 'prestige';

export type CurrencyLedger = Record<CurrencyId, number>;

/** A fresh ledger, optionally seeded with starting balances. */
export function createLedger(seed: Partial<CurrencyLedger> = {}): CurrencyLedger {
  return { soft: 0, premium: 0, prestige: 0, ...seed };
}

/**
 * Add to a currency. Ignores non-positive amounts (use {@link spendCurrency} to
 * debit). When `cap` is provided, the result is clamped to it.
 */
export function addCurrency(
  ledger: CurrencyLedger,
  id: CurrencyId,
  amount: number,
  cap?: number,
): CurrencyLedger {
  if (amount <= 0) return ledger;
  let next = ledger[id] + amount;
  if (cap !== undefined && next > cap) next = cap;
  return { ...ledger, [id]: next };
}

/** Whether the ledger can cover `cost` of the given currency. */
export function canAfford(ledger: CurrencyLedger, id: CurrencyId, cost: number): boolean {
  return ledger[id] >= cost;
}

export interface SpendResult {
  /** True when the spend went through; false when the balance was insufficient. */
  success: boolean;
  /** The resulting ledger (unchanged on failure). */
  ledger: CurrencyLedger;
}

/**
 * Debit a currency. "Insufficient funds" is an expected gameplay branch — the
 * caller (e.g. a buy button) checks {@link canAfford} first — so this returns a
 * result with `success: false` rather than throwing.
 */
export function spendCurrency(
  ledger: CurrencyLedger,
  id: CurrencyId,
  cost: number,
): SpendResult {
  if (!canAfford(ledger, id, cost)) {
    return { success: false, ledger };
  }
  return { success: true, ledger: { ...ledger, [id]: ledger[id] - cost } };
}
