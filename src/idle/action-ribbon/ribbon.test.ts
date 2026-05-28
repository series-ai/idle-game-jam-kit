import { describe, it, expect } from 'vitest';
import { suggestActions } from './ribbon';
import type { GeneratorDef, GeneratorState } from '../game/types';

const DEFS: GeneratorDef[] = [
  { id: 'a', name: 'A', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000 },
  { id: 'b', name: 'B', baseCost: 500, costMultiplier: 1.15, baseRate: 8, baseDurationSeconds: 5, managerHireCost: 5000 },
];

function states(partial: Record<string, Partial<GeneratorState>>): Record<string, GeneratorState> {
  const base: Record<string, GeneratorState> = {
    a: { level: 0, automated: false, pending: 0 },
    b: { level: 0, automated: false, pending: 0 },
  };
  for (const [id, p] of Object.entries(partial)) {
    base[id] = { ...base[id]!, ...p };
  }
  return base;
}

describe('suggestActions', () => {
  it('returns at most three slots', () => {
    const slots = suggestActions({
      defs: DEFS,
      generators: states({}),
      soft: 1_000_000,
      prestigeEligible: false,
    });
    expect(slots.length).toBeLessThanOrEqual(3);
  });

  it('surfaces an affordable buy as a "buy" action', () => {
    const slots = suggestActions({
      defs: DEFS,
      generators: states({}),
      soft: 50,
      prestigeEligible: false,
    });
    const buy = slots.find((s) => s.kind === 'buy');
    expect(buy).toBeDefined();
    expect(buy!.affordable).toBe(true);
  });

  it('surfaces prestige with top priority when eligible', () => {
    const slots = suggestActions({
      defs: DEFS,
      generators: states({ a: { level: 5 } }),
      soft: 100,
      prestigeEligible: true,
    });
    expect(slots[0]!.kind).toBe('prestige');
  });

  it('suggests hiring an affordable manager for a producing generator', () => {
    const slots = suggestActions({
      defs: DEFS,
      generators: states({ a: { level: 3 } }),
      soft: 1000,
      prestigeEligible: false,
    });
    expect(slots.some((s) => s.kind === 'hire' && s.generatorId === 'a')).toBe(true);
  });

  it('shows the cheapest next goal when nothing is affordable', () => {
    const slots = suggestActions({
      defs: DEFS,
      generators: states({}),
      soft: 0,
      prestigeEligible: false,
    });
    expect(slots.length).toBeGreaterThan(0);
    const goal = slots[0]!;
    expect(goal.kind).toBe('buy');
    expect(goal.affordable).toBe(false);
    expect(goal.generatorId).toBe('a'); // cheapest
  });
});
