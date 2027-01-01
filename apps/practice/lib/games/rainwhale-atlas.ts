import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spoken, spokenList } from './words';

/**
 * Grade 9 Mathematics (Sri Lanka), Part II, Chapter 14: loci and
 * constructions. Every sheet of the atlas is an 11 by 11 array of landing
 * pegs. Both coordinates run from 0 to 10, the origin is at the lower left,
 * east increases x and north increases y.
 */

export type Point = readonly [number, number];

/** A complete path drawn across the sheet. Lines run on past the paper. */
export type Trail =
  | { readonly kind: 'circle'; readonly at: Point; readonly r: number }
  | { readonly kind: 'v'; readonly x: number }
  | { readonly kind: 'h'; readonly y: number }
  | { readonly kind: 'diag'; readonly at: Point; readonly slope: 1 | -1 };

export const BELL: Point = [5, 5];
export const REED: Point = [3, 5];
/** The Brook flows east along row five; the Canal runs north up column five. */
export const BROOK = 5;
export const CANAL = 5;
export const SIZE = 10;

export type HookId = 'bell' | 'reed' | 'brook' | 'canal';
export const HOOKS: readonly HookId[] = ['bell', 'reed', 'brook', 'canal'];
export const HOOK_LABELS: Readonly<Record<HookId, string>> = {
  bell: 'Bell (5, 5)',
  reed: 'Reed (3, 5)',
  brook: 'Brook (y = 5)',
  canal: 'Canal (x = 5)',
};
const HOOK_NAMES: Readonly<Record<HookId, string>> = {
  bell: 'the Bell',
  reed: 'the Reed',
  brook: 'the Brook',
  canal: 'the Canal',
};

export type CreaseId = 'upright' | 'level' | 'rising' | 'falling' | 'cross';
export const CREASES: readonly CreaseId[] = [
  'upright',
  'level',
  'rising',
  'falling',
  'cross',
];
export const CREASE_LABELS: Readonly<Record<CreaseId, string>> = {
  upright: 'Upright (x = k)',
  level: 'Level (y = k)',
  rising: 'Rising through (k, 5)',
  falling: 'Falling through (k, 5)',
  cross: 'Cross: both diagonals through (k, 5)',
};

/** The complete trail a kite leaves for a hook and a reach. */
export function sweepTrails(hook: HookId, reach: number): Trail[] {
  if (hook === 'bell') return [{ kind: 'circle', at: BELL, r: reach }];
  if (hook === 'reed') return [{ kind: 'circle', at: REED, r: reach }];
  if (hook === 'brook')
    return [
      { kind: 'h', y: BROOK - reach },
      { kind: 'h', y: BROOK + reach },
    ];
  return [
    { kind: 'v', x: CANAL - reach },
    { kind: 'v', x: CANAL + reach },
  ];
}

/** The crease or creases a fold makes. */
export function creaseTrails(crease: CreaseId, k: number): Trail[] {
  if (crease === 'upright') return [{ kind: 'v', x: k }];
  if (crease === 'level') return [{ kind: 'h', y: k }];
  const rising: Trail = { kind: 'diag', at: [k, 5], slope: 1 };
  const falling: Trail = { kind: 'diag', at: [k, 5], slope: -1 };
  if (crease === 'rising') return [rising];
  if (crease === 'falling') return [falling];
  return [rising, falling];
}

/** True when a peg lies exactly on a trail, using whole-number arithmetic. */
export function onTrail(trail: Trail, [x, y]: Point): boolean {
  if (trail.kind === 'circle')
    return (x - trail.at[0]) ** 2 + (y - trail.at[1]) ** 2 === trail.r ** 2;
  if (trail.kind === 'v') return x === trail.x;
  if (trail.kind === 'h') return y === trail.y;
  return y - trail.at[1] === trail.slope * (x - trail.at[0]);
}

export const onAny = (trails: readonly Trail[], point: Point) =>
  trails.some((trail) => onTrail(trail, point));

/** Where a mark lands when the sheet is folded along a straight crease. */
export function reflect(trail: Trail, [x, y]: Point): Point {
  if (trail.kind === 'v') return [2 * trail.x - x, y];
  if (trail.kind === 'h') return [x, 2 * trail.y - y];
  if (trail.kind === 'diag') {
    const [px, py] = trail.at;
    return trail.slope === 1
      ? [px + (y - py), py + (x - px)]
      : [px - (y - py), py - (x - px)];
  }
  return [x, y];
}

