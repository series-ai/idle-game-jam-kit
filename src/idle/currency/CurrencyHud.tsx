/**
 * CurrencyHud — the persistent three-currency display (docs/idle-design.md
 * rule 2). One pill each for soft / premium / prestige, big-number formatted.
 * Renders only the currencies the kit ships; there is no room for a fourth.
 */
import { useGame } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import { useCountUp } from '../juice/useCountUp';
import { tokens } from '../ui/tokens';
import type { CurrencyId } from './ledger';

interface PillSpec {
  id: CurrencyId;
  label: string;
  icon: string;
  color: string;
}

const PILLS: readonly PillSpec[] = [
  { id: 'soft', label: 'Soft', icon: '🪙', color: tokens.colorSoft },
  { id: 'premium', label: 'Premium', icon: '💎', color: tokens.colorPremium },
  { id: 'prestige', label: 'Prestige', icon: '✨', color: tokens.colorPrestige },
];

function CurrencyPill({ pill }: { pill: PillSpec }) {
  const amount = useGame((s) => s.ledger[pill.id]);
  const display = useCountUp(amount);
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <span style={{ fontSize: 11, color: tokens.colorTextDim, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {pill.label}
      </span>
      <span style={{ fontSize: 18, fontWeight: 700, color: pill.color, display: 'flex', alignItems: 'center', gap: 4 }}>
        <span aria-hidden style={{ fontSize: 13 }}>{pill.icon}</span>
        {formatBigNumber(display)}
      </span>
    </div>
  );
}

export function CurrencyHud() {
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
        <CurrencyPill key={pill.id} pill={pill} />
      ))}
    </div>
  );
}
