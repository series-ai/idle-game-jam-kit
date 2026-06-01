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
    // Exact-string title matches: a loose /Server time/i would also match the
    // "Fetch server time" button, and /Rewarded ad/i the "Show rewarded ad"
    // button. Anchor each assertion to its Row title element instead.
    await waitFor(() => expect(getByText('Environment')).toBeInTheDocument());
    expect(getByText('Server time')).toBeInTheDocument();
    expect(getByText('Rewarded ad')).toBeInTheDocument();
    expect(getByText('Storage')).toBeInTheDocument();
  });

  it('fetches server time through the time wrapper when clicked', async () => {
    const { getByRole } = render(<SdkPanelTab />);
    fireEvent.click(getByRole('button', { name: /fetch server time/i }));
    await waitFor(() => expect(getServerNow).toHaveBeenCalled());
  });
});
