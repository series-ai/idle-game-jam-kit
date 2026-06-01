# Reposition the Idle Game Jam Kit — Implementation Plan

> **For agentic workers:** This plan runs under the Autobots Harness. The Generator implements each task with TDD and **does not commit**; the Evaluator re-runs verification, scores the rubric, and makes the one path-scoped `task NN:` commit on acceptance. Each task declares `Depends on:` and `Owns paths:` (load-bearing for parallel waves). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Reposition the kit from "a complete idle game you reskin" to "the hard Run.Game SDK plumbing, done — now build your own idle game," by replacing the Slow Pour demo with a two-screen SDK skeleton, keeping the idle modules as an optional parts bin, and rewriting the docs in a plain human voice without the prescriptive 12-rule canon.

**Architecture:** The kit has two UI layers today. The *live* layer is the idle kit (`src/idle/*`, `src/services/*` wrappers, `DemoApp`/Slow Pour). A *dead* layer is the original Run.Game React starter (`src/style.css`, `src/tabs/*`, `src/components/{TabBar,Button,Card,Stack}`) — orphaned, calls `RundotGameAPI.*` directly, and ships a `showInterstitialAd` button the kit's own docs ban. We delete both the demo and the dead starter, and build a new minimal skeleton on the live layer: a single-generator clicker plus an SDK smoke-test panel exercising the `src/services/*` wrappers. The 64-file `src/idle/*` parts bin and the `src/services/*` wrapper layer stay intact. Docs are rewritten; the 12-rule `idle-design.md` becomes a short optional note.

**Tech Stack:** React 18 + TypeScript + Vite 6, Zustand store, Vitest + Testing Library, `@series-inc/rundot-game-sdk` 5.17.0 (latest, bumped before Wave 1).

**Conventions to keep intact (AGENTS.md):** SDK calls only through `src/services/*` (never `RundotGameAPI.*` in app code); fail-loud; original names only (real game names appear only as go-play links, never in code/copy); read `.rundot-docs/` for SDK surfaces.

**Wave structure (from the Depends-on graph):**
- Wave 1 (no deps, scoped/independent verification, disjoint paths): tasks 1, 2, 7, 8, 9, 10, 11, 12, 13, 14, 15.
- Wave 2: task 3 (serialized after task 2 — both are UI tasks sharing the single preview port).
- Wave 3: task 4 (after 2, 3).
- Wave 4: task 5 (after 1, 4) — full-suite verification on a stable tree.
- Wave 5: task 6 (after 5) — full-suite verification on a stable tree.

Per-task verification is **scoped** (a single test file or a file-scoped `git grep`) so parallel wave-1 tasks don't race on the shared working tree; full `typecheck`/`test`/`build` runs only in the deletion tasks (alone in their waves) and in the final `## E2E gate`.

**Locked plan-phase decisions (were open in the spec):**
- Skeleton lives in `src/skeleton/` on the live idle-kit layer (`src/idle/ui/tokens`, the game store, the service wrappers). Not on the dead starter's `style.css`.
- Two screens = two tabs in one `SkeletonApp` shell, using the same inline-nav pattern `DemoApp` used. No dependency on the dead `TabBar`.
- `kit.config.ts` flag defaults stay unchanged. The skeleton mounts only the generator + the offline modal; opinionated modules stay available but unwired. `offlineProgress: true` is needed for the welcome-back demo. Flipping defaults to false would break module unit tests.
- `IdleDebugConsole` (`src/dev/*`) stays unchanged.

---

## Phase 1 — Code: strip the demo + dead starter, build the skeleton

### Task 1: Preserve kit-level integration + config coverage before deleting the demo

**Depends on:** none
**Owns paths:**
- `src/__tests__/smoke.test.ts`

`src/demo/__tests__/smoke.test.ts` has four groups. Flow A depends on `SLOW_POUR_GENERATORS` (deleted with the demo). Flow B (reskin), Flow C (primitives), and the Toggle test are demo-independent kit-level coverage — and `main.boot.test.ts`'s docstring names this file as where `validateKitConfig`'s throw-on-conflict behavior is proven. Relocate the demo-independent coverage to a kit-level home before the demo is deleted (Task 5).

**Acceptance criteria:**
- `src/__tests__/smoke.test.ts` exists with store-loop coverage (buy/produce/automate/prestige) using a local generator (no demo content), offline-accrual coverage, a standalone-store test, and the `validateKitConfig` throw test.
- `npm test -- src/__tests__/smoke.test.ts` passes.

- [ ] **Step 1: Create the kit-level smoke test**

