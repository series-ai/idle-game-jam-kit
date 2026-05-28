/**
 * Phase 8 smoke tests — exercise the assembled product end-to-end at the store
 * level (the integration that per-module unit tests can't prove on their own).
 *
 * Flow A (full demo): buy → produce → accumulate → first prestige.
 * Flow B (reskin): a different content set drives the same kit code.
 * Flow C (primitives): the store works standalone from raw defs.
 * Toggle test: an invalid flag combo throws a named boot error.
 */
import { describe, it, expect } from 'vitest';
import { createGameStore } from '../../idle/game/store';
import { canPrestige } from '../../idle/prestige/formulas';
import { calculateOfflineProgress, DEFAULT_OFFLINE_CAP_SECONDS } from '../../idle/offline-progress/accrual';
import { productionPerSecond } from '../../idle/economy/curves';
import { validateKitConfig, type KitModuleConfig } from '../../lib/kit-runtime';
import { SLOW_POUR_GENERATORS } from '../content/generators';
import type { GeneratorDef } from '../../idle/game/types';

describe('Flow A — full Slow Pour demo to first prestige', () => {
  it('buys, produces, and reaches an eligible first prestige that resets the run', () => {
    const store = createGameStore([...SLOW_POUR_GENERATORS], {
      ledger: { soft: 50, premium: 0, prestige: 0 },
    });
    const first = SLOW_POUR_GENERATORS[0]!;

    // Buy the first generator (FTUE step 1) — spends the starting 50.
    expect(store.getState().buyGenerator(first.id, 1).success).toBe(true);
    expect(store.getState().generators[first.id]!.level).toBe(1);

    // It's manual: production fills pending, collecting banks it.
    store.getState().tick(first.baseDurationSeconds);
    expect(store.getState().generators[first.id]!.pending).toBeGreaterThan(0);
    const collected = store.getState().collectGenerator(first.id);
    expect(collected).toBeGreaterThan(0);

    // Fast-forward enough production to clear the prestige threshold.
    // Hire a manager so production is continuous, then fast-forward.
    store.setState({ ledger: { ...store.getState().ledger, soft: first.managerHireCost } });
    expect(store.getState().hireManager(first.id)).toBe(true);
    store.getState().tick(5000);

    expect(canPrestige(store.getState().lifetimeSoftEarned)).toBe(true);
    const result = store.getState().prestige();
    expect(result).not.toBeNull();
    expect(result!.earned).toBeGreaterThanOrEqual(1);
    expect(store.getState().prestigeCount).toBe(1);
    expect(store.getState().ledger.prestige).toBeGreaterThanOrEqual(1);
    // Run reset to a fresh state.
    expect(store.getState().generators[first.id]!.level).toBe(0);
    expect(store.getState().lifetimeSoftEarned).toBe(0);
  });

  it('grants offline accrual for an automated generator', () => {
    const store = createGameStore([...SLOW_POUR_GENERATORS]);
    const first = SLOW_POUR_GENERATORS[0]!;
    store.setState({
      generators: { ...store.getState().generators, [first.id]: { level: 5, automated: true, pending: 0 } },
    });
    const rate = productionPerSecond(first.baseRate, 5);
    const now = 10 * 3600 * 1000;
    const result = calculateOfflineProgress({
      lastSessionEnd: now - 3600 * 1000, // 1h away
      now,
      capSeconds: DEFAULT_OFFLINE_CAP_SECONDS,
      ratesPerSecond: [rate],
    });
    expect(result.shouldShowModal).toBe(true);
    store.getState().applyOfflineGain(result.softGain);
    expect(store.getState().ledger.soft).toBeGreaterThan(50);
  });
});

describe('Flow B — reskin path (swap content, same kit code)', () => {
  it('drives the identical loop with a different generator set', () => {
    const reskin: GeneratorDef[] = [
      { id: 'widget', name: 'Widget Press', baseCost: 50, costMultiplier: 1.12, baseRate: 2, baseDurationSeconds: 4, managerHireCost: 800 },
    ];
    const store = createGameStore(reskin, { ledger: { soft: 50, premium: 0, prestige: 0 } });
    expect(store.getState().buyGenerator('widget', 1).success).toBe(true);
    expect(store.getState().piggyBank).toBe(2); // same kit mechanics
    store.getState().tick(10);
    expect(store.getState().generators['widget']!.pending).toBeGreaterThan(0);
  });
});

describe('Flow C — primitives path (store standalone)', () => {
  it('runs from raw defs with no demo dependency', () => {
    const store = createGameStore(
      [{ id: 'x', name: 'X', baseCost: 10, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 2, managerHireCost: 100 }],
      { ledger: { soft: 10, premium: 0, prestige: 0 } },
    );
    expect(store.getState().buyGenerator('x', 1).success).toBe(true);
  });
});

describe('Toggle test — invalid flag combo throws a named boot error', () => {
  it('throws naming the dependents when currency is disabled but they are not', () => {
    const allOn = Object.fromEntries(
      Object.keys({
        bigNumber: 0, currency: 0, offlineProgress: 0, actionRibbon: 0, prestige: 0,
        piggyBank: 0, flyby: 0, dailyGift: 0, managerCards: 0, decisionWindow: 0,
      }).map((k) => [k, true]),
    ) as KitModuleConfig;

    expect(() => validateKitConfig({ ...allOn, currency: false })).toThrow(/currency/);
    try {
      validateKitConfig({ ...allOn, currency: false });
    } catch (e) {
      expect((e as Error).message).toContain('piggyBank');
    }
  });
});
