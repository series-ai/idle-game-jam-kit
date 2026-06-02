import { describe, it, expect, vi } from 'vitest';

// dailyGift is off by default in kit.config now; force its flag on so this test
// exercises the component, not the global config.
vi.mock('../../kit.config', () => ({ isModuleEnabled: () => true }));
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { DailyGiftSheet } from './DailyGiftSheet';

const DEF: GeneratorDef = {
  id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000,
};
const DAY_MS = 86_400_000;

function renderSheet(now: number, lastDailyGiftDay: number | null = null) {
  const store = createGameStore([DEF], { lastDailyGiftDay, ledger: { soft: 0, premium: 0, prestige: 0 } });
  render(
    <GameProvider store={store} autoTick={false}>
      <DailyGiftSheet now={now} />
    </GameProvider>,
  );
  return store;
}

describe('DailyGiftSheet', () => {
  it('claims today’s reward and credits the ledger', () => {
    // day 102 → 102 % 7 = 4 → default reward index 4 = soft 2500
    const store = renderSheet(DAY_MS * 102 + 1000, null);
    fireEvent.click(screen.getByRole('button', { name: /claim today/i }));
    expect(store.getState().ledger.soft).toBe(2500);
    expect(store.getState().lastDailyGiftDay).toBe(102);
  });

  it('shows the come-back-tomorrow state once claimed today', () => {
    renderSheet(DAY_MS * 102 + 1000, 102);
    expect(screen.getByRole('button', { name: /come back tomorrow/i })).toBeDisabled();
  });

  it('renders all seven calendar days', () => {
    renderSheet(DAY_MS * 102 + 1000, null);
    expect(screen.getByText('Day 1')).toBeInTheDocument();
    expect(screen.getByText('Day 7')).toBeInTheDocument();
  });
});
