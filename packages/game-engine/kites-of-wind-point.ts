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
import { mid, spoken, spokenList, spokenPoint } from './words';

/**
 * Grade 7 Mathematics (Sri Lanka), Part I, Chapter 1: symmetry.
 * Every design sits on an eight-by-eight grid with intersections 0 to 8.
 * Columns grow to the right and rows grow downwards.
 */

export type Point = readonly [number, number];
export type GuideName = 'V' | 'H' | 'D' | 'U';
export const GUIDES: readonly GuideName[] = ['V', 'H', 'D', 'U'];
export const GUIDE_LABELS: Readonly<Record<GuideName, string>> = {
  V: 'Upright fold (V)',
  H: 'Sideways fold (H)',
  D: 'Falling diagonal (D)',
  U: 'Rising diagonal (U)',
};

/** Where one point lands when the cloth is folded along a guide. */
export function foldPoint(guide: GuideName, [c, r]: Point): Point {
  if (guide === 'V') return [8 - c, r];
  if (guide === 'H') return [c, 8 - r];
  if (guide === 'D') return [r, c];
  return [8 - r, 8 - c];
}

const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const segmentKey = (a: Point, b: Point) => {
  const [p, q] = [a, b].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  return `${p[0]},${p[1]}-${q[0]},${q[1]}`;
};
const edges = (outline: readonly Point[]) =>
  outline.map(
    (point, i) => [point, outline[(i + 1) % outline.length]] as const,
  );

/** A guide works when every folded edge lands exactly on an original edge. */
export function guideWorks(
  outline: readonly Point[],
  guide: GuideName,
): boolean {
  const original = new Set(edges(outline).map(([a, b]) => segmentKey(a, b)));
  return edges(outline).every(([a, b]) =>
    original.has(segmentKey(foldPoint(guide, a), foldPoint(guide, b))),
  );
}

/** The first corner whose folded partner is not a corner of the outline. */
export function strayCorner(
  outline: readonly Point[],
  guide: GuideName,
): Point | undefined {
  return outline.find(
    (point) => !outline.some((other) => same(other, foldPoint(guide, point))),
  );
}

export interface GuideFrame {
  /** Prefix for this frame's control keys; empty when a level has one frame. */
  readonly key: string;
  readonly name: string;
  readonly outline: readonly Point[];
}
export interface Pin {
  readonly label: '' | 'A' | 'B';
  readonly at: Point;
}
export type KiteData =
  | {
      readonly mode: 'guides';
      readonly design: string;
      readonly frames: readonly GuideFrame[];
    }
  | {
      readonly mode: 'pins';
      readonly design: string;
      /** A vertical crease stands on a column, a horizontal one on a row. */
      readonly axis: 'col' | 'row';
      readonly crease: number;
      readonly pins: readonly Pin[];
      readonly highlight?: number;
    }
  | {
      readonly mode: 'seam';
      readonly design: string;
      readonly orient: 'vertical' | 'horizontal';
      /** Null when the crease is missing and the pupil must choose it. */
      readonly crease: number | null;
      /**
       * Vertical seams: top cap columns on row 0, bottom cap columns on row 8.
       * Horizontal seams: left cap rows on column 0, right cap rows on column 8.
       */
      readonly capA: Point;
      readonly capB: Point;
      /** Fixed side: left columns on rows 2, 4, 6, or upper rows on columns 2, 4, 6. */
      readonly fixed: readonly [number, number, number];
    };

export const SEAM_LINES = [2, 4, 6] as const;

