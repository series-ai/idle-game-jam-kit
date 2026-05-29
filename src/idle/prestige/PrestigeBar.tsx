/**
 * PrestigeBar — the persistent prestige HUD + reset entry point.
 *
 * Always shows the current permanent multiplier. Once a run would earn at least
 * 1 prestige currency, a CTA appears; tapping it plays the PrestigeCutscene
 * (first time) or a short confirm (after), then performs the soft reset.
 */
import { useState } from 'react';
import { useGame, useGameActions } from '../game/GameContext';
import { canPrestige, prestigeCurrencyEarned, prestigeMultiplier } from './formulas';
import { PrestigeCutscene, DEFAULT_STORY_CARD, type StoryCard } from './PrestigeCutscene';
import { tokens } from '../ui/tokens';
import { isModuleEnabled } from '../../kit.config';

export function PrestigeBar({ storyCard = DEFAULT_STORY_CARD }: { storyCard?: StoryCard }) {
  const prestigeCurrency = useGame((s) => s.ledger.prestige);
  const lifetime = useGame((s) => s.lifetimeSoftEarned);
  const prestigeCount = useGame((s) => s.prestigeCount);
  const tuning = useGame((s) => s.tuning);
  const actions = useGameActions();
  const [showOverlay, setShowOverlay] = useState(false);

  const multiplier = prestigeMultiplier(prestigeCurrency, tuning.prestigeMultiplierPerPoint);
  const earned = prestigeCurrencyEarned(lifetime, tuning.prestigeDivisor);
  const eligible = canPrestige(lifetime, 1, tuning.prestigeDivisor);

  if (!isModuleEnabled('prestige')) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: tokens.gap,
        padding: '8px 12px',
        background: tokens.colorSurfaceAlt,
        borderRadius: tokens.radiusSm,
      }}
    >
      <span style={{ color: tokens.colorPrestige, fontWeight: 700 }}>
        ×{multiplier.toFixed(1)} multiplier
      </span>

      <button
        disabled={!eligible}
        onClick={() => setShowOverlay(true)}
        style={{
          padding: '6px 14px',
          borderRadius: tokens.radiusSm,
          border: 'none',
          cursor: eligible ? 'pointer' : 'default',
          background: eligible ? tokens.colorPrestige : tokens.colorDisabled,
          color: eligible ? '#1b1330' : tokens.colorTextDim,
          fontWeight: 700,
          fontSize: 13,
        }}
      >
        {eligible ? `Prestige +${earned}` : 'Prestige locked'}
      </button>

      {showOverlay && (
        <PrestigeCutscene
          storyCard={storyCard}
          earned={earned}
          isFirst={prestigeCount === 0}
          onCancel={() => setShowOverlay(false)}
          onContinue={() => {
            actions.prestige();
            setShowOverlay(false);
          }}
        />
      )}
    </div>
  );
}
