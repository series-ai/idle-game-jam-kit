import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCountUp } from './useCountUp';

/**
 * Deterministic rAF harness: queued frame callbacks fire only when we flush,
 * advancing a fake clock by a fixed step. Lets us assert the hook's animation
 * without depending on jsdom's (absent/unstable) requestAnimationFrame.
 */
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
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useCountUp', () => {
  it('shows the target on mount (no count-from-zero on load)', () => {
    const { result } = renderHook(({ t }) => useCountUp(t), { initialProps: { t: 500 } });
    expect(result.current).toBe(500);
  });

  it('eases toward a new target over successive frames, then settles exactly', () => {
    const { result, rerender } = renderHook(({ t }) => useCountUp(t, 600), {
      initialProps: { t: 0 },
    });
    flushFrame(16); // prime the loop's timestamp baseline (display already == target)
    rerender({ t: 1000 });

    flushFrame(16);
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThan(1000);

    for (let i = 0; i < 300; i++) flushFrame(16);
    expect(result.current).toBe(1000);
  });

  it('tracks a target that climbs every frame instead of stalling near the start', () => {
    let t = 50;
    const { result, rerender } = renderHook(({ t }) => useCountUp(t, 600), {
      initialProps: { t },
    });

    for (let frame = 0; frame < 120; frame++) {
      t += 10; // production credited every frame, like an automated generator
      rerender({ t });
      flushFrame(16);
    }

    expect(result.current).toBeGreaterThan(1000); // did not freeze at 50
    expect(t - result.current).toBeLessThan(200); // stays close behind
  });
});