```ts
/**
 * Kit-level smoke tests — exercise the assembled store end-to-end with local
 * content (no demo dependency), plus the boot-config validator's throw path.
 * Relocated out of src/demo so it survives the demo's removal.
 */
import { describe, it, expect } from 'vitest';
import { createGameStore } from '../idle/game/store';
import { canPrestige } from '../idle/prestige/formulas';
import {
  calculateOfflineProgress,
  DEFAULT_OFFLINE_CAP_SECONDS,
} from '../idle/offline-progress/accrual';
import { productionPerSecond } from '../idle/economy/curves';
import { validateKitConfig, type KitModuleConfig } from '../lib/kit-runtime';
import type { GeneratorDef } from '../idle/game/types';

const GEN: GeneratorDef = {
  id: 'g', name: 'Generator', baseCost: 50, costMultiplier: 1.15,
  baseRate: 1, baseDurationSeconds: 3, managerHireCost: 200,
};

describe('store loop — buy, produce, automate, prestige', () => {
  it('reaches an eligible first prestige that resets the run', () => {
    const store = createGameStore([GEN], { ledger: { soft: 50, premium: 0, prestige: 0 } });
    expect(store.getState().buyGenerator('g', 1).success).toBe(true);
    store.getState().tick(GEN.baseDurationSeconds);
    expect(store.getState().generators['g']!.pending).toBeGreaterThan(0);
    expect(store.getState().collectGenerator('g')).toBeGreaterThan(0);
    store.setState({ ledger: { ...store.getState().ledger, soft: GEN.managerHireCost } });
    expect(store.getState().hireManager('g')).toBe(true);
    store.getState().tick(5000);
    expect(canPrestige(store.getState().lifetimeSoftEarned)).toBe(true);
    const result = store.getState().prestige();
    expect(result).not.toBeNull();
    expect(store.getState().prestigeCount).toBe(1);
    expect(store.getState().generators['g']!.level).toBe(0);
  });

  it('grants offline accrual for an automated generator', () => {
    const store = createGameStore([GEN]);
    store.setState({
      generators: { ...store.getState().generators, g: { level: 5, automated: true, pending: 0 } },
    });
    const now = 10 * 3600 * 1000;
    const result = calculateOfflineProgress({
      lastSessionEnd: now - 3600 * 1000,
      now,
      capSeconds: DEFAULT_OFFLINE_CAP_SECONDS,
      ratesPerSecond: [productionPerSecond(GEN.baseRate, 5)],
    });
    expect(result.shouldShowModal).toBe(true);
    store.getState().applyOfflineGain(result.softGain);
    expect(store.getState().ledger.soft).toBeGreaterThan(50);
  });
});

describe('store runs standalone from raw defs', () => {
  it('drives the loop with an arbitrary content set', () => {
    const store = createGameStore(
      [{ id: 'x', name: 'X', baseCost: 10, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 2, managerHireCost: 100 }],
      { ledger: { soft: 10, premium: 0, prestige: 0 } },
    );
    expect(store.getState().buyGenerator('x', 1).success).toBe(true);
    expect(store.getState().piggyBank).toBe(2);
  });
});

describe('boot config validation throws a named conflict', () => {
  it('names the dependents when currency is disabled but they are not', () => {
    const allOn = Object.fromEntries(
      Object.keys({
        bigNumber: 0, currency: 0, offlineProgress: 0, actionRibbon: 0, prestige: 0,
        piggyBank: 0, flyby: 0, dailyGift: 0, managerCards: 0, decisionWindow: 0,
      }).map((k) => [k, true]),
    ) as KitModuleConfig;
    expect(() => validateKitConfig({ ...allOn, currency: false })).toThrow(/currency/);
    try {
      validateKitConfig({ ...allOn, currency: false });
    } catch (e) {
      expect((e as Error).message).toContain('piggyBank');
    }
  });
});
```

- [ ] **Step 2: Run the new test (verification to cite)**

Run: `npm test -- src/__tests__/smoke.test.ts`
Expected: PASS (3 describe blocks, 4 tests).

---

### Task 2: Skeleton content + the clicker tab

**Depends on:** none
**Owns paths:**
- `src/skeleton/content.ts`
- `src/skeleton/GameTab.tsx`
- `src/skeleton/GameTab.test.tsx`

**Acceptance criteria:**
- A single placeholder `GeneratorDef` (`SKELETON_GENERATOR`, id `generator`) exists in `content.ts`.
- `GameTab` renders the coin balance (via `formatBigNumber`) and the generator, with working buy / collect / hire-manager controls driven by `useGeneratorCard`.
- `GameTab.test.tsx` (written first) passes: it asserts the balance + name render and that clicking Buy raises the generator level in the store.

- [ ] **Step 1: Create the placeholder generator**

```ts
// src/skeleton/content.ts
import type { GeneratorDef } from '../idle/game/types';

/**
 * The skeleton's one generator. Generic placeholder naming on purpose — this is
 * scaffolding to replace, not a themed game. baseCost == STARTING_SOFT (50) so
 * the first buy is immediately affordable; managerHireCost is low so a player can
 * automate quickly and see offline accrual in the welcome-back modal.
 */
export const SKELETON_GENERATOR: GeneratorDef = {
  id: 'generator',
  name: 'Generator',
  icon: '⚙️',
  baseCost: 50,
  costMultiplier: 1.15,
  baseRate: 1,
  baseDurationSeconds: 3,
  managerHireCost: 200,
};
```

- [ ] **Step 2: Write the failing test**

```tsx
// src/skeleton/GameTab.test.tsx
import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { GameProvider } from '../idle/game/GameContext';
import { createGameStore } from '../idle/game/store';
import { SKELETON_GENERATOR } from './content';
import { GameTab } from './GameTab';

function renderTab() {
  const store = createGameStore([SKELETON_GENERATOR]); // starts with 50 soft
  const ui = render(
    <GameProvider store={store} autoTick={false}>
      <GameTab />
    </GameProvider>,
  );
  return { store, ...ui };
}

describe('GameTab clicker', () => {
  it('shows the coin balance and the generator name', () => {
    const { getByText } = renderTab();
    expect(getByText('Generator')).toBeInTheDocument();
    expect(getByText(/Coins/i)).toBeInTheDocument();
  });

  it('buys a level when the buy button is clicked', () => {
    const { store, getByRole } = renderTab();
    fireEvent.click(getByRole('button', { name: /buy/i }));
    expect(store.getState().generators['generator']!.level).toBe(1);
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- src/skeleton/GameTab.test.tsx`
Expected: FAIL — `GameTab` module not found.

- [ ] **Step 4: Implement the clicker**

