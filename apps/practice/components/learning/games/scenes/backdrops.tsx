import { useId, type ReactNode } from 'react';
import { list } from '../scene-kit';

/*
 * Scenery behind the learning model. Everything here is tone on tone, has no
 * text and never shows things a learner might count, measure or read as data.
 */

type Pair = readonly [top: string, bottom: string];

interface Land {
  sky: Pair;
  /** Far and near hills. */
  hills: Pair;
  ground: Pair;
  /** What stands along the skyline. */
  line: 'trees' | 'pines' | 'peaks' | 'tents' | 'reeds' | 'none';
  flowers?: readonly string[];
}

const LANDS = {
  meadow: {
    sky: ['#bfe4f7', '#f3fbf4'],
    hills: ['#c3e0bf', '#a3cf95'],
    ground: ['#a2d483', '#7dbb62'],
    line: 'trees',
    flowers: ['#f7a8a0', '#ffd86b', '#fff'],
  },
  orchard: {
    sky: ['#c9e9f8', '#fdf7e3'],
    hills: ['#cfe3bd', '#b2d59d'],
    ground: ['#c3e3a9', '#a3d088'],
    line: 'none',
  },
  woodland: {
    sky: ['#d3edd8', '#f4faea'],
    hills: ['#b4d6b3', '#8fc08f'],
    ground: ['#a5cd88', '#7fb068'],
    line: 'pines',
    flowers: ['#d9c3f0', '#fff'],
  },
  camp: {
    sky: ['#b8def3', '#fdf1dd'],
    hills: ['#c5d3e2', '#a9c7a6'],
    ground: ['#c2dda5', '#9cc484'],
    line: 'peaks',
  },
  festival: {
    sky: ['#bfe6f9', '#fdf6e6'],
    hills: ['#c6e2c7', '#a9d39c'],
    ground: ['#acd98f', '#88c26d'],
    line: 'tents',
    flowers: ['#ffd86b', '#fff'],
  },
  river: {
    sky: ['#c4e7f5', '#f0faf3'],
    hills: ['#bcdcc6', '#9dcaa4'],
    ground: ['#9fcf84', '#79b161'],
    line: 'reeds',
  },
  dry: {
    sky: ['#fbe0a8', '#fff5dc'],
    hills: ['#f1d49c', '#e5bd7c'],
    ground: ['#e3b46c', '#c99549'],
    line: 'none',
  },
  winter: {
    sky: ['#c8dfee', '#f7fbfd'],
    hills: ['#dbe8ef', '#c3d8d2'],
    ground: ['#bfdaaf', '#9dc48c'],
    line: 'pines',
  },
} satisfies Record<string, Land>;

