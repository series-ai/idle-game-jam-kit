// src/skeleton/SkeletonApp.tsx
/**
 * SkeletonApp — the kit's default app. Two tabs: a minimal idle clicker (the
 * loop) and an SDK smoke-test panel (the plumbing). Replace this with your own
 * game. App.tsx is the single indirection point.
 */
import { useEffect, useRef, useState } from 'react';
import { createGameStore, type GameStoreApi } from '../idle/game/store';
import { GameProvider } from '../idle/game/GameContext';
import { useGameRuntime } from '../idle/game/useGameRuntime';
import { WelcomeBackModal } from '../idle/offline-progress/WelcomeBackModal';
import { isRewardedAdReady, presentRewardedAd } from '../services/ads';
import { getSafeArea, isDev, type SafeAreaInsets } from '../services/environment';
import { tokens } from '../idle/ui/tokens';
import '../idle/ui/kit.css';
import { SKELETON_GENERATOR } from './content';
import { GameTab } from './GameTab';
import { SdkPanelTab } from './SdkPanelTab';

type TabId = 'game' | 'sdk';
const ALL_TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'game', label: 'Game', icon: '⚙️' },
  { id: 'sdk', label: 'SDK', icon: '🔌' },
];

export function SkeletonApp() {
  const storeRef = useRef<GameStoreApi | null>(null);
  if (storeRef.current === null) storeRef.current = createGameStore([SKELETON_GENERATOR]);
  const store = storeRef.current;

  // Host chrome + notch insets, read once (stable for the portrait session).
  const safeAreaRef = useRef<SafeAreaInsets | null>(null);
  if (safeAreaRef.current === null) safeAreaRef.current = getSafeArea();
  const safeArea = safeAreaRef.current;

  const { offline, dismissOffline } = useGameRuntime(store);
  const [adReady, setAdReady] = useState(false);
  const [tab, setTab] = useState<TabId>('game');

  // The SDK smoke-test panel is a dev-only diagnostic (server-time deltas, ad
  // debug, clear-save). isDev() is false in a deployed build, so the tab never
  // reaches players even if a creator forgets to delete it before shipping.
  const showSdkTab = isDev();
  const tabs = showSdkTab ? ALL_TABS : ALL_TABS.filter((t) => t.id !== 'sdk');

  useEffect(() => {
    isRewardedAdReady('offline_boost_2x').then(setAdReady).catch(() => setAdReady(false));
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
      <div className="kit-app-shell" style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            paddingTop: safeArea.top,
          }}
        >
          {tab === 'sdk' && showSdkTab ? <SdkPanelTab /> : <GameTab />}
        </div>

        <nav style={{ display: 'flex', background: tokens.colorSurface, borderTop: `1px solid ${tokens.colorSurfaceAlt}`, paddingBottom: safeArea.bottom }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 2, padding: '8px 0', border: 'none', background: 'transparent',
                cursor: 'pointer', fontSize: 11,
                color: tab === t.id ? tokens.colorAccent : tokens.colorTextDim,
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

export default SkeletonApp;
