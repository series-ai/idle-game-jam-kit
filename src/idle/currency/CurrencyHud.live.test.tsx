import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { GameProvider } from '../game/GameContext';
import { createGameStore } from '../game/store';
import type { GeneratorDef } from '../game/types';
import { CurrencyHud } from './CurrencyHud';

/**
 * Assembled-product smoke: the real HUD inside the real GameProvider tick loop.
 * Proves the whole chain moves the rendered number — rAF loop → store.tick →
 * useGame → useCountUp → DOM text — when an automated generator produces every
 * frame. The reported bug was that this exact chain left soft pinned near its
 * starting value while the real balance climbed.
 */
const DEFS: GeneratorDef[] = [
  { id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 100, baseDurationSeconds: 5, managerHireCost: 1000 },
];

let clock = 0;
let queue: FrameRequestCallback[] = [];

function flushFrame(dtMs: number) {
  clock += dtMs;
  const pending = queue;
  queue = [];
  act(() => {
    for (const cb of pending) cb(clock);
  });
}

beforeEach(() => {
  clock = 0;
  queue = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    queue.push(cb);
    return queue.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Read the soft pill's displayed number out of the rendered HUD. */
function softDisplay(container: HTMLElement): number {
  const label = [...container.querySelectorAll('span')].find((s) => s.textContent === 'Soft');
  const valueSpan = label?.nextElementSibling;
  return parseFloat((valueSpan?.textContent ?? '').replace(/[^0-9.]/g, ''));
}

describe('CurrencyHud under live production', () => {
  it('climbs the soft pill and tracks the real balance instead of stalling', () => {
    const store = createGameStore(DEFS, {
      ledger: { soft: 50, premium: 0, prestige: 0 },
      generators: { g0: { level: 1, automated: true, pending: 0 } },
    });
    const { container } = render(
      <GameProvider store={store} autoTick>
        <CurrencyHud />
      </GameProvider>,
    );

    expect(softDisplay(container)).toBe(50);

    // ~1s of production at 100 soft/sec.
    for (let i = 0; i < 64; i++) flushFrame(16);

    const truth = store.getState().ledger.soft;
    const shown = softDisplay(container);

    expect(truth).toBeGreaterThan(100); // production actually accrued
    expect(shown).toBeGreaterThan(60); // display left the starting value behind
    expect(Math.abs(truth - shown)).toBeLessThan(40); // and tracks closely
  });
});
