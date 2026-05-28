/**
 * PrestigeCutscene — the required first-prestige narrative beat (docs/idle-design
 * rule 5). A numeric reset feels punitive; a story-card reset is a milestone.
 *
 * The kit ships a Generic Mentor default so the clone-to-playable target is
 * reachable; creators override `storyCard` per theme. After the first prestige
 * this is replaced by a short confirm dialog (the beat plays once).
 */
import { tokens } from '../ui/tokens';

export interface StoryCard {
  character: string;
  title: string;
  body: string;
}

/** Kit default — creators override with their theme's call-to-adventure. */
export const DEFAULT_STORY_CARD: StoryCard = {
  character: '🧑‍🏫',
  title: 'A New Beginning',
  body:
    "You've taken this venture as far as it can go. But every master started over once — " +
    'wiser, faster, unstoppable. Reset now and the climb ahead will be a fraction of the one behind you.',
};

interface PrestigeCutsceneProps {
  storyCard: StoryCard;
  earned: number;
  isFirst: boolean;
  onContinue: () => void;
  onCancel: () => void;
}

export function PrestigeCutscene({
  storyCard,
  earned,
  isFirst,
  onContinue,
  onCancel,
}: PrestigeCutsceneProps) {
  return (
    <div
      role="dialog"
      aria-label="Prestige"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
        padding: 24,
        background: 'rgba(8,10,14,0.94)',
        color: tokens.colorText,
        textAlign: 'center',
      }}
    >
      {isFirst ? (
        <>
          <div style={{ fontSize: 64 }}>{storyCard.character}</div>
          <h2 style={{ margin: 0, color: tokens.colorPrestige }}>{storyCard.title}</h2>
          <p style={{ maxWidth: 420, lineHeight: 1.5, color: tokens.colorTextDim }}>{storyCard.body}</p>
        </>
      ) : (
        <h2 style={{ margin: 0, color: tokens.colorPrestige }}>Prestige?</h2>
      )}

      <p style={{ color: tokens.colorPrestige, fontWeight: 700, fontSize: 18 }}>
        +{earned} prestige
      </p>

      <div style={{ display: 'flex', gap: 12 }}>
        <button
          onClick={onCancel}
          style={{
            padding: '10px 20px',
            borderRadius: tokens.radiusSm,
            border: `1px solid ${tokens.colorDisabled}`,
            background: 'transparent',
            color: tokens.colorTextDim,
            cursor: 'pointer',
          }}
        >
          Not yet
        </button>
        <button
          onClick={onContinue}
          style={{
            padding: '10px 24px',
            borderRadius: tokens.radiusSm,
            border: 'none',
            background: tokens.colorPrestige,
            color: '#1b1330',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {isFirst ? 'Begin again' : 'Prestige'}
        </button>
      </div>
    </div>
  );
}
