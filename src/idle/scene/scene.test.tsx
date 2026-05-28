import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { BusinessNode } from './BusinessNode';
import { GameScene } from './GameScene';

const DEFS: GeneratorDef[] = [
  { id: 'a', name: 'Camp Kettle', icon: '🫖', scene: { x: 0.25, y: 0.2 }, baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 3, managerHireCost: 1000 },
  { id: 'b', name: 'French Press', icon: '🍵', scene: { x: 0.7, y: 0.5 }, baseCost: 500, costMultiplier: 1.15, baseRate: 8, baseDurationSeconds: 3, managerHireCost: 5000 },
];

function provider(store = createGameStore(DEFS, { ledger: { soft: 0, premium: 0, prestige: 0 } })) {
  return { store };
}

describe('BusinessNode', () => {
  it('shows "Build" for a locked (level 0) business', () => {
    const { store } = provider();
    render(
      <GameProvider store={store} autoTick={false}>
        <BusinessNode def={DEFS[0]!} onSelect={() => {}} />
      </GameProvider>,
    );
    expect(screen.getByText('Build')).toBeInTheDocument();
    // a not-yet-built business shows no production bar
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('shows the level for an active business and a collect coin when output waits', () => {
    const store = createGameStore(DEFS, {
      ledger: { soft: 0, premium: 0, prestige: 0 },
      generators: { a: { level: 3, automated: false, pending: 5 }, b: { level: 0, automated: false, pending: 0 } },
    });
    render(
      <GameProvider store={store} autoTick={false}>
        <BusinessNode def={DEFS[0]!} onSelect={() => {}} />
      </GameProvider>,
    );
    expect(screen.getByText('Lv. 3')).toBeInTheDocument();
    // a built business always shows its production bar
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    const coin = screen.getByRole('button', { name: /collect from camp kettle/i });
    fireEvent.click(coin);
    expect(store.getState().ledger.soft).toBe(5);
  });
});

describe('GameScene', () => {
  it('places a building per generator and opens its sheet on tap', () => {
    const { store } = provider();
    render(
      <GameProvider store={store} autoTick={false}>
        <GameScene />
      </GameProvider>,
    );
    // both businesses placed
    expect(screen.getByRole('button', { name: /camp kettle \(level 0\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /french press \(level 0\)/i })).toBeInTheDocument();

    // tapping opens the upgrade sheet
    fireEvent.click(screen.getByRole('button', { name: /camp kettle \(level 0\)/i }));
    expect(screen.getByRole('dialog', { name: /camp kettle details/i })).toBeInTheDocument();
  });
});
