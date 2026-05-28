/**
 * CurrencyHud — the persistent three-currency display (docs/idle-design.md
 * rule 2). One pill each for soft / premium / prestige, big-number formatted.
 * Renders only the currencies the kit ships; there is no room for a fourth.
 */
import { useGame } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import { tokens } from '../ui/tokens';
import type { CurrencyId } from './ledger';

interface PillSpec {
  id: CurrencyId;
  label: string;
  color: string;
}

const PILLS: readonly PillSpec[] = [
  { id: 'soft', label: 'Soft', color: tokens.colorSoft },
  { id: 'premium', label: 'Premium', color: tokens.colorPremium },
  { id: 'prestige', label: 'Prestige', color: tokens.colorPrestige },
];

export function CurrencyHud() {
  const ledger = useGame((s) => s.ledger);

  return (
    <div
      style={{
        display: 'flex',
        gap: tokens.gap,
        padding: tokens.gap,
        background: tokens.colorSurface,
        borderRadius: tokens.radius,
      }}
    >
      {PILLS.map((pill) => (
        <div
          key={pill.id}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <span style={{ fontSize: 11, color: tokens.colorTextDim, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {pill.label}
          </span>
          <span style={{ fontSize: 18, fontWeight: 700, color: pill.color }}>
            {formatBigNumber(ledger[pill.id])}
          </span>
        </div>
      ))}
    </div>
  );
}
