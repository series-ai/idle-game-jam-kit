/**
 * DemoApp — the Slow Pour demo's root component.
 *
 * Creates the game store from the demo's generator content, wires it to the SDK
 * service layer via useGameRuntime (save/load, offline accrual, lifecycle), and
 * renders the play surface plus the welcome-back offline modal.
 *
 * `src/App.tsx` is a one-line re-export of this — the kit's single indirection
 * point. Delete this file + repoint App.tsx to build from primitives directly.
 */
import { useEffect, useRef, useState } from 'react';
import { createGameStore, type GameStoreApi } from '../idle/game/store';
import { GameProvider } from '../idle/game/GameContext';
import { useGameRuntime } from '../idle/game/useGameRuntime';
import { GeneratorWall } from '../idle/components/GeneratorWall';
import { WelcomeBackModal } from '../idle/offline-progress/WelcomeBackModal';
import { isRewardedAdReady, presentRewardedAd } from '../services/ads';
import { SLOW_POUR_GENERATORS } from './content/generators';
import '../idle/ui/kit.css';
import './theme/slowPour.css';

export function DemoApp() {
  const storeRef = useRef<GameStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createGameStore([...SLOW_POUR_GENERATORS]);
  }
  const store = storeRef.current;

  const { offline, dismissOffline } = useGameRuntime(store);
  const [adReady, setAdReady] = useState(false);

  useEffect(() => {
    isRewardedAdReady('offline_boost_2x')
      .then(setAdReady)
      .catch(() => setAdReady(false));
  }, [offline]);

  const watchAdForBoost = async () => {
    try {
      const { rewarded } = await presentRewardedAd('offline_boost_2x');
      dismissOffline(rewarded);
    } catch {
      dismissOffline(false);
    }
  };

  return (
    <GameProvider store={store}>
      <div className="slow-pour-root" style={{ height: '100%' }}>
        <GeneratorWall />
        {offline && (
          <WelcomeBackModal
            gain={offline.softGain}
            awaySeconds={offline.elapsedSeconds}
            wasCapped={offline.wasCapped}
            adReady={adReady}
            onCollect={() => dismissOffline(false)}
            onWatchAd={watchAdForBoost}
          />
        )}
      </div>
    </GameProvider>
  );
}

export default DemoApp;
