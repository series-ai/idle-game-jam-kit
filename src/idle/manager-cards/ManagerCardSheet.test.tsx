import { describe, it, expect, vi } from 'vitest';

// managerCards is off by default in kit.config now; force its flag on so this
// test exercises the component, not the global config.
vi.mock('../../kit.config', () => ({ isModuleEnabled: () => true }));
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { ManagerCardSheet } from './ManagerCardSheet';

const DEFS: GeneratorDef[] = [
  { id: 'a', name: 'Kettle', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000, managerStars: 4 },
];

describe('ManagerCardSheet', () => {
  it('hires a manager from the collection view', () => {
    const store = createGameStore(DEFS, { ledger: { soft: 1000, premium: 0, prestige: 0 } });
    render(
      <GameProvider store={store} autoTick={false}>
        <ManagerCardSheet />
      </GameProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /hire/i }));
    expect(store.getState().generators['a']!.automated).toBe(true);
  });

  it('shows a hired manager as Hired (no re-hire button)', () => {
    const store = createGameStore(DEFS, {
      ledger: { soft: 0, premium: 0, prestige: 0 },
      generators: { a: { level: 1, automated: true, pending: 0 } },
    });
    render(
      <GameProvider store={store} autoTick={false}>
        <ManagerCardSheet />
      </GameProvider>,
    );
    expect(screen.getByText('Hired')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /hire/i })).not.toBeInTheDocument();
  });
});
