export const FORCE = { weight: '#01304c', upthrust: '#f27b1f' } as const;

/** An arrow whose length is the size of a force. */
export function ForceArrow({ x, y, length, up, colour, wide = 5 }: { x: number; y: number; length: number; up?: boolean; colour: string; wide?: number }) {
  if (length < 3) return null;
  const way = up ? -1 : 1;
  const head = wide * 2.1;
  const end = y + way * length;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={end - way * head} stroke={colour} strokeWidth={wide} />
      <path d={`M${x} ${end} l${-head} ${-way * head * 1.25} h${head * 2} z`} fill={colour} />
    </g>
  );
}
