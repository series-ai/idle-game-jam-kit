// src/skeleton/GameTab.test.tsx
import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { GameProvider } from '../idle/game/GameContext';
import { createGameStore } from '../idle/game/store';
import { SKELETON_GENERATOR } from './content';
import { GameTab } from './GameTab';

function renderTab() {
  const store = createGameStore([SKELETON_GENERATOR]); // starts with 50 soft
  const ui = render(
    <GameProvider store={store} autoTick={false}>
      <GameTab />
    </GameProvider>,
  );
  return { store, ...ui };
}

describe('GameTab clicker', () => {
  it('shows the coin balance and the generator name', () => {
    const { getByText } = renderTab();
    expect(getByText('Generator')).toBeInTheDocument();
    expect(getByText(/Coins/i)).toBeInTheDocument();
  });

  it('buys a level when the buy button is clicked', () => {
    const { store, getByRole } = renderTab();
    fireEvent.click(getByRole('button', { name: /buy/i }));
    expect(store.getState().generators['generator']!.level).toBe(1);
  });
});
