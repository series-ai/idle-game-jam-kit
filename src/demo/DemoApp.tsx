/**
 * DemoApp — the Slow Pour demo's root component.
 *
 * Creates the game store from the demo's generator content, wires it to the SDK
 * service layer via useGameRuntime (save/load, offline accrual, lifecycle), and
 * renders the tabbed play surface plus the welcome-back offline modal.
 *
 * `src/App.tsx` is a one-line re-export of this — the kit's single indirection
 * point. Delete this file + repoint App.tsx to build from primitives directly.
 */
import { useEffect, useRef, useState } from 'react';
import { createGameStore, type GameStoreApi } from '../idle/game/store';
import { GameProvider } from '../idle/game/GameContext';
import { useGameRuntime } from '../idle/game/useGameRuntime';
import { GameScene } from '../idle/scene/GameScene';
import { WelcomeBackModal } from '../idle/offline-progress/WelcomeBackModal';
import { isRewardedAdReady, presentRewardedAd } from '../services/ads';
import { tokens } from '../idle/ui/tokens';
import { isModuleEnabled } from '../kit.config';
import type { ModuleId } from '../lib/kit-runtime';
import { ShopScreen } from './screens/ShopScreen';
import { PrestigeScreen } from './screens/PrestigeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SLOW_POUR_GENERATORS } from './content/generators';
import '../idle/ui/kit.css';
import './theme/slowPour.css';

type TabId = 'play' | 'shop' | 'prestige' | 'profile';

/** A nav tab. `module`, when set, gates the tab on that module's flag. */
export interface DemoTab {
  id: TabId;
  label: string;
  icon: string;
  module?: ModuleId;
}

export const TABS: DemoTab[] = [
  { id: 'play', label: 'Play', icon: '☕' },
  { id: 'shop', label: 'Shop', icon: '🛒' },
  { id: 'prestige', label: 'Prestige', icon: '✨', module: 'prestige' },
  { id: 'profile', label: 'Profile', icon: '👤' },
];

/**
 * The tabs to show in the nav: every tab whose owning module (if any) is
 * enabled. A disabled module's tab is dropped so it can't lead to a dead screen.
 */
export function visibleTabs(tabs: DemoTab[], isEnabled: (id: ModuleId) => boolean): DemoTab[] {
  return tabs.filter((t) => !t.module || isEnabled(t.module));
}

export function DemoApp() {
  const storeRef = useRef<GameStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createGameStore([...SLOW_POUR_GENERATORS]);
  }
  const store = storeRef.current;

  const { offline, dismissOffline } = useGameRuntime(store);
  const [adReady, setAdReady] = useState(false);
  const [tab, setTab] = useState<TabId>('play');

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
      <div className="slow-pour-root" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, minHeight: 0 }}>
          {tab === 'play' && <GameScene />}
          {tab === 'shop' && <ShopScreen />}
          {tab === 'prestige' && <PrestigeScreen />}
          {tab === 'profile' && <ProfileScreen />}
        </div>

        <nav style={{ display: 'flex', background: tokens.colorSurface, borderTop: `1px solid ${tokens.colorSurfaceAlt}` }}>
          {visibleTabs(TABS, isModuleEnabled).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                padding: '8px 0',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: tab === t.id ? tokens.colorAccent : tokens.colorTextDim,
                fontSize: 11,
                fontWeight: tab === t.id ? 700 : 400,
              }}
            >
              <span style={{ fontSize: 18 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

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