```tsx
// src/skeleton/GameTab.tsx
/**
 * GameTab — the minimum idle loop, built from the parts bin: one generator via
 * useGeneratorCard, the currency ledger, big-number formatting, and (through the
 * SkeletonApp runtime) offline accrual. Placeholder visuals on purpose.
 */
import { useGame } from '../idle/game/GameContext';
import { useGeneratorCard } from '../idle/game/useGeneratorCard';
import { formatBigNumber } from '../idle/big-number/format';
import { tokens } from '../idle/ui/tokens';

export function GameTab() {
  const soft = useGame((s) => s.ledger.soft);
  const def = useGame((s) => s.defs[0]!);
  const card = useGeneratorCard(def);

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 28, fontWeight: 700, color: tokens.colorAccent }}>
        {formatBigNumber(soft)} Coins
      </div>

      <div style={{ border: `1px solid ${tokens.colorSurfaceAlt}`, borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 18, fontWeight: 600 }}>
          {def.icon} {def.name} · Lv {card.level}
        </div>
        <div style={{ color: tokens.colorTextDim, fontSize: 13 }}>
          {formatBigNumber(card.ratePerSec)}/sec{card.automated ? ' · automated' : ''}
        </div>

        {!card.automated && (
          <button onClick={card.collect} disabled={!card.canCollect}>
            Collect {formatBigNumber(card.pending)}
          </button>
        )}

        <button onClick={card.buy} disabled={!card.canBuy}>
          Buy (×{card.buyQty}) — {formatBigNumber(card.buyCost)}
        </button>

        {!card.automated && (
          <button onClick={card.hire} disabled={!card.canHire}>
            Hire Manager — {formatBigNumber(card.managerCost)}
          </button>
        )}
      </div>

      <p style={{ color: tokens.colorTextDim, fontSize: 12 }}>
        This is scaffolding. Replace it with your game — pull mechanics from <code>src/idle/*</code> or build your own against <code>useGeneratorCard</code>.
      </p>
    </div>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- src/skeleton/GameTab.test.tsx`
Expected: PASS (2 tests). If `tokens` property names differ, read `src/idle/ui/tokens.ts` and use the real names (the demo used `colorSurface`, `colorSurfaceAlt`, `colorAccent`, `colorTextDim`).

- [ ] **Step 6: Live verification guidance (for the Evaluator)**