export interface Mark {
  readonly name: string;
  readonly kind: 'tower' | 'chimney';
  readonly at: Point;
}

export interface Sheet {
  readonly id: string;
  readonly name: string;
  readonly label: string;
  readonly trails: readonly Trail[];
}

export type Side = {
  readonly axis: 'x' | 'y';
  readonly sign: 1 | -1;
  readonly words: string;
};

export type Feature = 'bell' | 'reed' | 'brook' | 'canal';

type Special = (setup: Setup) => string | undefined;

export type AtlasData =
  | {
      readonly mode: 'sweep';
      readonly hook: HookId;
      readonly reach: number;
      /** A line of pegs the pupil must sample on. */
      readonly window?: { readonly axis: 'x' | 'y'; readonly value: number };
      /** The pin must lie strictly west and strictly north of the Bell. */
      readonly northwest?: boolean;
      readonly special: Special;
    }
  | {
      readonly mode: 'fold';
      readonly marks: readonly Mark[];
      readonly thread: boolean;
      /** Streams whose equal-distance points the fold must find. */
      readonly streams: readonly Trail[];
      readonly crease: CreaseId;
      readonly k: number;
      readonly special: Special;
    }
  | {
      readonly mode: 'locate';
      readonly sheets: readonly Sheet[];
      readonly need: readonly [string, string];
      readonly side: Side;
      readonly marks: readonly Mark[];
      readonly features: readonly Feature[];
      readonly special: Special;
    };

export const pinOf = (setup: Setup): Point => [
  Number(setup.x),
  Number(setup.y),
];
const at = (setup: Setup, x: number, y: number) =>
  Number(setup.x) === x && Number(setup.y) === y;
const sheetPair = (setup: Setup) => [String(setup.one), String(setup.two)];
const has = (setup: Setup, id: string) => sheetPair(setup).includes(id);

const circle = (r: number): Trail => ({ kind: 'circle', at: BELL, r });
const v = (x: number): Trail => ({ kind: 'v', x });
const h = (y: number): Trail => ({ kind: 'h', y });
const sheet = (
  id: string,
  name: string,
  label: string,
  ...trails: Trail[]
): Sheet => ({ id, name, label, trails });

const NORTH: Side = { axis: 'y', sign: 1, words: 'north' };
const SOUTH: Side = { axis: 'y', sign: -1, words: 'south' };
const EAST: Side = { axis: 'x', sign: 1, words: 'east' };

