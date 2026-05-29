/**
 * ActionRibbon — the 3-slot "what next?" CTA bar (docs/idle-design.md rule 1).
 *
 * Reads the live game state, ranks suggestions via suggestActions, and renders
 * up to three tappable slots. Buy and hire execute directly; the prestige slot
 * is a nudge that defers to the PrestigeBar's narrative beat (via onPrestige).
 */
import { useGame, useGameActions } from '../game/GameContext';
import { canPrestige } from '../prestige/formulas';
import { formatBigNumber } from '../big-number/format';
import { suggestActions, type ActionSlot } from './ribbon';
import { tokens } from '../ui/tokens';
import { isModuleEnabled } from '../../kit.config';

export function ActionRibbon({ onPrestige }: { onPrestige?: () => void }) {
  const defs = useGame((s) => s.defs);
  const generators = useGame((s) => s.generators);
  const soft = useGame((s) => s.ledger.soft);
  const lifetime = useGame((s) => s.lifetimeSoftEarned);
  const actions = useGameActions();

  const slots = suggestActions({
    defs,
    generators,
    soft,
    prestigeEligible: canPrestige(lifetime),
  });

  const run = (slot: ActionSlot) => {
    if (!slot.affordable) return;
    if (slot.kind === 'buy' && slot.generatorId) actions.buyGenerator(slot.generatorId, 1);
    else if (slot.kind === 'hire' && slot.generatorId) actions.hireManager(slot.generatorId);
    else if (slot.kind === 'prestige') onPrestige?.();
  };

  if (!isModuleEnabled('actionRibbon')) return null;

  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {slots.map((slot, i) => (
        <button
          key={`${slot.kind}-${slot.generatorId ?? i}`}
          onClick={() => run(slot)}
          disabled={!slot.affordable}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            padding: '6px 8px',
            borderRadius: tokens.radiusSm,
            border: 'none',
            cursor: slot.affordable ? 'pointer' : 'default',
            background: slot.kind === 'prestige' ? tokens.colorPrestige : tokens.colorSurfaceAlt,
            color: slot.kind === 'prestige' ? '#1b1330' : tokens.colorText,
            opacity: slot.affordable ? 1 : 0.6,
            textAlign: 'left',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600 }}>{slot.label}</span>
          {slot.kind !== 'prestige' && (
            <span style={{ fontSize: 11, color: tokens.colorTextDim }}>{formatBigNumber(slot.cost)}</span>
          )}
        </button>
      ))}
    </div>
  );
}
