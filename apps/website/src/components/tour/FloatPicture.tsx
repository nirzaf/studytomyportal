import { useId } from 'react';
import type { FloatPicture as Picture } from '@/content/tour/floating';
import { floatingDepth, saltWaterDensity, shareUnder } from '@/lib/tour/buoyancy';

const SURFACE = 74;
const FLOOR = 196;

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

interface ThingProps { shape: Picture['shape']; density: number; x: number; liquid: number }

function place({ shape, density, liquid }: ThingProps) {
  const height = shape === 'hull' ? 68 : shape === 'block' ? 58 : 46;
  const width = shape === 'hull' ? 150 : 58;
  const form = { height, shape: shape === 'egg' || shape === 'stone' ? ('round' as const) : ('box' as const) };
  const floats = density < liquid;
  const depth = floats ? floatingDepth({ id: '', name: '', density, width, ...form }, liquid) : FLOOR - SURFACE;
  const top = SURFACE + depth - height;
  // On the bottom, the water still pushes up, but not as hard as the weight pulls down.
  return { height, width, top, middle: top + height / 2, share: floats ? 1 : shareUnder(depth, form) * (liquid / density) };
}

function Arrows({ both, ...thing }: ThingProps & { both: boolean }) {
  const { middle, share } = place(thing);
  const length = Math.min(66, 24 + thing.density * 28);
  const apart = thing.shape === 'hull' ? 34 : 10;
  return (
    <g>
      {both && <ForceArrow x={thing.x - apart} y={middle} length={length} colour={FORCE.weight} />}
      <ForceArrow x={thing.x + apart} y={middle} length={length * share} up colour={FORCE.upthrust} />
    </g>
  );
}

function Thing(thing: ThingProps) {
  const { shape, density, x } = thing;
  const { height, width, top, middle } = place(thing);
  return (
    <g>
      {shape === 'block' && <rect x={x - width / 2} y={top} width={width} height={height} rx={5} fill={density < 0.4 ? '#c99461' : density < 0.8 ? '#a8683a' : density < 1 ? '#e8f4fa' : '#7d8790'} stroke="#01304c" strokeOpacity={0.25} />}
      {shape === 'egg' && <path d={`M${x - 27} ${middle} C${x - 27} ${top + 2} ${x + 6} ${top} ${x + 18} ${top + 9} C${x + 32} ${top + 20} ${x + 30} ${middle + 12} ${x + 16} ${top + height - 5} C${x - 2} ${top + height + 3} ${x - 27} ${top + height} ${x - 27} ${middle} Z`} fill="#f3d9bd" stroke="#01304c" strokeOpacity={0.2} />}
      {shape === 'stone' && <path d={`M${x - 29} ${top + height} l4 -26 l17 -17 l21 -2 l16 17 l3 28 z`} fill="#7d8790" stroke="#01304c" strokeOpacity={0.25} strokeLinejoin="round" />}
      {shape === 'hull' && (
        <g>
          <path d={`M${x - 75} ${top} H${x + 75} L${x + 54} ${top + height} H${x - 54} Z`} fill="#fff" />
          <path d={`M${x - 75} ${top} L${x - 54} ${top + height} H${x + 54} L${x + 75} ${top}`} fill="none" stroke="#53636e" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
          <path d={`M${x - 20} ${top - 2} v-26 h40 v26 z`} fill="#d52927" />
          <text x={x} y={top + 26} textAnchor="middle" fontSize={16} fontWeight={600} fill="#47616f">air</text>
        </g>
      )}
    </g>
  );
}

/** One or two objects in a tank, each at the depth its density gives it. */
export default function FloatPicture({ picture }: { picture: Picture }) {
  const id = useId();
  const liquid = saltWaterDensity(picture.salt);
  const { beside } = picture;
  const things: ThingProps[] = [{ shape: picture.shape, density: picture.object, x: beside ? 112 : 180, liquid }];
  if (beside) things.push({ shape: beside.shape, density: beside.object, x: 248, liquid });
  return (
    <figure>
      <svg viewBox="0 0 360 212" className="block h-auto w-full" role="img" aria-label={picture.caption}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9d6e8" />
            <stop offset="1" stopColor="#5ba6c8" />
          </linearGradient>
        </defs>
        <path d={`M18 ${SURFACE} H342 V${FLOOR} a10 10 0 0 1 -10 10 H28 a10 10 0 0 1 -10 -10 Z`} fill={`url(#${id})`} />
        {picture.salt > 0 && [40, 92, 128, 244, 286, 322].map((x, i) => <circle key={x} cx={x} cy={110 + ((i * 37) % 76)} r={2.2} fill="#fff" opacity={0.8} />)}
        {things.map((thing) => <Thing key={thing.x} {...thing} />)}
        {/* The water is drawn again over whatever is in it, so the part below the surface looks wet. */}
        <path d={`M18 ${SURFACE} H342 V${FLOOR} a10 10 0 0 1 -10 10 H28 a10 10 0 0 1 -10 -10 Z`} fill="#2f86ad" opacity={0.14} />
        <path d={`M18 ${SURFACE} H342`} stroke="#fff" strokeWidth={2.5} opacity={0.85} />
        {picture.arrows !== 'none' && things.map((thing) => <Arrows key={thing.x} {...thing} both={picture.arrows === 'both'} />)}
        <path d={`M18 34 V${FLOOR} a10 10 0 0 0 10 10 H332 a10 10 0 0 0 10 -10 V34`} fill="none" stroke="#01304c" strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" />
      </svg>
      <figcaption className="mt-1 text-sm text-navy-soft">
        {picture.caption}
        {picture.arrows !== 'none' && (
          <span className="mt-0.5 flex flex-wrap gap-x-4">
            {picture.arrows === 'both' && <span><span aria-hidden="true" className="font-bold text-navy">↓</span> Weight</span>}
            <span><span aria-hidden="true" className="font-bold text-[#b9520a]">↑</span> Upthrust</span>
          </span>
        )}
      </figcaption>
    </figure>
  );
}
