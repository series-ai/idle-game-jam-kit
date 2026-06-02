import { describe, it, expect, vi } from 'vitest';

// actionRibbon is off by default in kit.config now; force its flag on so this
// test exercises the component, not the global config.
vi.mock('../../kit.config', () => ({ isModuleEnabled: () => true }));
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { ActionRibbon } from './ActionRibbon';

const DEFS: GeneratorDef[] = [
  { id: 'a', name: 'Kettle', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000 },
];

describe('ActionRibbon', () => {
  it('renders a buy suggestion and executes it on tap', () => {
    const store = createGameStore(DEFS, { ledger: { soft: 50, premium: 0, prestige: 0 } });
    render(
      <GameProvider store={store} autoTick={false}>
        <ActionRibbon />
      </GameProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /buy kettle/i }));
    expect(store.getState().generators['a']!.level).toBe(1);
  });
});
