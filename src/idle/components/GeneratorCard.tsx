/**
 * GeneratorCard — the list-skin presentation of a generator.
 *
 * A thin renderer over the headless useGeneratorCard hook (the kit also ships a
 * map-node skin, BusinessNode, over the same hook). Visual cues: production bar,
 * locked generators dimmed, level-up flash, press feedback.
 */
import { useEffect, useRef, useState } from 'react';
import { useGeneratorCard, BUY_MODES } from '../game/useGeneratorCard';
import { formatBigNumber } from '../big-number/format';
import { ProductionBar } from '../juice/ProductionBar';
import { tokens } from '../ui/tokens';
import type { GeneratorDef } from '../game/types';

export function GeneratorCard({ def }: { def: GeneratorDef }) {
  const c = useGeneratorCard(def);

  const [flash, setFlash] = useState(false);
  const prevLevel = useRef(c.level);
  useEffect(() => {
    if (c.level > prevLevel.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 400);
      prevLevel.current = c.level;
      return () => clearTimeout(t);
    }
    prevLevel.current = c.level;
    return undefined;
  }, [c.level]);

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
        borderLeft: `3px solid ${c.locked ? 'transparent' : tokens.colorSoft}`,
        opacity: c.locked ? 0.6 : 1,
        filter: c.locked ? 'grayscale(0.6)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span aria-hidden style={{ fontSize: 26, width: 32, textAlign: 'center' }}>
          {def.icon ?? '⚙️'}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ color: tokens.colorText, fontSize: 16 }}>{def.name}</strong>
            <span style={{ color: tokens.colorTextDim, fontSize: 12 }}>Lv. {c.level}</span>
          </div>
          <div style={{ color: tokens.colorSoft, fontSize: 13 }}>
            {c.locked ? 'Locked — buy to start producing' : `${formatBigNumber(c.ratePerSec)}/s`}
            {c.automated && !c.locked ? ' · Auto' : ''}
          </div>
        </div>
      </div>

      {!c.locked && <ProductionBar looping={c.automated} cycleSeconds={def.baseDurationSeconds} progress={c.cycleProgress} />}

      <div style={{ display: 'flex', gap: 4 }}>
        {BUY_MODES.map((m) => (
          <button
            key={String(m)}
            className="kit-btn"
            onClick={() => c.setBuyMode(m)}
            style={{
              flex: 1,
              padding: '4px 0',
              fontSize: 12,
              borderRadius: tokens.radiusSm,
              border: 'none',
              cursor: 'pointer',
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
          padding: '10px',
          borderRadius: tokens.radiusSm,
          border: 'none',
          cursor: c.canBuy ? 'pointer' : 'default',
          background: c.canBuy ? tokens.colorAccent : tokens.colorDisabled,
          color: c.canBuy ? tokens.colorAccentText : tokens.colorTextDim,
          fontWeight: 700,
        }}
      >
        Buy ×{Math.max(c.buyQty, c.buyMode === 'max' ? 0 : 1)} · {formatBigNumber(c.buyCost)}
      </button>

      {c.canCollect && (
        <button
          className="kit-btn"
          onClick={c.collect}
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
          Collect {formatBigNumber(c.pending)}
        </button>
      )}

      {!c.automated ? (
        <button
          className="kit-btn"
          disabled={!c.canHire}
          onClick={c.hire}
          style={{
            padding: '8px',
            borderRadius: tokens.radiusSm,
            border: 'none',
            cursor: c.canHire ? 'pointer' : 'default',
            background: c.canHire ? tokens.colorSurfaceAlt : tokens.colorDisabled,
            color: tokens.colorTextDim,
            fontSize: 13,
          }}
        >
          Hire Manager · {formatBigNumber(c.managerCost)}
        </button>
      ) : (
        <span style={{ color: tokens.colorPremium, fontSize: 12, textAlign: 'center' }}>Manager working</span>
      )}
    </div>
  );
}
