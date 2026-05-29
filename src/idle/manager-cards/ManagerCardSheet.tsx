/**
 * ManagerCardSheet — the manager collection (docs/idle-design.md rule 12).
 *
 * One card per generator. Hiring grants automation (binary — never a rarity
 * stat boost). Star ratings and names are purely cosmetic identity signals;
 * there is deliberately no fuse / sell / extract path. This is the collection
 * surface; the per-generator hire button on GeneratorCard does the same thing.
 */
import { useGame, useGameActions } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import { tokens } from '../ui/tokens';
import { isModuleEnabled } from '../../kit.config';

function stars(n: number): string {
  const count = Math.max(0, Math.min(5, Math.round(n)));
  return '★'.repeat(count) + '☆'.repeat(5 - count);
}

export function ManagerCardSheet() {
  const defs = useGame((s) => s.defs);
  const generators = useGame((s) => s.generators);
  const soft = useGame((s) => s.ledger.soft);
  const actions = useGameActions();

  if (!isModuleEnabled('managerCards')) return null;

  return (
    <div
      role="dialog"
      aria-label="Managers"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: tokens.gap,
        background: tokens.colorSurface,
        borderRadius: tokens.radius,
        color: tokens.colorText,
      }}
    >
      <h3 style={{ margin: 0 }}>Managers</h3>
      {defs.map((def) => {
        const gen = generators[def.id];
        const hired = gen?.automated ?? false;
        const affordable = soft >= def.managerHireCost;
        return (
          <div
            key={def.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: tokens.gap,
              padding: 8,
              background: tokens.colorSurfaceAlt,
              borderRadius: tokens.radiusSm,
            }}
          >
            <span aria-hidden style={{ fontSize: 28 }}>{hired ? '🧑‍🍳' : '👤'}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {def.managerName ?? `${def.name} Manager`}
              </div>
              <div style={{ fontSize: 12, color: tokens.colorSoft }}>{stars(def.managerStars ?? 3)}</div>
            </div>
            {hired ? (
              <span style={{ color: tokens.colorPremium, fontSize: 12, fontWeight: 600 }}>Hired</span>
            ) : (
              <button
                disabled={!affordable}
                onClick={() => actions.hireManager(def.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: tokens.radiusSm,
                  border: 'none',
                  cursor: affordable ? 'pointer' : 'default',
                  background: affordable ? tokens.colorAccent : tokens.colorDisabled,
                  color: affordable ? tokens.colorAccentText : tokens.colorTextDim,
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                Hire · {formatBigNumber(def.managerHireCost)}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