const ID = 'rainwhale-atlas';
export const DATA: Readonly<Record<string, AtlasData>> = {
  [`${ID}-l1`]: {
    mode: 'sweep',
    hook: 'bell',
    reach: 2,
    special: (s) => (at(s, 5, 5) ? 'rainwhale-l1-centre' : undefined),
  },
  [`${ID}-l2`]: {
    mode: 'fold',
    marks: [
      { name: 'West tower', kind: 'tower', at: [2, 3] },
      { name: 'East tower', kind: 'tower', at: [8, 3] },
    ],
    thread: true,
    streams: [],
    crease: 'upright',
    k: 5,
    special: (s) =>
      s.crease === 'level' && s.k === 3 ? 'rainwhale-l2-level' : undefined,
  },
  [`${ID}-l3`]: {
    mode: 'sweep',
    hook: 'brook',
    reach: 2,
    window: { axis: 'x', value: 8 },
    special: (s) => (s.hook === 'bell' ? 'rainwhale-l3-bell' : undefined),
  },
  [`${ID}-l4`]: {
    mode: 'fold',
    marks: [
      { name: 'Lower chimney', kind: 'chimney', at: [8, 1] },
      { name: 'Upper chimney', kind: 'chimney', at: [8, 7] },
    ],
    thread: false,
    streams: [],
    crease: 'level',
    k: 4,
    special: (s) =>
      s.crease === 'level' && s.k === 3 ? 'rainwhale-l4-three' : undefined,
  },
  [`${ID}-l5`]: {
    mode: 'locate',
    sheets: [
      sheet(
        'ring',
        'Ring',
        'Ring: circle, radius 3, round the Bell',
        circle(3),
      ),
      sheet('twins', 'Twins', 'Twins: the line x = 5', v(5)),
      sheet('bridge', 'Bridge', 'Bridge: the line y = 2', h(2)),
      sheet('banks', 'Banks', 'Banks: the lines y = 2 and y = 8', h(2), h(8)),
    ],
    need: ['ring', 'twins'],
    side: NORTH,
    marks: [
      { name: 'West tower', kind: 'tower', at: [2, 2] },
      { name: 'East tower', kind: 'tower', at: [8, 2] },
    ],
    features: ['bell'],
    special: (s) => (has(s, 'banks') ? 'rainwhale-l5-banks' : undefined),
  },
  [`${ID}-l6`]: {
    mode: 'sweep',
    hook: 'bell',
    reach: 5,
    northwest: true,
    special: (s) => (at(s, 5, 10) ? 'rainwhale-l6-north' : undefined),
  },
  [`${ID}-l7`]: {
    mode: 'fold',
    marks: [],
    thread: false,
    streams: [h(5), v(4)],
    crease: 'cross',
    k: 4,
    special: (s) =>
      (s.crease === 'rising' || s.crease === 'falling') && s.k === 4
        ? 'rainwhale-l7-single'
        : undefined,
  },
  [`${ID}-l8`]: {
    mode: 'locate',
    sheets: [
      sheet(
        'halo',
        'Halo',
        'Halo: circle, radius 5, round the Bell',
        circle(5),
      ),
      sheet('shore', 'Shore', 'Shore: the lines y = 2 and y = 8', h(2), h(8)),
      sheet('locks', 'Locks', 'Locks: the lines x = 2 and x = 8', v(2), v(8)),
      sheet(
        'crown',
        'Crown',
        'Crown: circle, radius 3, round the Bell',
        circle(3),
      ),
    ],
    need: ['halo', 'shore'],
    side: NORTH,
    marks: [],
    features: ['bell', 'brook'],
    special: (s) => {
      if (has(s, 'locks')) return 'rainwhale-l8-locks';
      const pair = sheetPair(s).sort().join();
      if (pair === 'halo,shore' && (at(s, 1, 2) || at(s, 9, 2)))
        return 'rainwhale-l8-south';
      return undefined;
    },
  },
  [`${ID}-r1`]: {
    mode: 'sweep',
    hook: 'canal',
    reach: 4,
    window: { axis: 'y', value: 7 },
    special: (s) => (s.hook === 'brook' ? 'rainwhale-r1-brook' : undefined),
  },
  [`${ID}-r2`]: {
    mode: 'fold',
    marks: [
      { name: 'Low tower', kind: 'tower', at: [3, 3] },
      { name: 'High tower', kind: 'tower', at: [7, 7] },
    ],
    thread: false,
    streams: [],
    crease: 'falling',
    k: 5,
    special: (s) =>
      s.crease === 'rising' && s.k === 5 ? 'rainwhale-r2-rising' : undefined,
  },
  [`${ID}-r3`]: {
    mode: 'locate',
    sheets: [
      sheet('banks', 'Banks', 'Banks: the lines y = 3 and y = 7', h(3), h(7)),
      sheet('seam', 'Seam', 'Seam: the line x = 5', v(5)),
      sheet('middle', 'Middle', 'Middle: the line y = 6', h(6)),
      sheet('circle', 'Circle', 'Circle: radius 2, round the Bell', circle(2)),
    ],
    need: ['banks', 'seam'],
    side: SOUTH,
    marks: [
      { name: 'West tower', kind: 'tower', at: [3, 6] },
      { name: 'East tower', kind: 'tower', at: [7, 6] },
    ],
    features: ['bell', 'brook'],
    special: (s) => (has(s, 'circle') ? 'rainwhale-r3-circle' : undefined),
  },
  [`${ID}-bonus`]: {
    mode: 'locate',
    sheets: [
      sheet(
        'cross',
        'Cross',
        'Cross: both diagonals through (5, 5)',
        { kind: 'diag', at: BELL, slope: 1 },
        { kind: 'diag', at: BELL, slope: -1 },
      ),
      sheet('reach', 'Reach', 'Reach: the lines x = 2 and x = 8', v(2), v(8)),
      sheet(
        'shores',
        'Shores',
        'Shores: the lines y = 2 and y = 8',
        h(2),
        h(8),
      ),
      sheet('spine', 'Spine', 'Spine: the line x = 5', v(5)),
    ],
    need: ['cross', 'reach'],
    side: EAST,
    marks: [],
    features: ['brook', 'canal'],
    special: (s) => (has(s, 'shores') ? 'rainwhale-bonus-shores' : undefined),
  },
};

