/**
 * useGameRuntime — wires the game store to the SDK service layer.
 *
 * On mount: loads the save (server-time anchored), rehydrates the store, and
 * computes offline accrual. While running: persists every 30s and on every
 * pause/sleep/quit lifecycle. Returns the offline result so the app can show the
 * WelcomeBackModal, plus a dismiss that credits the (optionally 2×) gain.
 *
 * All SDK access goes through src/services/* (never RundotGameAPI directly).
 * Load failures fail soft into a fresh session (logged), so a corrupt save never
 * bricks the game.
 */
import { useEffect, useState } from 'react';
import {
  loadSave,
  persistSave,
  SAVE_SCHEMA_VERSION,
  DEFAULT_SAVE_INTERVAL_MS,
} from '../../services/storage';
import { getServerNow } from '../../services/time';
import { registerKitLifecycles } from '../../services/lifecycles';
import { track } from '../../services/analytics';
import {
  calculateOfflineProgress,
  type OfflineProgressResult,
} from '../offline-progress/accrual';
import { productionPerSecond } from '../economy/curves';
import { prestigeMultiplier } from '../prestige/formulas';
import { toSaveData, fromSaveData } from './persistence';
import { isModuleEnabled } from '../../kit.config';
import type { GameStoreApi } from './store';

export interface GameRuntime {
  /** Offline gains to present, or null when there's nothing to show. */
  offline: OfflineProgressResult | null;
  /** Credit the offline gain (×2 if a rewarded ad was watched) and dismiss. */
  dismissOffline: (applyBoost: boolean) => void;
  /** True once the initial load has settled (save loaded or failed-soft). */
  ready: boolean;
}

export function useGameRuntime(store: GameStoreApi): GameRuntime {
  const [offline, setOffline] = useState<OfflineProgressResult | null>(null);
  const [ready, setReady] = useState(false);

  // Load + offline accrual, once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [save, now] = await Promise.all([loadSave(), getServerNow()]);
        if (cancelled) return;
        const restored = fromSaveData(save.data, save.savedAt);
        store.setState(restored);

        // Offline accrual is an offlineProgress-module behavior: when the module
        // is off we compute no result (no welcome-back modal) and emit none of
        // its analytics. The cold-start beacon below is a general session event,
        // not offline-owned, so it fires regardless of the flag.
        if (isModuleEnabled('offlineProgress')) {
          const state = store.getState();
          const multiplier = prestigeMultiplier(state.ledger.prestige, state.tuning.prestigeMultiplierPerPoint);
          const rates = state.defs
            .map((d) => {
              const g = state.generators[d.id];
              if (!g || !g.automated) return 0;
              return productionPerSecond(d.baseRate, g.level) * multiplier;
            })
            .filter((r) => r > 0);

          const result = calculateOfflineProgress({
            lastSessionEnd: restored.lastSessionEnd ?? null,
            now,
            capSeconds: state.tuning.offlineCapSeconds,
            ratesPerSecond: rates,
          });

          if (result.shouldShowModal) setOffline(result);
          if (result.wasCapped) track('offline_cap_overflow', { overflow_seconds: result.elapsedSeconds - result.cappedSeconds });
        }

        track('game_opened', { entry_point: 'cold_start' });
        setReady(true);
      } catch (err) {
        console.warn('[kit] save load failed — starting fresh:', err);
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [store]);

  // Persistence loop + lifecycle hooks, after load settles.
  useEffect(() => {
    if (!ready) return;
    const persist = async () => {
      try {
        const now = await getServerNow();
        await persistSave({ version: SAVE_SCHEMA_VERSION, savedAt: now, data: toSaveData(store.getState()) });
      } catch (err) {
        console.warn('[kit] save failed:', err);
      }
    };
    const interval = setInterval(() => void persist(), DEFAULT_SAVE_INTERVAL_MS);
    const disposeLifecycles = registerKitLifecycles({
      onPause: persist,
      onSleep: persist,
      onQuit: persist,
    });
    return () => {
      clearInterval(interval);
      disposeLifecycles();
      void persist();
    };
  }, [store, ready]);

  const dismissOffline = (applyBoost: boolean) => {
    if (offline) {
      store.getState().applyOfflineGain(applyBoost ? offline.softGain * 2 : offline.softGain);
    }
    setOffline(null);
  };

  return { offline, dismissOffline, ready };
}
