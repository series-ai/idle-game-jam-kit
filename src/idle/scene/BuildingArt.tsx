/**
 * BuildingArt — renders a generator's building image, falling back to its emoji
 * icon if no `art` is set or the image fails to load. This lets the kit ship
 * with emoji placeholders and "light up" the moment real art lands at the art
 * URL — no code change needed when a creator drops in their own assets.
 */
import { useState } from 'react';
import type { GeneratorDef } from '../game/types';

export function BuildingArt({ def, size }: { def: GeneratorDef; size: number }) {
  const [failed, setFailed] = useState(false);

  if (def.art && !failed) {
    return (
      <img
        src={def.art}
        alt=""
        width={size}
        height={size}
        onError={() => setFailed(true)}
        style={{ objectFit: 'contain', display: 'block' }}
      />
    );
  }
  return (
    <span aria-hidden style={{ fontSize: size * 0.72, lineHeight: 1 }}>
      {def.icon ?? '🏠'}
    </span>
  );
}
