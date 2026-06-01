// src/skeleton/GameTab.tsx
/**
 * GameTab — the minimum idle loop, built from the parts bin: one generator via
 * useGeneratorCard, the currency ledger, big-number formatting, and (through the
 * SkeletonApp runtime) offline accrual. Placeholder visuals on purpose.
 */
import { useGame } from '../idle/game/GameContext';
import { useGeneratorCard } from '../idle/game/useGeneratorCard';
import { formatBigNumber } from '../idle/big-number/format';
import { tokens } from '../idle/ui/tokens';

export function GameTab() {
  const soft = useGame((s) => s.ledger.soft);
  const def = useGame((s) => s.defs[0]!);
  const card = useGeneratorCard(def);

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 28, fontWeight: 700, color: tokens.colorAccent }}>
        {formatBigNumber(soft)} Coins
      </div>

      <div style={{ border: `1px solid ${tokens.colorSurfaceAlt}`, borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 18, fontWeight: 600 }}>
          {def.icon} <span>{def.name}</span> · Lv {card.level}
        </div>
        <div style={{ color: tokens.colorTextDim, fontSize: 13 }}>
          {formatBigNumber(card.ratePerSec)}/sec{card.automated ? ' · automated' : ''}
        </div>

        {!card.automated && (
          <button onClick={card.collect} disabled={!card.canCollect}>
            Collect {formatBigNumber(card.pending)}
          </button>
        )}

        <button onClick={card.buy} disabled={!card.canBuy}>
          Buy (×{card.buyQty}) — {formatBigNumber(card.buyCost)}
        </button>

        {!card.automated && (
          <button onClick={card.hire} disabled={!card.canHire}>
            Hire Manager — {formatBigNumber(card.managerCost)}
          </button>
        )}
      </div>

      <p style={{ color: tokens.colorTextDim, fontSize: 12 }}>
        This is scaffolding. Replace it with your game — pull mechanics from <code>src/idle/*</code> or build your own against <code>useGeneratorCard</code>.
      </p>
    </div>
  );
}
