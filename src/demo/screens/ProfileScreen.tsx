/**
 * ProfileScreen — the [Profile] tab (PRD § ProfileScreen): daily gift, manager
 * collection, and the dev-only debug console (two-stage gate via the
 * environment service). Server time drives the daily calendar; outside the host
 * it falls back to the client clock so the demo still works in a browser.
 */
import { useEffect, useState } from 'react';
import { DailyGiftSheet } from '../../idle/daily-gift/DailyGiftSheet';
import { ManagerCardSheet } from '../../idle/manager-cards/ManagerCardSheet';
import { IdleDebugConsole } from '../../dev/IdleDebugConsole';
import { getServerNow } from '../../services/time';
import { canSeeDebugConsole } from '../../services/environment';
import { tokens } from '../../idle/ui/tokens';

export function ProfileScreen() {
  const [now, setNow] = useState<number | null>(null);
  const [debugAllowed, setDebugAllowed] = useState(false);
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    getServerNow()
      .then(setNow)
      .catch(() => setNow(Date.now()));
    // The console is reachable when: running under `npm run dev`
    // (import.meta.env.DEV), the player is an owner/editor (canSeeDebugConsole),
    // or a `?debug` URL param is present — a deliberate escape hatch for tuning
    // a deployed build. The tools only touch local session state.
    // Apply the synchronous baseline immediately so it works even if the SDK
    // role check hangs outside the host; let canSeeDebugConsole only upgrade it.
    const urlDebug =
      typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug');
    setDebugAllowed(import.meta.env.DEV || urlDebug);
    canSeeDebugConsole()
      .then((allowed) => {
        if (allowed) setDebugAllowed(true);
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.gap, height: '100%', background: tokens.colorBg, padding: tokens.gap, boxSizing: 'border-box', overflowY: 'auto' }}>
      <h2 style={{ margin: 0, color: tokens.colorText }}>Profile</h2>
      {now !== null && <DailyGiftSheet now={now} />}
      <ManagerCardSheet />
      {debugAllowed && (
        <button
          onClick={() => setShowDebug(true)}
          style={{ padding: '10px', borderRadius: tokens.radiusSm, border: `1px solid ${tokens.colorDisabled}`, background: 'transparent', color: tokens.colorTextDim, cursor: 'pointer' }}
        >
          Open Debug Console
        </button>
      )}
      {showDebug && <IdleDebugConsole onClose={() => setShowDebug(false)} />}
    </div>
  );
}
