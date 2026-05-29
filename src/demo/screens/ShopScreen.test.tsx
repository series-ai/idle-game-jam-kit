import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../idle/game/GameContext';
import { createGameStore, type GameStoreApi } from '../../idle/game/store';
import type { GeneratorDef } from '../../idle/game/types';
import { ShopScreen } from './ShopScreen';
import { purchaseProduct } from '../../services/iap';

vi.mock('../../services/iap', () => ({
  purchaseProduct: vi.fn(async () => ({ outcome: 'success' })),
}));
vi.mock('../../services/analytics', () => ({
  track: vi.fn(),
}));

const purchaseProductMock = vi.mocked(purchaseProduct);

const DEFS: GeneratorDef[] = [
  { id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000 },
];

function renderShop(premium = 0): GameStoreApi {
  const store = createGameStore(DEFS, { ledger: { soft: 0, premium, prestige: 0 } });
  render(
    <GameProvider store={store} autoTick={false}>
      <ShopScreen />
    </GameProvider>,
  );
  return store;
}

beforeEach(() => {
  purchaseProductMock.mockReset();
  purchaseProductMock.mockResolvedValue({ outcome: 'success' });
});

describe('ShopScreen — premium-priced goods', () => {
  it('lists goods priced in premium', () => {
    renderShop(0);
    expect(screen.getByText(/Time Skip/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /150/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /299/ })).toBeInTheDocument();
  });

  it('spends premium and runs the grant when affordable, without touching the SDK', () => {
    const store = renderShop(500);
    fireEvent.click(screen.getByRole('button', { name: /150/ })); // Time Skip
    expect(store.getState().ledger.premium).toBe(350); // 500 - 150
    expect(purchaseProductMock).not.toHaveBeenCalled();
  });

  it('blocks an unaffordable purchase and shows a status', () => {
    const store = renderShop(100); // < 150
    fireEvent.click(screen.getByRole('button', { name: /150/ }));
    expect(store.getState().ledger.premium).toBe(100);
    expect(screen.getByText(/not enough premium/i)).toBeInTheDocument();
  });
});

describe('ShopScreen — RunBucks to premium converter', () => {
  it('converts a preset amount 1:1 through the SDK', async () => {
    const store = renderShop(0);
    fireEvent.click(screen.getByRole('button', { name: '+100' }));
    await waitFor(() => expect(purchaseProductMock).toHaveBeenCalledWith('premium_convert', 100));
    await waitFor(() => expect(store.getState().ledger.premium).toBe(100)); // 1:1
  });

  it('converts a custom typed amount', async () => {
    const store = renderShop(0);
    fireEvent.change(screen.getByLabelText(/convert amount/i), { target: { value: '250' } });
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }));
    await waitFor(() => expect(purchaseProductMock).toHaveBeenCalledWith('premium_convert', 250));
    await waitFor(() => expect(store.getState().ledger.premium).toBe(250));
  });

  it('does not credit premium when the conversion does not succeed', async () => {
    purchaseProductMock.mockResolvedValue({ outcome: 'user_cancelled' });
    const store = renderShop(0);
    fireEvent.click(screen.getByRole('button', { name: '+100' }));
    await waitFor(() => expect(purchaseProductMock).toHaveBeenCalled());
    expect(store.getState().ledger.premium).toBe(0);
  });
});
