// src/skeleton/SdkPanelTab.tsx
/**
 * SdkPanelTab — the SDK smoke-test panel. Shows each kit service wrapper working
 * so a creator can see the Run.Game plumbing the kit did for them and copy the
 * call patterns. All access goes through src/services/* (never RundotGameAPI).
 */
import { useEffect, useState } from 'react';
import { getServerNow } from '../services/time';
import { isDev, isMobile, isWeb, getDevice, getMyRole, type KitRole } from '../services/environment';
import { isRewardedAdReady, presentRewardedAd } from '../services/ads';
import { SAVE_KEY, loadSave, clearSave } from '../services/storage';
import { tokens } from '../idle/ui/tokens';

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ border: `1px solid ${tokens.colorSurfaceAlt}`, borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontWeight: 600 }}>{title}</div>
      {children}
    </div>
  );
}

export function SdkPanelTab() {
  const [role, setRole] = useState<KitRole | null>(null);
  const [time, setTime] = useState<string>('');
  const [adReady, setAdReady] = useState<string>('');
  const [adResult, setAdResult] = useState<string>('');
  const [save, setSave] = useState<string>('');

  const device = getDevice();

  useEffect(() => {
    getMyRole().then(setRole).catch(() => setRole('none'));
  }, []);

  const fetchTime = async () => {
    const server = await getServerNow();
    setTime(`server ${new Date(server).toISOString()} · device ${new Date(Date.now()).toISOString()} · Δ ${server - Date.now()}ms`);
  };
  const checkAd = async () => setAdReady(String(await isRewardedAdReady('offline_boost_2x')));
  const showAd = async () => setAdResult(`rewarded: ${(await presentRewardedAd('offline_boost_2x')).rewarded}`);
  const readSave = async () => {
    const s = await loadSave();
    setSave(`version ${s.version} · savedAt ${s.savedAt}`);
  };

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ color: tokens.colorTextDim, fontSize: 12 }}>
        Each row exercises a kit service wrapper in <code>src/services/*</code>. This is the plumbing the kit did for you.
      </p>

      <Row title="Environment">
        <div style={{ fontSize: 13, color: tokens.colorTextDim }}>
          dev {String(isDev())} · web {String(isWeb())} · mobile {String(isMobile())} · role {role ?? '…'} · device {device?.deviceType ?? 'unknown'}
        </div>
      </Row>

      <Row title="Server time">
        <button onClick={fetchTime}>Fetch server time</button>
        {time && <div style={{ fontSize: 12, color: tokens.colorTextDim }}>{time}</div>}
      </Row>

      <Row title="Rewarded ad">
        <button onClick={checkAd}>Check ready</button>
        <button onClick={showAd}>Show rewarded ad</button>
        <div style={{ fontSize: 12, color: tokens.colorTextDim }}>{adReady && `ready: ${adReady}`} {adResult}</div>
      </Row>

      <Row title="Storage">
        <div style={{ fontSize: 12, color: tokens.colorTextDim }}>key {SAVE_KEY}</div>
        <button onClick={readSave}>Load save</button>
        <button onClick={() => void clearSave()}>Clear save</button>
        {save && <div style={{ fontSize: 12, color: tokens.colorTextDim }}>{save}</div>}
      </Row>
    </div>
  );
}
