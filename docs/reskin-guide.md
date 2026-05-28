# Reskin Guide — make Slow Pour *your* game

The fast path. You keep all the kit's mechanics and UX; you change the theme, the
content, and the numbers. Everything you touch lives in `src/demo/*` — the
`src/idle/*` primitives and `src/services/*` wrappers stay untouched.

Target: a themed, playable idle game in well under an hour.

---

## 1. Rename the generators (`src/demo/content/generators.ts`)

This is the spine of your game. Each entry is a `GeneratorDef`:

```ts
{
  id: 'camp_kettle',          // stable id (used in save data — pick once, don't churn)
  name: 'Camp Kettle',        // display name
  baseCost: 50,               // soft-currency cost of level 1
  costMultiplier: 1.15,       // geometric growth (keep 1.07–1.15 — see idle-design rule 3)
  baseRate: 1,                // units/sec at level 1
  baseDurationSeconds: 3,     // production cycle length (manual collect cap)
  managerHireCost: 1000,      // soft cost to automate
  managerName: 'Barista',     // optional, cosmetic
  managerStars: 4,            // optional, cosmetic (1–5)
}
```

Rename them to your theme (e.g. a bakery: `mixing_bowl → hand_mixer → stand_mixer
→ proofing_oven → deck_oven → automated_line`). Keep ~6 tiers. Retune `baseCost`,
`baseRate`, and `managerHireCost` so the **first manager lands around minute 3**
(rule 4).

**Don't guess the numbers — tune them live.** In dev (or any build opened with
`?debug` in the URL), go to Profile → "Open Debug Console" → the **Tune** tab.
Edit each generator's cost/rate/multiplier and the global balance knobs and the
running game reflects it instantly. When it feels right, hit **Export tuned
config** and paste the result back into the content files.

## 2. Repaint the theme (`src/demo/theme/slowPour.css`)

Every kit component reads CSS custom properties. Override them in one place:

```css
.slow-pour-root {
  --kit-color-bg: #1a120b;
  --kit-color-accent: #c98a3c;
  --kit-color-soft: #e8b873;
  /* ...the full list is in src/idle/ui/tokens.ts */
}
```

Rename the `.slow-pour-root` class if you like (update `DemoApp.tsx`'s wrapper
`className` to match). No component code changes.

## 3. Retheme the shop (`src/demo/content/iap.ts`)

Three products. Rename them and adjust the `grant` handlers to match your economy.
Keep transparent pricing (rule 10) — the contents string is shown to the player.

## 4. Author the prestige narrative beat

The first prestige is a story moment (rule 5). The kit ships a Generic Mentor
default. Pass your own `storyCard` to `PrestigeBar`:

```tsx
<PrestigeBar storyCard={{
  character: '👨‍🍳',
  title: 'The Head Baker Calls',
  body: 'Your little stall has outgrown the corner. Start over in a real kitchen — everything will come back faster.',
}} />
```

(`PrestigeScreen` and `GeneratorWall` both render `PrestigeBar`; pass it through,
or set your default in one wrapper.)

## 5. Tweak the daily gift + tabs

- Daily rewards: pass a custom `rewards` array to `DailyGiftSheet` (keep it
  streak-free — rule 8).
- Tab labels/icons: edit the `TABS` array in `src/demo/DemoApp.tsx`.

---

## What you should NOT need to touch

- `src/idle/*` — the mechanics. If you're editing these to reskin, stop; the
  theming hooks above cover it.
- `src/services/*` — the SDK wrappers.
- `src/kit.config.ts` — unless you're turning a whole module off (see
  [`toggling-modules.md`](toggling-modules.md)).

## Verify

`npm run dev`, walk to your first manager (~min 3) and your first prestige. If the
pacing feels off, open the debug console (Profile → "Open Debug Console") and use
the **Tune** + Offline Sim tabs to retune live, then Export and paste the values
back. Then `rundot deploy`.
