/**
 * GeneratorCard — the core idle surface unit (docs/idle-design.md rules 1, 3).
 *
 * One generator: name, level, live production rate, a bulk-buy control
 * (×1 / ×10 / ×100 / Max), a manual Collect button, and a manager-hire CTA.
 * Reads its dynamic state from the store by id; the static definition comes in
 * as a prop so the card never re-renders on unrelated generator changes.
 *
 * Bulk-buy never punishes ambition: a fixed mode the player can't fully afford
 * falls back to the max affordable count rather than disabling (PRD § Bulk-buy).
 */
import { useState } from 'react';
import { useGame, useGameActions } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import {
  maxAffordableLevels,
  productionPerSecond,
  totalCostForLevels,
} from '../economy/curves';
import { prestigeMultiplier } from '../prestige/formulas';
import { tokens } from '../ui/tokens';
import type { GeneratorDef } from '../game/types';

type BuyMode = 1 | 10 | 100 | 'max';
const MODES: readonly BuyMode[] = [1, 10, 100, 'max'];

export function GeneratorCard({ def }: { def: GeneratorDef }) {
  const state = useGame((s) => s.generators[def.id]);
  const soft = useGame((s) => s.ledger.soft);
  const prestigeCurrency = useGame((s) => s.ledger.prestige);
  const actions = useGameActions();
  const [mode, setMode] = useState<BuyMode>(1);

  if (!state) return null;

  const multiplier = prestigeMultiplier(prestigeCurrency);
  const ratePerSec = productionPerSecond(def.baseRate, state.level) * multiplier;

  const maxAffordable = maxAffordableLevels(soft, def.baseCost, def.costMultiplier, state.level);
  const desiredQty = mode === 'max' ? maxAffordable : mode;
  const effectiveQty = Math.min(desiredQty, maxAffordable);
  const buyQty = mode === 'max' ? maxAffordable : Math.max(effectiveQty, 0);
  const buyCost = totalCostForLevels(def.baseCost, def.costMultiplier, state.level, Math.max(buyQty, 1));
  const canBuy = buyQty >= 1;

  const locked = state.level === 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: tokens.gap,
        background: tokens.colorSurface,
        borderRadius: tokens.radius,
        opacity: locked ? 0.92 : 1,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <strong style={{ color: tokens.colorText, fontSize: 16 }}>{def.name}</strong>
        <span style={{ color: tokens.colorTextDim, fontSize: 12 }}>Lv. {state.level}</span>
      </div>

      <div style={{ color: tokens.colorSoft, fontSize: 13 }}>
        {locked ? 'Locked — buy to start producing' : `${formatBigNumber(ratePerSec)}/s`}
        {state.automated && !locked ? ' · Auto' : ''}
      </div>

      {/* Bulk-buy mode selector */}
      <div style={{ display: 'flex', gap: 4 }}>
        {MODES.map((m) => (
          <button
            key={String(m)}
            onClick={() => setMode(m)}
            style={{
              flex: 1,
              padding: '4px 0',
              fontSize: 12,
              borderRadius: tokens.radiusSm,
              border: 'none',
              cursor: 'pointer',
              background: m === mode ? tokens.colorAccent : tokens.colorSurfaceAlt,
              color: m === mode ? tokens.colorAccentText : tokens.colorTextDim,
            }}
          >
            {m === 'max' ? 'Max' : `×${m}`}
          </button>
        ))}
      </div>

      <button
        disabled={!canBuy}
        onClick={() => actions.buyGenerator(def.id, buyQty)}
        style={{
          padding: '10px',
          borderRadius: tokens.radiusSm,
          border: 'none',
          cursor: canBuy ? 'pointer' : 'default',
          background: canBuy ? tokens.colorAccent : tokens.colorDisabled,
          color: canBuy ? tokens.colorAccentText : tokens.colorTextDim,
          fontWeight: 700,
        }}
      >
        Buy ×{Math.max(buyQty, mode === 'max' ? 0 : 1)} · {formatBigNumber(buyCost)}
      </button>

      {!state.automated && state.pending > 0 && (
        <button
          onClick={() => actions.collectGenerator(def.id)}
          style={{
            padding: '8px',
            borderRadius: tokens.radiusSm,
            border: `1px solid ${tokens.colorSoft}`,
            cursor: 'pointer',
            background: 'transparent',
            color: tokens.colorSoft,
            fontWeight: 600,
          }}
        >
          Collect {formatBigNumber(state.pending)}
        </button>
      )}

      {!state.automated ? (
        <button
          disabled={soft < def.managerHireCost}
          onClick={() => actions.hireManager(def.id)}
          style={{
            padding: '8px',
            borderRadius: tokens.radiusSm,
            border: 'none',
            cursor: soft >= def.managerHireCost ? 'pointer' : 'default',
            background: soft >= def.managerHireCost ? tokens.colorSurfaceAlt : tokens.colorDisabled,
            color: tokens.colorTextDim,
            fontSize: 13,
          }}
        >
          Hire Manager · {formatBigNumber(def.managerHireCost)}
        </button>
      ) : (
        <span style={{ color: tokens.colorPremium, fontSize: 12, textAlign: 'center' }}>
          Manager working
        </span>
      )}
    </div>
  );
}
