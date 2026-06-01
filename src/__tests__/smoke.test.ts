/**
 * Kit-level smoke tests — exercise the assembled store end-to-end with local
 * content (no demo dependency), plus the boot-config validator's throw path.
 * Relocated to a kit-level home so it survives the demo's removal.
 */
import { describe, it, expect } from 'vitest';
import { createGameStore } from '../idle/game/store';
import { canPrestige } from '../idle/prestige/formulas';
import {
  calculateOfflineProgress,
  DEFAULT_OFFLINE_CAP_SECONDS,
} from '../idle/offline-progress/accrual';
import { productionPerSecond } from '../idle/economy/curves';
import { validateKitConfig, type KitModuleConfig } from '../lib/kit-runtime';
import type { GeneratorDef } from '../idle/game/types';

const GEN: GeneratorDef = {
  id: 'g', name: 'Generator', baseCost: 50, costMultiplier: 1.15,
  baseRate: 1, baseDurationSeconds: 3, managerHireCost: 200,
};

describe('store loop — buy, produce, automate, prestige', () => {
  it('reaches an eligible first prestige that resets the run', () => {
    const store = createGameStore([GEN], { ledger: { soft: 50, premium: 0, prestige: 0 } });
    expect(store.getState().buyGenerator('g', 1).success).toBe(true);
    store.getState().tick(GEN.baseDurationSeconds);
    expect(store.getState().generators['g']!.pending).toBeGreaterThan(0);
    expect(store.getState().collectGenerator('g')).toBeGreaterThan(0);
    store.setState({ ledger: { ...store.getState().ledger, soft: GEN.managerHireCost } });
    expect(store.getState().hireManager('g')).toBe(true);
    store.getState().tick(5000);
    expect(canPrestige(store.getState().lifetimeSoftEarned)).toBe(true);
    const result = store.getState().prestige();
    expect(result).not.toBeNull();
    expect(store.getState().prestigeCount).toBe(1);
    expect(store.getState().generators['g']!.level).toBe(0);
  });

  it('grants offline accrual for an automated generator', () => {
    const store = createGameStore([GEN]);
    store.setState({
      generators: { ...store.getState().generators, g: { level: 5, automated: true, pending: 0 } },
    });
    const now = 10 * 3600 * 1000;
    const result = calculateOfflineProgress({
      lastSessionEnd: now - 3600 * 1000,
      now,
      capSeconds: DEFAULT_OFFLINE_CAP_SECONDS,
      ratesPerSecond: [productionPerSecond(GEN.baseRate, 5)],
    });
    expect(result.shouldShowModal).toBe(true);
    store.getState().applyOfflineGain(result.softGain);
    expect(store.getState().ledger.soft).toBeGreaterThan(50);
  });
});

describe('store runs standalone from raw defs', () => {
  it('drives the loop with an arbitrary content set', () => {
    const store = createGameStore(
      [{ id: 'x', name: 'X', baseCost: 10, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 2, managerHireCost: 100 }],
      { ledger: { soft: 10, premium: 0, prestige: 0 } },
    );
    expect(store.getState().buyGenerator('x', 1).success).toBe(true);
    expect(store.getState().piggyBank).toBe(2);
  });
});

describe('boot config validation throws a named conflict', () => {
  it('names the dependents when currency is disabled but they are not', () => {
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
