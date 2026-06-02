import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore, type GameStoreApi } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { PiggyBankWidget } from './PiggyBankWidget';
import { purchaseProduct } from '../../services/iap';

vi.mock('../../services/iap', () => ({
  purchaseProduct: vi.fn(async () => ({ outcome: 'success' })),
}));

// piggyBank is off by default in kit.config now; force its flag on so this test
// exercises the component, not the global config.
vi.mock('../../kit.config', () => ({ isModuleEnabled: () => true }));

const purchaseProductMock = vi.mocked(purchaseProduct);

const DEFS: GeneratorDef[] = [
  { id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000 },
];

function renderWidget(piggyBank: number): GameStoreApi {
  const store = createGameStore(DEFS, { piggyBank, ledger: { soft: 0, premium: 0, prestige: 0 } });
  render(
    <GameProvider store={store} autoTick={false}>
      <PiggyBankWidget />
    </GameProvider>,
  );
  return store;
}

beforeEach(() => {
  purchaseProductMock.mockReset();
  purchaseProductMock.mockResolvedValue({ outcome: 'success' });
});

describe('PiggyBankWidget', () => {
  it('shows the dynamic RunBucks break cost (1 per 10 premium)', () => {
    renderWidget(200);
    expect(screen.getByRole('button', { name: /break · 20/i })).toBeInTheDocument();
  });

  it('breaks through an IAP RunBucks spend and banks the premium on success', async () => {
    const store = renderWidget(200);
    fireEvent.click(screen.getByRole('button', { name: /break/i }));
    await waitFor(() => expect(purchaseProductMock).toHaveBeenCalledWith('piggy_bank_break', 20));
    await waitFor(() => expect(store.getState().ledger.premium).toBe(200));
    expect(store.getState().piggyBank).toBe(0);
  });

  it('does not bank premium when the purchase does not succeed', async () => {
    purchaseProductMock.mockResolvedValue({ outcome: 'user_cancelled' });
    const store = renderWidget(200);
    fireEvent.click(screen.getByRole('button', { name: /break/i }));
    await waitFor(() => expect(purchaseProductMock).toHaveBeenCalled());
    expect(store.getState().ledger.premium).toBe(0);
    expect(store.getState().piggyBank).toBe(200);
  });

  it('disables breaking below the 40% threshold', () => {
    renderWidget(100); // < 200
    expect(screen.getByRole('button', { name: /break/i })).toBeDisabled();
  });
});
