import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore, type GameStoreApi } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { GeneratorCard } from './GeneratorCard';

const DEF: GeneratorDef = {
  id: 'g0',
  name: 'Kettle',
  baseCost: 50,
  costMultiplier: 1.15,
  baseRate: 1,
  baseDurationSeconds: 5,
  managerHireCost: 1000,
};

function setup(soft: number, overrides: Partial<Parameters<typeof createGameStore>[1]> = {}) {
  const store: GameStoreApi = createGameStore([DEF], {
    ledger: { soft, premium: 0, prestige: 0 },
    ...overrides,
  });
  render(
    <GameProvider store={store} autoTick={false}>
      <GeneratorCard def={DEF} />
    </GameProvider>,
  );
  return store;
}

describe('GeneratorCard', () => {
  it('shows the generator name and level', () => {
    setup(50);
    expect(screen.getByText('Kettle')).toBeInTheDocument();
    expect(screen.getByText(/Lv\.?\s*0/i)).toBeInTheDocument();
  });

  it('buys a level when the buy button is clicked and affordable', () => {
    const store = setup(50);
    fireEvent.click(screen.getByRole('button', { name: /buy/i }));
    expect(store.getState().generators['g0']!.level).toBe(1);
    expect(store.getState().ledger.soft).toBe(0);
  });

  it('disables buying when the player cannot afford even one level', () => {
    setup(10);
    const buy = screen.getByRole('button', { name: /buy/i });
    expect(buy).toBeDisabled();
  });

  it('offers a manager hire when not automated', () => {
    setup(2000);
    expect(screen.getByRole('button', { name: /manager/i })).toBeInTheDocument();
  });

  it('hires a manager when affordable', () => {
    const store = setup(1000);
    fireEvent.click(screen.getByRole('button', { name: /manager/i }));
    expect(store.getState().generators['g0']!.automated).toBe(true);
  });

  it('shows a collect button with pending output on a manual generator', () => {
    const store = createGameStore([DEF], {
      ledger: { soft: 0, premium: 0, prestige: 0 },
      generators: { g0: { level: 1, automated: false, pending: 8 } },
    });
    render(
      <GameProvider store={store} autoTick={false}>
        <GeneratorCard def={DEF} />
      </GameProvider>,
    );
    const collect = screen.getByRole('button', { name: /collect/i });
    fireEvent.click(collect);
    expect(store.getState().ledger.soft).toBe(8);
  });
});
