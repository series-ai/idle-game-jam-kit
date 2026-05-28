/**
 * Action Ribbon ranking (docs/idle-design.md rule 1).
 *
 * The ribbon collapses "what should I do next?" into up to three high-value
 * suggestions so a session stays under the 4-minute ceiling. Priority:
 *   1. Prestige, when the run is worth resetting (the biggest lever).
 *   2. Affordable buys, ranked by ROI (marginal production per coin).
 *   3. Affordable manager hires for producing generators.
 *   4. If nothing is affordable, the cheapest next goal to save toward.
 */
import { costForLevel, productionPerSecond } from '../economy/curves';
import type { GeneratorDef, GeneratorState } from '../game/types';

export type ActionKind = 'prestige' | 'buy' | 'hire';

export interface ActionSlot {
  kind: ActionKind;
  generatorId?: string;
  label: string;
  cost: number;
  affordable: boolean;
}

export interface SuggestParams {
  defs: readonly GeneratorDef[];
  generators: Record<string, GeneratorState>;
  soft: number;
  prestigeEligible: boolean;
}

const MAX_SLOTS = 3;

export function suggestActions({ defs, generators, soft, prestigeEligible }: SuggestParams): ActionSlot[] {
  const slots: ActionSlot[] = [];

  if (prestigeEligible) {
    slots.push({ kind: 'prestige', label: 'Prestige now', cost: 0, affordable: true });
  }

  // Buy candidates with ROI = marginal production / next-level cost.
  const buys = defs
    .map((def) => {
      const gen = generators[def.id];
      const level = gen?.level ?? 0;
      const cost = costForLevel(def.baseCost, def.costMultiplier, level);
      const marginal = productionPerSecond(def.baseRate, level + 1) - productionPerSecond(def.baseRate, level);
      return { def, cost, roi: marginal / cost, affordable: soft >= cost };
    })
    .sort((a, b) => b.roi - a.roi);

  for (const b of buys) {
    if (!b.affordable) continue;
    slots.push({
      kind: 'buy',
      generatorId: b.def.id,
      label: `Buy ${b.def.name}`,
      cost: b.cost,
      affordable: true,
    });
    if (slots.length >= MAX_SLOTS) return slots.slice(0, MAX_SLOTS);
  }

  // Affordable manager hires for producing, not-yet-automated generators.
  for (const def of defs) {
    const gen = generators[def.id];
    if (!gen || gen.level < 1 || gen.automated) continue;
    if (soft >= def.managerHireCost) {
      slots.push({
        kind: 'hire',
        generatorId: def.id,
        label: `Hire ${def.name} manager`,
        cost: def.managerHireCost,
        affordable: true,
      });
      if (slots.length >= MAX_SLOTS) return slots.slice(0, MAX_SLOTS);
    }
  }

  // Fill remaining slots with the cheapest unaffordable goals.
  if (slots.length < MAX_SLOTS) {
    const goals = buys
      .filter((b) => !b.affordable)
      .sort((a, b) => a.cost - b.cost);
    for (const g of goals) {
      slots.push({
        kind: 'buy',
        generatorId: g.def.id,
        label: `Save for ${g.def.name}`,
        cost: g.cost,
        affordable: false,
      });
      if (slots.length >= MAX_SLOTS) break;
    }
  }

  return slots.slice(0, MAX_SLOTS);
}
