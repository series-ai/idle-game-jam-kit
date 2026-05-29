/**
 * FlybyLayer — schedules flyby microevents and grants their reward.
 *
 * Fires on a random interval (default 20–45s — demo-friendly; the genre's
 * 1–5min is too sparse for a short play session, so the window is configurable).
 * The target shows for `lifespanMs`; tapping it grants flybyReward of the best
 * generator's current output. Suppressed via the `suppressed` prop when a modal
 * is open (PRD edge case).
 */
import { useEffect, useState } from 'react';
import { useGame, useGameActions } from '../game/GameContext';
import { productionPerSecond } from '../economy/curves';
import { prestigeMultiplier } from '../prestige/formulas';
import { flybyReward } from './flyby';
import { FlybyTarget } from './FlybyTarget';
import { isModuleEnabled } from '../../kit.config';

export interface FlybyLayerProps {
  adReady?: boolean;
  suppressed?: boolean;
  minDelayMs?: number;
  maxDelayMs?: number;
  lifespanMs?: number;
}

export function FlybyLayer({
  adReady = false,
  suppressed = false,
  minDelayMs = 20_000,
  maxDelayMs = 45_000,
  lifespanMs = 6_000,
}: FlybyLayerProps) {
  const defs = useGame((s) => s.defs);
  const generators = useGame((s) => s.generators);
  const prestige = useGame((s) => s.ledger.prestige);
  const actions = useGameActions();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (suppressed || !isModuleEnabled('flyby')) return;
    let lifeTimer: ReturnType<typeof setTimeout>;
    const span = maxDelayMs - minDelayMs;
    // Vary the delay without Math.random dependence at module scope: jitter by clock.
    const jitter = (performance.now() % 1000) / 1000;
    const delay = minDelayMs + jitter * span;
    const appearTimer = setTimeout(() => {
      setVisible(true);
      lifeTimer = setTimeout(() => setVisible(false), lifespanMs);
    }, delay);
    return () => {
      clearTimeout(appearTimer);
      clearTimeout(lifeTimer);
    };
  }, [visible, suppressed, minDelayMs, maxDelayMs, lifespanMs]);

  if (!isModuleEnabled('flyby') || !visible || suppressed) return null;

  const multiplier = prestigeMultiplier(prestige);
  const bestRate = defs.reduce((best, def) => {
    const lvl = generators[def.id]?.level ?? 0;
    return Math.max(best, productionPerSecond(def.baseRate, lvl) * multiplier);
  }, 0);

  return (
    <FlybyTarget
      adReady={adReady}
      onClaim={(m) => {
        actions.applyOfflineGain(flybyReward(bestRate, m));
        setVisible(false);
      }}
    />
  );
}