export function atlasData(level: Level): AtlasData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No atlas data for ${level.id}`);
  return data;
}

export const sheetById = (
  data: Extract<AtlasData, { mode: 'locate' }>,
  id: unknown,
) => data.sheets.find((item) => item.id === id) ?? data.sheets[0];

/** True when a peg lies on the stated side of the centre line. */
export const onSide = (side: Side, [x, y]: Point) =>
  Math.sign((side.axis === 'x' ? x : y) - 5) === side.sign;

/* ---------- Judging, in the scripted checking order ---------- */

function judgeSweep(
  data: Extract<AtlasData, { mode: 'sweep' }>,
  setup: Setup,
): Verdict {
  const special = data.special(setup);
  if (special) return no(special);
  if (setup.hook !== data.hook) return no('sweep-hook');
  if (setup.reach !== data.reach) return no('sweep-reach');
  const pin = pinOf(setup);
  if (!onAny(sweepTrails(data.hook, data.reach), pin)) return no('sweep-wake');
  if (data.window) {
    const value = data.window.axis === 'x' ? pin[0] : pin[1];
    if (value !== data.window.value) return no('sweep-window');
  }
  if (data.northwest && !(pin[0] < BELL[0] && pin[1] > BELL[1]))
    return no('sweep-side');
  return yes;
}

function judgeFold(
  data: Extract<AtlasData, { mode: 'fold' }>,
  setup: Setup,
): Verdict {
  const special = data.special(setup);
  if (special) return no(special);
  if (setup.crease !== data.crease) return no('fold-family');
  if (setup.k !== data.k) return no('fold-index');
  return yes;
}

function judgeLocate(
  data: Extract<AtlasData, { mode: 'locate' }>,
  setup: Setup,
): Verdict {
  const special = data.special(setup);
  if (special) return no(special);
  const [one, two] = sheetPair(setup);
  if (one === two) return no('locate-duplicate');
  if ([one, two].sort().join() !== [...data.need].sort().join())
    return no('locate-pair');
  const pin = pinOf(setup);
  const both = [one, two].every((id) => onAny(sheetById(data, id).trails, pin));
  if (!both) return no('locate-crossing');
  if (!onSide(data.side, pin)) return no('locate-side');
  return yes;
}

/** The first problem with a sheet, for the scenes: null when it works. */
export function atlasVerdict(level: Level, setup: Setup): Verdict {
  const data = atlasData(level);
  if (data.mode === 'sweep') return judgeSweep(data, setup);
  if (data.mode === 'fold') return judgeFold(data, setup);
  return judgeLocate(data, setup);
}

/* ---------- Spoken descriptions ---------- */

export const pointWords = ([x, y]: Point) =>
  `${spoken(x)} east, ${spoken(y)} north`;

export function trailWords(trail: Trail): string {
  if (trail.kind === 'circle')
    return `a circle of radius ${spoken(trail.r)} round ${
      trail.at[0] === REED[0] ? 'the Reed' : 'the Bell'
    }`;
  if (trail.kind === 'v') return `the upright line x equals ${spoken(trail.x)}`;
  if (trail.kind === 'h') return `the level line y equals ${spoken(trail.y)}`;
  return `the ${trail.slope === 1 ? 'rising' : 'falling'} diagonal through ${pointWords(trail.at)}`;
}

const FEATURE_WORDS: Readonly<Record<Feature, string>> = {
  bell: 'The Bell stands at five east, five north.',
  reed: 'The Reed grows at three east, five north.',
  brook: 'The Brook flows east along y equals five.',
  canal: 'The Canal runs north along x equals five.',
};

const markWords = (marks: readonly Mark[]) =>
  marks.length
    ? `${spokenList(marks.map((m) => `${m.name.toLowerCase()} at ${pointWords(m.at)}`))}.`
    : '';

function describeSweep(
  data: Extract<AtlasData, { mode: 'sweep' }>,
  setup: Setup,
): string {
  const hook = setup.hook as HookId;
  const reach = Number(setup.reach);
  const trails = sweepTrails(hook, reach);
  const pin = pinOf(setup);
  const parts = [
    'Sweep sheet. The Bell stands at five east, five north and the Reed at three east, five north. The Brook flows east along y equals five and the Canal runs north along x equals five.',
    `The kite’s cord is hooked to ${HOOK_NAMES[hook] ?? 'the Bell'} with a reach of ${spoken(reach)}, so its complete trail is ${spokenList(trails.map(trailWords))}.`,
    `The brass pin is at ${pointWords(pin)}, ${onAny(trails, pin) ? 'on' : 'off'} the trail.`,
  ];
  if (data.window)
    parts.push(
      `The observation window is the ${data.window.axis === 'x' ? 'column' : 'row'} ${data.window.axis} equals ${spoken(data.window.value)}.`,
    );
  if (data.northwest)
    parts.push('The north-west quarter of the paper flutters.');
  return parts.join(' ');
}

function describeFold(
  data: Extract<AtlasData, { mode: 'fold' }>,
  setup: Setup,
): string {
  const crease = setup.crease as CreaseId;
  const k = Number(setup.k);
  const creases = creaseTrails(crease, k);
  const parts = ['Fold sheet.'];
  if (data.marks.length)
    parts.push(
      `${markWords(data.marks).replace(/^./, (c) => c.toUpperCase())}${data.thread ? ' A loose thread joins them.' : ''}`,
    );
  if (data.streams.length)
    parts.push(
      `Two streams cross at four east, five north: ${spokenList(data.streams.map(trailWords))}.`,
    );
  parts.push(
    `The crease is ${spokenList(creases.map(trailWords))}${crease === 'cross' ? ', folded, reopened and folded again' : ''}.`,
  );
  if (data.marks.length === 2 && creases.length === 1) {
    const landed = reflect(creases[0], data.marks[0].at);
    parts.push(
      `Folding carries the ${data.marks[0].name.toLowerCase()} to ${pointWords(landed)}.`,
    );
  }
  return parts.join(' ');
}

function describeLocate(
  data: Extract<AtlasData, { mode: 'locate' }>,
  setup: Setup,
): string {
  const one = sheetById(data, setup.one);
  const two = sheetById(data, setup.two);
  const pin = pinOf(setup);
  const touches = [one, two].filter((item) => onAny(item.trails, pin));
  const parts = [
    `Locate sheets. ${data.features.map((f) => FEATURE_WORDS[f]).join(' ')}`,
  ];
  if (data.marks.length)
    parts.push(markWords(data.marks).replace(/^./, (c) => c.toUpperCase()));
  parts.push(
    `Sheet one is ${one.name}: ${spokenList(one.trails.map(trailWords))}.`,
    `Sheet two is ${two.name}: ${spokenList(two.trails.map(trailWords))}.`,
    `The brass pin is at ${pointWords(pin)}, touching ${
      touches.length === 2
        ? 'both trails'
        : touches.length === 1
          ? `only the ${touches[0] === one ? 'first' : 'second'} sheet’s trail`
          : 'neither trail'
    }.`,
  );
  return parts.join(' ');
}

/* ---------- Levels ---------- */

const sweep = levelsFor('sweep', 'sweep');
const fold = levelsFor('fold', 'fold');
const locate = levelsFor('locate', 'locate');

const WEST_FIN =
  'Two good landings. One whole whale. The western fin opens on its breathing gardens, where every leaf drips a smaller circle.';
const EAST_FIN =
  'Two good landings. One whole whale. The eastern fin opens its travelling library, whose books unfold into paired parallel paths.';

export const finaleFin = (setup: Setup): 'west' | 'east' =>
  Number(setup.x) < 5 ? 'west' : 'east';

export const rainwhaleAtlas: GameDefinition = {
  id: 'rainwhale-atlas',
  title: 'The Rainwhale Atlas',
  genre: 'Geometric exploration and paper engineering',
  setting:
    'A folding weather atlas of translucent sheets above a misty lake, where a cloud-whale surfaces for one breath in the wake of a survey kite.',
  role: 'Flight cartographer',
  guide: {
    name: 'Veni',
    description:
      'the maker of a folding weather atlas, who flies a survey kite from a brass reel',
  },
  intro: [
    'A rainwhale is an enormous cloud with a tail, two whiskers and a habit of disappearing whenever anyone approaches. Its outline survives for one breath in the wake of a survey kite.',
    'Everyone points to the last place they saw it. Can you draw every place it could have been?',
    'Unroll the flight paper. A brass cross marks your listening point. You can rewind the kite as often as you like.',
  ],
  invitation: 'Open the atlas',
  mission:
    'Restore all eight sheets of Veni’s weather atlas, and any survey flights, until the whole rainwhale can be drawn.',
  testLabel: 'Fly the kite',
  skills: [
    {
      id: 'sweep',
      label: 'Construct fixed-distance loci',
      objective:
        'Construct the locus of points at a fixed distance from a point or from a straight line.',
      mechanic:
        'Hook the kite to a point or a straight guide, set its reach and place a sampling pin.',
      evidence:
        'The complete trail has the right reference and reach, and the pin lies on it and obeys the sighting restriction.',
    },
    {
      id: 'fold',
      label: 'Find equidistant points',
      objective:
        'Construct the perpendicular bisector of two points and the pair of angle bisectors of two crossing lines.',
      mechanic:
        'Fold two marks together, or match two crossing streams in both possible ways.',
      evidence:
        'Chooses the right crease direction, the right number of creases and the exact placement.',
    },
    {
      id: 'locate',
      label: 'Satisfy simultaneous conditions',
      objective:
        'Locate the points that satisfy two conditions by intersecting their loci.',
      mechanic:
        'Layer two transparent flight sheets and land the pin where both trails meet.',
      evidence:
        'Both sheets show the given conditions and the chosen peg lies on both, on the stated side.',
    },
  ],
  levels: [
    sweep(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The bell in the mist',
        story: 'The bell rang the same distance away all through the flight.',
        task: 'Keep the kite exactly two units from the Bell. Put your pin on any peg the kite visits.',
        hints: [
          'Use the stationary bell.',
          'Put two intervals between hook and pin.',
          'Try the Bell, two, then (7, 5).',
        ],
        success: 'Every point on the circle is two units away.',
        support:
          'A cord marked in two equal intervals swings round the Bell through four quarter turns. Its tip draws the whole wake.',
      },
      {},
      { hook: 'bell', reach: 1, x: 5, y: 5 },
      { hook: 'bell', reach: 2, x: 3, y: 5 },
    ),
    fold(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Twin watchtowers',
        story:
          'Their two bells should sound equally far away anywhere along the crease.',
        task: 'Fold one tower exactly onto the other. Keep the whole crease.',
        hints: [
          'Find the middle of the joining thread.',
          'The thread runs east to west.',
          'Fold upright through five.',
        ],
        success: 'The crease cuts the thread in half at a right angle.',
        support:
          'Three equal intervals are marked on each side of the thread’s midpoint, so the middle stands out.',
      },
      {},
      { crease: 'level', k: 3 },
      { crease: 'upright', k: 5 },
    ),
    sweep(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The second bank',
        story:
          'Our sketch shows one wake. I can hear another on the other bank.',
        task: 'Trace every place two units from the Brook. Sample either trail at column eight.',
        hints: [
          'Find the horizontal stream.',
          'Move two rows above or below five.',
          'Try Brook, two, (8, 7).',
        ],
        success: 'Both banks have the same perpendicular gap.',
        support:
          'A right-angle bracket slides along each side of the Brook, holding the cord square to the water.',
      },
      {},
      { hook: 'bell', reach: 2, x: 8, y: 5 },
      { hook: 'brook', reach: 2, x: 8, y: 3 },
    ),
    fold(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The two chimneys',
        story: 'I turned the page. My old fold leaves both chimneys standing.',
        task: 'Make a crease whose points are equally far from the chimneys.',
        hints: [
          'Join the two bases.',
          'Travel three rows up from one.',
          'Choose Level at four.',
        ],
        success: 'The middle row is four. Every point along it works.',
        support:
          'Two matching slanted strings run from the chimneys to a movable point on the right crease. They always stay the same length.',
      },
      {},
      { crease: 'upright', k: 8 },
      { crease: 'level', k: 4 },
    ),
    locate(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The backwards waterfall',
        story: 'That waterfall rises from the northern listening post.',
        task: 'Layer the trail three units from the Bell and the trail equally far from both towers. Land north of the Bell.',
        hints: [
          'The bell needs a circle.',
          'Bisect the towers’ joining thread.',
          'Stack Ring and Twins. Land at (5, 8).',
        ],
        success: 'Two crossings fit the drawings. North picks one.',
        support:
          'The two drawings slide apart so each can be read alone, then settle on top of each other again.',
      },
      {},
      { one: 'ring', two: 'banks', x: 5, y: 2 },
      { one: 'ring', two: 'twins', x: 5, y: 8 },
    ),
    sweep(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Whiskers off the compass',
        story:
          'The whisker brushed a peg west of the bell and north of it at the same time.',
        task: 'Sweep five units from the Bell. Pin a peg strictly west and strictly north of it.',
        hints: [
          'Look above and left.',
          'Trace the cord between the compass points.',
          'Try Bell, five, (2, 9).',
        ],
        success:
          'Both three across and four up, and four across and three up, reach the circle.',
        support:
          'Two right triangles with sides three, four and five are outlined from the Bell to the circle.',
      },
      {},
      { hook: 'bell', reach: 5, x: 5, y: 10 },
      { hook: 'bell', reach: 5, x: 1, y: 8 },
    ),
    fold(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The crossing without a bridge',
        story:
          'My crease matches both streams, yet half of the whale is missing.',
        task: 'Show every position equally far from the two crossing lines. Fold twice if needed.',
        hints: [
          'Find the stream crossing.',
          'Test a peg in each quarter.',
          'Use Cross through four.',
        ],
        success:
          'Each pair of opposite angles shares a bisector. We need both lines.',
        support:
          'Equal perpendicular rulers press against both streams in all four regions, showing where the gaps match.',
      },
      {},
      { crease: 'rising', k: 4 },
      { crease: 'cross', k: 4 },
    ),
    locate(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Two doors in the rain',
        story: 'It’s swimming above the Brook. Which whisker shall we follow?',
        task: 'Use the trail five units from the Bell and the trail three from the Brook. Choose any meeting point north of the Brook.',
        hints: [
          'Seek a circle and two horizontal paths.',
          'Follow the path three rows above five.',
          'Try Halo and Shore at (1, 8).',
        ],
        success: 'Two good landings. One whole whale.',
        support:
          'Two right triangles stretch four units either way from column five, up three rows to the Shore.',
      },
      {},
      { one: 'halo', two: 'locks', x: 2, y: 9 },
      { one: 'halo', two: 'shore', x: 1, y: 8 },
    ),
  ],
  reviews: [
    sweep(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'The lock survey',
        story: 'A vertical canal this time.',
        task: 'Trace every point four units from the Canal. Pin either trail on row seven.',
        hints: [
          'Find column five.',
          'Move four columns.',
          'Choose Canal, four, (9, 7).',
        ],
        success: 'Both lock gates work.',
        support:
          'A horizontal gauge slides up the Canal, measuring the same gap on both sides.',
      },
      {},
      { hook: 'brook', reach: 4, x: 7, y: 9 },
      { hook: 'canal', reach: 4, x: 1, y: 7 },
    ),
    fold(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'The wing towers',
        story: 'A sloping pair!',
        task: 'Fold the two towers together.',
        hints: [
          'Find their midpoint.',
          'Cross their joining line squarely.',
          'Use Falling at five.',
        ],
        success: 'The wings meet.',
        support:
          'A set square pivots at the towers’ midpoint, one edge on their joining line and the other square across it.',
      },
      {},
      { crease: 'rising', k: 5 },
      { crease: 'falling', k: 5 },
    ),
    locate(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The rain drum',
        story: 'Two towers face south.',
        task: 'Find a point two units from the Brook and equally far from (3, 6) and (7, 6). Choose the southern crossing.',
        hints: [
          'Find two parallels.',
          'Match the towers.',
          'Try Banks and Seam at (5, 3).',
        ],
        success: 'The southern drum answers.',
        support:
          'A cord stretches along the whole Brook, two units on each side, so both parallel trails appear.',
      },
      {},
      { one: 'circle', two: 'seam', x: 5, y: 7 },
      { one: 'banks', two: 'seam', x: 5, y: 3 },
    ),
  ],
  bonus: locate(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Night sail',
      story: 'The night sky doubled our sail.',
      task: 'Layer equal distances from Brook and Canal with a distance of three from the Canal. Land east of the Canal.',
      hints: [
        'Use both bisectors.',
        'Keep the vertical trails.',
        'Try Cross and Reach at (8, 2).',
      ],
      success: 'The sail catches the stars.',
      support:
        'Identical perpendicular rulers are projected from the Brook and the Canal, meeting on both diagonals.',
    },
    {},
    { one: 'cross', two: 'shores', x: 2, y: 8 },
    { one: 'cross', two: 'reach', x: 8, y: 2 },
  ),
  misconceptions: {
    'sweep-hook':
      'Check what the cord is tied to. A bell or a reed swings the kite in a circle; a stream carries it along both banks.',
    'sweep-reach':
      'Count intervals along the cord. Every point of the trail sits exactly that many units from the hook.',
    'sweep-wake':
      'Your pin misses the wake. Move it to a peg that the trail passes through.',
    'sweep-window':
      'Your pin rides the wake, but outside the observation window. Sample the trail on the line the task names.',
    'sweep-side':
      'Read which side the sound came from. Your pin is on the wake, but in the wrong direction from the Bell.',
    'fold-family':
      'Watch which marks move together. Try a crease that runs in another direction.',
    'fold-index':
      'Slide the correct fold to the middle. Count the gap between the marks and halve it.',
    'locate-duplicate':
      'You have the same clue twice. Each sheet must draw a different clue.',
    'locate-pair':
      'Compare each sheet with one clue. One of your sheets draws a condition that the task never gave.',
    'locate-crossing':
      'Touch both trails at once. Land the pin on a peg where the two drawings cross.',
    'locate-side':
      'Try the other bank. More than one crossing fits the drawings; the task names the side to land on.',
    'rainwhale-l1-centre':
      'The pin is on the hook. How far has the cord stretched?',
    'rainwhale-l2-level':
      'Both towers sit on your crease. Neither moves towards its partner.',
    'rainwhale-l3-bell':
      'The kite must follow the whole stream. Which hook can slide east?',
    'rainwhale-l4-three':
      'Three is half the gap. The lower chimney starts one row above zero.',
    'rainwhale-l5-banks':
      'That sheet measures from a stream. Which crease brings the towers together?',
    'rainwhale-l6-north': 'North is right. The pin has not moved west yet.',
    'rainwhale-l7-single':
      'One pair of angles is covered. What about the next pair?',
    'rainwhale-l8-locks':
      'Those tracks run beside the Canal. Look for the eastward flow.',
    'rainwhale-l8-south':
      'Both distances fit. The animal surfaced to the north.',
    'rainwhale-r1-brook': 'Measure across a vertical waterway.',
    'rainwhale-r2-rising':
      'A rising line through the towers leaves them apart.',
    'rainwhale-r3-circle': 'The entire Brook sets the distance.',
    'rainwhale-bonus-shores': 'The given gap is measured across the Canal.',
  },
  badges: {
    finish: 'Weather Cartographer',
    bounceBack: 'Second Flight',
    secure: 'Keeper of the Atlas',
  },
  collectible: 'atlas stamp',
  recap: [
    'A fixed distance makes a trail: round a point it is a circle, beside a straight line it is two parallel lines.',
    'Equal distances invite a fold: two points give their perpendicular bisector, and two crossing lines give both angle bisectors.',
    'A meeting point must satisfy every clue: it lies on every trail at once, and more than one crossing may fit.',
  ],
  sceneNotes:
    'Original translucent atlas sheets on an 11 by 11 peg grid with numbered axes and a compass rose. The kite’s wake is the whole locus; pegs are only samples. A brass cross pin marks the listening point. Sheet one is drawn as a solid dotted trail and sheet two as a dashed double trail, so the two sheets differ by pattern as well as colour. After a test the first mismatch is circled with a dashed ring. The rainwhale cloud gathers in the sky as sheets are restored, and the finale opens either its western rain gardens or its eastern library.',
  controls: (level) => {
    const data = atlasData(level);
    const pin: Control[] = [
      range('x', 'Pin x (east)', 0, SIZE),
      range('y', 'Pin y (north)', 0, SIZE),
    ];
    if (data.mode === 'sweep')
      return [
        choice('hook', 'Hook the cord to', HOOK_LABELS),
        range('reach', 'Reach', 1, 5, 1, 'units'),
        ...pin,
      ];
    if (data.mode === 'fold')
      return [
        choice('crease', 'Crease', CREASE_LABELS),
        range('k', 'Index k', 1, 9),
      ];
    const options = Object.fromEntries(
      data.sheets.map((item) => [item.id, item.label]),
    );
    return [
      choice('one', 'Sheet one', options),
      choice('two', 'Sheet two', options),
      ...pin,
    ];
  },
  evaluate: atlasVerdict,
  describe: (level, setup) => {
    const data = atlasData(level);
    if (data.mode === 'sweep') return describeSweep(data, setup);
    if (data.mode === 'fold') return describeFold(data, setup);
    return describeLocate(data, setup);
  },
  successFor: (level, setup) => {
    if (level.id !== `${ID}-l8`) return level.success;
    return finaleFin(setup) === 'west' ? WEST_FIN : EAST_FIN;
  },
  ending: {
    label: 'Visit the other fin',
    invite:
      'Keep both sheets. Before you move the pin, predict: which other northern peg lies on both trails?',
    question:
      'Land at the other northern crossing. How can two positions satisfy both distance rules?',
    alternate: (solved) => ({
      one: solved.one ?? 'halo',
      two: solved.two ?? 'shore',
      x: 5,
      y: 8,
    }),
    name: (_level, setup) =>
      finaleFin(setup) === 'west'
        ? 'Western fin: the rain gardens'
        : 'Eastern fin: the travelling library',
  },
};
