/**
 * ProductionBar — the signature idle "this is producing" cue
 * (docs/idle-design.md: always-in-motion).
 *
 * Two modes:
 *  - `looping`: an automated generator continuously cycles — a CSS animation
 *    sweeps the fill every `cycleSeconds` forever.
 *  - progress-driven: a manual generator fills to `progress` (0..1) as its
 *    pending output accrues, then holds full until collected.
 */
import { tokens } from '../ui/tokens';

interface ProductionBarProps {
  /** 0..1 fill for manual generators (ignored when `looping`). */
  progress?: number;
  /** Automated: sweep continuously over this many seconds. */
  looping?: boolean;
  cycleSeconds?: number;
  color?: string;
}

export function ProductionBar({ progress = 0, looping = false, cycleSeconds = 3, color }: ProductionBarProps) {
  const fill = color ?? tokens.colorSoft;
  const clamped = Math.min(Math.max(progress, 0), 1);
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={looping ? undefined : clamped}
      style={{
        height: 4,
        width: '100%',
        background: tokens.colorSurfaceAlt,
        borderRadius: 999,
        overflow: 'hidden',
      }}
    >
      <div
        style={
          looping
            ? {
                height: '100%',
                background: fill,
                borderRadius: 999,
                animation: `kit-progress ${cycleSeconds}s linear infinite`,
              }
            : {
                height: '100%',
                width: `${Math.min(Math.max(progress, 0), 1) * 100}%`,
                background: fill,
                borderRadius: 999,
                transition: 'width 120ms linear',
              }
        }
      />
    </div>
  );
}
