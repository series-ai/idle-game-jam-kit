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
    // Anchored to the "Server time" row title; /Server time/i alone also matches
    // the "Fetch server time" button in the panel and getByText throws on >1 hit.
    expect(getByText(/^Server time$/i)).toBeInTheDocument();
  });
});
