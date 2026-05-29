/**
 * DailyGiftSheet — streak-FREE 7-day rotating calendar (docs/idle-design.md
 * rule 8). Today is highlighted; missed days never reset anything. No streak
 * counter, by design. Copy is forward-looking ("come back tomorrow"), never
 * loss-framed ("don't lose your streak").
 *
 * `now` is injected (server time via the time service) so the calendar can't be
 * gamed by changing the device clock.
 */
import { useGame, useGameActions } from '../game/GameContext';
import { formatBigNumber } from '../big-number/format';
import {
  canClaimDailyGift,
  dayIndexUtc,
  DEFAULT_DAILY_REWARDS,
  type DailyReward,
} from './calendar';
import { tokens } from '../ui/tokens';
import { isModuleEnabled } from '../../kit.config';

export interface DailyGiftSheetProps {
  now: number;
  rewards?: readonly DailyReward[];
  onClose?: () => void;
}

export function DailyGiftSheet({
  now,
  rewards = DEFAULT_DAILY_REWARDS,
  onClose,
}: DailyGiftSheetProps) {
  const lastDay = useGame((s) => s.lastDailyGiftDay);
  const actions = useGameActions();

  const today = dayIndexUtc(now);
  const todaySlot = ((today % rewards.length) + rewards.length) % rewards.length;
  const claimable = canClaimDailyGift(lastDay, today);

  if (!isModuleEnabled('dailyGift')) return null;

  return (
    <div
      role="dialog"
      aria-label="Daily gift"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: tokens.gap,
        background: tokens.colorSurface,
        borderRadius: tokens.radius,
        color: tokens.colorText,
      }}
    >
      <h3 style={{ margin: 0 }}>Daily Gift</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {rewards.map((r, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              padding: '6px 2px',
              borderRadius: tokens.radiusSm,
              fontSize: 10,
              background: i === todaySlot ? tokens.colorAccent : tokens.colorSurfaceAlt,
              color: i === todaySlot ? tokens.colorAccentText : tokens.colorTextDim,
              outline: i === todaySlot ? `2px solid ${tokens.colorSoft}` : 'none',
            }}
          >
            <span>Day {i + 1}</span>
            <strong style={{ color: r.currency === 'premium' ? tokens.colorPremium : tokens.colorSoft }}>
              {formatBigNumber(r.amount)}
            </strong>
          </div>
        ))}
      </div>

      <button
        disabled={!claimable}
        onClick={() => actions.claimDailyGift(now, rewards)}
        style={{
          padding: '10px',
          borderRadius: tokens.radiusSm,
          border: 'none',
          cursor: claimable ? 'pointer' : 'default',
          background: claimable ? tokens.colorAccent : tokens.colorDisabled,
          color: claimable ? tokens.colorAccentText : tokens.colorTextDim,
          fontWeight: 700,
        }}
      >
        {claimable ? "Claim today's gift" : 'Come back tomorrow for more!'}
      </button>

      {onClose && (
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: tokens.colorTextDim, cursor: 'pointer', fontSize: 13 }}
        >
          Close
        </button>
      )}
    </div>
  );
}
