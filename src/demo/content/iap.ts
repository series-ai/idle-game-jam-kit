/**
 * Slow Pour — the demo's three IAP slots (docs/idle-design.md rule 10).
 * Calibrated to the AdCap-canonical pack hierarchy, pared to three for jam scope.
 * Each product names its contents (transparent pricing) and a grant handler the
 * ShopScreen runs after a successful RunBucks spend.
 */
import type { KitProductId } from '../../services/iap';
import type { GameStore } from '../../idle/game/store';

export interface DemoProduct {
  id: KitProductId;
  name: string;
  priceRunbucks: number;
  contents: string;
  grant: (store: GameStore) => void;
}

export const SLOW_POUR_IAP: readonly DemoProduct[] = [
  {
    id: 'coin_pack_s',
    name: 'Coin Pack S',
    priceRunbucks: 100,
    contents: '50,000 coins + 25 premium',
    grant: (s) => {
      s.grantCurrency('soft', 50_000);
      s.grantCurrency('premium', 25);
    },
  },
  {
    id: 'piggy_bank_break',
    name: 'Break Piggy Bank',
    priceRunbucks: 199,
    contents: 'All accumulated premium currency',
    grant: (s) => {
      s.breakPiggyBank();
    },
  },
  {
    id: 'multiplier_permit',
    name: 'Multiplier Permit (24h)',
    priceRunbucks: 299,
    // A real timed buff is a creator extension; the demo grants an instant bonus.
    contents: '24h 2× boost (demo: instant coin bonus)',
    grant: (s) => {
      s.grantCurrency('soft', 100_000);
    },
  },
];
