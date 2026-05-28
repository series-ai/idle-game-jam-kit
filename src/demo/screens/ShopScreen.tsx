/**
 * ShopScreen — the demo's 3-product RunBucks shop (PRD § ShopScreen).
 * Transparent pricing (name + contents + price shown). Purchases route through
 * the IAP service; on success the product's grant handler applies its contents.
 * Outside the host environment the SDK rejects — the screen surfaces that as a
 * status line rather than crashing.
 */
import { useState } from 'react';
import { useGameActions } from '../../idle/game/GameContext';
import { CurrencyHud } from '../../idle/currency/CurrencyHud';
import { purchaseProduct } from '../../services/iap';
import { track } from '../../services/analytics';
import { tokens } from '../../idle/ui/tokens';
import { SLOW_POUR_IAP } from '../content/iap';

export function ShopScreen() {
  const store = useGameActions();
  const [status, setStatus] = useState('');

  const buy = async (productId: (typeof SLOW_POUR_IAP)[number]['id'], price: number) => {
    setStatus('Processing…');
    track('iap_purchase_started', { product_id: productId, price_runbucks: price });
    try {
      const result = await purchaseProduct(productId, price);
      if (result.outcome === 'success') {
        const product = SLOW_POUR_IAP.find((p) => p.id === productId);
        product?.grant(store);
        track('iap_purchase_complete', { product_id: productId, price_runbucks: price });
        setStatus(`Purchased ${product?.name}.`);
      } else if (result.outcome === 'user_cancelled') {
        setStatus('Purchase cancelled.');
      } else {
        track('iap_purchase_failed', { product_id: productId, reason: result.outcome });
        setStatus(`Purchase failed: ${result.outcome}.`);
      }
    } catch {
      setStatus('Store unavailable in this environment.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.gap, height: '100%', background: tokens.colorBg, padding: tokens.gap, boxSizing: 'border-box', overflowY: 'auto' }}>
      <CurrencyHud />
      <h2 style={{ margin: 0, color: tokens.colorText }}>Shop</h2>
      {SLOW_POUR_IAP.map((p) => (
        <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: tokens.gap, background: tokens.colorSurface, borderRadius: tokens.radius }}>
          <strong style={{ color: tokens.colorText }}>{p.name}</strong>
          <span style={{ color: tokens.colorTextDim, fontSize: 13 }}>{p.contents}</span>
          <button
            onClick={() => void buy(p.id, p.priceRunbucks)}
            style={{ padding: '10px', borderRadius: tokens.radiusSm, border: 'none', background: tokens.colorAccent, color: tokens.colorAccentText, fontWeight: 700, cursor: 'pointer' }}
          >
            {p.priceRunbucks} RunBucks
          </button>
        </div>
      ))}
      {status && <p style={{ color: tokens.colorTextDim, fontSize: 13, textAlign: 'center' }}>{status}</p>}
    </div>
  );
}
