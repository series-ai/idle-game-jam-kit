/**
 * IdleDebugConsole — creator *tuning* tools (PRD § DebugConsoleOverlay, Phase 5).
 *
 * Not just a readout: creators edit generator costs/rates/multipliers and the
 * global balance knobs and feel the change in the running game immediately
 * (the store's defs + tuning are live state). The Tune tab's Export button emits
 * the tuned values to paste back into content files, making a tuning session
 * permanent.
 *
 * Dev-only — mounted behind the environment gate (canSeeDebugConsole) /
 * import.meta.env.DEV; absent from production builds.
 */
import { useState } from 'react';
import { useGame, useGameActions, useGameStoreApi } from '../idle/game/GameContext';
import { formatBigNumber } from '../idle/big-number/format';
import { totalCostForLevels, productionPerSecond } from '../idle/economy/curves';
import { prestigeCurrencyEarned, prestigeMultiplier } from '../idle/prestige/formulas';
import { tokens } from '../idle/ui/tokens';
import type { GameState, GeneratorDef } from '../idle/game/types';

const TABS = ['Tune', 'Offline Sim', 'Prestige', 'Save', 'Numbers'] as const;
type Tab = (typeof TABS)[number];

const PERSISTED_KEYS: (keyof GameState)[] = [
  'ledger', 'generators', 'lifetimeSoftEarned', 'prestigeCount',
  'piggyBank', 'lastDailyGiftDay', 'lastSessionEnd', 'softCap',
];

function persistedSnapshot(state: GameState): Partial<GameState> {
  const out: Record<string, unknown> = {};
  for (const k of PERSISTED_KEYS) out[k] = state[k];
  return out as Partial<GameState>;
}

export function IdleDebugConsole({ onClose }: { onClose?: () => void }) {
  const [tab, setTab] = useState<Tab>('Tune');
  return (
    <div
      role="dialog"
      aria-label="Debug console"
      style={{
        display: 'flex', flexDirection: 'column', gap: 8, padding: tokens.gap,
        background: tokens.colorSurface, borderRadius: tokens.radius,
        color: tokens.colorText, fontSize: 13, maxHeight: '80vh', overflow: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Debug &amp; Tuning</strong>
        {onClose && <button onClick={onClose} style={btn(false)}>Close</button>}
      </div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} style={btn(t === tab)}>{t}</button>
        ))}
      </div>
      <div>
        {tab === 'Tune' && <TuneTab />}
        {tab === 'Offline Sim' && <OfflineSimTab />}
        {tab === 'Prestige' && <PrestigeTab />}
        {tab === 'Save' && <SaveTab />}
        {tab === 'Numbers' && <NumbersTab />}
      </div>
    </div>
  );
}

function btn(active: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', borderRadius: tokens.radiusSm, border: 'none', cursor: 'pointer',
    background: active ? tokens.colorAccent : tokens.colorSurfaceAlt,
    color: active ? tokens.colorAccentText : tokens.colorTextDim, fontSize: 12,
  };
}

function NumField({ label, value, step, onChange }: { label: string; value: number; step?: number; onChange: (n: number) => void }) {
  return (
    <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 12 }}>
      <span style={{ color: tokens.colorTextDim }}>{label}</span>
      <input
        type="number"
        value={value}
        step={step ?? 1}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) onChange(n);
        }}
        style={{ width: 120, padding: '4px 6px', borderRadius: tokens.radiusSm, border: `1px solid ${tokens.colorSurfaceAlt}`, background: tokens.colorBg, color: tokens.colorText }}
      />
    </label>
  );
}

