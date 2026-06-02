/**
 * Module-gating proof: with a module's flag off, its UI renders nothing.
 *
 * This is the cross-cutting test for the self-gating mechanism (every toggleable
 * module reads isModuleEnabled and self-disables). The "flag on -> renders"
 * direction is covered by each module's own component test, which mocks
 * isModuleEnabled to true (most modules' real flags are off by default).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import type { ReactElement } from 'react';
import { GameProvider } from './idle/game/GameContext';
import { createGameStore } from './idle/game/store';
import type { GeneratorDef } from './idle/game/types';
import { isModuleEnabled } from './kit.config';

import { PiggyBankWidget } from './idle/piggy-bank/PiggyBankWidget';
import { FlybyLayer } from './idle/flyby/FlybyLayer';
import { ActionRibbon } from './idle/action-ribbon/ActionRibbon';
import { PrestigeBar } from './idle/prestige/PrestigeBar';
import { DailyGiftSheet } from './idle/daily-gift/DailyGiftSheet';
import { ManagerCardSheet } from './idle/manager-cards/ManagerCardSheet';
import { WelcomeBackModal } from './idle/offline-progress/WelcomeBackModal';

vi.mock('./kit.config', () => ({
  isModuleEnabled: vi.fn(),
}));

const enabled = vi.mocked(isModuleEnabled);

const DEF: GeneratorDef = {
  id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000,
};

function renderInGame(ui: ReactElement) {
  const store = createGameStore([DEF]);
  return render(
    <GameProvider store={store} autoTick={false}>
      {ui}
    </GameProvider>,
  );
}

beforeEach(() => {
  enabled.mockReset();
});

describe('module gating — a disabled module renders nothing', () => {
  it('hides PiggyBankWidget when piggyBank is off', () => {
    enabled.mockReturnValue(false);
    const { container } = renderInGame(<PiggyBankWidget />);
    expect(container.firstChild).toBeNull();
  });

  // FlybyLayer renders null at t=0 regardless (its target only appears after a
  // timer), so a static assertion is vacuous. Drive the timer and prove the flag
  // suppresses the target that an enabled flyby would otherwise show.
  it('never shows a flyby target when flyby is off', () => {
    vi.useFakeTimers();
    try {
      enabled.mockReturnValue(false);
      const { container } = renderInGame(
        <FlybyLayer minDelayMs={10} maxDelayMs={10} lifespanMs={10_000} />,
      );
      act(() => {
        vi.advanceTimersByTime(50);
      });
      expect(container.firstChild).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides ActionRibbon when actionRibbon is off', () => {
    enabled.mockReturnValue(false);
    const { container } = renderInGame(<ActionRibbon />);
    expect(container.firstChild).toBeNull();
  });

  it('hides PrestigeBar when prestige is off', () => {
    enabled.mockReturnValue(false);
    const { container } = renderInGame(<PrestigeBar />);
    expect(container.firstChild).toBeNull();
  });

  it('hides DailyGiftSheet when dailyGift is off', () => {
    enabled.mockReturnValue(false);
    const { container } = renderInGame(<DailyGiftSheet now={0} />);
    expect(container.firstChild).toBeNull();
  });

  it('hides ManagerCardSheet when managerCards is off', () => {
    enabled.mockReturnValue(false);
    const { container } = renderInGame(<ManagerCardSheet />);
    expect(container.firstChild).toBeNull();
  });

  it('hides WelcomeBackModal when offlineProgress is off', () => {
    enabled.mockReturnValue(false);
    const { container } = render(
      <WelcomeBackModal
        gain={100}
        awaySeconds={60}
        wasCapped={false}
        adReady={false}
        onCollect={() => undefined}
        onWatchAd={() => undefined}
      />,
    );
    expect(container.firstChild).toBeNull();
  });
});

describe('module gating — an enabled module renders', () => {
  it('shows PiggyBankWidget when piggyBank is on', () => {
    enabled.mockReturnValue(true);
    const { getByText } = renderInGame(<PiggyBankWidget />);
    expect(getByText('Piggy Bank')).toBeInTheDocument();
  });

  it('shows a flyby target once its timer fires when flyby is on', () => {
    vi.useFakeTimers();
    try {
      enabled.mockReturnValue(true);
      const { container } = renderInGame(
        <FlybyLayer minDelayMs={10} maxDelayMs={10} lifespanMs={10_000} />,
      );
      expect(container.firstChild).toBeNull(); // not yet — timer hasn't fired
      act(() => {
        vi.advanceTimersByTime(50);
      });
      expect(container.firstChild).not.toBeNull(); // target appeared
    } finally {
      vi.useRealTimers();
    }
  });
});
