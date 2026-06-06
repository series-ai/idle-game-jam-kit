// src/skeleton/SkeletonApp.test.tsx
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';

vi.mock('@series-inc/rundot-game-sdk/api', () => import('../services/__mocks__/rundot-game-sdk'));
vi.mock('../idle/game/useGameRuntime', () => ({
  useGameRuntime: () => ({ offline: null, dismissOffline: vi.fn(), ready: true }),
}));

import RundotGameAPI, { resetRundotMock } from '../services/__mocks__/rundot-game-sdk';
import { SkeletonApp } from './SkeletonApp';

function setDev(isDevelopment: boolean) {
  RundotGameAPI.system.getEnvironment.mockReturnValue({
    isDevelopment,
    platform: 'web',
    platformVersion: '1',
  });
}

beforeEach(() => {
  resetRundotMock();
});

describe('SkeletonApp', () => {
  it('shows the SDK smoke-test tab in dev and can switch to it', () => {
    setDev(true);
    const { getByRole, getByText } = render(<SkeletonApp />);
    expect(getByText('Generator')).toBeInTheDocument();
    fireEvent.click(getByRole('button', { name: /SDK/i }));
    // Anchored to the "Server time" row title; /Server time/i alone also matches
    // the "Fetch server time" button in the panel and getByText throws on >1 hit.
    expect(getByText(/^Server time$/i)).toBeInTheDocument();
  });

  it('hides the SDK smoke-test tab in production so it never ships to players', () => {
    setDev(false);
    const { queryByRole, getByText } = render(<SkeletonApp />);
    expect(getByText('Generator')).toBeInTheDocument();
    expect(queryByRole('button', { name: /SDK/i })).toBeNull();
  });
});
