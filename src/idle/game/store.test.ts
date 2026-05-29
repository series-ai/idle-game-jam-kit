import { describe, it, expect } from 'vitest';
import { createGameStore } from './store';
import type { GeneratorDef } from './types';

const DEFS: GeneratorDef[] = [
  {
    id: 'g0',
    name: 'Gen Zero',
    baseCost: 50,
    costMultiplier: 1.15,
    baseRate: 1,
    baseDurationSeconds: 5,
    managerHireCost: 1000,
  },
  {
    id: 'g1',
    name: 'Gen One',
    baseCost: 500,
    costMultiplier: 1.15,
    baseRate: 10,
    baseDurationSeconds: 5,
    managerHireCost: 2000,
  },
];

function freshStore(seedSoft = 50) {
  return createGameStore(DEFS, { ledger: { soft: seedSoft, premium: 0, prestige: 0 } });
}

describe('createGameStore', () => {
  it('initializes every generator at level 0, not automated', () => {
    const s = freshStore().getState();
    expect(s.generators.g0).toEqual({ level: 0, automated: false, pending: 0 });
    expect(s.generators.g1.level).toBe(0);
  });

  it('seeds the ledger from initial state', () => {
    expect(freshStore(50).getState().ledger.soft).toBe(50);
  });
});

describe('buyGenerator', () => {
  it('spends soft currency and raises the level', () => {
    const store = freshStore(50);
    const result = store.getState().buyGenerator('g0', 1);
    expect(result.success).toBe(true);
    expect(result.levelsBought).toBe(1);
    expect(store.getState().generators.g0.level).toBe(1);
    expect(store.getState().ledger.soft).toBe(0); // 50 - 50
  });

  it('deposits premium currency into the piggy bank on a successful buy', () => {
    const store = freshStore(50);
    store.getState().buyGenerator('g0', 1);
    expect(store.getState().piggyBank).toBe(2); // +2 per buy (Egg Inc. pattern)
  });

  it('fails and changes nothing when unaffordable', () => {
    const store = freshStore(10);
    const result = store.getState().buyGenerator('g0', 1);
    expect(result.success).toBe(false);
    expect(store.getState().generators.g0.level).toBe(0);
    expect(store.getState().ledger.soft).toBe(10);
    expect(store.getState().piggyBank).toBe(0);
  });

  it('buys multiple levels with the geometric total cost', () => {
    const store = freshStore(215); // 50 + 57 (level1=floor(50*1.15)=57) ... use total
    // total for 2 levels from 0: floor(50 * (1.15^2 -1)/0.15) = floor(50*2.15)=107
    const store2 = freshStore(107);
    const r = store2.getState().buyGenerator('g0', 2);
    expect(r.success).toBe(true);
    expect(store2.getState().generators.g0.level).toBe(2);
    expect(store2.getState().ledger.soft).toBe(0);
    expect(store.getState().ledger.soft).toBe(215); // untouched store
  });
});

describe('hireManager', () => {
  it('spends the hire cost and automates the generator', () => {
    const store = freshStore(1000);
    const ok = store.getState().hireManager('g0');
    expect(ok).toBe(true);
    expect(store.getState().generators.g0.automated).toBe(true);
    expect(store.getState().ledger.soft).toBe(0);
  });

  it('fails when the player cannot afford the manager', () => {
    const store = freshStore(500);
    expect(store.getState().hireManager('g0')).toBe(false);
    expect(store.getState().generators.g0.automated).toBe(false);
  });
});

describe('tick', () => {
  it('an automated generator credits soft currency directly', () => {
    const store = freshStore(50);
    store.getState().buyGenerator('g0', 1); // level 1, soft → 0
    store.setState({ generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } } });
    store.getState().tick(10); // 10s at rate 1/sec = 10 units
    expect(store.getState().ledger.soft).toBe(10);
  });

  it('a manual generator fills pending, capped at one cycle', () => {
    const store = freshStore(50);
    store.setState({ generators: { ...store.getState().generators, g0: { level: 2, automated: false, pending: 0 } } });
    // rate = 1*2 = 2/sec; one cycle = 2 * 5s = 10 units
    store.getState().tick(3); // 6 units
    expect(store.getState().generators.g0.pending).toBeCloseTo(6);
    store.getState().tick(100); // would be huge, but capped at one cycle = 10
    expect(store.getState().generators.g0.pending).toBeCloseTo(10);
  });

  it('applies the prestige multiplier to production', () => {
    const store = freshStore(0);
    store.setState({
      ledger: { soft: 0, premium: 0, prestige: 10 }, // multiplier = 1 + 10*0.1 = 2x
      generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } },
    });
    store.getState().tick(10); // base 10 units * 2x = 20
    expect(store.getState().ledger.soft).toBe(20);
  });
});

describe('collectGenerator', () => {
  it('moves pending into soft currency and returns the amount', () => {
    const store = freshStore(0);
    store.setState({ generators: { ...store.getState().generators, g0: { level: 1, automated: false, pending: 8 } } });
    const collected = store.getState().collectGenerator('g0');
    expect(collected).toBe(8);
    expect(store.getState().ledger.soft).toBe(8);
    expect(store.getState().generators.g0.pending).toBe(0);
  });
});