function TuneTab() {
  const defs = useGame((s) => s.defs);
  const tuning = useGame((s) => s.tuning);
  const softCap = useGame((s) => s.softCap);
  const actions = useGameActions();
  const api = useGameStoreApi();
  const [selected, setSelected] = useState(defs[0]?.id ?? '');
  const [exported, setExported] = useState<string | null>(null);

  const def = defs.find((d) => d.id === selected) ?? defs[0];
  if (!def) return <p>No generators.</p>;

  const patch = (p: Partial<GeneratorDef>) => actions.updateGeneratorDef(def.id, p);
  const costRow = [1, 10, 100].map((q) => totalCostForLevels(def.baseCost, def.costMultiplier, 0, q));

  const exportText = () => {
    const generators = defs.map((d) => ({ ...d }));
    const block =
      `// Paste into src/demo/content/generators.ts\n` +
      `export const GENERATORS = ${JSON.stringify(generators, null, 2)} as const;\n\n` +
      `// Global tuning (offline cap, prestige formula, piggy capacity, soft cap):\n` +
      JSON.stringify({ ...tuning, softCap }, null, 2);
    setExported(block);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Generator selector + params */}
      <section>
        <select value={selected} onChange={(e) => setSelected(e.target.value)} style={{ marginBottom: 8, width: '100%' }}>
          {defs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <NumField label="Base cost" value={def.baseCost} onChange={(n) => patch({ baseCost: n })} />
          <NumField label="Cost multiplier" value={def.costMultiplier} step={0.01} onChange={(n) => patch({ costMultiplier: n })} />
          <NumField label="Base rate (/s @ L1)" value={def.baseRate} step={0.1} onChange={(n) => patch({ baseRate: n })} />
          <NumField label="Cycle seconds" value={def.baseDurationSeconds} step={0.5} onChange={(n) => patch({ baseDurationSeconds: n })} />
          <NumField label="Manager hire cost" value={def.managerHireCost} onChange={(n) => patch({ managerHireCost: n })} />
        </div>
        <p style={{ color: tokens.colorTextDim, marginTop: 8, fontSize: 12 }}>
          From L0 — Buy ×1: <b style={{ color: tokens.colorSoft }}>{formatBigNumber(costRow[0]!)}</b> ·
          ×10: <b style={{ color: tokens.colorSoft }}>{formatBigNumber(costRow[1]!)}</b> ·
          ×100: <b style={{ color: tokens.colorSoft }}>{formatBigNumber(costRow[2]!)}</b><br />
          Rate @ L10: <b style={{ color: tokens.colorSoft }}>{formatBigNumber(productionPerSecond(def.baseRate, 10))}/s</b>
        </p>
      </section>

      {/* Global balance */}
      <section style={{ borderTop: `1px solid ${tokens.colorSurfaceAlt}`, paddingTop: 8 }}>
        <strong style={{ fontSize: 12 }}>Global balance</strong>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
          <NumField label="Offline cap (hours)" value={tuning.offlineCapSeconds / 3600} step={0.5} onChange={(h) => actions.updateTuning({ offlineCapSeconds: h * 3600 })} />
          <NumField label="Prestige divisor" value={tuning.prestigeDivisor} onChange={(n) => actions.updateTuning({ prestigeDivisor: n })} />
          <NumField label="Multiplier per point" value={tuning.prestigeMultiplierPerPoint} step={0.05} onChange={(n) => actions.updateTuning({ prestigeMultiplierPerPoint: n })} />
          <NumField label="Piggy capacity" value={tuning.piggyCapacity} onChange={(n) => actions.updateTuning({ piggyCapacity: n })} />
          <NumField label="Soft cap" value={softCap} onChange={(n) => api.setState({ softCap: n })} />
        </div>
      </section>

      <button onClick={exportText} style={btn(true)}>Export tuned config</button>
      {exported && (
        <textarea readOnly value={exported} rows={10} style={{ width: '100%', fontFamily: 'monospace', fontSize: 11, background: tokens.colorBg, color: tokens.colorText }} />
      )}
    </div>
  );
}

function OfflineSimTab() {
  const defs = useGame((s) => s.defs);
  const generators = useGame((s) => s.generators);
  const prestige = useGame((s) => s.ledger.prestige);
  const tuning = useGame((s) => s.tuning);
  const actions = useGameActions();
  const [hours, setHours] = useState(4);

  const multiplier = prestigeMultiplier(prestige, tuning.prestigeMultiplierPerPoint);
  const ratePerSec = defs.reduce((sum, def) => {
    const g = generators[def.id];
    if (!g || !g.automated) return sum;
    return sum + productionPerSecond(def.baseRate, g.level) * multiplier;
  }, 0);
  const capped = Math.min(hours * 3600, tuning.offlineCapSeconds);
  const projected = ratePerSec * capped;

  return (
    <div>
      <label>Fast-forward hours: {hours}h (cap {Math.round(tuning.offlineCapSeconds / 3600)}h)</label>
      <input type="range" min={1} max={48} value={hours} onChange={(e) => setHours(Number(e.target.value))} style={{ width: '100%' }} />
      <p>Automated rate: <span style={{ color: tokens.colorSoft }}>{formatBigNumber(ratePerSec)}/s</span></p>
      <p>Projected gain: <span style={{ color: tokens.colorSoft }}>{formatBigNumber(projected)}</span></p>
      <button onClick={() => actions.applyOfflineGain(projected)} style={btn(true)}>Apply to save</button>
    </div>
  );
}

function PrestigeTab() {
  const lifetime = useGame((s) => s.lifetimeSoftEarned);
  const prestige = useGame((s) => s.ledger.prestige);
  const tuning = useGame((s) => s.tuning);
  const earned = prestigeCurrencyEarned(lifetime, tuning.prestigeDivisor);
  return (
    <div>
      <p>Lifetime soft earned: <span style={{ color: tokens.colorSoft }}>{formatBigNumber(lifetime)}</span></p>
      <p>Prestige currency now: {prestige} (×{prestigeMultiplier(prestige, tuning.prestigeMultiplierPerPoint).toFixed(1)})</p>
      <p>Would earn on reset: <span style={{ color: tokens.colorPrestige }}>+{earned}</span></p>
      <p>Multiplier after: ×{prestigeMultiplier(prestige + earned, tuning.prestigeMultiplierPerPoint).toFixed(1)}</p>
    </div>
  );
}

function SaveTab() {
  const api = useGameStoreApi();
  const snapshot = persistedSnapshot(api.getState());
  const [draft, setDraft] = useState(() => JSON.stringify(snapshot, null, 2));
  const [error, setError] = useState('');
  const apply = () => {
    try {
      api.setState(JSON.parse(draft) as Partial<GameState>);
      setError('');
    } catch (e) {
      setError(String(e));
    }
  };
  return (
    <div>
      <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={10} style={{ width: '100%', fontFamily: 'monospace', fontSize: 11 }} />
      {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}
      <button onClick={apply} style={btn(true)}>Apply edits</button>
    </div>
  );
}

function NumbersTab() {
  const samples = [0, 1, 999, 1500, 1_234_567, 8.9e9, 1.2e13, 3.4e16, 5e21];
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        {samples.map((n) => (
          <tr key={n}>
            <td style={{ color: tokens.colorTextDim, fontFamily: 'monospace' }}>{n.toExponential(1)}</td>
            <td style={{ textAlign: 'right', color: tokens.colorSoft }}>{formatBigNumber(n)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
