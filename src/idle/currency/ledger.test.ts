import { describe, it, expect } from 'vitest';
import {
  createLedger,
  addCurrency,
  spendCurrency,
  canAfford,
  type CurrencyLedger,
} from './ledger';

describe('createLedger', () => {
  it('starts all three currencies at zero by default', () => {
    expect(createLedger()).toEqual({ soft: 0, premium: 0, prestige: 0 });
  });

  it('accepts seed overrides', () => {
    expect(createLedger({ soft: 50 })).toEqual({ soft: 50, premium: 0, prestige: 0 });
  });
});

describe('addCurrency', () => {
  it('increases the named currency without mutating the input', () => {
    const before = createLedger({ soft: 10 });
    const after = addCurrency(before, 'soft', 5);
    expect(after.soft).toBe(15);
    expect(before.soft).toBe(10); // immutable
  });

  it('leaves other currencies untouched', () => {
    const after = addCurrency(createLedger({ premium: 3 }), 'soft', 5);
    expect(after).toEqual({ soft: 5, premium: 3, prestige: 0 });
  });

  it('clamps to a cap when provided', () => {
    const after = addCurrency(createLedger({ soft: 95 }), 'soft', 20, 100);
    expect(after.soft).toBe(100);
  });

  it('does not clamp when already at cap and adding zero', () => {
    const after = addCurrency(createLedger({ soft: 100 }), 'soft', 0, 100);
    expect(after.soft).toBe(100);
  });

  it('ignores negative add amounts (use spend instead)', () => {
    const after = addCurrency(createLedger({ soft: 10 }), 'soft', -5);
    expect(after.soft).toBe(10);
  });
});

describe('canAfford', () => {
  it('is true when balance meets or exceeds the cost', () => {
    const ledger = createLedger({ soft: 100 });
    expect(canAfford(ledger, 'soft', 100)).toBe(true);
    expect(canAfford(ledger, 'soft', 50)).toBe(true);
  });

  it('is false when balance is below the cost', () => {
    expect(canAfford(createLedger({ soft: 40 }), 'soft', 50)).toBe(false);
  });
});

describe('spendCurrency', () => {
  it('debits the balance and reports success when affordable', () => {
    const result = spendCurrency(createLedger({ soft: 100 }), 'soft', 30);
    expect(result.success).toBe(true);
    expect(result.ledger.soft).toBe(70);
  });

  it('reports failure and leaves the ledger unchanged when unaffordable', () => {
    const before = createLedger({ soft: 20 });
    const result = spendCurrency(before, 'soft', 50);
    expect(result.success).toBe(false);
    expect(result.ledger).toEqual(before);
  });

  it('does not mutate the input ledger', () => {
    const before = createLedger({ premium: 200 });
    spendCurrency(before, 'premium', 199);
    expect(before.premium).toBe(200);
  });

  it('allows spending the exact balance to zero', () => {
    const result = spendCurrency(createLedger({ prestige: 5 }), 'prestige', 5);
    expect(result.success).toBe(true);
    expect(result.ledger.prestige).toBe(0);
  });
});

describe('ledger type shape', () => {
  it('has exactly three currency keys', () => {
    const ledger: CurrencyLedger = createLedger();
    expect(Object.keys(ledger).sort()).toEqual(['premium', 'prestige', 'soft']);
  });
});
