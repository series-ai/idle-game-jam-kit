/**
 * GeneratorWall — the [Play] root screen (PRD § Screen: GeneratorWall).
 *
 * Persistent CurrencyHud on top, a scrollable column of GeneratorCards, and a
 * prestige CTA that appears once the run is worth resetting. This is the main
 * idle surface; everything else is a sheet or overlay on top of it.
 */
import { useGame } from '../game/GameContext';
import { CurrencyHud } from '../currency/CurrencyHud';
import { GeneratorCard } from './GeneratorCard';
import { PrestigeBar } from '../prestige/PrestigeBar';
import { PiggyBankWidget } from '../piggy-bank/PiggyBankWidget';
import { ActionRibbon } from '../action-ribbon/ActionRibbon';
import { FlybyLayer } from '../flyby/FlybyLayer';
import { tokens } from '../ui/tokens';

export function GeneratorWall() {
  const defs = useGame((s) => s.defs);

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.gap,
        height: '100%',
        background: tokens.colorBg,
        padding: tokens.gap,
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <FlybyLayer />
      <CurrencyHud />
      <ActionRibbon />
      <PrestigeBar />
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: tokens.gap,
          minHeight: 0,
        }}
      >
        {defs.map((def) => (
          <GeneratorCard key={def.id} def={def} />
        ))}
      </div>
      <PiggyBankWidget />
    </div>
  );
}
