/**
 * SHARING service — prestige-milestone share links.
 *
 * Contract: docs/sdk-wiring.md § SHARING. The SDK names this surface `social`;
 * the kit keeps the readable `sharing.ts` name and calls `social` internally.
 *
 * Default trigger: a prestige milestone. The kit shows a share CTA in the
 * prestige cutscene footer; tapping it calls {@link sharePrestigeMilestone},
 * which builds the kit's share payload and invokes the host share UX. The QR
 * variant ({@link createPrestigeQRCode}) is shipped but default-off (the caller
 * decides whether to render it).
 *
 * `shareParams` values must be strings (SDK constraint) — numbers are stringified
 * here so callers pass natural types.
 *
 * Fail-loud: sharing is best-effort. A `shareLinkAsync` reject silently dismisses
 * the share UI and logs a warning — it's not user-actionable. Returns `null` on
 * failure so the caller can no-op cleanly. Desktop clipboard fallback is handled
 * by the SDK.
 */
import RundotGameAPI from '@series-inc/rundot-game-sdk/api';

/** Identifier baked into every kit share payload (receiver-side branching). */
export const KIT_SHARE_KEY = 'idle-jam';

/** Inputs the caller has on hand at a prestige milestone. */
export interface PrestigeShareInput {
  /** Lifetime prestige count this share celebrates. */
  milestone: number;
  /** Current prestige multiplier, e.g. 2.5 for ×2.5. */
  multiplier: number;
  /** The sharer's profile id (the challenger). */
  challengerId: string;
  /** Optional creator-provided share image (HTTPS). */
  imageUrl?: string;
}

/** Build the `Record<string, string>` share params for a prestige milestone. */
function buildShareParams(input: PrestigeShareInput): Record<string, string> {
  return {
    kit: KIT_SHARE_KEY,
    milestone: String(input.milestone),
    multiplier: String(input.multiplier),
    challengerId: input.challengerId,
  };
}

/** Build the OpenGraph metadata for a prestige milestone share. */
function buildMetadata(input: PrestigeShareInput): {
  title: string;
  description: string;
  imageUrl?: string;
} {
  const meta: { title: string; description: string; imageUrl?: string } = {
    title: `I just hit prestige #${input.milestone}!`,
    description: `Multiplier now ×${input.multiplier}`,
  };
  if (input.imageUrl) meta.imageUrl = input.imageUrl;
  return meta;
}

/**
 * Create and invoke a share link for a prestige milestone. Returns the share
 * URL, or `null` if sharing failed (best-effort — dismiss the UI silently).
 */
export async function sharePrestigeMilestone(
  input: PrestigeShareInput,
): Promise<string | null> {
  try {
    const { shareUrl } = await RundotGameAPI.social.shareLinkAsync({
      shareParams: buildShareParams(input),
      metadata: buildMetadata(input),
    });
    return shareUrl;
  } catch (err) {
    console.warn('[kit/sdk] sharing:shareLink:', err);
    return null;
  }
}

/** A QR code for in-person sharing: the data-URL image plus its share URL. */
export interface KitQRCode {
  qrCode: string;
  shareUrl: string;
}

/**
 * Generate a QR code for a prestige milestone (in-person / kiosk sharing).
 * Returns `null` on failure (best-effort). Default-off — the caller decides
 * whether to render it.
 */
export async function createPrestigeQRCode(
  input: PrestigeShareInput,
): Promise<KitQRCode | null> {
  try {
    const { qrCode, shareUrl } = await RundotGameAPI.social.createQRCodeAsync({
      shareParams: buildShareParams(input),
      metadata: buildMetadata(input),
      qrOptions: { size: 512, margin: 4, format: 'png' },
    });
    return { qrCode, shareUrl };
  } catch (err) {
    console.warn('[kit/sdk] sharing:createQRCode:', err);
    return null;
  }
}
