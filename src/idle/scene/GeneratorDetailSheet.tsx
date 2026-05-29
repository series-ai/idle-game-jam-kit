/**
 * GeneratorDetailSheet — the tap-in upgrade panel for a scene building
 * (the modal you get from tapping a shaft in Idle Miner / a business in Idle
 * Frontier). Same headless hook as the list card; bottom-sheet presentation.
 */
import { useGeneratorCard, BUY_MODES } from '../game/useGeneratorCard';
import { formatBigNumber } from '../big-number/format';
import { ProductionBar } from '../juice/ProductionBar';
import { BuildingArt } from './BuildingArt';
import { tokens } from '../ui/tokens';
import type { GeneratorDef } from '../game/types';

export function GeneratorDetailSheet({ def, onClose }: { def: GeneratorDef; onClose: () => void }) {
  const c = useGeneratorCard(def);

  return (
    <div
      role="dialog"
      aria-label={`${def.name} details`}
      style={{ position: 'fixed', inset: 0, zIndex: 30, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
    >
      {/* scrim */}
      <button
        aria-label="Close"
        onClick={onClose}
        style={{ position: 'absolute', inset: 0, border: 'none', background: 'rgba(0,0,0,0.55)', cursor: 'pointer' }}
      />
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 380,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: '20px 18px',
          background: tokens.colorSurface,
          borderTopLeftRadius: tokens.radius,
          borderTopRightRadius: tokens.radius,
          color: tokens.colorText,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BuildingArt def={def} size={56} />
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: 18 }}>{def.name}</strong>
            <div style={{ color: tokens.colorTextDim, fontSize: 13 }}>
              Lv. {c.level} · {c.locked ? 'not built yet' : `${formatBigNumber(c.ratePerSec)}/s`}
              {c.automated ? ' · Auto' : ''}
            </div>
          </div>
          <button className="kit-btn" onClick={onClose} style={{ background: 'none', border: 'none', color: tokens.colorTextDim, cursor: 'pointer', fontSize: 20 }}>✕</button>
        </div>

        {!c.locked && <ProductionBar looping={c.automated} cycleSeconds={def.baseDurationSeconds} progress={c.cycleProgress} />}

        <div style={{ display: 'flex', gap: 4 }}>
          {BUY_MODES.map((m) => (
            <button
              key={String(m)}
              className="kit-btn"
              onClick={() => c.setBuyMode(m)}
              style={{
                flex: 1, padding: '6px 0', fontSize: 12, borderRadius: tokens.radiusSm, border: 'none', cursor: 'pointer',
                background: m === c.buyMode ? tokens.colorAccent : tokens.colorSurfaceAlt,
                color: m === c.buyMode ? tokens.colorAccentText : tokens.colorTextDim,
              }}
            >
              {m === 'max' ? 'Max' : `×${m}`}
            </button>
          ))}
        </div>

        <button
          className="kit-btn"
          disabled={!c.canBuy}
          onClick={c.buy}
          style={{
            padding: '12px', borderRadius: tokens.radiusSm, border: 'none', fontWeight: 700,
            cursor: c.canBuy ? 'pointer' : 'default',
            background: c.canBuy ? tokens.colorAccent : tokens.colorDisabled,
            color: c.canBuy ? tokens.colorAccentText : tokens.colorTextDim,
          }}
        >
          {c.locked ? 'Build' : 'Buy'} ×{Math.max(c.buyQty, c.buyMode === 'max' ? 0 : 1)} · {formatBigNumber(c.buyCost)}
        </button>

        {c.canCollect && (
          <button
            className="kit-btn"
            onClick={c.collect}
            style={{ padding: '10px', borderRadius: tokens.radiusSm, border: `1px solid ${tokens.colorSoft}`, background: 'transparent', color: tokens.colorSoft, fontWeight: 600, cursor: 'pointer' }}
          >
            Collect {formatBigNumber(c.pending)}
          </button>
        )}

        {!c.automated ? (
          <button
            className="kit-btn"
            disabled={!c.canHire}
            onClick={c.hire}
            style={{
              padding: '10px', borderRadius: tokens.radiusSm, border: 'none', fontSize: 13,
              cursor: c.canHire ? 'pointer' : 'default',
              background: c.canHire ? tokens.colorSurfaceAlt : tokens.colorDisabled,
              color: tokens.colorTextDim,
            }}
          >
            Hire Manager · {formatBigNumber(c.managerCost)}
          </button>
        ) : (
          <span style={{ color: tokens.colorPremium, fontSize: 13, textAlign: 'center' }}>Manager working — auto-collecting</span>
        )}
      </div>
    </div>
  );
}
