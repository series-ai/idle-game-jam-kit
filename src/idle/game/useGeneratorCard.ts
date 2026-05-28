/**
 * useGeneratorCard — the headless contract for a single generator.
 *
 * Returns plain display data + bound action callbacks, no JSX. This is the seam
 * that lets a creator build ANY presentation — a list card, a building on a map,
 * a canvas sprite — without re-deriving the economy math. The kit's own
 * GeneratorCard, BusinessNode, and GeneratorDetailSheet all consume this.
 *
 * Pass the *live* def (from `useGame(s => s.defs)`) so runtime tuning is
 * reflected. Bulk-buy mode is presentation state owned here for convenience;
 * consumers that don't buy (e.g. a map node) simply ignore it.
 */
import { useState } from 'react';
import { useGame, useGameActions } from './GameContext';
import {
  maxAffordableLevels,
  productionPerCycle,
  productionPerSecond,
  totalCostForLevels,
} from '../economy/curves';
import { prestigeMultiplier } from '../prestige/formulas';
import type { GeneratorDef } from './types';

export type BuyMode = 1 | 10 | 100 | 'max';
export const BUY_MODES: readonly BuyMode[] = [1, 10, 100, 'max'];

export interface GeneratorCardView {
  def: GeneratorDef;
  level: number;
  locked: boolean;
  automated: boolean;
  /** Effective production per second (includes the prestige multiplier). */
  ratePerSec: number;
  /** Uncollected manual output. */
  pending: number;
  /** Manual cycle fill 0..1 (0 when locked or automated). */
  cycleProgress: number;
  canCollect: boolean;
  collect: () => number;

  managerCost: number;
  canHire: boolean;
  hire: () => boolean;

  buyMode: BuyMode;
  setBuyMode: (mode: BuyMode) => void;
  /** Effective quantity the current mode will buy (falls back to max affordable). */
  buyQty: number;
  /** Cost of the current buy. */
  buyCost: number;
  canBuy: boolean;
  buy: () => void;
}

export function useGeneratorCard(def: GeneratorDef): GeneratorCardView {
  const state = useGame((s) => s.generators[def.id]);
  const soft = useGame((s) => s.ledger.soft);
  const prestigeCurrency = useGame((s) => s.ledger.prestige);
  const perPoint = useGame((s) => s.tuning.prestigeMultiplierPerPoint);
  const actions = useGameActions();
  const [buyMode, setBuyMode] = useState<BuyMode>(1);

  const level = state?.level ?? 0;
  const automated = state?.automated ?? false;
  const pending = state?.pending ?? 0;
  const locked = level === 0;

  const multiplier = prestigeMultiplier(prestigeCurrency, perPoint);
  const ratePerSec = productionPerSecond(def.baseRate, level) * multiplier;

  const cycleCap = productionPerCycle(def.baseRate, level, def.baseDurationSeconds) * multiplier;
  const cycleProgress = !locked && !automated && cycleCap > 0 ? Math.min(pending / cycleCap, 1) : 0;

  const maxAffordable = maxAffordableLevels(soft, def.baseCost, def.costMultiplier, level);
  const desiredQty = buyMode === 'max' ? maxAffordable : buyMode;
  const buyQty = buyMode === 'max' ? maxAffordable : Math.min(desiredQty, maxAffordable);
  const buyCost = totalCostForLevels(def.baseCost, def.costMultiplier, level, Math.max(buyQty, 1));
  const canBuy = buyQty >= 1;

  return {
    def,
    level,
    locked,
    automated,
    ratePerSec,
    pending,
    cycleProgress,
    canCollect: !automated && pending > 0,
    collect: () => actions.collectGenerator(def.id),
    managerCost: def.managerHireCost,
    canHire: !automated && soft >= def.managerHireCost,
    hire: () => actions.hireManager(def.id),
    buyMode,
    setBuyMode,
    buyQty,
    buyCost,
    canBuy,
    buy: () => {
      if (canBuy) actions.buyGenerator(def.id, buyQty);
    },
  };
}