/** The leafy top of a tree: rounded clumps, lit from the upper left. */
export function Crown({
  x,
  y,
  r,
  leaf = '#4f9a55',
}: {
  x: number;
  y: number;
  r: number;
  leaf?: string;
}) {
  const clump = (
    clumps: readonly (readonly [number, number, number])[],
    fill: string,
    opacity: number,
  ) => (
    <g fill={fill} opacity={opacity}>
      {clumps.map(([cx, cy, size], i) => (
        <circle key={i} cx={cx} cy={cy} r={size} />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      {clump(
        [
          [-17, 6, 13],
          [17, 6, 13],
          [-11, -10, 14],
          [11, -10, 14],
          [0, 12, 15],
          [0, -4, 18],
        ],
        leaf,
        1,
      )}
      {clump(
        [
          [-15, 13, 7],
          [2, 19, 8],
          [18, 12, 7],
        ],
        '#173f2a',
        0.22,
      )}
      {clump(
        [
          [-12, -13, 9],
          [6, -15, 8],
          [-18, 1, 6],
        ],
        '#dff3a6',
        0.3,
      )}
      <path
        d="M-6 2q3-5 7-3M7 7q4-4 8-1M-17 10q3-4 7-2M12 -7q3-4 7-2M-2 -13q3-4 7-2"
        fill="none"
        stroke="#173f2a"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity=".35"
      />
    </g>
  );
}

/** Grass blades and small flowers, kept to the edges of the ground. */
function Tufts({
  top,
  color,
  flowers = [],
}: {
  top: number;
  color: string;
  flowers?: readonly string[];
}) {
  const depth = 260 - top;
  return (
    <g>
      {list(14).map((i) => {
        const x = 10 + ((i * 173) % 462);
        const y = top + 10 + ((i * 29) % Math.max(8, depth - 12));
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path
              d="M0 0q-1-5-5-7M0 0V-9M0 0q1-5 5-7"
              fill="none"
              stroke={color}
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity=".55"
            />
            {flowers.length > 0 && i % 3 === 0 && (
              <circle
                cx="6"
                cy="-1"
                r="2.4"
                fill={flowers[(i / 3) % flowers.length]}
                opacity=".9"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

function Skyline({
  kind,
  y,
  tone,
}: {
  kind: Land['line'];
  y: number;
  tone: Pair;
}) {
  if (kind === 'trees')
    return (
      <g opacity=".85">
        {[22, 58, 128, 304, 372, 408, 462].map((x, i) => (
          <g key={x} transform={`translate(${x} ${y - 4 - (i % 3) * 3})`}>
            <path d="M-2 0h4v11h-4z" fill="#a98f6a" />
            <circle cy="-8" r={11 + (i % 3) * 3} fill={tone[1]} />
            <circle
              cx="-4"
              cy="-12"
              r={6 + (i % 3)}
              fill="#fff"
              opacity=".18"
            />
          </g>
        ))}
      </g>
    );
  if (kind === 'pines')
    return (
      <g opacity=".8">
        {[14, 44, 92, 150, 316, 360, 398, 452].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x} ${y + 4}) scale(${1 + (i % 3) * 0.22})`}
            d="M0-46l11 18h-6l9 14h-7l9 14h-32l9-14h-7l9-14h-6z"
            fill={tone[i % 2]}
          />
        ))}
      </g>
    );
  if (kind === 'peaks')
    return (
      <g>
        <path
          d={`M-10 ${y}L70 ${y - 78}L118 ${y - 34}L166 ${y - 92}L262 ${y}z`}
          fill={tone[0]}
        />
        <path
          d={`M230 ${y}L322 ${y - 70}L362 ${y - 40}L414 ${y - 84}L494 ${y}z`}
          fill={tone[0]}
        />
        <path
          d={`M166 ${y - 92}l-18 22 10-4 8 8 9-9 10 5zM414 ${y - 84}l-17 20 9-3 8 7 8-8 9 4z`}
          fill="#fff"
          opacity=".85"
        />
      </g>
    );
  if (kind === 'tents')
    return (
      <g opacity=".7">
        {[34, 96, 330, 392].map((x, i) => (
          <g key={x} transform={`translate(${x} ${y + 3})`}>
            <path
              d="M-24 0V-16L0-34L24-16V0z"
              fill={i % 2 ? '#f7d9c4' : '#f4e3f0'}
            />
            <path d="M-8 0V-22L0-34L8-22V0z" fill="#fff" opacity=".7" />
            <path
              d="M0-34v-9l8 3-8 3"
              fill="#e7a7a0"
              stroke="#c9a79f"
              strokeWidth="1"
            />
          </g>
        ))}
      </g>
    );
  if (kind === 'reeds')
    return (
      <g stroke={tone[1]} strokeWidth="3" strokeLinecap="round" fill="none">
        {[12, 20, 30, 446, 456, 468].map((x, i) => (
          <path
            key={x}
            d={`M${x} ${y + 8}q2-18 ${i % 2 ? 5 : -4}-${34 + (i % 3) * 8}`}
          />
        ))}
      </g>
    );
  return null;
}

export function Outdoor({
  look = 'meadow',
  horizon = 196,
  sun = null,
  clouds = true,
  children,
}: {
  look?: keyof typeof LANDS;
  horizon?: number;
  /** Leave out where the Sun is part of the lesson. */
  sun?: readonly [x: number, y: number] | null;
  clouds?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  const land: Land = LANDS[look];
  const y = horizon;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <stop stopColor={land.sky[0]} />
          <stop offset="1" stopColor={land.sky[1]} />
        </linearGradient>
        <linearGradient id={`${id}g`} x2="0" y2="1">
          <stop stopColor={land.ground[0]} />
          <stop offset="1" stopColor={land.ground[1]} />
        </linearGradient>
        <radialGradient id={`${id}h`}>
          <stop stopColor="#ffdf7d" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffdf7d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}s)`} />
      {sun && (
        <g transform={`translate(${sun[0]} ${sun[1]})`}>
          <circle r="52" fill={`url(#${id}h)`} />
          <circle r="19" fill="#ffc933" />
          <circle cx="-5" cy="-5" r="10" fill="#fff" opacity=".28" />
        </g>
      )}
      {clouds && (
        <g fill="#fff" opacity=".7">
          <path d="M34 62q3-12 16-10q7-14 22-8q13 0 13 11q11 1 10 9H36q-6 0-2-2z" />
          <path
            d="M296 46q2-9 13-8q6-11 18-6q10 0 11 9q8 0 8 7h-48z"
            opacity=".8"
          />
        </g>
      )}
      {land.line === 'peaks' && (
        <Skyline kind="peaks" y={y} tone={land.hills} />
      )}
      <path
        d={`M0 ${y - 20}Q74 ${y - 52} 158 ${y - 22}T322 ${y - 26}T480 ${y - 34}V${y + 6}H0z`}
        fill={land.hills[0]}
      />
      {land.line !== 'peaks' && (
        <Skyline kind={land.line} y={y - 8} tone={land.hills} />
      )}
      <path
        d={`M0 ${y - 4}Q110 ${y - 22} 226 ${y - 6}T480 ${y - 12}V${y + 6}H0z`}
        fill={land.hills[1]}
      />
      <rect y={y} width="480" height={260 - y} fill={`url(#${id}g)`} />
      <path d={`M0 ${y + 1}H480`} stroke="#fff" strokeWidth="2" opacity=".3" />
      <Tufts top={y} color={land.hills[1]} flowers={land.flowers} />
      {children}
    </g>
  );
}

/** Grass seen from above, for things laid out on the ground. */
export function Lawn() {
  const id = useId();
  return (
    <g>
      <defs>
        <radialGradient id={id} cy=".4" r=".8">
          <stop stopColor="#c9ebb6" />
          <stop offset="1" stopColor="#93cb80" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id})`} />
      {list(6).map((i) => (
        <path
          key={i}
          d={`M${i * 96 - 20} 0h48L${i * 96 - 12} 260h-48z`}
          fill="#fff"
          opacity=".09"
        />
      ))}
      <Tufts top={0} color="#5f9f57" flowers={['#fff', '#ffd86b']} />
      <Tufts top={150} color="#5f9f57" />
    </g>
  );
}

interface Interior {
  wall: Pair;
  floor: Pair;
  /** Skirting, shelves and window frames. */
  trim: string;
  pattern:
    'planks' | 'tiles' | 'stripes' | 'bricks' | 'hexes' | 'panes' | 'plain';
  furnish: 'pegboard' | 'shelves' | 'window' | 'arches' | 'none';
}

const ROOMS = {
  workshop: {
    wall: ['#f8efdf', '#efdfc4'],
    floor: ['#cda06c', '#b1814e'],
    trim: '#d9bd92',
    pattern: 'planks',
    furnish: 'pegboard',
  },
  market: {
    wall: ['#fff8ea', '#fbe6c5'],
    floor: ['#c18d55', '#9f6d39'],
    trim: '#ecd0a2',
    pattern: 'planks',
    furnish: 'shelves',
  },
  sewing: {
    wall: ['#fff8ee', '#f9e6da'],
    floor: ['#e2c08f', '#cda36b'],
    trim: '#ecc9b6',
    pattern: 'stripes',
    furnish: 'window',
  },
  post: {
    wall: ['#f8ebd2', '#efd9b4'],
    floor: ['#b17b48', '#915f33'],
    trim: '#dcbc8a',
    pattern: 'planks',
    furnish: 'none',
  },
  library: {
    wall: ['#f8f0df', '#ecdfc4'],
    floor: ['#c19559', '#a1783f'],
    trim: '#d8c096',
    pattern: 'plain',
    furnish: 'arches',
  },
  lab: {
    wall: ['#eef6fa', '#dbe8ef'],
    floor: ['#d7b88b', '#bf9a67'],
    trim: '#bfd1dc',
    pattern: 'tiles',
    furnish: 'shelves',
  },
  clinic: {
    wall: ['#eaf7fb', '#d3ebf3'],
    floor: ['#c9dfe6', '#adcad4'],
    trim: '#b3d3de',
    pattern: 'tiles',
    furnish: 'none',
  },
  kitchen: {
    wall: ['#fbf3e3', '#f3e2c4'],
    floor: ['#c99a66', '#ab7b48'],
    trim: '#e2c79c',
    pattern: 'tiles',
    furnish: 'shelves',
  },
  home: {
    wall: ['#fff6e6', '#fce8cb'],
    floor: ['#e4c795', '#cda972'],
    trim: '#efd3a6',
    pattern: 'stripes',
    furnish: 'window',
  },
  bedroom: {
    wall: ['#f3eefc', '#e2daf4'],
    floor: ['#d3c3e6', '#bba8d4'],
    trim: '#cfc2e6',
    pattern: 'stripes',
    furnish: 'none',
  },
  studio: {
    wall: ['#f1eefa', '#dfdaf0'],
    floor: ['#c5bbe0', '#a99ccb'],
    trim: '#cbc2e4',
    pattern: 'plain',
    furnish: 'arches',
  },
  potion: {
    wall: ['#f6f0fd', '#e5d9f5'],
    floor: ['#d8b67c', '#bd975b'],
    trim: '#d3c1ea',
    pattern: 'bricks',
    furnish: 'none',
  },
  hive: {
    wall: ['#fffaea', '#fdedc0'],
    floor: ['#f3d48a', '#e4b95c'],
    trim: '#f5d894',
    pattern: 'hexes',
    furnish: 'none',
  },
  greenhouse: {
    wall: ['#eaf7f0', '#dcefd9'],
    floor: ['#d2ad7a', '#b88d58'],
    trim: '#b9d8c2',
    pattern: 'panes',
    furnish: 'none',
  },
  drawing: {
    wall: ['#fff7e4', '#fae6c0'],
    floor: ['#e2bf8a', '#c99e63'],
    trim: '#eccf9c',
    pattern: 'plain',
    furnish: 'arches',
  },
} satisfies Record<string, Interior>;

function Surface({
  kind,
  floor,
  trim,
}: {
  kind: Interior['pattern'];
  floor: number;
  trim: string;
}) {
  if (kind === 'planks')
    return (
      <g stroke={trim} strokeWidth="1.5" opacity=".6" fill="none">
        {list(Math.ceil(floor / 26)).map((i) => (
          <path
            key={i}
            d={`M0 ${i * 26}H480M${60 + ((i * 137) % 380)} ${i * 26}v26`}
          />
        ))}
      </g>
    );
  if (kind === 'tiles')
    return (
      <g stroke="#fff" strokeWidth="2" opacity=".6" fill="none">
        {list(Math.ceil(floor / 30)).map((i) => (
          <path key={`h${i}`} d={`M0 ${i * 30}H480`} />
        ))}
        {list(16).map((i) => (
          <path key={`v${i}`} d={`M${i * 32} 0V${floor}`} />
        ))}
      </g>
    );
  if (kind === 'stripes')
    return (
      <g fill="#fff" opacity=".35">
        {list(12).map((i) => (
          <rect key={i} x={i * 42} width="18" height={floor} />
        ))}
      </g>
    );
  if (kind === 'bricks')
    return (
      <g stroke={trim} strokeWidth="1.5" opacity=".55" fill="none">
        {list(Math.ceil(floor / 22)).map((row) => (
          <path
            key={row}
            d={`M0 ${row * 22}H480${list(11)
              .map((i) => `M${i * 46 + (row % 2) * 23} ${row * 22}v22`)
              .join('')}`}
          />
        ))}
      </g>
    );
  if (kind === 'hexes')
    return (
      <g stroke={trim} strokeWidth="2" opacity=".45" fill="none">
        {list(5).map((row) =>
          list(11).map((i) => (
            <path
              key={`${row}-${i}`}
              transform={`translate(${i * 48 + (row % 2) * 24} ${row * 42 + 10})`}
              d="M0-26l22 13v26l-22 13-22-13v-26z"
            />
          )),
        )}
      </g>
    );
  if (kind === 'panes')
    return (
      <g>
        <path
          d={`M0 ${floor}V96q26-40 66-22q44-46 96-6q58-34 108 6q56-34 104 4q44-28 106 10V${floor}z`}
          fill="#b9dfb4"
          opacity=".5"
        />
        <g stroke="#fff" strokeWidth="5" opacity=".85" fill="none">
          {list(6).map((i) => (
            <path key={i} d={`M${i * 96} 0V${floor}`} />
          ))}
          <path d={`M0 62H480M0 ${(floor + 62) / 2}H480`} />
        </g>
        <g stroke="#fff" strokeWidth="7" opacity=".35">
          {list(5).map((i) => (
            <path key={i} d={`M${20 + i * 96} 48l34-34`} />
          ))}
        </g>
      </g>
    );
  return null;
}

function Furnishing({
  kind,
  floor,
  trim,
}: {
  kind: Interior['furnish'];
  floor: number;
  trim: string;
}) {
  if (kind === 'pegboard')
    return (
      <g fill={trim} opacity=".6">
        <path d="M14 22h34v8H36v44h-9V30H14z" />
        <path d="M66 18l8 8-3 12 5 40h-10l-1-38-6-10z" />
        <path d="M438 16h28v7l-10 4v46h-8V27l-10-4z" />
        <path d="M398 18h10v34l5 6v18h-20V58l5-6z" />
      </g>
    );
  if (kind === 'shelves')
    return (
      <g fill={trim} opacity=".5">
        <path d="M0 78h62v6H0zM418 78h62v6h-62z" />
        <path d="M6 78V54q0-6 7-6h6q7 0 7 6v24zM34 78V60h18v18zM426 78V58q0-5 5-5v-9h10v9q5 0 5 5v20zM454 78q-6-22 8-30q14 8 8 30z" />
      </g>
    );
  if (kind === 'window')
    return (
      <g>
        <path d="M10 26q26-26 52 0v66H10z" fill="#d6eef9" opacity=".8" />
        <path d="M10 74q24-16 52-2v20H10z" fill="#c4e2bb" opacity=".8" />
        <path
          d="M10 26q26-26 52 0v66H10zM36 12v80M10 56h52"
          fill="none"
          stroke={trim}
          strokeWidth="4"
        />
        <path d={`M12 96h50l96 ${floor - 96}H76z`} fill="#fff" opacity=".28" />
      </g>
    );
  if (kind === 'arches')
    return (
      <g fill="none" stroke={trim} strokeWidth="5" opacity=".5">
        {list(4).map((i) => (
          <path
            key={i}
            d={`M${i * 122 + 10} ${floor}V62q47-62 94 0v${floor - 62}`}
          />
        ))}
      </g>
    );
  return null;
}

export function Room({
  look = 'workshop',
  floor = 222,
  furnished = true,
  children,
}: {
  look?: keyof typeof ROOMS;
  /** Where the wall meets the floor or bench. 260 shows only wall. */
  floor?: number;
  furnished?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  const room: Interior = ROOMS[look];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x2="0" y2="1">
          <stop stopColor={room.wall[0]} />
          <stop offset="1" stopColor={room.wall[1]} />
        </linearGradient>
        <linearGradient id={`${id}f`} x2="0" y2="1">
          <stop stopColor={room.floor[0]} />
          <stop offset="1" stopColor={room.floor[1]} />
        </linearGradient>
        <radialGradient id={`${id}l`} cx=".5" cy=".2" r=".75">
          <stop stopColor="#fff" stopOpacity=".7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}w)`} />
      <Surface kind={room.pattern} floor={floor} trim={room.trim} />
      {furnished && (
        <Furnishing kind={room.furnish} floor={floor} trim={room.trim} />
      )}
      <rect width="480" height={floor} fill={`url(#${id}l)`} />
      {floor < 260 && (
        <g>
          <rect y={floor - 7} width="480" height="7" fill={room.trim} />
          <rect
            y={floor}
            width="480"
            height={260 - floor}
            fill={`url(#${id}f)`}
          />
          <path
            d={`M0 ${floor + 1}H480`}
            stroke="#fff"
            strokeWidth="2"
            opacity=".35"
          />
          <path
            d={list(9)
              .map((i) => `M${i * 60} ${floor}L${i * 78 - 72} 260`)
              .join('')}
            stroke="#000"
            strokeWidth="1.5"
            opacity=".1"
          />
        </g>
      )}
      {children}
    </g>
  );
}

/** Open water below a sky, with a headland and its lighthouse. */
export function Sea({
  surface = 196,
  sun = null,
  deep = false,
  children,
}: {
  surface?: number;
  sun?: readonly [x: number, y: number] | null;
  /** Shows a sandy sea bed, for scenes that look under the water. */
  deep?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  const y = surface;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <stop stopColor="#bde4f6" />
          <stop offset="1" stopColor="#f2fafb" />
        </linearGradient>
        <linearGradient id={`${id}w`} x2="0" y2="1">
          <stop stopColor="#74bfdf" />
          <stop offset="1" stopColor={deep ? '#3f93bd' : '#58a9cf'} />
        </linearGradient>
        <radialGradient id={`${id}h`}>
          <stop stopColor="#ffdf7d" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffdf7d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}s)`} />
      {sun && (
        <g transform={`translate(${sun[0]} ${sun[1]})`}>
          <circle r="52" fill={`url(#${id}h)`} />
          <circle r="19" fill="#ffc933" />
          <circle cx="-5" cy="-5" r="10" fill="#fff" opacity=".28" />
        </g>
      )}
      {y > 60 && (
        <g>
          <g fill="#fff" opacity=".75">
            <path d="M40 58q3-12 16-10q7-14 22-8q13 0 13 11q11 1 10 9H42q-6 0-2-2z" />
          </g>
          <path
            d={`M-4 ${y + 2}V${y - 30}q34-14 62 2q22 6 34 28z`}
            fill="#b5d3c2"
          />
          <path
            d={`M22 ${y - 32}l4-36h12l4 36z`}
            fill="#fff"
            stroke="#c6d6dc"
            strokeWidth="1.5"
          />
          <path
            d={`M24 ${y - 50}h16l1 8H23zM24 ${y - 68}h16v-8q-8-8-16 0z`}
            fill="#eab5ab"
          />
          <path d={`M388 ${y + 2}q30-26 62-22t40 4v18z`} fill="#c2dbcd" />
        </g>
      )}
      <rect y={y} width="480" height={260 - y} fill={`url(#${id}w)`} />
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <path
          d={`M0 ${y + 2}q15-7 30 0${'t30 0'.repeat(15)}`}
          strokeWidth="3"
          opacity=".7"
        />
        {list(Math.max(0, Math.floor((260 - y) / 22) - 1)).map((i) => (
          <path
            key={i}
            d={`M${30 + ((i * 131) % 260)} ${y + 24 + i * 22}q12-5 24 0t24 0M${280 + ((i * 97) % 130)} ${y + 32 + i * 22}q10-4 20 0t20 0`}
            strokeWidth="2"
            opacity=".35"
          />
        ))}
      </g>
      {deep && (
        <g>
          <path d="M0 240q80-14 170-4t170-2t140 0v26H0z" fill="#e6d096" />
          <path
            d="M24 244q-8-16 2-30M34 244q8-14 0-24M452 242q-8-18 2-34M462 242q8-14 2-24"
            stroke="#5da386"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}
      {children}
    </g>
  );
}

/** A clear night, with hills when there is ground. */
export function Night({
  horizon = 224,
  moon = null,
  children,
}: {
  horizon?: number;
  moon?: readonly [x: number, y: number] | null;
  children?: ReactNode;
}) {
  const id = useId();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <stop stopColor="#0f1838" />
          <stop offset="1" stopColor="#2f3a78" />
        </linearGradient>
        <radialGradient id={`${id}m`}>
          <stop stopColor="#fbeebb" stopOpacity=".55" />
          <stop offset="1" stopColor="#fbeebb" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}s)`} />
      <path
        d="M-20 176Q130 60 300 76T500-20V40Q380 96 270 116T-20 236z"
        fill="#7f86d8"
        opacity=".12"
      />
      {list(44).map((i) => (
        <circle
          key={i}
          cx={9 + ((i * 97) % 466)}
          cy={6 + ((i * 53) % Math.max(40, horizon - 40))}
          r={i % 7 === 0 ? 1.8 : 1}
          fill="#fff3c9"
          opacity={0.35 + (i % 4) * 0.17}
        />
      ))}
      {moon && (
        <g transform={`translate(${moon[0]} ${moon[1]})`}>
          <circle r="44" fill={`url(#${id}m)`} />
          <circle r="18" fill="#f7e8b0" />
          <circle cx="-5" cy="-4" r="4" fill="#e6d392" />
          <circle cx="6" cy="5" r="3" fill="#e6d392" />
        </g>
      )}
      {horizon < 260 && (
        <g>
          <path
            d={`M0 ${horizon - 4}Q90 ${horizon - 34} 190 ${horizon - 6}T380 ${horizon - 10}T480 ${horizon - 16}V260H0z`}
            fill="#263565"
          />
          <path
            d={`M0 ${horizon + 6}Q120 ${horizon - 10} 250 ${horizon + 4}T480 ${horizon}V260H0z`}
            fill="#24443f"
          />
        </g>
      )}
      {children}
    </g>
  );
}
