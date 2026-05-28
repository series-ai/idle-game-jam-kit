/**
 * BusinessNode — a single generator rendered as a placed building on the map
 * (the canvas skin, vs the list-card skin). Reads the same headless hook.
 *
 * Visuals are state-driven: locked buildings are dim/dashed ("Build"); active
 * ones are lit and bob gently; managed ones float ambient earnings on each
 * cycle (Idle-Frontier feel); a manual building shows a tap-to-collect coin when
 * output is waiting. Tapping the building opens its upgrade sheet.
 *
 * Renderer is plain positioned DOM — no engine. A creator wanting real depth can
 * swap this component for a Pixi/canvas sprite against the same hook + def.scene.
 */
import { useEffect, useRef, useState } from 'react';
import { useGeneratorCard } from '../game/useGeneratorCard';
import { formatBigNumber } from '../big-number/format';
import { ProductionBar } from '../juice/ProductionBar';
import { tokens } from '../ui/tokens';
import type { GeneratorDef } from '../game/types';

interface FloatLabel {
  id: number;
  text: string;
}

export function BusinessNode({ def, onSelect }: { def: GeneratorDef; onSelect: (def: GeneratorDef) => void }) {
  const c = useGeneratorCard(def);
  const [floats, setFloats] = useState<FloatLabel[]>([]);
  const floatId = useRef(0);

  const addFloat = (text: string) => {
    const id = floatId.current++;
    setFloats((f) => [...f, { id, text }]);
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 900);
  };

  // Ambient earnings floating off automated buildings, once per cycle.
  useEffect(() => {
    if (c.locked || !c.automated) return undefined;
    const perCycle = c.ratePerSec * def.baseDurationSeconds;
    const interval = setInterval(() => addFloat(`+${formatBigNumber(perCycle)}`), def.baseDurationSeconds * 1000);
    return () => clearInterval(interval);
  }, [c.locked, c.automated, c.ratePerSec, def.baseDurationSeconds]);

  const pos = def.scene ?? { x: 0.5, y: 0.5 };

  const quickCollect = (e: React.MouseEvent) => {
    e.stopPropagation();
    const got = c.collect();
    if (got > 0) addFloat(`+${formatBigNumber(got)}`);
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: `${pos.x * 100}%`,
        top: `${pos.y * 100}%`,
        transform: 'translate(-50%, -50%)',
        width: 104,
      }}
    >
      {/* floating earnings */}
      <div style={{ position: 'absolute', left: '50%', top: -6, transform: 'translateX(-50%)', pointerEvents: 'none' }}>
        {floats.map((f) => (
          <div key={f.id} className="kit-float-up" style={{ position: 'absolute', whiteSpace: 'nowrap', color: tokens.colorSoft, fontWeight: 700, fontSize: 13, textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>
            {f.text}
          </div>
        ))}
      </div>

      <button
        onClick={() => onSelect(def)}
        aria-label={`${def.name} (level ${c.level})`}
        className={!c.locked && (c.automated || c.cycleProgress > 0) ? 'kit-bob' : undefined}
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          padding: '6px 4px 4px',
          border: c.locked ? `2px dashed ${tokens.colorTextDim}` : 'none',
          borderRadius: tokens.radiusSm,
          background: c.locked ? 'rgba(0,0,0,0.25)' : tokens.colorSurface,
          boxShadow: c.locked ? 'none' : '0 4px 10px rgba(0,0,0,0.45)',
          opacity: c.locked ? 0.7 : 1,
          filter: c.locked ? 'grayscale(0.7)' : 'none',
          cursor: 'pointer',
        }}
      >
        {/* roof accent */}
        <div style={{ width: '100%', height: 5, borderRadius: 999, background: c.locked ? tokens.colorTextDim : tokens.colorSoft }} />
        <span aria-hidden style={{ fontSize: 34, lineHeight: 1 }}>{def.icon ?? '🏠'}</span>
        <span style={{ fontSize: 11, color: tokens.colorText, fontWeight: 600, textAlign: 'center', lineHeight: 1.1 }}>{def.name}</span>
        <span style={{ fontSize: 10, color: tokens.colorTextDim }}>
          {c.locked ? 'Build' : `Lv. ${c.level}`}
        </span>
      </button>

      {/* always-visible production progress for a built business */}
      {!c.locked && (
        <div style={{ marginTop: 3, padding: '0 2px' }}>
          <ProductionBar looping={c.automated} cycleSeconds={def.baseDurationSeconds} progress={c.cycleProgress} />
        </div>
      )}

      {/* tap-to-collect coin for a manual building with output waiting */}
      {c.canCollect && (
        <button
          onClick={quickCollect}
          aria-label={`Collect from ${def.name}`}
          className="kit-pulse"
          style={{
            position: 'absolute',
            top: -14,
            right: -10,
            width: 30,
            height: 30,
            borderRadius: '50%',
            border: 'none',
            background: tokens.colorSoft,
            color: '#1a120b',
            fontSize: 15,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
          }}
        >
          🪙
        </button>
      )}
    </div>
  );
}
