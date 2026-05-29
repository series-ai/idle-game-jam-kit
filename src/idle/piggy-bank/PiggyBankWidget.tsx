/**
 * PiggyBankWidget — compact accumulator display (docs/idle-design.md rule 10).
 *
 * Shows the fill bar and accumulated premium. Once past the break threshold the
 * Break CTA enables. In the full kit the break routes through the IAP service
 * (199 Runbucks → src/services/iap.ts); until that's wired the widget calls the
 * store's breakPiggyBank directly so the loop is playable.
 */
import { useGame, useGameActions } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import {
  canBreak,
  fillFraction,
  isOverflowing,
  BREAK_COST_RUNBUCKS,
} from './piggy';
import { tokens } from '../ui/tokens';
import { isModuleEnabled } from '../../kit.config';

export function PiggyBankWidget() {
  const amount = useGame((s) => s.piggyBank);
  const capacity = useGame((s) => s.tuning.piggyCapacity);
  const actions = useGameActions();

  const fillPct = Math.min(fillFraction(amount, capacity), 1) * 100;
  const breakable = canBreak(amount, capacity);
  const overflow = isOverflowing(amount, capacity);

  if (!isModuleEnabled('piggyBank')) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: tokens.gap,
        padding: '8px 12px',
        background: tokens.colorSurface,
        borderRadius: tokens.radiusSm,
      }}
    >
      <span aria-hidden style={{ fontSize: 20 }}>🐷</span>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span style={{ color: tokens.colorTextDim }}>Piggy Bank</span>
          <span style={{ color: overflow ? tokens.colorSoft : tokens.colorTextDim }}>
            {formatBigNumber(amount)}{overflow ? ' · Full!' : ''}
          </span>
        </div>
        <div style={{ height: 6, background: tokens.colorSurfaceAlt, borderRadius: 999, marginTop: 4 }}>
          <div
            style={{
              width: `${fillPct}%`,
              height: '100%',
              background: tokens.colorPremium,
              borderRadius: 999,
              transition: 'width 300ms ease-out',
            }}
          />
        </div>
      </div>
      <button
        disabled={!breakable}
        onClick={() => actions.breakPiggyBank()}
        style={{
          padding: '6px 12px',
          borderRadius: tokens.radiusSm,
          border: 'none',
          cursor: breakable ? 'pointer' : 'default',
          background: breakable ? tokens.colorPremium : tokens.colorDisabled,
          color: breakable ? '#0c211d' : tokens.colorTextDim,
          fontWeight: 700,
          fontSize: 12,
          whiteSpace: 'nowrap',
        }}
      >
        Break · {BREAK_COST_RUNBUCKS}
      </button>
    </div>
  );
}
