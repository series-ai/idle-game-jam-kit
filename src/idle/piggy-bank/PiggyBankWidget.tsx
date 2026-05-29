/**
 * PiggyBankWidget — compact accumulator display (docs/idle-design.md rule 10).
 *
 * Shows the fill bar and accumulated premium. Once past the break threshold the
 * Break CTA enables. Breaking is the kit's 10x premium on-ramp: it spends
 * `ceil(piggyBank / 10)` RunBucks through the IAP service (10 premium per
 * RunBuck, vs the shop converter's 1:1), then releases the accumulated premium
 * via the store. SDK failure surfaces as a status line rather than crashing.
 */
import { useState } from 'react';
import { useGame, useGameActions } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import { purchaseProduct } from '../../services/iap';
import {
  canBreak,
  fillFraction,
  isOverflowing,
  breakCostRunbucks,
} from './piggy';
import { tokens } from '../ui/tokens';
import { isModuleEnabled } from '../../kit.config';

export function PiggyBankWidget() {
  const amount = useGame((s) => s.piggyBank);
  const capacity = useGame((s) => s.tuning.piggyCapacity);
  const actions = useGameActions();
  const [status, setStatus] = useState('');

  const fillPct = Math.min(fillFraction(amount, capacity), 1) * 100;
  const breakable = canBreak(amount, capacity);
  const overflow = isOverflowing(amount, capacity);
  const cost = breakCostRunbucks(amount);

  const handleBreak = async () => {
    setStatus('Processing…');
    try {
      const result = await purchaseProduct('piggy_bank_break', cost);
      if (result.outcome === 'success') {
        actions.breakPiggyBank();
        setStatus('');
      } else if (result.outcome === 'user_cancelled') {
        setStatus('Break cancelled.');
      } else {
        setStatus('Break failed.');
      }
    } catch {
      setStatus('Store unavailable in this environment.');
    }
  };

  if (!isModuleEnabled('piggyBank')) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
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
          onClick={() => void handleBreak()}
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
          Break · {cost}
        </button>
      </div>
      {status && (
        <p style={{ margin: 0, color: tokens.colorTextDim, fontSize: 11, textAlign: 'right' }}>{status}</p>
      )}
    </div>
  );
}
