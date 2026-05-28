/**
 * IdleDebugConsole — creator tools (PRD § DebugConsoleOverlay, Phase 5).
 *
 * Five tabs: cost-curve simulator, offline fast-forward, prestige preview, save
 * inspector/editor, big-number plot. Dev-only — the host mounts it behind the
 * environment gate (src/services/environment.ts canSeeDebugConsole). It reads
 * and pokes the live game store so creators can tune without rebuilding.
 */
import { useState } from 'react';
import { useGame, useGameActions, useGameStoreApi } from '../idle/game/GameContext';
import { formatBigNumber } from '../idle/big-number/format';
import { totalCostForLevels, productionPerSecond } from '../idle/economy/curves';
import { prestigeCurrencyEarned, prestigeMultiplier } from '../idle/prestige/formulas';
import { tokens } from '../idle/ui/tokens';
import type { GameState } from '../idle/game/types';

const TABS = ['Cost Curve', 'Offline Sim', 'Prestige', 'Save', 'Numbers'] as const;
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
  const [tab, setTab] = useState<Tab>('Cost Curve');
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
        <strong>Debug Console</strong>
        {onClose && <button onClick={onClose} style={btn(false)}>Close</button>}
      </div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} style={btn(t === tab)}>{t}</button>
        ))}
      </div>
      <div>
        {tab === 'Cost Curve' && <CostCurveTab />}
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

function CostCurveTab() {
  const defs = useGame((s) => s.defs);
  const generators = useGame((s) => s.generators);
  const [id, setId] = useState(defs[0]?.id ?? '');
  const def = defs.find((d) => d.id === id) ?? defs[0];
  if (!def) return <p>No generators.</p>;
  const level = generators[def.id]?.level ?? 0;
  const rows = [1, 10, 25, 50, 100].map((q) => ({
    q,
    cost: totalCostForLevels(def.baseCost, def.costMultiplier, level, q),
  }));
  return (
    <div>
      <select value={id} onChange={(e) => setId(e.target.value)} style={{ marginBottom: 8 }}>
        {defs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <p style={{ color: tokens.colorTextDim }}>From level {level}, ×{def.costMultiplier} growth:</p>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {rows.map((r) => (
            <tr key={r.q}>
              <td>Buy ×{r.q}</td>
              <td style={{ textAlign: 'right', color: tokens.colorSoft }}>{formatBigNumber(r.cost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OfflineSimTab() {
  const defs = useGame((s) => s.defs);
  const generators = useGame((s) => s.generators);
  const prestige = useGame((s) => s.ledger.prestige);
  const actions = useGameActions();
  const [hours, setHours] = useState(4);

  const multiplier = prestigeMultiplier(prestige);
  const ratePerSec = defs.reduce((sum, def) => {
    const g = generators[def.id];
    if (!g || !g.automated) return sum;
    return sum + productionPerSecond(def.baseRate, g.level) * multiplier;
  }, 0);
  const projected = ratePerSec * hours * 3600;

  return (
    <div>
      <label>Fast-forward hours: {hours}h</label>
      <input type="range" min={1} max={24} value={hours} onChange={(e) => setHours(Number(e.target.value))} style={{ width: '100%' }} />
      <p>Automated rate: <span style={{ color: tokens.colorSoft }}>{formatBigNumber(ratePerSec)}/s</span></p>
      <p>Projected gain: <span style={{ color: tokens.colorSoft }}>{formatBigNumber(projected)}</span></p>
      <button onClick={() => actions.applyOfflineGain(projected)} style={btn(true)}>Apply to save</button>
    </div>
  );
}

function PrestigeTab() {
  const lifetime = useGame((s) => s.lifetimeSoftEarned);
  const prestige = useGame((s) => s.ledger.prestige);
  const earned = prestigeCurrencyEarned(lifetime);
  return (
    <div>
      <p>Lifetime soft earned: <span style={{ color: tokens.colorSoft }}>{formatBigNumber(lifetime)}</span></p>
      <p>Prestige currency now: {prestige} (×{prestigeMultiplier(prestige).toFixed(1)})</p>
      <p>Would earn on reset: <span style={{ color: tokens.colorPrestige }}>+{earned}</span></p>
      <p>Multiplier after: ×{prestigeMultiplier(prestige + earned).toFixed(1)}</p>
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
