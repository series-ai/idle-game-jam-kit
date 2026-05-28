/**
 * PrestigeScreen — the [Prestige] tab (PRD § PrestigeScreen). Shows the run's
 * earnings, the prestige currency it would yield, and the resulting multiplier,
 * then defers to PrestigeBar for the narrative-beat reset itself.
 */
import { useGame } from '../../idle/game/GameContext';
import { CurrencyHud } from '../../idle/currency/CurrencyHud';
import { PrestigeBar } from '../../idle/prestige/PrestigeBar';
import { formatBigNumber } from '../../idle/big-number/format';
import { prestigeCurrencyEarned, prestigeMultiplier } from '../../idle/prestige/formulas';
import { tokens } from '../../idle/ui/tokens';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${tokens.colorSurfaceAlt}` }}>
      <span style={{ color: tokens.colorTextDim }}>{label}</span>
      <span style={{ color: tokens.colorText, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

export function PrestigeScreen() {
  const lifetime = useGame((s) => s.lifetimeSoftEarned);
  const prestige = useGame((s) => s.ledger.prestige);
  const count = useGame((s) => s.prestigeCount);
  const tuning = useGame((s) => s.tuning);
  const earned = prestigeCurrencyEarned(lifetime, tuning.prestigeDivisor);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.gap, height: '100%', background: tokens.colorBg, padding: tokens.gap, boxSizing: 'border-box', overflowY: 'auto' }}>
      <CurrencyHud />
      <h2 style={{ margin: 0, color: tokens.colorText }}>Prestige</h2>
      <div style={{ padding: tokens.gap, background: tokens.colorSurface, borderRadius: tokens.radius }}>
        <Stat label="Earned this run" value={formatBigNumber(lifetime)} />
        <Stat label="Prestige currency now" value={String(prestige)} />
        <Stat label="Current multiplier" value={`×${prestigeMultiplier(prestige, tuning.prestigeMultiplierPerPoint).toFixed(1)}`} />
        <Stat label="Would earn on reset" value={`+${earned}`} />
        <Stat label="Multiplier after reset" value={`×${prestigeMultiplier(prestige + earned, tuning.prestigeMultiplierPerPoint).toFixed(1)}`} />
        <Stat label="Total prestiges" value={String(count)} />
      </div>
      <PrestigeBar />
    </div>
  );
}
