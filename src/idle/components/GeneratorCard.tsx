/**
 * GeneratorCard — the core idle surface unit (docs/idle-design.md rules 1, 3).
 *
 * Visual cues (always-in-motion):
 *  - a production bar that sweeps continuously when automated, or fills with
 *    pending output when manual;
 *  - locked (level 0) generators are dimmed; active ones are lit with an accent;
 *  - a brief flash when the generator levels up; press feedback on every button.
 *
 * The static definition comes in as a prop; dynamic state is read by id so the
 * card only re-renders on its own changes.
 */
import { useEffect, useRef, useState } from 'react';
import { useGame, useGameActions } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import {
  maxAffordableLevels,
  productionPerSecond,
  productionPerCycle,
  totalCostForLevels,
} from '../economy/curves';
import { prestigeMultiplier } from '../prestige/formulas';
import { ProductionBar } from '../juice/ProductionBar';
import { tokens } from '../ui/tokens';
import type { GeneratorDef } from '../game/types';

type BuyMode = 1 | 10 | 100 | 'max';
const MODES: readonly BuyMode[] = [1, 10, 100, 'max'];

export function GeneratorCard({ def }: { def: GeneratorDef }) {
  const state = useGame((s) => s.generators[def.id]);
  const soft = useGame((s) => s.ledger.soft);
  const prestigeCurrency = useGame((s) => s.ledger.prestige);
  const perPoint = useGame((s) => s.tuning.prestigeMultiplierPerPoint);
  const actions = useGameActions();
  const [mode, setMode] = useState<BuyMode>(1);

  // Level-up flash.
  const [flash, setFlash] = useState(false);
  const prevLevel = useRef(state?.level ?? 0);
  useEffect(() => {
    const level = state?.level ?? 0;
    if (level > prevLevel.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 400);
      prevLevel.current = level;
      return () => clearTimeout(t);
    }
    prevLevel.current = level;
    return undefined;
  }, [state?.level]);

  if (!state) return null;

  const multiplier = prestigeMultiplier(prestigeCurrency, perPoint);
  const ratePerSec = productionPerSecond(def.baseRate, state.level) * multiplier;
  const locked = state.level === 0;

  const maxAffordable = maxAffordableLevels(soft, def.baseCost, def.costMultiplier, state.level);
  const desiredQty = mode === 'max' ? maxAffordable : mode;
  const buyQty = mode === 'max' ? maxAffordable : Math.min(desiredQty, maxAffordable);
  const buyCost = totalCostForLevels(def.baseCost, def.costMultiplier, state.level, Math.max(buyQty, 1));
  const canBuy = buyQty >= 1;

  // Manual production bar fill = pending / one-cycle output (at the effective rate).
  const cycleCap = productionPerCycle(def.baseRate, state.level, def.baseDurationSeconds) * multiplier;
  const manualProgress = cycleCap > 0 ? state.pending / cycleCap : 0;

  return (
    <div
      className={flash ? 'kit-levelup-flash' : undefined}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: tokens.gap,
        background: tokens.colorSurface,
        borderRadius: tokens.radius,
        borderLeft: `3px solid ${locked ? 'transparent' : tokens.colorSoft}`,
        opacity: locked ? 0.6 : 1,
        filter: locked ? 'grayscale(0.6)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span aria-hidden style={{ fontSize: 26, width: 32, textAlign: 'center' }}>
          {def.icon ?? '⚙️'}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ color: tokens.colorText, fontSize: 16 }}>{def.name}</strong>
            <span style={{ color: tokens.colorTextDim, fontSize: 12 }}>Lv. {state.level}</span>
          </div>
          <div style={{ color: tokens.colorSoft, fontSize: 13 }}>
            {locked ? 'Locked — buy to start producing' : `${formatBigNumber(ratePerSec)}/s`}
            {state.automated && !locked ? ' · Auto' : ''}
          </div>
        </div>
      </div>

      {!locked && (
        <ProductionBar
          looping={state.automated}
          cycleSeconds={def.baseDurationSeconds}
          progress={manualProgress}
        />
      )}

      <div style={{ display: 'flex', gap: 4 }}>
        {MODES.map((m) => (
          <button
            key={String(m)}
            className="kit-btn"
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
        className="kit-btn"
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
          className="kit-btn"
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
          className="kit-btn"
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
