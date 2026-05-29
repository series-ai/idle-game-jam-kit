/**
 * ShopScreen — the demo's premium-currency shop (PRD § ShopScreen).
 *
 * Two halves. The converter turns RunBucks into premium 1:1 through the IAP
 * service (the only SDK spend on this screen). The goods are priced in premium
 * and bought with a local ledger spend — no SDK round-trip. Transparent pricing
 * throughout (name + contents + price). SDK rejects outside the host environment
 * surface as a status line rather than crashing.
 */
import { useState } from 'react';
import { useGameActions } from '../../idle/game/GameContext';
import { CurrencyHud } from '../../idle/currency/CurrencyHud';
import { purchaseProduct } from '../../services/iap';
import { track } from '../../services/analytics';
import { tokens } from '../../idle/ui/tokens';
import { SLOW_POUR_IAP } from '../content/iap';

/** One-tap convert amounts (RunBucks -> premium, 1:1). */
const CONVERT_PRESETS = [100, 500, 1000] as const;

export function ShopScreen() {
  const store = useGameActions();
  const [status, setStatus] = useState('');
  const [customAmount, setCustomAmount] = useState('');

  // Premium-priced good: a local ledger spend, no SDK call.
  const buyGood = (product: (typeof SLOW_POUR_IAP)[number]) => {
    if (!store.spendPremium(product.pricePremium)) {
      setStatus('Not enough premium. Convert some RunBucks above.');
      return;
    }
    product.grant(store);
    track('iap_purchase_complete', { product_id: product.id, price_premium: product.pricePremium });
    setStatus(`Purchased ${product.name}.`);
  };

  // RunBucks -> premium, 1:1, through the platform.
  const convert = async (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      setStatus('Enter an amount to convert.');
      return;
    }
    setStatus('Processing…');
    track('iap_purchase_started', { product_id: 'premium_convert', amount });
    try {
      const result = await purchaseProduct('premium_convert', amount);
      if (result.outcome === 'success') {
        store.grantCurrency('premium', amount); // 1:1
        track('iap_purchase_complete', { product_id: 'premium_convert', amount });
        setStatus(`Converted ${amount} RunBucks to ${amount} premium.`);
        setCustomAmount('');
      } else if (result.outcome === 'user_cancelled') {
        setStatus('Conversion cancelled.');
      } else {
        track('iap_purchase_failed', { product_id: 'premium_convert', reason: result.outcome });
        setStatus(`Conversion failed: ${result.outcome}.`);
      }
    } catch {
      setStatus('Store unavailable in this environment.');
    }
  };

  const card = {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    padding: tokens.gap,
    background: tokens.colorSurface,
    borderRadius: tokens.radius,
  } as const;

  const primaryButton = {
    padding: '10px',
    borderRadius: tokens.radiusSm,
    border: 'none',
    background: tokens.colorAccent,
    color: tokens.colorAccentText,
    fontWeight: 700,
    cursor: 'pointer',
  } as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.gap, height: '100%', background: tokens.colorBg, padding: tokens.gap, boxSizing: 'border-box', overflowY: 'auto' }}>
      <CurrencyHud />
      <h2 style={{ margin: 0, color: tokens.colorText }}>Shop</h2>

      <div style={card}>
        <strong style={{ color: tokens.colorText }}>Convert RunBucks → Premium</strong>
        <span style={{ color: tokens.colorTextDim, fontSize: 13 }}>1 RunBuck = 1 Premium</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {CONVERT_PRESETS.map((n) => (
            <button
              key={n}
              onClick={() => void convert(n)}
              style={{ ...primaryButton, flex: 1, background: tokens.colorSurfaceAlt, color: tokens.colorText }}
            >
              +{n}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            aria-label="Convert amount"
            inputMode="numeric"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder="Custom amount"
            style={{ flex: 1, padding: '10px', borderRadius: tokens.radiusSm, border: `1px solid ${tokens.colorSurfaceAlt}`, background: tokens.colorBg, color: tokens.colorText }}
          />
          <button onClick={() => void convert(Number(customAmount))} style={primaryButton}>
            Convert
          </button>
        </div>
      </div>

      {SLOW_POUR_IAP.map((p) => (
        <div key={p.id} style={card}>
          <strong style={{ color: tokens.colorText }}>{p.name}</strong>
          <span style={{ color: tokens.colorTextDim, fontSize: 13 }}>{p.contents}</span>
          <button onClick={() => buyGood(p)} style={primaryButton}>
            {p.pricePremium} 💎
          </button>
        </div>
      ))}

      {status && <p style={{ color: tokens.colorTextDim, fontSize: 13, textAlign: 'center' }}>{status}</p>}
    </div>
  );
}
