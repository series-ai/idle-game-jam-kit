import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { CurrencyHud } from './CurrencyHud';

const DEFS: GeneratorDef[] = [
  { id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000 },
];

function renderHud(soft: number, premium: number, prestige: number) {
  const store = createGameStore(DEFS, { ledger: { soft, premium, prestige } });
  return render(
    <GameProvider store={store} autoTick={false}>
      <CurrencyHud />
    </GameProvider>,
  );
}

describe('CurrencyHud', () => {
  it('renders all three currencies with big-number formatting', () => {
    renderHud(1500, 25, 3);
    expect(screen.getByText('1.50K')).toBeInTheDocument();
    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('labels each currency', () => {
    renderHud(0, 0, 0);
    expect(screen.getByText(/soft/i)).toBeInTheDocument();
    expect(screen.getByText(/premium/i)).toBeInTheDocument();
    expect(screen.getByText(/prestige/i)).toBeInTheDocument();
  });
});
