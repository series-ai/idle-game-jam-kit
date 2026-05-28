import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../idle/game/GameContext';
import { createGameStore } from '../idle/game/store';
import type { GeneratorDef } from '../idle/game/types';
import { IdleDebugConsole } from './IdleDebugConsole';

const DEFS: GeneratorDef[] = [
  { id: 'a', name: 'Kettle', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000 },
];

function renderConsole() {
  const store = createGameStore(DEFS, { lifetimeSoftEarned: 100_000, ledger: { soft: 0, premium: 0, prestige: 0 } });
  render(
    <GameProvider store={store} autoTick={false}>
      <IdleDebugConsole />
    </GameProvider>,
  );
  return store;
}

describe('IdleDebugConsole', () => {
  it('opens on the Tune tab with editable generator params', () => {
    renderConsole();
    expect(screen.getByText(/Base cost/i)).toBeInTheDocument();
    expect(screen.getByText(/Cost multiplier/i)).toBeInTheDocument();
  });

  it('live-tunes a generator param into the store', () => {
    const store = renderConsole();
    const before = store.getState().defs.find((d) => d.id === 'a')!.baseRate;
    const rateInput = screen.getByLabelText(/Base rate/i);
    fireEvent.change(rateInput, { target: { value: '99' } });
    expect(store.getState().defs.find((d) => d.id === 'a')!.baseRate).toBe(99);
    expect(store.getState().defs.find((d) => d.id === 'a')!.baseRate).not.toBe(before);
  });

  it('live-tunes a global knob (prestige divisor) into the store', () => {
    const store = renderConsole();
    fireEvent.change(screen.getByLabelText(/Prestige divisor/i), { target: { value: '500' } });
    expect(store.getState().tuning.prestigeDivisor).toBe(500);
  });

  it('switches to the prestige tab and previews the earnable currency', () => {
    renderConsole();
    fireEvent.click(screen.getByRole('button', { name: 'Prestige' }));
    expect(screen.getByText(/\+10/)).toBeInTheDocument(); // sqrt(100000/1000)=10
  });

  it('applies an offline simulation to the save', () => {
    const store = renderConsole();
    // give an automated generator so there is a rate
    store.setState({ generators: { a: { level: 10, automated: true, pending: 0 } } });
    fireEvent.click(screen.getByRole('button', { name: 'Offline Sim' }));
    fireEvent.click(screen.getByRole('button', { name: /apply to save/i }));
    expect(store.getState().ledger.soft).toBeGreaterThan(0);
  });
});
