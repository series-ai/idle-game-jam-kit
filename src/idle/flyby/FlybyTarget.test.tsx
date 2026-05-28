import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FlybyTarget } from './FlybyTarget';

describe('FlybyTarget', () => {
  it('grants 1× on a direct tap', () => {
    const onClaim = vi.fn();
    render(<FlybyTarget adReady={false} onClaim={onClaim} />);
    fireEvent.click(screen.getByRole('button', { name: /catch the flyby/i }));
    expect(onClaim).toHaveBeenCalledWith(1);
  });

  it('shows the 10× ad CTA only when an ad is ready and grants 10× on tap', () => {
    const onClaim = vi.fn();
    const { rerender } = render(<FlybyTarget adReady={false} onClaim={onClaim} />);
    expect(screen.queryByRole('button', { name: /watch ad/i })).not.toBeInTheDocument();

    rerender(<FlybyTarget adReady={true} onClaim={onClaim} />);
    fireEvent.click(screen.getByRole('button', { name: /watch ad/i }));
    expect(onClaim).toHaveBeenCalledWith(10);
  });
});