const ID = 'kites-of-wind-point';
export const DATA: Readonly<Record<string, KiteData>> = {
  [`${ID}-l1`]: {
    mode: 'pins',
    design: 'ribbon sample',
    axis: 'col',
    crease: 4,
    pins: [{ label: '', at: [2, 3] }],
    highlight: 3,
  },
  [`${ID}-l2`]: {
    mode: 'guides',
    design: 'long window',
    frames: [
      {
        key: '',
        name: 'Window',
        outline: [
          [1, 2],
          [7, 2],
          [7, 6],
          [1, 6],
        ],
      },
    ],
  },
  [`${ID}-l3`]: {
    mode: 'guides',
    design: 'cheeky fin',
    frames: [
      {
        key: '',
        name: 'Fin',
        outline: [
          [2, 2],
          [6, 2],
          [2, 6],
        ],
      },
    ],
  },
  [`${ID}-l4`]: {
    mode: 'pins',
    design: 'twin loops',
    axis: 'col',
    crease: 3,
    pins: [
      { label: 'A', at: [1, 2] },
      { label: 'B', at: [2, 7] },
    ],
  },
  [`${ID}-l5`]: {
    mode: 'seam',
    design: 'scalloped sail',
    orient: 'vertical',
    crease: 4,
    capA: [3, 5],
    capB: [3, 5],
    fixed: [1, 3, 2],
  },
  [`${ID}-l6`]: {
    mode: 'guides',
    design: 'twin frames',
    frames: [
      {
        key: 'sun',
        name: 'Sun',
        outline: [
          [2, 2],
          [6, 2],
          [6, 6],
          [2, 6],
        ],
      },
      {
        key: 'drift',
        name: 'Drift',
        outline: [
          [1, 2],
          [5, 2],
          [7, 6],
          [3, 6],
        ],
      },
    ],
  },
  [`${ID}-l7`]: {
    mode: 'pins',
    design: 'still-point design',
    axis: 'row',
    crease: 3,
    pins: [
      { label: 'A', at: [2, 1] },
      { label: 'B', at: [7, 3] },
    ],
  },
  [`${ID}-l8`]: {
    mode: 'seam',
    design: 'summit sail',
    orient: 'vertical',
    crease: null,
    capA: [3, 7],
    capB: [4, 6],
    fixed: [2, 4, 3],
  },
  [`${ID}-r1`]: {
    mode: 'guides',
    design: 'spear-tip patch',
    frames: [
      {
        key: '',
        name: 'Spear tip',
        outline: [
          [4, 0],
          [7, 4],
          [4, 8],
          [1, 4],
        ],
      },
    ],
  },
  [`${ID}-r2`]: {
    mode: 'pins',
    design: 'low-cloud patch',
    axis: 'row',
    crease: 5,
    pins: [
      { label: 'A', at: [1, 2] },
      { label: 'B', at: [6, 4] },
    ],
  },
  [`${ID}-r3`]: {
    mode: 'seam',
    design: 'side-sail patch',
    orient: 'horizontal',
    crease: 4,
    capA: [3, 5],
    capB: [2, 6],
    fixed: [2, 1, 3],
  },
  [`${ID}-bonus`]: {
    mode: 'seam',
    design: 'wind patch',
    orient: 'horizontal',
    crease: null,
    capA: [1, 5],
    capB: [2, 4],
    fixed: [0, 2, 1],
  },
};

