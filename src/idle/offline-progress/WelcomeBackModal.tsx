/**
 * WelcomeBackModal — the offline-accrual claim moment (docs/idle-design.md
 * rule 6), the most-fired moment in the genre per session.
 *
 * Presentational: the container computes the offline result (calculateOffline
 * progress, server-anchored) and passes the gain in. Positive framing only —
 * "you earned X", never "you lost / will overflow". The rewarded-ad CTA only
 * shows when an ad is actually ready (hidden, not disabled).
 */
import { formatBigNumber } from '../big-number/format';
import { formatDuration } from './duration';
import { tokens } from '../ui/tokens';
import { isModuleEnabled } from '../../kit.config';

export interface WelcomeBackModalProps {
  gain: number;
  awaySeconds: number;
  wasCapped: boolean;
  adReady: boolean;
  onCollect: () => void;
  onWatchAd: () => void;
}

export function WelcomeBackModal({
  gain,
  awaySeconds,
  wasCapped,
  adReady,
  onCollect,
  onWatchAd,
}: WelcomeBackModalProps) {
  if (!isModuleEnabled('offlineProgress')) return null;

  return (
    <div
      role="dialog"
      aria-label="Welcome back"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        padding: 24,
        background: 'rgba(8,10,14,0.92)',
        color: tokens.colorText,
        textAlign: 'center',
      }}
    >
      <h2 style={{ margin: 0 }}>Welcome back!</h2>
      <p style={{ color: tokens.colorTextDim, margin: 0 }}>
        Away for {formatDuration(awaySeconds)}
      </p>
      <p style={{ fontSize: 32, fontWeight: 800, color: tokens.colorSoft, margin: '8px 0' }}>
        +{formatBigNumber(gain)}
      </p>
      {wasCapped && (
        <p style={{ color: tokens.colorTextDim, fontSize: 12, margin: 0 }}>
          Capped at your maximum offline window.
        </p>
      )}
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button
          onClick={onCollect}
          style={{
            padding: '12px 24px',
            borderRadius: tokens.radiusSm,
            border: 'none',
            background: tokens.colorAccent,
            color: tokens.colorAccentText,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Collect
        </button>
        {adReady && (
          <button
            onClick={onWatchAd}
            style={{
              padding: '12px 20px',
              borderRadius: tokens.radiusSm,
              border: `1px solid ${tokens.colorSoft}`,
              background: 'transparent',
              color: tokens.colorSoft,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Watch ad for 2×
          </button>
        )}
      </div>
    </div>
  );
}
