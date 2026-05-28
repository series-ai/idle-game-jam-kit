import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WelcomeBackModal } from './WelcomeBackModal';

describe('WelcomeBackModal', () => {
  it('shows the formatted gain and away duration', () => {
    render(
      <WelcomeBackModal
        gain={14_200}
        awaySeconds={3600 + 23 * 60}
        wasCapped={false}
        adReady={false}
        onCollect={() => {}}
        onWatchAd={() => {}}
      />,
    );
    expect(screen.getByText('+14.2K')).toBeInTheDocument();
    expect(screen.getByText(/1h 23m/)).toBeInTheDocument();
  });

  it('calls onCollect when Collect is tapped', () => {
    const onCollect = vi.fn();
    render(
      <WelcomeBackModal gain={100} awaySeconds={120} wasCapped={false} adReady={false} onCollect={onCollect} onWatchAd={() => {}} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /collect/i }));
    expect(onCollect).toHaveBeenCalledOnce();
  });

  it('hides the rewarded-ad CTA when no ad is ready', () => {
    render(
      <WelcomeBackModal gain={100} awaySeconds={120} wasCapped={false} adReady={false} onCollect={() => {}} onWatchAd={() => {}} />,
    );
    expect(screen.queryByRole('button', { name: /watch ad/i })).not.toBeInTheDocument();
  });

  it('shows the rewarded-ad CTA and the capped notice when applicable', () => {
    render(
      <WelcomeBackModal gain={100} awaySeconds={120} wasCapped={true} adReady={true} onCollect={() => {}} onWatchAd={() => {}} />,
    );
    expect(screen.getByRole('button', { name: /watch ad/i })).toBeInTheDocument();
    expect(screen.getByText(/capped/i)).toBeInTheDocument();
  });
});
