/**
 * React integration for the game store.
 *
 * `GameProvider` holds a store instance and (optionally) drives the production
 * tick loop via requestAnimationFrame. Components read state with the typed
 * `useGame(selector)` hook and call actions via `useGameActions()`.
 *
 * The store instance is injected (not a module singleton) so tests and the demo
 * can supply their own generator definitions and starting state. `autoTick` is
 * off in tests so production is driven deterministically by calling `tick`.
 */
import {
  createContext,
  useContext,
  useEffect,
  type ReactNode,
} from 'react';
import { useStore } from 'zustand';
import type { GameStore, GameStoreApi } from './store';

const GameStoreContext = createContext<GameStoreApi | null>(null);

export interface GameProviderProps {
  store: GameStoreApi;
  children: ReactNode;
  /** Drive the rAF production loop. Off in tests for deterministic ticking. */
  autoTick?: boolean;
}

export function GameProvider({ store, children, autoTick = true }: GameProviderProps) {
  useEffect(() => {
    if (!autoTick) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (dt > 0) store.getState().tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [store, autoTick]);

  return <GameStoreContext.Provider value={store}>{children}</GameStoreContext.Provider>;
}

/** The raw store API (for actions and one-off reads outside render). */
export function useGameStoreApi(): GameStoreApi {
  const api = useContext(GameStoreContext);
  if (!api) {
    throw new Error('useGame hooks must be used within a <GameProvider>.');
  }
  return api;
}

/** Subscribe to a slice of game state. Re-renders when the slice changes. */
export function useGame<T>(selector: (state: GameStore) => T): T {
  return useStore(useGameStoreApi(), selector);
}

/** Grab the store's actions without subscribing to state changes. */
export function useGameActions(): GameStore {
  return useGameStoreApi().getState();
}
