import { describe, it, expect, vi } from 'vitest';

// prestige is off by default in kit.config now; force its flag on so this test
// exercises the component, not the global config.
vi.mock('../../kit.config', () => ({ isModuleEnabled: () => true }));
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { PrestigeBar } from './PrestigeBar';

const DEF: GeneratorDef = {
  id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000,
};

function renderBar(lifetime: number, prestigeCount = 0, prestige = 0) {
  const store = createGameStore([DEF], {
    lifetimeSoftEarned: lifetime,
    prestigeCount,
    ledger: { soft: 0, premium: 0, prestige },
  });
  render(
    <GameProvider store={store} autoTick={false}>
      <PrestigeBar />
    </GameProvider>,
  );
  return store;
}

describe('PrestigeBar', () => {
  it('shows the current multiplier', () => {
    renderBar(0, 0, 10); // 1 + 10*0.1 = 2.0x
    expect(screen.getByText(/×2\.0 multiplier/)).toBeInTheDocument();
  });

  it('locks prestige until the run is worth resetting', () => {
    renderBar(500); // earns 0
    expect(screen.getByRole('button', { name: /prestige locked/i })).toBeDisabled();
  });

  it('plays the first-prestige narrative beat then resets the run', () => {
    const store = renderBar(100_000, 0); // earns 10, first prestige
    fireEvent.click(screen.getByRole('button', { name: /prestige \+10/i }));
    // narrative beat shows
    expect(screen.getByText('A New Beginning')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /begin again/i }));
    expect(store.getState().prestigeCount).toBe(1);
    expect(store.getState().ledger.prestige).toBe(10);
    expect(store.getState().lifetimeSoftEarned).toBe(0);
  });

  it('skips the narrative beat on subsequent prestiges', () => {
    renderBar(100_000, 2); // already prestiged twice
    fireEvent.click(screen.getByRole('button', { name: /prestige \+10/i }));
    expect(screen.queryByText('A New Beginning')).not.toBeInTheDocument();
    expect(screen.getByText('Prestige?')).toBeInTheDocument();
  });
});