describe('prestige', () => {
  it('resets the run and grants prestige currency when eligible', () => {
    const store = freshStore(0);
    store.setState({ lifetimeSoftEarned: 100_000, ledger: { soft: 9999, premium: 30, prestige: 0 } });
    store.setState({ generators: { ...store.getState().generators, g0: { level: 7, automated: true, pending: 4 } } });

    const result = store.getState().prestige();
    expect(result).not.toBeNull();
    expect(result!.earned).toBe(10); // sqrt(100000/1000)=10
    const s = store.getState();
    expect(s.ledger.prestige).toBe(10);
    expect(s.prestigeCount).toBe(1);
    // run reset
    expect(s.generators.g0.level).toBe(0);
    expect(s.generators.g0.automated).toBe(false);
    expect(s.lifetimeSoftEarned).toBe(0);
    // premium + piggy bank preserved
    expect(s.ledger.premium).toBe(30);
  });

  it('returns null and changes nothing when not eligible', () => {
    const store = freshStore(0);
    store.setState({ lifetimeSoftEarned: 500 }); // earns 0
    expect(store.getState().prestige()).toBeNull();
    expect(store.getState().prestigeCount).toBe(0);
  });
});

describe('breakPiggyBank', () => {
  it('moves the accumulated piggy balance into premium currency and resets it', () => {
    const store = freshStore(0);
    store.setState({ piggyBank: 480, ledger: { soft: 0, premium: 10, prestige: 0 } });
    const claimed = store.getState().breakPiggyBank();
    expect(claimed).toBe(480);
    expect(store.getState().ledger.premium).toBe(490);
    expect(store.getState().piggyBank).toBe(0);
  });

  it('returns 0 and changes nothing when the bank is empty', () => {
    const store = freshStore(0);
    expect(store.getState().breakPiggyBank()).toBe(0);
    expect(store.getState().ledger.premium).toBe(0);
  });
});

describe('claimDailyGift', () => {
  const DAY_MS = 86_400_000;
  const rewards = [
    { currency: 'soft' as const, amount: 1000 },
    { currency: 'premium' as const, amount: 25 },
    { currency: 'soft' as const, amount: 1000 },
    { currency: 'soft' as const, amount: 1000 },
    { currency: 'soft' as const, amount: 1000 },
    { currency: 'premium' as const, amount: 50 },
    { currency: 'soft' as const, amount: 1000 },
  ];

  it('credits the day reward and records the claim day', () => {
    const store = freshStore(0);
    const now = DAY_MS * 100 + 1000; // day 100, reward index 100%7=2 → soft 1000
    const reward = store.getState().claimDailyGift(now, rewards);
    expect(reward).toEqual({ currency: 'soft', amount: 1000 });
    expect(store.getState().ledger.soft).toBe(1000);
    expect(store.getState().lastDailyGiftDay).toBe(100);
  });

  it('refuses a second claim on the same day', () => {
    const store = freshStore(0);
    const now = DAY_MS * 100 + 1000;
    store.getState().claimDailyGift(now, rewards);
    const second = store.getState().claimDailyGift(now + 5000, rewards);
    expect(second).toBeNull();
    expect(store.getState().ledger.soft).toBe(1000); // unchanged
  });

  it('allows a claim the next day (streak-free)', () => {
    const store = freshStore(0);
    store.getState().claimDailyGift(DAY_MS * 100 + 1000, rewards);
    const next = store.getState().claimDailyGift(DAY_MS * 101 + 1000, rewards);
    expect(next).not.toBeNull();
    expect(store.getState().lastDailyGiftDay).toBe(101);
  });
});

describe('updateGeneratorDef (live tuning)', () => {
  it('changes a def so subsequent buys use the new cost', () => {
    const store = freshStore(100);
    store.getState().updateGeneratorDef('g0', { baseCost: 100 });
    expect(store.getState().defs.find((d) => d.id === 'g0')!.baseCost).toBe(100);
    // level 0 cost is now 100, affordable with 100 soft
    expect(store.getState().buyGenerator('g0', 1).success).toBe(true);
    expect(store.getState().ledger.soft).toBe(0);
  });

  it('changes the production rate felt by tick', () => {
    const store = freshStore(0);
    store.getState().updateGeneratorDef('g0', { baseRate: 10 });
    store.setState({ generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } } });
    store.getState().tick(1); // rate now 10/s
    expect(store.getState().ledger.soft).toBe(10);
  });

  it('ignores unknown generator ids', () => {
    const store = freshStore(0);
    expect(() => store.getState().updateGeneratorDef('nope', { baseCost: 5 })).not.toThrow();
  });
});

