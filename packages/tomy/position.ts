/** Fractions of the space Tomy can travel, so phone rotation keeps him in reach. */
export interface Position {
  x: number;
  y: number;
}

export interface Viewport {
  width: number;
  height: number;
  size: number;
}

const edge = 12;
const gap = 10;
const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));

export function readPosition(raw: string | null): Position | null {
  if (!raw) return null;
  try {
    const { x, y } = JSON.parse(raw);
    if (Number.isFinite(x) && Number.isFinite(y))
      return { x: clamp(x, 1), y: clamp(y, 1) };
  } catch {
    // Ignore corrupted tab storage.
  }
  return null;
}

export function relativePosition(
  left: number,
  top: number,
  view: Viewport,
): Position {
  return {
    x: clamp((left - edge) / Math.max(1, view.width - view.size - 2 * edge), 1),
    y: clamp((top - edge) / Math.max(1, view.height - view.size - 2 * edge), 1),
  };
}

export const bubbleWidth = (width: number) => Math.min(352, width - 2 * edge);

/** Put the bubble on the roomier side, keeping the avatar itself stationary. */
export function placement(
  position: Position,
  { width, height, size }: Viewport,
  limit = 320,
) {
  const left = edge + position.x * Math.max(0, width - size - 2 * edge);
  const top = edge + position.y * Math.max(0, height - size - 2 * edge);
  const bubbleWidth = Math.min(limit, width - 2 * edge);
  const tall = limit === 320 ? 320 : 440;
  const above = top - edge - gap;
  const below = height - edge - top - size - gap;
  const right = width - left - size - edge - gap;
  const roomLeft = left - edge - gap;
  const dock = { left, top, right: 'auto', bottom: 'auto', transition: 'none' };
  if (
    Math.max(above, below) < 300 &&
    Math.max(right, roomLeft) >= bubbleWidth
  ) {
    return {
      dock,
      bubble: {
        left: right >= roomLeft ? size + gap : -bubbleWidth - gap,
        top:
          edge +
          clamp(top + size / 2 - tall / 2 - edge, height - tall - 2 * edge) -
          top,
        bottom: 'auto',
        maxHeight: Math.min(tall, height - 2 * edge),
      },
    };
  }
  return {
    dock,
    bubble: {
      left:
        edge +
        clamp(
          left + size / 2 - bubbleWidth / 2 - edge,
          width - 2 * edge - bubbleWidth,
        ) -
        left,
      top: below > above ? size + gap : 'auto',
      bottom: below > above ? 'auto' : size + gap,
      maxHeight: Math.max(above, below),
    },
  };
}