export function kiteData(level: Level): KiteData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No kite data for ${level.id}`);
  return data;
}

export const guideKey = (frame: GuideFrame, guide: GuideName) =>
  `${frame.key}${guide}`;

export const pinKeys = (pin: Pin) => {
  const prefix = pin.label === 'B' ? 'b' : 'a';
  return { col: `${prefix}Col`, row: `${prefix}Row` } as const;
};

/** Where a pin's partner lands across the crease. */
export function pinTarget(
  data: Extract<KiteData, { mode: 'pins' }>,
  [c, r]: Point,
): Point {
  return data.axis === 'col'
    ? [2 * data.crease - c, r]
    : [c, 2 * data.crease - r];
}

export const ringAt = (setup: Setup, pin: Pin): Point => {
  const keys = pinKeys(pin);
  return [Number(setup[keys.col]), Number(setup[keys.row])];
};

/** The crease a seam is built round: fixed, or the pupil's chosen one. */
export const seamCrease = (
  data: Extract<KiteData, { mode: 'seam' }>,
  setup: Setup,
) => data.crease ?? Number(setup.crease);

export const SEAM_KEYS = ['e1', 'e2', 'e3'] as const;
export const seamMoving = (setup: Setup) =>
  SEAM_KEYS.map((key) => Number(setup[key]));

/** The middle of a cap, which the crease must pass through. */
export const capMiddle = ([a, b]: Point) => (a + b) / 2;

/** The first problem with a seam: its caps, or the index of a failing corner. */
export function seamProblem(
  data: Extract<KiteData, { mode: 'seam' }>,
  setup: Setup,
): 'cap' | 0 | 1 | 2 | null {
  const crease = seamCrease(data, setup);
  if (capMiddle(data.capA) !== crease || capMiddle(data.capB) !== crease)
    return 'cap';
  const moving = seamMoving(setup);
  for (const i of [0, 1, 2] as const)
    if (moving[i] !== 2 * crease - data.fixed[i]) return i;
  return null;
}

/** The outline of a seam's sail, in drawing order. */
export function seamOutline(
  data: Extract<KiteData, { mode: 'seam' }>,
  setup: Setup,
): Point[] {
  const moving = seamMoving(setup);
  if (data.orient === 'vertical') {
    const [a1, a2] = data.capA;
    const [b1, b2] = data.capB;
    return [
      [a1, 0],
      [a2, 0],
      ...SEAM_LINES.map((row, i) => [moving[i], row] as const),
      [b2, 8],
      [b1, 8],
      ...[...SEAM_LINES]
        .reverse()
        .map((row, i) => [data.fixed[2 - i], row] as const),
    ];
  }
  const [a1, a2] = data.capA;
  const [b1, b2] = data.capB;
  return [
    [0, a1],
    ...SEAM_LINES.map((col, i) => [col, data.fixed[i]] as const),
    [8, b1],
    [8, b2],
    ...[...SEAM_LINES].reverse().map((col, i) => [col, moving[2 - i]] as const),
    [0, a2],
  ];
}

const pins = levelsFor('pin', 'pins');
const crease = levelsFor('crease', 'guides');
const stitch = levelsFor('stitch', 'seam');

const lay = (laid: readonly string[], keys: readonly string[]) =>
  Object.fromEntries(
    keys.map((key) => [key, laid.includes(key) ? 'lay' : 'lift']),
  );
const single = ['V', 'H', 'D', 'U'];
const twin = [
  'sunV',
  'sunH',
  'sunD',
  'sunU',
  'driftV',
  'driftH',
  'driftD',
  'driftU',
];

const SPECIFIC: Readonly<Record<string, string>> = {
  'kites-l1-one-gap':
    'That’s one gap beyond the fold. Count the gaps from the pin to the fold again.',
  'kites-l2-corner': 'The centre meets, but this corner misses the frame.',
  'kites-l3-edge':
    'That guide follows the outside edge. Find a fold that swaps the two tips.',
  'kites-l4-column-four':
    'These pairs balance around column four. Find the actual crease.',
  'kites-l5-swap':
    'The widest part sits near the top. Follow each row straight across.',
  'kites-l6-diagonal':
    'Can you bring two opposite corners of the square together?',
  'kites-l6-drift': 'A half-turn matched. This fold missed the top edge.',
  'kites-l7-fixed':
    'B starts zero spaces away. Count the same distance on the other side.',
  'kites-l8-crease':
    'At the top you have one space on the left and three on the right. Slide until they match.',
  'kites-r1-slant': 'A long tip meets a shorter arm.',
  'kites-r2-on-fold': 'Neither pin starts on the fold.',
  'kites-r3-swap': 'Look above each corner.',
  'kites-bonus-crease': 'The left cap has three above and one below.',
};

function judgeGuides(
  level: Level,
  data: Extract<KiteData, { mode: 'guides' }>,
  setup: Setup,
): Verdict {
  const short = level.id.slice(ID.length + 1);
  for (const frame of data.frames) {
    const works = GUIDES.filter((guide) => guideWorks(frame.outline, guide));
    const laid = GUIDES.filter(
      (guide) => setup[guideKey(frame, guide)] === 'lay',
    );
    const extra = laid.find((guide) => !works.includes(guide));
    if (extra) {
      if (short === 'l2' && extra === 'D') return no('kites-l2-corner');
      if (short === 'l3' && extra === 'U') return no('kites-l3-edge');
      if (short === 'l6' && frame.key === 'drift' && extra === 'V')
        return no('kites-l6-drift');
      if (short === 'r1' && (extra === 'D' || extra === 'U'))
        return no('kites-r1-slant');
      return no('guide-extra');
    }
    const missing = works.find((guide) => !laid.includes(guide));
    if (missing) {
      if (short === 'l6' && (missing === 'D' || missing === 'U'))
        return no('kites-l6-diagonal');
      return no('guide-missing');
    }
  }
  return yes;
}

function judgePins(
  level: Level,
  data: Extract<KiteData, { mode: 'pins' }>,
  setup: Setup,
): Verdict {
  const short = level.id.slice(ID.length + 1);
  const rings = data.pins.map((pin) => ringAt(setup, pin));
  const targets = data.pins.map((pin) => pinTarget(data, pin.at));
  if (
    data.pins.length === 2 &&
    same(rings[0], targets[1]) &&
    same(rings[1], targets[0])
  )
    return no('pin-swapped');
  if (short === 'l1' && same(rings[0], [5, 3])) return no('kites-l1-one-gap');
  if (short === 'l4' && same(rings[0], [7, 2]) && same(rings[1], [6, 7]))
    return no('kites-l4-column-four');
  if (short === 'l7' && !same(rings[1], targets[1]))
    return no('kites-l7-fixed');
  if (short === 'r2' && rings.some(([, row]) => row === data.crease))
    return no('kites-r2-on-fold');
  const along = data.axis === 'col' ? 1 : 0;
  const across = data.axis === 'col' ? 0 : 1;
  for (const [i, pin] of data.pins.entries()) {
    const ring = rings[i];
    const target = targets[i];
    if (same(ring, target)) continue;
    if (ring[along] !== pin.at[along]) return no('pin-line');
    if (
      Math.sign(ring[across] - data.crease) !==
      Math.sign(target[across] - data.crease)
    )
      return no('pin-side');
    return no('pin-distance');
  }
  return yes;
}

function judgeSeam(
  level: Level,
  data: Extract<KiteData, { mode: 'seam' }>,
  setup: Setup,
): Verdict {
  const short = level.id.slice(ID.length + 1);
  const problem = seamProblem(data, setup);
  if (problem === null) return yes;
  if (problem === 'cap') {
    if (short === 'l8' && seamCrease(data, setup) === 4)
      return no('kites-l8-crease');
    if (short === 'bonus' && seamCrease(data, setup) === 4)
      return no('kites-bonus-crease');
    return no('seam-cap');
  }
  const moving = seamMoving(setup);
  if (short === 'l5' && moving.join() === '5,7,6') return no('kites-l5-swap');
  if (short === 'r3' && moving.join() === '6,5,7') return no('kites-r3-swap');
  return no(
    `seam-${data.orient === 'vertical' ? 'row' : 'col'}-${SEAM_LINES[problem]}`,
  );
}

const words = (n: number) => spoken(n);
const pointWords = ([c, r]: Point) => spokenPoint(c, r);

export const kitesOfWindPoint: GameDefinition = {
  id: 'kites-of-wind-point',
  title: 'Kites of Wind Point',
  genre: 'Geometry workshop and design mystery',
  setting:
    'An exhibition of miniature kites hangs from a cable over the dunes at Wind Point, where a gust has mixed up the folding guides and half-finished patterns.',
  role: 'Design bench manager',
  guide: {
    name: 'Kavi',
    description:
      'the kite club’s young pattern maker, with a transparent two-layer folding frame',
  },
  intro: [
    'A gust has blown through the Wind Point kite exhibition. The folding guides, loose ribbons and half-finished patterns are all mixed up.',
    'If I fold a kite and one corner sticks out, what would you move?',
    'Try your idea on the folding frame. The cloth can always be opened again.',
  ],
  invitation: 'Take the frame',
  mission:
    'Fold, pin and stitch eight kite samples, then hang them on the exhibition cable.',
  testLabel: 'Fold the sail',
  skills: [
    {
      id: 'crease',
      label: 'Find every axis of symmetry',
      objective: 'Find all the axes of symmetry of a given outline.',
      mechanic:
        'Lay down or lift individual folding guides, then test the whole selection.',
      evidence:
        'Chooses every working fold and no other, including an outline with none.',
    },
    {
      id: 'pin',
      label: 'Place matching points',
      objective:
        'Place the point that corresponds to a given vertex across an axis.',
      mechanic:
        'Move each labelled ring to the grid point where its pin lands after the fold.',
      evidence:
        'Every pair sits on a perpendicular to the crease at equal distances.',
    },
    {
      id: 'stitch',
      label: 'Construct a symmetric sail',
      objective:
        'Complete a figure so that one axis works for the whole boundary.',
      mechanic:
        'Set three corners of a seam, finding the crease from the caps when it is missing.',
      evidence:
        'The caps and all three pairs of corners match across one fold.',
    },
  ],
  levels: [
    pins(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'A ribbon for two',
        story:
          'There’s a pin under the cloth. Where will it touch when I fold along the dotted line?',
        task: 'Move the ring to meet the pin after the fold. Count the spaces on each side.',
        hints: [
          'Keep the ring on the lit row.',
          'Count from column two to four.',
          'Go two more spaces to column six.',
        ],
        success: 'Two spaces on either side, both along row three.',
        support:
          'Two rulers, each two spaces long, meet at the crease. Lay the second ruler on the far side of the fold.',
      },
      {},
      { aCol: 5, aRow: 5 },
      { aCol: 6, aRow: 3 },
    ),
    crease(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The long window',
        story:
          'A diagonal can pass through the centre. Does the entire edge land where it belongs?',
        task: 'Lay every working fold. Lift any guide that leaves cloth sticking out.',
        hints: [
          'Track one corner.',
          'Try bringing the short edges together.',
          'Keep the upright and sideways midlines.',
        ],
        success: 'Two folds cover the window exactly.',
        support:
          'The window has a six-space edge and a four-space edge. A diagonal would have to lay one on the other.',
      },
      {},
      lay(['D'], single),
      lay(['V', 'H'], single),
    ),
    crease(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The cheeky fin',
        story:
          'Someone put a fold along the longest edge. I can’t find any cloth on its far side.',
        task: 'Choose all folds that make this fin cover itself.',
        hints: [
          'Find the corner where the two short edges meet.',
          'The fold runs through that corner.',
          'Use only the diagonal from the top left.',
        ],
        success: 'One corner stayed where it was. The other two traded places.',
        support:
          'Matching stitches mark the two equal edges. Follow them to their tips: a good fold swaps those tips.',
      },
      {},
      lay(['U'], single),
      lay(['D'], single),
    ),
    pins(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'A wandering spine',
        story: 'The grid stayed put. The fold moved. What does that change?',
        task: 'Move both rings to their partners’ landing places. Keep the letter pairs together.',
        hints: [
          'Start at the dotted line.',
          'Keep rows two and seven.',
          'Use columns five for A and four for B.',
        ],
        success:
          'Two across for A and one across for B, measured from column three.',
        support:
          'Each row is cut out as a strip, hinged at column three. Fold each strip and see where its pin lands.',
      },
      {},
      { aCol: 7, aRow: 2, bCol: 6, bRow: 7 },
      { aCol: 5, aRow: 2, bCol: 4, bRow: 7 },
    ),
    stitch(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The scalloped edge',
        story:
          'A gust pulled our cloth into peaks and hollows. Let’s keep that lovely shape.',
        task: 'Set the right edge so each bend meets its partner. Work from the top down.',
        hints: [
          'Take one row at a time.',
          'Count three, one and two from the spine.',
          'Finish at columns seven, five and six.',
        ],
        success: 'Every bend now reaches the same distance on both sides.',
        support:
          'Three measuring tapes unroll across the sail, one on each row, with the left-hand distances marked.',
      },
      {},
      { e1: 5, e2: 7, e3: 6 },
      { e1: 7, e2: 5, e3: 6 },
    ),
    crease(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Twins in the wind',
        story:
          'Both shapes turn halfway round and look the same. I wonder whether folding tells another story.',
        task: 'Set every working fold on each frame. You may lift all four guides from either frame.',
        hints: [
          'Look at each frame separately.',
          'Test the diagonal corners of Sun and the sloping sides of Drift.',
          'Lay all four on Sun. Clear Drift.',
        ],
        success: 'Four folds on Sun, none on Drift.',
        support:
          'Drift is shown turned halfway round beside a folded copy. The turn matches, but one corner of the fold is out of place.',
      },
      {},
      lay(['sunV', 'sunH', 'driftV', 'driftH'], twin),
      lay(['sunV', 'sunH', 'sunD', 'sunU'], twin),
    ),
    pins(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The pin that stayed',
        story:
          'One ribbon is sewn right into the fold. How far should it travel?',
        task: 'Set both landing rings. A ring may sit on its own pin.',
        hints: [
          'This time measure up and down.',
          'A travels two spaces either side of row three.',
          'Use row five for A and row three for B.',
        ],
        success: 'Zero distance keeps B fixed.',
        support:
          'A paper hinge holds B still while A’s marked strip swings round it.',
      },
      {},
      { aCol: 2, aRow: 7, bCol: 7, bRow: 5 },
      { aCol: 2, aRow: 5, bCol: 7, bRow: 3 },
    ),
    stitch(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The missing fold',
        story:
          'The ends of both crosspieces survived. Can they show us where to put the spine?',
        task: 'Place the fold through the middle of both caps. Rebuild the right edge so the whole sail matches.',
        hints: [
          'Count the spaces between each pair of cap ends.',
          'Both centres are in column five.',
          'Use five for the crease and eight, six, seven for the edge.',
        ],
        success: 'Both caps and every corner share one fold!',
        support:
          'Two cap rulers are layered above the cloth with a movable guide. Slide the guide until it halves both rulers.',
      },
      {},
      { crease: '4', e1: 6, e2: 4, e3: 5 },
      { crease: '5', e1: 8, e2: 6, e3: 7 },
    ),
  ],
  reviews: [
    crease(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Spear tip',
        story: 'The tips point different ways.',
        task: 'Lay all the folds that match the tips.',
        hints: [
          'Compare opposite tips.',
          'Pair top with bottom, then left with right.',
          'Keep V and H.',
        ],
        success: 'Two midlines work.',
        support:
          'A four-space arm and a three-space arm are laid side by side. A diagonal would need them to be equal.',
      },
      {},
      lay(['U', 'D'], single),
      lay(['V', 'H'], single),
    ),
    pins(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Low cloud',
        story: 'The cloth has slipped lower.',
        task: 'Place both rings below the crease.',
        hints: [
          'Keep each column.',
          'Count three spaces and one.',
          'Choose rows eight and six.',
        ],
        success: 'Both rings landed the right distance below the fold.',
        support:
          'Two upright rulers stand on the pins and reach down past the crease.',
      },
      {},
      { aCol: 1, aRow: 6, bCol: 6, bRow: 5 },
      { aCol: 1, aRow: 8, bCol: 6, bRow: 6 },
    ),
    stitch(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Side sail',
        story: 'The frame turned sideways.',
        task: 'Repair the lower edge from left to right.',
        hints: [
          'Count upwards first.',
          'The gaps are two, three, one.',
          'Choose six, seven, five.',
        ],
        success: 'Every bend has a partner.',
        support:
          'The measuring tapes turn upright, one on each column, with the upper distances marked.',
      },
      {},
      { e1: 6, e2: 5, e3: 7 },
      { e1: 6, e2: 7, e3: 5 },
    ),
  ],
  bonus: stitch(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Wind tunnel',
      story: 'One last pattern for the ceiling?',
      task: 'Find the horizontal fold and stitch the lower edge.',
      hints: [
        'Halve both caps.',
        'They meet row three at their centres.',
        'Use three, then six, four and five.',
      ],
      success: 'You found the hidden fold sideways!',
      support:
        'The two cap centres are lined up on one row. That row is the hidden fold.',
    },
    {},
    { crease: '4', e1: 8, e2: 6, e3: 7 },
    { crease: '3', e1: 6, e2: 4, e3: 5 },
  ),
  misconceptions: {
    'guide-extra':
      'One corner misses its partner on this fold. Lift any guide that leaves cloth sticking out.',
    'guide-missing': 'Which remaining guide would bring every edge together?',
    'pin-swapped': 'The pin marked A needs the ring marked A.',
    'pin-line':
      'Follow the straight path across the fold. A ring stays on the line through its pin, at right angles to the crease.',
    'pin-side':
      'Cross the crease. The ring lands on the far side of the fold from its pin.',
    'pin-distance':
      'Count equal gaps from the crease. The ring sits as far beyond the fold as its pin sits before it.',
    'seam-cap':
      'Check the caps first. The fold must pass through the middle of both caps.',
    'seam-row-2': 'Compare the two distances here, on row two.',
    'seam-row-4': 'Compare the two distances here, on row four.',
    'seam-row-6': 'Compare the two distances here, on row six.',
    'seam-col-2': 'Compare the two distances here, in column two.',
    'seam-col-4': 'Compare the two distances here, in column four.',
    'seam-col-6': 'Compare the two distances here, in column six.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Cable Curator',
    bounceBack: 'Pattern Restorer',
    secure: 'Master of Folds',
  },
  collectible: 'kite',
  recap: [
    'Every edge must meet: a fold only works when the whole outline lands on itself.',
    'Matching points sit equally far from the crease, along a line at right angles to it.',
    'A point on the crease stays put.',
  ],
  sceneNotes:
    'Original cloth kites on a dune cable. Fixed pins are filled discs and loose rings are open circles, so shape, not colour, tells them apart. Tested folds leave a translucent trace, a dashed trace where a fold misses and an open marker at the first mismatch. The cable carries the kites, so flight never stands in for symmetry.',
  controls: (level) => {
    const data = kiteData(level);
    if (data.mode === 'guides') {
      const out: Control[] = [];
      for (const frame of data.frames)
        for (const guide of GUIDES)
          out.push(
            choice(
              guideKey(frame, guide),
              data.frames.length > 1
                ? `${frame.name}: ${mid(GUIDE_LABELS[guide])}`
                : GUIDE_LABELS[guide],
              { lay: 'Lay', lift: 'Lift' },
            ),
          );
      return out;
    }
    if (data.mode === 'pins')
      return data.pins.flatMap((pin) => {
        const keys = pinKeys(pin);
        const name = pin.label ? `Ring ${pin.label}` : 'Ring';
        return [
          range(keys.col, `${name} column`, 0, 8),
          range(keys.row, `${name} row`, 0, 8),
        ];
      });
    const vertical = data.orient === 'vertical';
    const corners = SEAM_KEYS.map((key, i) =>
      range(
        key,
        vertical
          ? `Right corner on row ${spoken(SEAM_LINES[i])}: column`
          : `Lower corner in column ${spoken(SEAM_LINES[i])}: row`,
        0,
        8,
      ),
    );
    return data.crease === null
      ? [
          choice('crease', vertical ? 'Fold (column)' : 'Fold (row)', {
            '3': '3',
            '4': '4',
            '5': '5',
          }),
          ...corners,
        ]
      : corners;
  },
  evaluate: (level, setup) => {
    const data = kiteData(level);
    if (data.mode === 'guides') return judgeGuides(level, data, setup);
    if (data.mode === 'pins') return judgePins(level, data, setup);
    return judgeSeam(level, data, setup);
  },
  describe: (level, setup) => {
    const data = kiteData(level);
    if (data.mode === 'guides')
      return data.frames
        .map((frame) => {
          const laid = GUIDES.filter(
            (guide) => setup[guideKey(frame, guide)] === 'lay',
          );
          return `${frame.name}: an outline with corners at ${spokenList(frame.outline.map(pointWords))}. Guides laid: ${
            laid.length
              ? spokenList(laid.map((g) => mid(GUIDE_LABELS[g])))
              : 'none'
          }.`;
        })
        .join(' ');
    if (data.mode === 'pins') {
      const fold =
        data.axis === 'col'
          ? `A vertical crease on column ${words(data.crease)}.`
          : `A horizontal crease on row ${words(data.crease)}.`;
      const items = data.pins.map((pin) => {
        const name = pin.label ? ` ${pin.label}` : '';
        return `Pin${name} at ${pointWords(pin.at)}; ring${name} at ${pointWords(ringAt(setup, pin))}.`;
      });
      return [fold, ...items].join(' ');
    }
    const crease = seamCrease(data, setup);
    const moving = seamMoving(setup);
    if (data.orient === 'vertical')
      return `A sail with its fold on column ${words(crease)}. The top cap runs from column ${words(data.capA[0])} to ${words(
        data.capA[1],
      )} and the bottom cap from column ${words(data.capB[0])} to ${words(data.capB[1])}. Left corners at columns ${spokenList(
        data.fixed.map(words),
      )}; right corners at columns ${spokenList(moving.map(words))}, on rows two, four and six.`;
    return `A sideways sail with its fold on row ${words(crease)}. The left cap runs from row ${words(data.capA[0])} to ${words(
      data.capA[1],
    )} and the right cap from row ${words(data.capB[0])} to ${words(data.capB[1])}. Upper corners at rows ${spokenList(
      data.fixed.map(words),
    )}; lower corners at rows ${spokenList(moving.map(words))}, in columns two, four and six.`;
  },
};
