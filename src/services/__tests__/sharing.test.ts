import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@series-inc/rundot-game-sdk/api', () => import('../__mocks__/rundot-game-sdk'));

import RundotGameAPI, { resetRundotMock } from '../__mocks__/rundot-game-sdk';
import { sharePrestigeMilestone, createPrestigeQRCode, KIT_SHARE_KEY } from '../sharing';

const input = { milestone: 5, multiplier: 2.5, challengerId: 'profile-1' };

beforeEach(() => {
  resetRundotMock();
});

describe('sharePrestigeMilestone', () => {
  it('builds string share params + metadata and returns the share URL', async () => {
    const url = await sharePrestigeMilestone(input);
    expect(url).toBe('https://run.game/s/abc');
    expect(RundotGameAPI.social.shareLinkAsync).toHaveBeenCalledWith({
      shareParams: {
        kit: KIT_SHARE_KEY,
        milestone: '5',
        multiplier: '2.5',
        challengerId: 'profile-1',
      },
      metadata: {
        title: 'I just hit prestige #5!',
        description: 'Multiplier now ×2.5',
      },
    });
  });

  it('includes the creator image when provided', async () => {
    await sharePrestigeMilestone({ ...input, imageUrl: 'https://cdn/x.png' });
    const call = RundotGameAPI.social.shareLinkAsync.mock.calls[0]?.[0];
    expect(call?.metadata?.imageUrl).toBe('https://cdn/x.png');
  });

  it('returns null and does not throw when the share fails (best-effort)', async () => {
    RundotGameAPI.social.shareLinkAsync.mockRejectedValueOnce(new Error('no share sheet'));
    await expect(sharePrestigeMilestone(input)).resolves.toBeNull();
  });
});

describe('createPrestigeQRCode', () => {
  it('returns the QR data and share URL', async () => {
    const qr = await createPrestigeQRCode(input);
    expect(qr).toEqual({ qrCode: 'data:image/png;base64,AAAA', shareUrl: 'https://run.game/s/abc' });
  });

  it('returns null on failure', async () => {
    RundotGameAPI.social.createQRCodeAsync.mockRejectedValueOnce(new Error('x'));
    await expect(createPrestigeQRCode(input)).resolves.toBeNull();
  });
});
