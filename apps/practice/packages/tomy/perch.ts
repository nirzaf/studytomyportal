/**
 * Where Tomy can stand to point something out: beside the target, with his
 * speech bubble next to him, covering no control and no line of text.
 * Framework-free; the host measures the page and passes plain boxes.
 */

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface PerchRequest {
  /** The thing to point at. */
  readonly target: Box;
  /** Tomy's square, in pixels. */
  readonly size: number;
  /** Bubble sizes to try, roomiest first. */
  readonly bubbles: readonly { width: number; height: number }[];
  /** Controls, text lines and anything else that must stay uncovered. */
  readonly obstacles: readonly Box[];
  /** Pictures he may stand in front of, though a clear spot is better. */
  readonly soft?: readonly Box[];
  readonly view: { width: number; height: number };
  /** Space kept clear at the top, such as a sticky header. */
  readonly top?: number;
  /** Space kept clear at every edge of the screen. */
  readonly edge?: number;
  /** Furthest Tomy may stand from the target, edge to edge. */
  readonly reach?: number;
}

export interface Perch {
  /** Tomy's square, in viewport pixels. */
  readonly left: number;
  readonly top: number;
  /** Which way he faces to point. */
  readonly dir: -1 | 1;
  /** The bubble, relative to Tomy's square. */
  readonly bubble: {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
  };
}

/** The drawn figure is round, so the corners of his square may overlap. */
const INSET = { x: 0.13, top: 0.08, bottom: 0.03 };
const GAP = 8;

function overlaps(a: Box, b: Box, margin = 0) {
  return (
    a.left < b.left + b.width + margin &&
    a.left + a.width + margin > b.left &&
    a.top < b.top + b.height + margin &&
    a.top + a.height + margin > b.top
  );
}

function overlapArea(a: Box, b: Box) {
  const w =
    Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
  const h =
    Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
}

function gapBetween(a: Box, b: Box) {
  const dx = Math.max(
    0,
    b.left - (a.left + a.width),
    a.left - (b.left + b.width),
  );
  const dy = Math.max(
    0,
    b.top - (a.top + a.height),
    a.top - (b.top + b.height),
  );
  return Math.hypot(dx, dy);
}

export function bodyBox(left: number, top: number, size: number): Box {
  return {
    left: left + size * INSET.x,
    top: top + size * INSET.top,
    width: size * (1 - 2 * INSET.x),
    height: size * (1 - INSET.top - INSET.bottom),
  };
}

/** The closest clear perch, or null when none is near enough. */
export function findPerch({
  target,
  size,
  bubbles,
  obstacles,
  soft = [],
  view,
  top: reserved = 0,
  edge = 8,
  reach = 140,
}: PerchRequest): Perch | null {
  const inX = size * INSET.x,
    inTop = size * INSET.top,
    inBottom = size * INSET.bottom;
  const right = target.left + target.width,
    bottom = target.top + target.height;
  const middleX = target.left + target.width / 2,
    middleY = target.top + target.height / 2;
  const xs = new Set<number>();
  const ys = new Set<number>();
  for (const away of [0, 36, 90, 160]) {
    xs.add(target.left - GAP - away - (size - inX));
    xs.add(right + GAP + away - inX);
    ys.add(target.top - GAP - away - (size - inBottom));
    ys.add(bottom + GAP + away - inTop);
  }
  for (const along of [middleX - size / 2, target.left, right - size])
    xs.add(along);
  for (const along of [middleY - size / 2, target.top, bottom - size])
    ys.add(along);

  const inside = (box: Box) =>
    box.left >= edge &&
    box.top >= Math.max(edge, reserved) &&
    box.left + box.width <= view.width - edge &&
    box.top + box.height <= view.height - edge;
  const covered = (box: Box) =>
    soft.reduce((sum, picture) => sum + overlapArea(box, picture), 0);
  /** Hides too much of some picture: a corner of a big one is fine. */
  const hides = (box: Box, share: number) =>
    soft.some(
      (picture) =>
        overlapArea(box, picture) > picture.width * picture.height * share,
    );
  const clear = (box: Box, margin: number) =>
    !overlaps(box, target, margin) &&
    !obstacles.some((obstacle) => overlaps(box, obstacle, margin));

  let best: (Perch & { score: number }) | null = null;
  for (const x of xs)
    for (const y of ys) {
      const square = { left: x, top: y, width: size, height: size };
      if (!inside(square)) continue;
      const body = bodyBox(x, y, size);
      const distance = gapBetween(body, target);
      if (distance > reach || !clear(body, 4)) continue;
      const centre = { x: x + size / 2, y: y + size / 2 };
      const dir: -1 | 1 = middleX < centre.x ? -1 : 1;
      // He points sideways, so standing level with the target reads best.
      const level =
        body.top < bottom && body.top + body.height > target.top ? 0 : 40;
      // From above or below, only close up, or the point is ambiguous.
      if (level && distance > 30) continue;
      const behind = covered(body);
      // Standing in front of a picture is fine; hiding much of one isn't.
      if (hides(body, 0.35)) continue;
      for (const [rank, shape] of bubbles.entries()) {
        const { width, height } = shape;
        const options = [
          // Above his head: over the middle, or leaning out to either side.
          { left: (size - width) / 2, top: -height - 4 },
          { left: size * 0.2, top: -height - 4 },
          { left: size * 0.8 - width, top: -height - 4 },
          // Beside him, away from the target first.
          { left: dir < 0 ? size + 4 : -width - 4, top: (size - height) / 2 },
          {
            left: dir < 0 ? size + 4 : -width - 4,
            top: size * 0.1 - height / 3,
          },
          { left: dir < 0 ? -width - 4 : size + 4, top: (size - height) / 2 },
          // Below his feet.
          { left: (size - width) / 2, top: size + 4 },
        ];
        for (const [place, offset] of options.entries()) {
          const bubble = {
            left: x + offset.left,
            top: y + offset.top,
            width,
            height,
          };
          if (!inside(bubble) || overlaps(bubble, body, 2)) continue;
          if (!clear(bubble, 6)) continue;
          if (hides(bubble, 0.1)) continue;
          const hidden = covered(bubble);
          // Prefer close perches, roomy bubbles and a bubble that isn't
          // between Tomy and what he points at.
          const blocking = gapBetween(bubble, target) < distance ? 60 : 0;
          const score =
            distance +
            rank * 45 +
            place * 6 +
            blocking +
            level +
            behind / 600 +
            hidden / 120;
          if (!best || score < best.score)
            best = {
              left: Math.round(x),
              top: Math.round(y),
              dir,
              bubble: {
                left: Math.round(offset.left),
                top: Math.round(offset.top),
                width,
                height,
              },
              score,
            };
        }
      }
    }
  if (!best) return null;
  const { left, top, dir, bubble } = best;
  return { left, top, dir, bubble };
}
