/**
 * DemoApp — the Slow Pour demo's root component.
 *
 * Creates the game store from the demo's generator content, provides it to the
 * tree (with the production tick loop running), and renders the play surface.
 * `src/App.tsx` is a one-line re-export of this — the kit's single indirection
 * point. Delete this file + repoint App.tsx to build from primitives directly.
 */
import { useRef } from 'react';
import { createGameStore, type GameStoreApi } from '../idle/game/store';
import { GameProvider } from '../idle/game/GameContext';
import { GeneratorWall } from '../idle/components/GeneratorWall';
import { SLOW_POUR_GENERATORS } from './content/generators';
import './theme/slowPour.css';

export function DemoApp() {
  const storeRef = useRef<GameStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createGameStore([...SLOW_POUR_GENERATORS]);
  }

  return (
    <GameProvider store={storeRef.current}>
      <div className="slow-pour-root" style={{ height: '100%' }}>
        <GeneratorWall />
      </div>
    </GameProvider>
  );
}

export default DemoApp;
