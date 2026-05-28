/**
 * FlybyTarget — the drifting reward target (docs/idle-design.md rule 7).
 * Tap for the 1× reward; an optional rewarded-ad CTA grants 10×. Untouched, the
 * scheduler (FlybyLayer) removes it after its lifespan with no penalty.
 */
import { tokens } from '../ui/tokens';

export interface FlybyTargetProps {
  adReady: boolean;
  onClaim: (multiplier: 1 | 10) => void;
}

export function FlybyTarget({ adReady, onClaim }: FlybyTargetProps) {
  return (
    <div
      style={{
        position: 'absolute',
        top: '18%',
        left: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        animation: 'kit-flyby-drift 6s linear forwards',
      }}
    >
      <button
        aria-label="Catch the flyby"
        onClick={() => onClaim(1)}
        style={{
          fontSize: 40,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))',
        }}
      >
        🛸
      </button>
      {adReady && (
        <button
          onClick={() => onClaim(10)}
          style={{
            padding: '4px 10px',
            borderRadius: tokens.radiusSm,
            border: 'none',
            background: tokens.colorSoft,
            color: '#1a120b',
            fontWeight: 700,
            fontSize: 11,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Watch ad for 10×
        </button>
      )}
    </div>
  );
}