This tab is **SDK-free** — it reads only the Zustand store, no `src/services/*` calls. Live-verify by starting the preview (`.claude/launch.json` runs `vite`), screenshotting the Game tab, clicking **Buy** and confirming the level/coins update, and clicking **Collect** after a moment. No console SDK/network warnings should originate from this tab. (Any playground SDK-auth warnings come from the app shell, not GameTab — see the per-project rubric's project note.)

---

### Task 3: SDK smoke-test panel

**Depends on:** task 2 — serialized; both are UI tasks that drive the single preview port
**Owns paths:**
- `src/skeleton/SdkPanelTab.tsx`
- `src/skeleton/SdkPanelTab.test.tsx`

The panel makes the moat visible: it exercises four load-bearing service wrappers (`time`, `environment`, `ads`, `storage`) so a creator sees the SDK working and can read how each wrapper is called. Every call goes through `src/services/*`, never `RundotGameAPI.*`.

**Acceptance criteria:**
- `SdkPanelTab` renders a row per surface: Environment (dev/web/mobile/role/device), Server time (button → `getServerNow`), Rewarded ad (buttons → `isRewardedAdReady` / `presentRewardedAd`), Storage (`SAVE_KEY` + buttons → `loadSave` / `clearSave`).
- `SdkPanelTab.test.tsx` (written first) passes with the four service modules mocked: it asserts all four rows render and that the server-time button calls the `time` wrapper.

- [ ] **Step 1: Write the failing test (mock the four service modules)**

```tsx
// src/skeleton/SdkPanelTab.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';

vi.mock('../services/time', () => ({
  getServerNow: vi.fn().mockResolvedValue(1_700_000_000_000),
}));
vi.mock('../services/environment', () => ({
  isDev: vi.fn().mockReturnValue(true),
  isMobile: vi.fn().mockReturnValue(false),
  isWeb: vi.fn().mockReturnValue(true),
  getDevice: vi.fn().mockReturnValue({ deviceType: 'desktop', screenSize: { width: 390, height: 844 } }),
  getMyRole: vi.fn().mockResolvedValue('owner'),
}));
vi.mock('../services/ads', () => ({
  isRewardedAdReady: vi.fn().mockResolvedValue(false),
  presentRewardedAd: vi.fn().mockResolvedValue({ rewarded: true }),
}));
vi.mock('../services/storage', () => ({
  SAVE_KEY: 'kit_save_v1',
  loadSave: vi.fn().mockResolvedValue({ version: 1, savedAt: 1_700_000_000_000, data: {} }),
  clearSave: vi.fn().mockResolvedValue(undefined),
}));

import { SdkPanelTab } from './SdkPanelTab';
import { getServerNow } from '../services/time';

describe('SdkPanelTab', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders a row per SDK surface', async () => {
    const { getByText } = render(<SdkPanelTab />);
    await waitFor(() => expect(getByText(/Environment/i)).toBeInTheDocument());
    expect(getByText(/Server time/i)).toBeInTheDocument();
    expect(getByText(/Rewarded ad/i)).toBeInTheDocument();
    expect(getByText(/Storage/i)).toBeInTheDocument();
  });

  it('fetches server time through the time wrapper when clicked', async () => {
    const { getByRole } = render(<SdkPanelTab />);
    fireEvent.click(getByRole('button', { name: /fetch server time/i }));
    await waitFor(() => expect(getServerNow).toHaveBeenCalled());
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/skeleton/SdkPanelTab.test.tsx`
Expected: FAIL — `SdkPanelTab` not found.

- [ ] **Step 3: Implement the panel**

```tsx
// src/skeleton/SdkPanelTab.tsx
/**
 * SdkPanelTab — the SDK smoke-test panel. Shows each kit service wrapper working
 * so a creator can see the Run.Game plumbing the kit did for them and copy the
 * call patterns. All access goes through src/services/* (never RundotGameAPI).
 */
import { useEffect, useState } from 'react';
import { getServerNow } from '../services/time';
import { isDev, isMobile, isWeb, getDevice, getMyRole, type KitRole } from '../services/environment';
import { isRewardedAdReady, presentRewardedAd } from '../services/ads';
import { SAVE_KEY, loadSave, clearSave } from '../services/storage';
import { tokens } from '../idle/ui/tokens';

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ border: `1px solid ${tokens.colorSurfaceAlt}`, borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontWeight: 600 }}>{title}</div>
      {children}
    </div>
  );
}

export function SdkPanelTab() {
  const [role, setRole] = useState<KitRole | null>(null);
  const [time, setTime] = useState<string>('');
  const [adReady, setAdReady] = useState<string>('');
  const [adResult, setAdResult] = useState<string>('');
  const [save, setSave] = useState<string>('');

  const device = getDevice();

  useEffect(() => {
    getMyRole().then(setRole).catch(() => setRole('none'));
  }, []);

  const fetchTime = async () => {
    const server = await getServerNow();
    setTime(`server ${new Date(server).toISOString()} · device ${new Date(Date.now()).toISOString()} · Δ ${server - Date.now()}ms`);
  };
  const checkAd = async () => setAdReady(String(await isRewardedAdReady('offline_boost_2x')));
  const showAd = async () => setAdResult(`rewarded: ${(await presentRewardedAd('offline_boost_2x')).rewarded}`);
  const readSave = async () => {
    const s = await loadSave();
    setSave(`version ${s.version} · savedAt ${s.savedAt}`);
  };

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ color: tokens.colorTextDim, fontSize: 12 }}>
        Each row exercises a kit service wrapper in <code>src/services/*</code>. This is the plumbing the kit did for you.
      </p>

      <Row title="Environment">
        <div style={{ fontSize: 13, color: tokens.colorTextDim }}>
          dev {String(isDev())} · web {String(isWeb())} · mobile {String(isMobile())} · role {role ?? '…'} · device {device?.deviceType ?? 'unknown'}
        </div>
      </Row>

      <Row title="Server time">
        <button onClick={fetchTime}>Fetch server time</button>
        {time && <div style={{ fontSize: 12, color: tokens.colorTextDim }}>{time}</div>}
      </Row>

      <Row title="Rewarded ad">
        <button onClick={checkAd}>Check ready</button>
        <button onClick={showAd}>Show rewarded ad</button>
        <div style={{ fontSize: 12, color: tokens.colorTextDim }}>{adReady && `ready: ${adReady}`} {adResult}</div>
      </Row>

      <Row title="Storage">
        <div style={{ fontSize: 12, color: tokens.colorTextDim }}>key {SAVE_KEY}</div>
        <button onClick={readSave}>Load save</button>
        <button onClick={() => void clearSave()}>Clear save</button>
        {save && <div style={{ fontSize: 12, color: tokens.colorTextDim }}>{save}</div>}
      </Row>
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- src/skeleton/SdkPanelTab.test.tsx`
Expected: PASS (2 tests). Confirm `KitRole` is exported from `src/services/environment.ts` (it is) and `tokens` names match `src/idle/ui/tokens.ts`.

- [ ] **Step 5: Live verification guidance (for the Evaluator)**

Start the preview, screenshot the SDK tab, confirm all four rows render. The Environment row populates on mount via the `environment` wrapper (which has safe fallbacks and never throws). Clicking the buttons calls the real wrappers; in a sandboxed preview the Run.Game SDK may run in mock mode or have auth-gated calls fall back (per the kit's CLAUDE.md), so a `getServerNow` warning or a `rewarded: false` result is **expected behavior, not a defect** — do not score criterion 7 down for it. Verify the rows render and buttons are wired; the authoritative live check of real SDK responses is the manual signed-in-browser smoke at close-out.

---

### Task 4: SkeletonApp root + repoint App.tsx

**Depends on:** task 2, task 3
**Owns paths:**
- `src/skeleton/SkeletonApp.tsx`
- `src/skeleton/SkeletonApp.test.tsx`
- `src/App.tsx`

**Acceptance criteria:**
- `SkeletonApp` creates the store from `SKELETON_GENERATOR`, wires `useGameRuntime`, renders a two-tab nav (Game / SDK), and mounts `WelcomeBackModal` when offline gains exist.
- `src/App.tsx` re-exports `SkeletonApp` as default (replacing the demo re-export).
- `SkeletonApp.test.tsx` (written first, with `useGameRuntime` mocked) passes: default Game tab renders the generator; clicking the SDK tab reveals the panel.

- [ ] **Step 1: Write the failing test (mock the runtime so no SDK is hit)**

```tsx
// src/skeleton/SkeletonApp.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';

vi.mock('../idle/game/useGameRuntime', () => ({
  useGameRuntime: () => ({ offline: null, dismissOffline: vi.fn(), ready: true }),
}));

import { SkeletonApp } from './SkeletonApp';

describe('SkeletonApp', () => {
  it('renders the Game tab by default and can switch to the SDK tab', () => {
    const { getByRole, getByText } = render(<SkeletonApp />);
    expect(getByText('Generator')).toBeInTheDocument();
    fireEvent.click(getByRole('button', { name: /SDK/i }));
    expect(getByText(/Server time/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/skeleton/SkeletonApp.test.tsx`
Expected: FAIL — `SkeletonApp` not found.

- [ ] **Step 3: Implement the root**

```tsx
// src/skeleton/SkeletonApp.tsx
/**
 * SkeletonApp — the kit's default app. Two tabs: a minimal idle clicker (the
 * loop) and an SDK smoke-test panel (the plumbing). Replace this with your own
 * game. App.tsx is the single indirection point.
 */
import { useEffect, useRef, useState } from 'react';
import { createGameStore, type GameStoreApi } from '../idle/game/store';
import { GameProvider } from '../idle/game/GameContext';
import { useGameRuntime } from '../idle/game/useGameRuntime';
import { WelcomeBackModal } from '../idle/offline-progress/WelcomeBackModal';
import { isRewardedAdReady, presentRewardedAd } from '../services/ads';
import { tokens } from '../idle/ui/tokens';
import '../idle/ui/kit.css';
import { SKELETON_GENERATOR } from './content';
import { GameTab } from './GameTab';
import { SdkPanelTab } from './SdkPanelTab';

type TabId = 'game' | 'sdk';
const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'game', label: 'Game', icon: '⚙️' },
  { id: 'sdk', label: 'SDK', icon: '🔌' },
];

export function SkeletonApp() {
  const storeRef = useRef<GameStoreApi | null>(null);
  if (storeRef.current === null) storeRef.current = createGameStore([SKELETON_GENERATOR]);
  const store = storeRef.current;

  const { offline, dismissOffline } = useGameRuntime(store);
  const [adReady, setAdReady] = useState(false);
  const [tab, setTab] = useState<TabId>('game');

  useEffect(() => {
    isRewardedAdReady('offline_boost_2x').then(setAdReady).catch(() => setAdReady(false));
  }, [offline]);

  const watchAdForBoost = async () => {
    try {
      const { rewarded } = await presentRewardedAd('offline_boost_2x');
      dismissOffline(rewarded);
    } catch {
      dismissOffline(false);
    }
  };

  return (
    <GameProvider store={store}>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <div style={{ flex: 1, minHeight: 0 }}>
          {tab === 'game' ? <GameTab /> : <SdkPanelTab />}
        </div>

        <nav style={{ display: 'flex', background: tokens.colorSurface, borderTop: `1px solid ${tokens.colorSurfaceAlt}` }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 2, padding: '8px 0', border: 'none', background: 'transparent',
                cursor: 'pointer', fontSize: 11,
                color: tab === t.id ? tokens.colorAccent : tokens.colorTextDim,
                fontWeight: tab === t.id ? 700 : 400,
              }}
            >
              <span style={{ fontSize: 18 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        {offline && (
          <WelcomeBackModal
            gain={offline.softGain}
            awaySeconds={offline.elapsedSeconds}
            wasCapped={offline.wasCapped}
            adReady={adReady}
            onCollect={() => dismissOffline(false)}
            onWatchAd={watchAdForBoost}
          />
        )}
      </div>
    </GameProvider>
  );
}

export default SkeletonApp;
```

- [ ] **Step 4: Repoint App.tsx** — replace the entire contents of `src/App.tsx` with:

```tsx
/**
 * App root — the single indirection point. Points at the skeleton by default.
 * To build your game: replace this with your own root, or edit src/skeleton/*.
 */
export { SkeletonApp as default } from './skeleton/SkeletonApp';
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- src/skeleton/SkeletonApp.test.tsx`
Expected: PASS (1 test).

- [ ] **Step 6: Live verification guidance (for the Evaluator)**

Start the preview and screenshot the default render (Game tab). Click the **SDK** tab and confirm the panel appears; click back to **Game**. Tab switching is pure React (no SDK). On mount, `useGameRuntime` calls `loadSave`/`getServerNow` through the wrappers; in a sandboxed preview a console.warn like "save load failed — starting fresh" or a time-fetch warning is **expected** (per the kit's CLAUDE.md playground-auth note) and must not be scored as a criterion-7 failure. Verify render + tab switch; the authoritative SDK check is the manual signed-in-browser smoke at close-out.

---

### Task 5: Delete the Slow Pour demo

**Depends on:** task 1, task 4
**Owns paths:**
- `src/demo`

`src/App.tsx` no longer imports the demo (Task 4), so `src/demo/*` is unreferenced. Task 1 has relocated the kit-level coverage.

**Acceptance criteria:**
- The entire `src/demo/` directory is removed.
- `npm run typecheck` and `npm test` pass; no remaining references to `src/demo/*` or `SLOW_POUR`.

- [ ] **Step 1: Delete the directory**

```bash
git rm -r src/demo
```

- [ ] **Step 2: Verify nothing else imported the demo, full-suite**

Run: `npm run typecheck`
Expected: PASS. Then:
Run: `git grep -n "demo/" -- src ':!src/skeleton' ; git grep -n "SLOW_POUR" -- src`
Expected: no output.
Run: `npm test`
Expected: PASS (the relocated coverage from Task 1 carries Flow B/C and the config test; `kit.config.gating.test.tsx` and `main.boot.test.ts` never touched the demo).

> Note for the Evaluator: this task deletes files; the Generator stages the deletion with `git rm` but does not commit. Your acceptance commit (`git commit -- src/demo …`) records the removal.

---

### Task 6: Delete the dead original starter shell

**Depends on:** task 5
**Owns paths:**
- `src/style.css`
- `src/tabs`
- `src/components/TabBar.tsx`
- `src/components/Button.tsx`
- `src/components/Card.tsx`
- `src/components/Stack.tsx`

The original Run.Game starter is orphaned: `src/style.css` is imported nowhere; `TAB_CONFIG`/`TabBar` are referenced only by each other; `Button`/`Card` are used only by the dead `src/tabs/*`; `Stack`/`TabBar` are used nowhere. `src/components/ErrorBoundary.tsx` is live (used by `main.tsx`) and is **kept** (not in Owns paths).

**Acceptance criteria:**
- The listed dead files are removed; `ErrorBoundary.tsx` remains.
- `npm run typecheck` and `npm test` pass.

- [ ] **Step 1: Confirm the dead set before deleting**

Run: `git grep -nE "components/(Button|Card|Stack|TabBar)|tabs/|TAB_CONFIG|style\.css" -- src ':!src/tabs' ':!src/components/TabBar.tsx' ':!src/components/Button.tsx' ':!src/components/Card.tsx' ':!src/components/Stack.tsx'`
Expected: no output. If anything appears, stop and resolve that reference first.

- [ ] **Step 2: Delete the dead files**

```bash
git rm src/style.css src/components/TabBar.tsx src/components/Button.tsx src/components/Card.tsx src/components/Stack.tsx
git rm -r src/tabs
```

- [ ] **Step 3: Verify the build is clean, full-suite**

Run: `npm run typecheck && npm test`
Expected: PASS. `ErrorBoundary` remains; `main.tsx` unaffected.

---

## Phase 2 — Docs: rewrite in a plain human voice, drop the prescriptive canon

**Voice rules for every doc task** (the senior engineer's complaint was "reads like AI"):
- No em-dash-joined clause pile-ups. No "hard-won," "load-bearing," "the genre's signature," marketing triplets ("Two presentations, one brain"), or jargon flexing ("accrue in a rAF tick").
- Short, plain sentences. A developer explaining a tool to another developer.
- State things once. Cut any sentence that doesn't carry information.
- "Original names only": real game names appear only as go-play links, never baked into rationale.

Doc tasks own disjoint files, run no test suite, and verify with a file-scoped `git grep`, so they are parallel-safe in wave 1.

### Task 7: Rewrite README.md

**Depends on:** none
**Owns paths:**
- `README.md`

**Acceptance criteria:** the README reflects the new framing (SDK plumbing + parts bin + skeleton, not "reskin a complete game"), in a plain voice, with the example-game links, and contains none of: "Slow Pour", "reskin", "twelve", "rAF", "three paths", "three currencies".

- [ ] **Step 1: Rewrite the README.** Required content/structure:
  1. **One-paragraph pitch** — the kit does the hard Run.Game SDK plumbing for an idle game (saving, offline progress against server time, in-app purchases, rewarded ads) so the creator focuses on building their own idle game. The moat is the SDK wiring, not a theme or a rulebook. Drop the line-3 "ship a themed game, reskin the demo" and the Slow Pour paragraph.
  2. **What an idle game is** (one or two sentences) then **go play these** — link to the note (`docs/idle-genre.md`) for the list, or carry the list here; do not duplicate it in both.
  3. **Quickstart** — keep the clone/install/`rundot init`/`npm run dev` block; change the "you'll see Slow Pour" line to: boots a two-tab skeleton (a minimal idle clicker + an SDK smoke-test panel showing the wrappers working).
  4. **What's in the box** — (a) the `src/services/*` SDK wrappers (the value), (b) `src/idle/*` as an optional parts bin, (c) the live tuning console.
  5. **Build your own** — replace the three-paths table. No "reskin" path, no "flip flags" path. Two on-ramps: start from the skeleton, or pull from the parts bin. Link `docs/primitives-guide.md` and `docs/sdk-wiring.md`.
  6. **Project layout** — update the tree: `skeleton/` not `demo/`; drop "reskinnable visual tokens".
  7. **What to expect (v1)** — keep client-authoritative / float64 notes but rewrite the "rAF tick … no per-building server timers" line in plain language.
  8. **The design playbook** section — replace with a one-line pointer to `docs/idle-genre.md` (optional). Remove "twelve rules" / "hard-won design rules".
  9. Keep **AI-assisted building** and **License** (light touch).

- [ ] **Step 2: Verify**

Run: `git grep -niE "Slow Pour|reskin|twelve|rAF|three paths|three currencies" -- README.md`
Expected: no output.

---

### Task 8: Replace idle-design.md with a short optional note

**Depends on:** none
**Owns paths:**
- `docs/idle-design.md`
- `docs/idle-genre.md`

**Acceptance criteria:** `docs/idle-design.md` is gone; `docs/idle-genre.md` is a ~1-page, plainly-written, explicitly-optional note with the go-play links and a few "break these freely" observations — no numbered rules, no "no more", no antipattern table.

- [ ] **Step 1: Write `docs/idle-genre.md`**. Content:
  - One or two sentences: what an idle game is (numbers grow while you're away; you check in, spend, watch the rate climb).
  - **Go play a few** — the spectrum, one line each with a link:
    - Cookie Clicker — the 2013 archetype. https://orteil.dashnet.org/cookieclicker
    - AdVenture Capitalist — defined the mobile manager/automation loop.
    - A Dark Room — idle as narrative, minimalist. https://adarkroom.doublespeakgames.com
    - Idle Miner Tycoon — mainstream mobile idle.
    - Universal Paperclips — idle as art; one of the most acclaimed. https://www.decisionproblem.com/paperclips/
    - Melvor Idle — a modern idle-RPG that expanded the genre. https://www.melvoridle.com
  - **A few things worth knowing** (3-5 short bullets, observations not rules, prefixed with "break any of these — plenty of good idle games do"):
    - Forced ads can wreck a game's reputation fast; the kit's ad wrapper is rewarded-only on purpose.
    - Offline progress is the hook that brings people back; the kit wires it against server time so the device clock can't cheat it.
    - Big numbers read as velocity, not digits — the kit formats them K/M/B/T.
    - The fun is the climb; most idle decisions are about pacing how fast the numbers grow.
  - Close: this is a starting point, not a spec. The kit ships the plumbing; the game design is yours.

- [ ] **Step 2: Delete the old canon**

```bash
git rm docs/idle-design.md
```

- [ ] **Step 3: Verify**

Run: `git grep -niE "twelve rules|no more|antipattern|the canon|rule [0-9]" -- docs/idle-genre.md`
Expected: no output.

---

### Task 9: Delete reskin-guide.md

**Depends on:** none
**Owns paths:**
- `docs/reskin-guide.md`

**Acceptance criteria:** the file is removed. (Inbound links are fixed by their owning tasks: README/Task 7, AGENTS/Task 14, primitives/Task 10, idle README/Task 15, getting-started/Task 13.)

- [ ] **Step 1: Delete**

```bash
git rm docs/reskin-guide.md
```

- [ ] **Step 2: Verify it's gone**

Run: `test ! -e docs/reskin-guide.md && echo removed`
Expected: `removed`.

---

### Task 10: Reframe primitives-guide.md as the parts-bin catalog

**Depends on:** none
**Owns paths:**
- `docs/primitives-guide.md`

**Acceptance criteria:** intro reframed as the parts-bin catalog (skeleton is the starting point, no "delete the demo first"); comp-game style labels removed; the "design canon / twelve rules" closer replaced with a one-line pointer to `idle-genre.md`. No `idle-design`, `twelve`, `rm -rf src/demo`, `AdCap`, or `Idle-Frontier` strings remain.

- [ ] **Step 1: Edit** — reframe the intro (this is the catalog of the parts bin; the skeleton is where you start); remove the `rm -rf src/demo` / "Remove the demo" section; drop the "Idle-Frontier style" / "AdCap style" labels in the skin section and table; replace the "design canon in idle-design.md still applies… read the twelve rules" closer with "all SDK access stays in `src/services/*`" plus a one-line optional pointer to `docs/idle-genre.md`; fix the `idle-design.md` link.

- [ ] **Step 2: Verify**

Run: `git grep -niE "idle-design|twelve|rm -rf src/demo|AdCap|Idle-Frontier" -- docs/primitives-guide.md`
Expected: no output.

---

### Task 11: Fix toggling-modules.md cross-references

**Depends on:** none
**Owns paths:**
- `docs/toggling-modules.md`

**Acceptance criteria:** the stale `idle-design.md` link/antipattern reference (line ~94) is replaced with the rationale stated plainly; the "if you're keeping the demo" phrasing (line ~46) is updated; no `idle-design` string remains.

- [ ] **Step 1: Edit** — line ~94: replace the `(see the "cascading silent feature disable" antipattern in idle-design.md)` parenthetical with a plain statement (fail loud so the intent-vs-config mismatch is visible) and drop the dead link. Line ~46: "if you're keeping the demo" → "(if you wired the module into your game)". Soften any "toggling is how you make your game" framing to "turn off parts of the parts bin you're not using".

- [ ] **Step 2: Verify**

Run: `git grep -n "idle-design" -- docs/toggling-modules.md`
Expected: no output.

---

### Task 12: Scrub idle-design references from sdk-wiring.md (keep + elevate)

**Depends on:** none
**Owns paths:**
- `docs/sdk-wiring.md`

This is the moat doc. Keep its substance. It carries ~13 `idle-design.md` "rule N" cross-references (lines ~142, 164, 183, 220, 234, 275, 294, 370, 483-489, 503) plus "canon" language; each must stand on its own.

**Acceptance criteria:** every `idle-design.md`/"rule N"/"the idle canon" cross-reference is removed or rephrased to stand alone, the rationale is preserved, the "Wiring status at a glance" table is intact, and no `idle-design`, `rule [0-9]`, or `the idle canon` strings remain (a single optional pointer to `docs/idle-genre.md` is allowed).

- [ ] **Step 1: Edit each cross-reference** — keep the rationale, drop the `(idle-design.md rule N)` citation:
  - ~142 (prestige/server-auth): keep "local-only prestige is exploitable; server-authoritative makes it real." Drop the rule cite.
  - ~164 (server time): keep "client clocks lie." Drop "this is rule 6." Optional single pointer to `idle-genre.md`.
  - ~183 (big-number cutoffs): drop "per rule 9"; keep "presentation is configurable in `src/idle/big-number/`."
  - ~220 (notification copy): keep "positive framing only"; drop "(load-bearing per rule 6)."
  - ~234 (rewarded-only): keep the stance + "showInterstitialAd exists in the SDK; the wrapper deliberately doesn't re-export it." Replace the rule-10/AdCap cite with a short inline reason (forced ads damage trust) or one pointer to `idle-genre.md`.
  - ~275, 294, 370 (rule 10): drop citations; keep facts.
  - ~483-489, 503 (deferred-surfaces table referencing rules 11/12 and "the idle canon"): plain statements ("default off — energy-gating works against offline accrual"; "extractable gacha-style collection is a different genre").
  - Replace "canon" wherever it implies a rulebook.

- [ ] **Step 2: Verify**

Run: `git grep -niE "idle-design|rule [0-9]|the idle canon" -- docs/sdk-wiring.md`
Expected: no output.

---

### Task 13: Rework getting-started.md

**Depends on:** none
**Owns paths:**
- `docs/getting-started.md`

**Acceptance criteria:** intro + line-35 describe the two-tab skeleton, not Slow Pour; the "three paths" section becomes the two on-ramps; the "idle-design canon / twelve rules" understand-the-kit item is dropped (replaced by an optional `idle-genre.md` pointer); Prerequisites/install/`rundot init`/Deploying/Troubleshooting kept. No `Slow Pour`, `reskin`, `twelve`, `idle-design`, or `three paths` strings remain.

- [ ] **Step 1: Edit** per the acceptance criteria. The tuning-console note can stay but reframe "edit each business's…" to "edit the generator's cost/rate." Keep `sdk-wiring.md`, `toggling-modules.md`, `src/idle/README.md` in the understand-the-kit list; add `idle-genre.md` as optional. Line ~72: "the design playbook" → "the SDK doc index and the optional genre note."

- [ ] **Step 2: Verify**

Run: `git grep -niE "Slow Pour|reskin|twelve|idle-design|three paths" -- docs/getting-started.md`
Expected: no output.

---

### Task 14: Update the agent-orientation files

**Depends on:** none
**Owns paths:**
- `AGENTS.md`
- `CLAUDE.md`
- `GEMINI.md`

**Acceptance criteria:** all three reorient around "SDK plumbing + optional parts bin," drop "complete game / reskin it," drop idle-design as canon/tiebreaker/required-reading (pointing to `docs/idle-genre.md` as optional), update the reskin/primitives references, and keep the "original names only" rule (with the citation clause pointing to go-play links in `idle-genre.md`). No `Slow Pour`, `idle-design`, `twelve`, `reskin`, `the canon`, or `tiebreaker` strings remain. (Leave the `.rundot-docs` `<agents-index>` header alone.)

- [ ] **Step 1: Edit AGENTS.md** — line 6: "ships a complete, SDK-wired idle game; the creator… reskin it…" → "ships the Run.Game SDK plumbing for an idle game plus an optional parts bin of idle mechanics; the creator builds their own game on top." Line 10: drop "three build paths (reskin / primitives / toggle)". Line 11: replace the idle-design "genre playbook… read before changing any mechanic… tiebreaker" item with a short optional pointer to `docs/idle-genre.md`. Line 14: "reskin-guide.md / primitives-guide.md — the two ways" → just `primitives-guide.md` (the parts-bin catalog). Line 24: keep "original names only"; change the citation clause to "real game names appear only as go-play links in `docs/idle-genre.md`, never in shipped code or copy." Update any doc-list mentions of `idle-design`/`reskin-guide`.

- [ ] **Step 2: Edit CLAUDE.md and GEMINI.md** — read each, then mirror the AGENTS.md scrubs (Slow Pour, idle-design canon/tiebreaker, reskin path, twelve rules) in whatever form each uses. Leave each file's `.rundot-docs` index header alone; fix only prose references.

- [ ] **Step 3: Verify**

Run: `git grep -niE "Slow Pour|idle-design|twelve|reskin|the canon|tiebreaker" -- AGENTS.md CLAUDE.md GEMINI.md`
Expected: no output.

---

### Task 15: Update src/idle/README.md references

**Depends on:** none
**Owns paths:**
- `src/idle/README.md`

**Acceptance criteria:** the idle-design "twelve rules" intent line (lines 5-6) points instead to `docs/idle-genre.md` as optional; "reskinnable via CSS vars" (line 19) → "themeable via CSS vars"; the `reskin-guide.md` link (line 57) points to `primitives-guide.md` or is dropped. No `idle-design`, `twelve`, or `reskin-guide` strings remain.

- [ ] **Step 1: Edit** per the acceptance criteria.

- [ ] **Step 2: Verify**

Run: `git grep -niE "idle-design|twelve|reskin-guide" -- src/idle/README.md`
Expected: no output.

---

## E2E gate

Scripted (run by the harness Lead at close-out, after all tasks accept and `simplify` runs, against the final stable tree):
- npm run typecheck
- npm test
- npm run build

Repo-wide dangling-reference sweep (must print no output — any hit is a missed scrub):
- git grep -niE "Slow Pour|SLOW_POUR|idle-design.md|reskin-guide|src/demo|src/tabs|style.css" -- . ':!.agent-docs' ':!.rundot-docs'

Manual (the Lead runs this in a real signed-in browser before reporting done — it cannot be scripted: the Run.Game playground needs `rundot init` and the Firebase OAuth popup that sandboxed preview tools block, per CLAUDE.md). Boot `npm run dev` in a signed-in browser and confirm: the Game tab loop (Buy raises level + coins, Collect banks pending, Hire Manager automates); the SDK panel rows (Fetch server time returns a server timestamp with a device-clock delta, Load save returns version/savedAt, Environment populates, the rewarded-ad buttons respond); and the welcome-back modal after reopening with an automated generator.

---

## Self-review against the spec

- **§1 two-screen skeleton** → Tasks 2 (clicker), 3 (SDK panel), 4 (shell). Covered.
- **§2 parts bin kept, unwired, flags unchanged** → locked decision + Task 6 keeps `src/idle/*`; skeleton mounts only the generator + offline modal. Covered.
- **§3 replace the canon with a short note** → Task 8. Covered.
- **§4 docs IA** → Tasks 7, 12, 13, 10, 9, 11. Covered.
- **§5 example games** → Task 8. Covered.
- **§6 voice** → voice-rules header on Phase 2; each doc task scrubs AI-tells. Covered.
- **§7 code ripple** → Task 4 (App.tsx), locked decision (kit.config unchanged), Task 14 (agent files). `main.tsx` needs no change (imports `App`, `theme`, `ErrorBoundary`, all kept). Covered.
- **Out of scope** (SDK wrappers, new surfaces, art polish, idle module logic) → honored.
- **Beyond the spec, blessed by Matt:** dead starter shell deletion (Task 6) and test-coverage relocation (Task 1).

Harness format: every task declares `Depends on:` + `Owns paths:` (disjoint within each wave); the Generator never commits (the Evaluator makes the `task NN:` path-scoped commit); the `## E2E gate` section drives the scripted close-out. Signatures used match source read during planning (`createGameStore`, `useGeneratorCard`→`GeneratorCardView`, `useGameRuntime`→`{offline,dismissOffline,ready}`, `getServerNow`, `isRewardedAdReady`/`presentRewardedAd`, `loadSave`/`clearSave`/`SAVE_KEY`, `isDev`/`isMobile`/`isWeb`/`getDevice`/`getMyRole`/`KitRole`, `formatBigNumber`, `tokens`).
