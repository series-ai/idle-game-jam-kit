/**
 * Offline accrual is gated on the offlineProgress flag. When the module is off,
 * the runtime computes no offline result (no welcome-back modal) and emits no
 * offline_cap_overflow analytics — but the general cold-start session beacon
 * still fires, since it is not owned by the offlineProgress module.
 *
 * The fixture is a save 100h old with one automated generator, which would yield
 * a capped offline gain if the module were enabled (the positive control proves
 * the fixture actually produces that condition).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { createGameStore } from './store';
import type { GeneratorDef } from './types';
import { useGameRuntime } from './useGameRuntime';
import { track } from '../../services/analytics';
import { loadSave } from '../../services/storage';
import { getServerNow } from '../../services/time';
import { isModuleEnabled } from '../../kit.config';

vi.mock('../../services/storage', () => ({
  loadSave: vi.fn(),
  persistSave: vi.fn().mockResolvedValue(undefined),
  SAVE_SCHEMA_VERSION: 1,
  DEFAULT_SAVE_INTERVAL_MS: 30_000,
}));
vi.mock('../../services/time', () => ({ getServerNow: vi.fn() }));
vi.mock('../../services/lifecycles', () => ({
  registerKitLifecycles: vi.fn(() => () => undefined),
}));
vi.mock('../../services/analytics', () => ({ track: vi.fn(), funnel: vi.fn() }));
vi.mock('../../kit.config', () => ({ isModuleEnabled: vi.fn() }));

const DEF: GeneratorDef = {
  id: 'g0', name: 'G0', baseCost: 50, costMultiplier: 1.15, baseRate: 1, baseDurationSeconds: 5, managerHireCost: 1000,
};
const SAVED_AT = 1_000_000;
const NOW = SAVED_AT + 100 * 3600 * 1000; // 100h later — well past the 4h cap

const enabled = vi.mocked(isModuleEnabled);
const loadSaveMock = vi.mocked(loadSave);
const getServerNowMock = vi.mocked(getServerNow);
const trackMock = vi.mocked(track);

beforeEach(() => {
  vi.clearAllMocks();
  loadSaveMock.mockResolvedValue({
    version: 1,
    savedAt: SAVED_AT,
    data: { generators: { g0: { level: 5, automated: true, pending: 0 } } },
  });
  getServerNowMock.mockResolvedValue(NOW);
});

function renderRuntime() {
  const store = createGameStore([DEF]);
  return renderHook(() => useGameRuntime(store));
}

describe('useGameRuntime — offline accrual gating', () => {
  it('suppresses the modal and its analytics when offlineProgress is off', async () => {
    enabled.mockReturnValue(false);
    const { result } = renderRuntime();
    await waitFor(() => expect(result.current.ready).toBe(true));

    expect(result.current.offline).toBeNull();
    expect(trackMock).not.toHaveBeenCalledWith('offline_cap_overflow', expect.anything());
    // The cold-start session beacon is not offlineProgress-owned — it still fires.
    expect(trackMock).toHaveBeenCalledWith('game_opened', { entry_point: 'cold_start' });
  });

  it('shows the modal and records cap overflow when offlineProgress is on', async () => {
    enabled.mockReturnValue(true);
    const { result } = renderRuntime();
    await waitFor(() => expect(result.current.ready).toBe(true));

    expect(result.current.offline).not.toBeNull();
    expect(result.current.offline?.wasCapped).toBe(true);
    expect(trackMock).toHaveBeenCalledWith('offline_cap_overflow', expect.anything());
  });
});