describe('tuning slice', () => {
  it('ships sensible defaults', () => {
    const t = freshStore().getState().tuning;
    expect(t.offlineCapSeconds).toBe(4 * 3600);
    expect(t.prestigeDivisor).toBe(1000);
    expect(t.prestigeMultiplierPerPoint).toBeCloseTo(0.1);
    expect(t.piggyCapacity).toBe(500);
  });

  it('updateTuning changes the prestige currency formula', () => {
    const store = freshStore(0);
    store.setState({ lifetimeSoftEarned: 10_000 });
    store.getState().updateTuning({ prestigeDivisor: 100 }); // sqrt(10000/100)=10
    const result = store.getState().prestige();
    expect(result!.earned).toBe(10);
  });

  it('updateTuning changes the multiplier-per-point felt by production', () => {
    const store = freshStore(0);
    store.setState({
      ledger: { soft: 0, premium: 0, prestige: 10 },
      generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } },
    });
    store.getState().updateTuning({ prestigeMultiplierPerPoint: 0.5 }); // mult = 1 + 10*0.5 = 6
    store.getState().tick(1); // base 1/s * 6 = 6
    expect(store.getState().ledger.soft).toBe(6);
  });
});

describe('spendPremium', () => {
  it('debits premium and returns true when affordable', () => {
    const store = freshStore(0);
    store.setState({ ledger: { soft: 0, premium: 300, prestige: 0 } });
    expect(store.getState().spendPremium(150)).toBe(true);
    expect(store.getState().ledger.premium).toBe(150);
  });

  it('returns false and changes nothing when premium is insufficient', () => {
    const store = freshStore(0);
    store.setState({ ledger: { soft: 0, premium: 100, prestige: 0 } });
    expect(store.getState().spendPremium(150)).toBe(false);
    expect(store.getState().ledger.premium).toBe(100);
  });

  it('refuses a non-positive amount', () => {
    const store = freshStore(0);
    store.setState({ ledger: { soft: 0, premium: 100, prestige: 0 } });
    expect(store.getState().spendPremium(0)).toBe(false);
    expect(store.getState().ledger.premium).toBe(100);
  });
});

describe('timeSkip', () => {
  it('grants automated production for the skipped duration and returns it', () => {
    const store = freshStore(0);
    store.setState({ generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } } });
    const granted = store.getState().timeSkip(10); // rate 1/s * 10s
    expect(granted).toBe(10);
    expect(store.getState().ledger.soft).toBe(10);
    expect(store.getState().lifetimeSoftEarned).toBe(10);
  });

  it('counts only automated generators, like offline accrual', () => {
    const store = freshStore(0);
    store.setState({
      generators: {
        g0: { level: 1, automated: true, pending: 0 }, // 1/s automated
        g1: { level: 1, automated: false, pending: 0 }, // 10/s but manual → excluded
      },
    });
    expect(store.getState().timeSkip(10)).toBe(10);
  });

  it('applies the prestige multiplier', () => {
    const store = freshStore(0);
    store.setState({
      ledger: { soft: 0, premium: 0, prestige: 10 }, // 2x
      generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } },
    });
    expect(store.getState().timeSkip(10)).toBe(20);
  });

  it('grants nothing when no generator is automated', () => {
    const store = freshStore(0);
    store.setState({ generators: { ...store.getState().generators, g0: { level: 1, automated: false, pending: 0 } } });
    expect(store.getState().timeSkip(10)).toBe(0);
    expect(store.getState().ledger.soft).toBe(0);
  });

  it('is a no-op for a non-positive duration', () => {
    const store = freshStore(0);
    store.setState({ generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } } });
    expect(store.getState().timeSkip(0)).toBe(0);
    expect(store.getState().timeSkip(-5)).toBe(0);
    expect(store.getState().ledger.soft).toBe(0);
  });
});

describe('grantCurrency', () => {
  it('credits premium directly (e.g. an IAP grant)', () => {
    const store = freshStore(0);
    store.getState().grantCurrency('premium', 25);
    expect(store.getState().ledger.premium).toBe(25);
  });

  it('credits soft through the capped, lifetime-tracked path', () => {
    const store = freshStore(0);
    store.getState().grantCurrency('soft', 5000);
    expect(store.getState().ledger.soft).toBe(5000);
    expect(store.getState().lifetimeSoftEarned).toBe(5000);
  });
});

describe('applyOfflineGain', () => {
  it('credits soft currency and tracks it as lifetime earnings', () => {
    const store = freshStore(0);
    store.getState().applyOfflineGain(5000);
    expect(store.getState().ledger.soft).toBe(5000);
    expect(store.getState().lifetimeSoftEarned).toBe(5000);
  });

  it('ignores non-positive gains', () => {
    const store = freshStore(0);
    store.getState().applyOfflineGain(0);
    store.getState().applyOfflineGain(-100);
    expect(store.getState().ledger.soft).toBe(0);
  });
});

describe('lifetimeSoftEarned tracking', () => {
  it('accumulates every soft credit (for the prestige formula)', () => {
    const store = freshStore(0);
    store.setState({ generators: { ...store.getState().generators, g0: { level: 1, automated: true, pending: 0 } } });
    store.getState().tick(10); // +10
    store.getState().tick(10); // +10
    expect(store.getState().lifetimeSoftEarned).toBe(20);
  });
});
