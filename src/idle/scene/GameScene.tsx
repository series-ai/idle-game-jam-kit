/**
 * GameScene — the canvas/map skin of the Play surface (vs the list-skin
 * GeneratorWall). Persistent HUD + action ribbon + prestige on top, then a map
 * with each generator placed as a BusinessNode at its def.scene position, then
 * the piggy bank. Tapping a building opens its upgrade sheet.
 *
 * The map backdrop is a token-driven gradient (creators override per theme, or
 * drop in a background image). Buildings are positioned DOM — swap BusinessNode
 * for a Pixi/canvas sprite if you want real depth.
 */
import { useState } from 'react';
import { useGame } from '../game/GameContext';
import { CurrencyHud } from '../currency/CurrencyHud';
import { ActionRibbon } from '../action-ribbon/ActionRibbon';
import { PrestigeBar } from '../prestige/PrestigeBar';
import { PiggyBankWidget } from '../piggy-bank/PiggyBankWidget';
import { FlybyLayer } from '../flyby/FlybyLayer';
import { BusinessNode } from './BusinessNode';
import { GeneratorDetailSheet } from './GeneratorDetailSheet';
import { tokens } from '../ui/tokens';
import type { GeneratorDef } from '../game/types';

export function GameScene() {
  const defs = useGame((s) => s.defs);
  const [selected, setSelected] = useState<GeneratorDef | null>(null);

  // The scene scrolls vertically: buildings sit on a canvas taller than the
  // viewport so the larger icons have room to breathe. Scales with the number
  // of businesses, so a creator adding tiers gets proportional spacing.
  const sceneHeight = Math.max(640, defs.length * 160);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.gap,
        height: '100%',
        background: tokens.colorBg,
        padding: tokens.gap,
        boxSizing: 'border-box',
      }}
    >
      <CurrencyHud />
      <ActionRibbon onPrestige={() => undefined} />
      <PrestigeBar />

      {/* The map — scrolls vertically; buildings are placed on a tall canvas */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          borderRadius: tokens.radius,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: sceneHeight,
            background: `linear-gradient(180deg, ${tokens.colorSceneSky} 0%, ${tokens.colorSceneGround} 100%)`,
          }}
        >
          <FlybyLayer />
          {defs.map((def) => (
            <BusinessNode key={def.id} def={def} onSelect={setSelected} />
          ))}
        </div>
      </div>

      <PiggyBankWidget />

      {selected && <GeneratorDetailSheet def={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
