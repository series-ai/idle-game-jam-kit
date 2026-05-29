/**
 * Slow Pour — the demo's premium-priced shop goods (docs/idle-design.md rule 10).
 * Goods cost premium currency (a local ledger spend), not RunBucks. RunBucks
 * enters the economy only via the shop's converter and the piggy bank break.
 * Each product names its contents (transparent pricing) and a grant handler the
 * ShopScreen runs after a successful premium spend.
 */
import type { GameStore } from '../../idle/game/store';

/** Default time-skip window: 4h, matching the offline accrual cap. */
export const TIME_SKIP_SECONDS = 4 * 3600;

export interface DemoProduct {
  id: 'time_skip' | 'multiplier_permit';
  name: string;
  pricePremium: number;
  contents: string;
  grant: (store: GameStore) => void;
}

export const SLOW_POUR_IAP: readonly DemoProduct[] = [
  {
    id: 'time_skip',
    name: 'Time Skip (4h)',
    pricePremium: 150,
    contents: '4h of automated production, instantly',
    grant: (s) => {
      s.timeSkip(TIME_SKIP_SECONDS);
    },
  },
  {
    id: 'multiplier_permit',
    name: 'Multiplier Permit (24h)',
    pricePremium: 299,
    // A real timed buff is a creator extension; the demo grants an instant bonus.
    contents: '24h 2× boost (demo: instant coin bonus)',
    grant: (s) => {
      s.grantCurrency('soft', 100_000);
    },
  },
];
