# Spec: Premium-currency shop

## Problem

Premium currency is a faucet with no drain. Three inflows (piggy break, daily gift days 2/6, an IAP grant) feed `ledger.premium`, but nothing spends it — the only `spendCurrency` calls in gameplay use `soft`. The shop sells three products priced in RunBucks (the platform hard currency) via `iap.spendCurrency`, so premium is dead weight in the economy.

## Goal

Make premium the currency you spend in the shop. RunBucks becomes the on-ramp to premium, via two routes at different rates.

## Economy

| Path | Surface | Rate | Mechanism |
|---|---|---|---|
| Convert | Shop | 1 RunBuck -> 1 premium | SDK RunBucks spend, then credit premium to ledger |
| Break Piggy Bank | Piggy widget | 1 RunBuck -> 10 premium | SDK RunBucks spend, then release accumulated premium |
| Buy goods | Shop | priced in premium | local `spendCurrency(ledger, 'premium', cost)` |

RunBucks is purely the on-ramp; premium is the only thing goods cost. The piggy is the 10x-better on-ramp (the loss-aversion converter the design doc calls the cleanest first-purchase pattern in the genre).

## Decisions

**SDK API: stay on `iap.spendCurrency(itemId, amount)`, not the SHOP catalog API.** Both RunBucks transactions are dynamic-amount (the player picks the convert amount; the piggy cost is `ceil(piggyBank/10)`). The SHOP API is a fixed-price, server-config catalog (`shop.purchase(itemId)` with no amount) and can't express a player-chosen amount, and it would force every kit creator to maintain and CLI-upload a `config.json` catalog. Premium-priced goods don't touch the SDK at all — pure local ledger spend. Note for creators: the SHOP API is the documented upgrade path for real server-authoritative goods (refunds/sales/anti-cheat); the kit ships the lighter IAP path.

**Coin Pack removed, replaced by a real Time Skip.** Coin packs aren't the genre norm; time skips are. The Time Skip is a genuine mechanic, not a fake coin grant: it credits `sum(automated effective rates) * skipSeconds` as soft currency — the same model as offline accrual (only automated generators count; manual ones don't run while skipped). Default 4h (matches `DEFAULT_OFFLINE_CAP_SECONDS`). If nothing is automated yet it grants nothing, consistent with offline progress.

**Multiplier Permit unchanged.** Stays priced in premium (299) with its existing demo grant (stub coin bonus). It is the documented "real timed buff is a creator extension" point — out of scope to make real here.

## Tuning defaults (creator-editable)

- Converter presets: +100 / +500 / +1000 premium, plus a free-text amount input. 1:1.
- Time Skip: 4h, 150 premium.
- Multiplier Permit: 299 premium (unchanged grant).
- Piggy break: `ceil(piggyBank / 10)` RunBucks (10 premium per RunBuck).

## Changes

- `src/idle/game/store.ts` — add `spendPremium(amount): boolean` (wraps the ledger `spendCurrency` for premium-priced goods) and `timeSkip(seconds): number` (mirrors `tick`'s automated branch: total automated rate x prestige multiplier x seconds, credited as soft via `creditSoft`, returns granted).
- `src/idle/piggy-bank/piggy.ts` — add `RUNBUCKS_PER_PREMIUM = 10` and `breakCostRunbucks(amount): number = ceil(amount / RUNBUCKS_PER_PREMIUM)`. Remove the now-unused flat `BREAK_COST_RUNBUCKS`.
- `src/idle/piggy-bank/PiggyBankWidget.tsx` — show the dynamic cost ("Break · 20"); route the break through `purchaseProduct('piggy_bank_break', cost)` (real SDK RunBucks spend), then call `breakPiggyBank()` on success. Surface SDK failure as a status line, mirroring the shop.
- `src/services/iap.ts` — `KitProductId` becomes `'premium_convert' | 'piggy_bank_break'` (the two dynamic RunBucks transactions). Drop `coin_pack_s` / `multiplier_permit` from the IAP product union — those are premium-priced goods now, not SDK purchases.
- `src/demo/content/iap.ts` — product shape becomes `{ id, name, pricePremium, contents, grant }`. Products: `time_skip`, `multiplier_permit`. Add `TIME_SKIP_SECONDS` constant. Remove `coin_pack_s` and `piggy_bank_break`.
- `src/demo/screens/ShopScreen.tsx` — goods spend premium (`canAfford` check via store -> `spendPremium` -> `grant`), no SDK call; insufficient premium shows a status line. Add the converter section: preset buttons + free-text input, routing through `purchaseProduct('premium_convert', amount)` then `grantCurrency('premium', amount)` on success.

## Tests

- `store.test.ts` — `spendPremium` (success debits, failure on insufficient, immutable), `timeSkip` (grants automated-only production x seconds, respects cap + lifetime, zero when nothing automated).
- `piggy.test.ts` (new or existing piggy test) — `breakCostRunbucks` rounding (200 -> 20, 201 -> 21, 500 -> 50).
- `PiggyBankWidget.test.tsx` — dynamic cost label; break routes through IAP and calls `breakPiggyBank` on success.
- `ShopScreen.test.tsx` (new) — premium-priced buy debits premium and runs grant; insufficient premium blocks; converter buttons + input route through IAP and credit premium.
- `smoke.test.ts` / any test referencing the old products — update to the new product set.

## Out of scope

- Making the Multiplier Permit a real timed buff (creator extension).
- Migrating to the SHOP catalog API (documented upgrade path, not shipped).
- Changing the daily gift premium grants (days 2/6 stay; premium is now spendable, which is the point).
