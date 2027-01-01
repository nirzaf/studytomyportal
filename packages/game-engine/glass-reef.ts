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
 * Grade 9 Science (Sri Lanka), Part II, Chapter 14.1: reflection of light in
 * plane mirrors. Three views of one pocket theatre: the Fan (equal angles
 * measured from the normal), the Apparition (images on a 0 to 10 grid) and
 * the Weave (chains of diagonal mirrors on a two-by-two stage).
 */

export type Side = 'L' | 'C' | 'R';
export type Compass = 'north' | 'east' | 'south' | 'west';
export type SocketName = 'A' | 'B' | 'C' | 'D';
export type Fitting = 'O' | 'R' | 'F';
/** An edge port, named by its edge and the socket beside it, such as West A. */
export type Port = 'WA' | 'WC' | 'EB' | 'ED' | 'NA' | 'NB' | 'SC' | 'SD';

export const SOCKETS: readonly SocketName[] = ['A', 'B', 'C', 'D'];
export const PORTS: readonly Port[] = [
  'WA',
  'WC',
  'NA',
  'NB',
  'EB',
  'ED',
  'SC',
  'SD',
];
const EDGE_NAME: Readonly<Record<string, string>> = {
  W: 'West',
  E: 'East',
  N: 'North',
  S: 'South',
};
export const portName = (port: Port) => `${EDGE_NAME[port[0]]} ${port[1]}`;

export type ReefData =
  | {
      readonly mode: 'fan';
      /** Which side of the upward normal the source sits on. */
      readonly side: Side;
      /** The source's angle from the normal, which is the angle of incidence. */
      readonly at: number;
      /** A painted arc measured from the mirror surface instead of the normal. */
      readonly painted?: number;
      /** Shows the true incidence arc, for the tutorial. */
      readonly arc?: boolean;
      readonly prize: 'pearl' | 'scallop' | 'upright' | 'coral';
    }
  | {
      readonly mode: 'apparition';
      /** image: place the image pin; restore: place the real bead for a fixed image mark. */
      readonly kind: 'image' | 'restore';
      /** x: a vertical mirror along x = m; y: a horizontal mirror along y = m. */
      readonly axis: 'x' | 'y';
      readonly mirror: number;
      /** The real object for image levels, or the scripted image mark for restore. */
      readonly point: readonly [number, number];
      /** Which way the reflecting face looks along the perpendicular axis. */
      readonly front: 1 | -1;
      /** Show the first dotted extension before any test (guided level). */
      readonly first?: boolean;
      readonly prize: 'minnow' | 'starfish' | 'lantern' | 'seafan';
    }
  | {
      readonly mode: 'weave';
      readonly entry: Port;
      readonly goal: Port;
      readonly prize: 'shell' | 'creature' | 'coin' | 'home';
    };

const ID = 'glass-reef';
const DATA: Readonly<Record<string, ReefData>> = {
  [`${ID}-l1`]: { mode: 'fan', side: 'L', at: 30, arc: true, prize: 'pearl' },
  [`${ID}-l2`]: {
    mode: 'apparition',
    kind: 'image',
    axis: 'x',
    mirror: 4,
    point: [2, 6],
    front: -1,
    first: true,
    prize: 'minnow',
  },
  [`${ID}-l3`]: {
    mode: 'fan',
    side: 'R',
    at: 60,
    painted: 30,
    prize: 'scallop',
  },
  [`${ID}-l4`]: {
    mode: 'apparition',
    kind: 'image',
    axis: 'y',
    mirror: 6,
    point: [7, 3],
    front: -1,
    prize: 'starfish',
  },
  [`${ID}-l5`]: { mode: 'weave', entry: 'WA', goal: 'ED', prize: 'shell' },
  [`${ID}-l6`]: { mode: 'fan', side: 'C', at: 0, prize: 'upright' },
  [`${ID}-l7`]: {
    mode: 'apparition',
    kind: 'restore',
    axis: 'x',
    mirror: 6,
    point: [9, 4],
    front: -1,
    prize: 'lantern',
  },
  [`${ID}-l8`]: { mode: 'weave', entry: 'WA', goal: 'NB', prize: 'creature' },
  [`${ID}-r1`]: { mode: 'fan', side: 'L', at: 75, painted: 15, prize: 'coral' },
  [`${ID}-r2`]: {
    mode: 'apparition',
    kind: 'image',
    axis: 'y',
    mirror: 5,
    point: [3, 8],
    front: 1,
    prize: 'seafan',
  },
  [`${ID}-r3`]: { mode: 'weave', entry: 'WA', goal: 'SD', prize: 'coin' },
  [`${ID}-bonus`]: { mode: 'weave', entry: 'EB', goal: 'WA', prize: 'home' },
};

export function reefData(level: Level): ReefData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No reef data for ${level.id}`);
  return data;
}
const short = (level: Level) => level.id.slice(ID.length + 1);

/* ---------- Words ---------- */

/** Whole numbers up to ninety-nine, read aloud. */
export function say(value: number): string {
  if (value < 0) return `minus ${say(-value)}`;
  if (value < 60) return spoken(value);
  const tens = ['sixty', 'seventy', 'eighty', 'ninety'][
    Math.floor(value / 10) - 6
  ];
  return value % 10 ? `${tens}-${spoken(value % 10)}` : tens;
}
const point = (x: number, y: number) => `${say(x)}, ${say(y)}`;

/* ---------- The Fan ---------- */

export const FAN_ANGLES = [0, 15, 30, 45, 60, 75] as const;
/** Catcher positions from left to right across the fan. */
export const FAN_PLACES: readonly string[] = [
  'L75',
  'L60',
  'L45',
  'L30',
  'L15',
  'C',
  'R15',
  'R30',
  'R45',
  'R60',
  'R75',
];
/** A fan position as a signed angle: negative to the left of the normal. */
export function signedPlace(place: string): number {
  if (place === 'C') return 0;
  const angle = Number(place.slice(1));
  return place[0] === 'L' ? -angle : angle;
}
export const placeLabel = (place: string) =>
  place === 'C'
    ? 'Centre'
    : `${place[0] === 'L' ? 'Left' : 'Right'} ${place.slice(1)}°`;
const placeWords = (place: string) =>
  place === 'C'
    ? 'Centre'
    : `${place[0] === 'L' ? 'Left' : 'Right'} ${say(Number(place.slice(1)))} degrees`;
export const sourcePlace = (data: Extract<ReefData, { mode: 'fan' }>) =>
  data.side === 'C' || data.at === 0 ? 'C' : `${data.side}${data.at}`;
/** Where the reflected ray meets the fan: the same angle across the normal. */
export function reflectedPlace(data: Extract<ReefData, { mode: 'fan' }>) {
  if (data.at === 0) return 'C';
  return `${data.side === 'L' ? 'R' : 'L'}${data.at}`;
}

function judgeFan(
  id: string,
  data: Extract<ReefData, { mode: 'fan' }>,
  setup: Setup,
): Verdict {
  const angle = Number(setup.angle);
  if (angle !== data.at) {
    if (id === 'l3' && angle === data.painted) return no('reef-l3-floor');
    if (id === 'l6' && angle > 0) return no('reef-l6-gap');
    return no('reef-normal');
  }
  if (setup.catcher !== reflectedPlace(data)) {
    if (id === 'l1' && setup.catcher === sourcePlace(data))
      return no('reef-l1-same');
    return no('reef-copy');
  }
  return yes;
}

/* ---------- The Apparition ---------- */

type Apparition = Extract<ReefData, { mode: 'apparition' }>;

/** The partner of a point across the level's mirror. */
export function partner(
  data: Apparition,
  [x, y]: readonly [number, number],
): [number, number] {
  return data.axis === 'x'
    ? [2 * data.mirror - x, y]
    : [x, 2 * data.mirror - y];
}
/** The real object of an apparition, given the pin. */
export function realObject(data: Apparition, setup: Setup): [number, number] {
  return data.kind === 'restore'
    ? [Number(setup.x), Number(setup.y)]
    : [data.point[0], data.point[1]];
}
/** The point the scene's real light seems to come from, given the pin. */
export function trueImage(data: Apparition, setup: Setup): [number, number] {
  return partner(data, realObject(data, setup));
}
/** Whether a point sits strictly in front of the reflecting face. */
export function inFront(data: Apparition, [x, y]: readonly [number, number]) {
  const across = data.axis === 'x' ? x : y;
  return (across - data.mirror) * data.front > 0;
}

function judgeApparition(id: string, data: Apparition, setup: Setup): Verdict {
  const x = Number(setup.x);
  const y = Number(setup.y);
  const across = data.axis === 'x' ? x : y;
  const along = data.axis === 'x' ? y : x;
  if (data.kind === 'restore') {
    if (!inFront(data, [x, y])) return no('reef-l7-front');
    const [mx, my] = data.point;
    if (along !== (data.axis === 'x' ? my : mx)) return no('reef-keep');
    const [ix, iy] = partner(data, [x, y]);
    if (ix !== mx || iy !== my) return no('reef-gaps');
    return yes;
  }
  const [ox, oy] = data.point;
  const [tx, ty] = partner(data, data.point);
  const behind = (across - data.mirror) * data.front < 0;
  if (!behind) {
    if (id === 'l2' && across === data.mirror) return no('reef-l2-surface');
    return no('reef-side');
  }
  if (along !== (data.axis === 'x' ? oy : ox)) {
    if (id === 'l4' && x === oy) return no('reef-l4-swap');
    return no('reef-keep');
  }
  if (across !== (data.axis === 'x' ? tx : ty)) return no('reef-gaps');
  return yes;
}

/* ---------- The Weave ---------- */

const CELL: Readonly<Record<SocketName, readonly [number, number]>> = {
  A: [0, 0],
  B: [1, 0],
  C: [0, 1],
  D: [1, 1],
};
const AT = (col: number, row: number): SocketName | null =>
  col < 0 || col > 1 || row < 0 || row > 1
    ? null
    : (['A', 'B', 'C', 'D'] as const)[row * 2 + col];
export const STEP: Readonly<Record<Compass, readonly [number, number]>> = {
  north: [0, -1],
  east: [1, 0],
  south: [0, 1],
  west: [-1, 0],
};
const RISE: Readonly<Record<Compass, Compass>> = {
  east: 'north',
  north: 'east',
  west: 'south',
  south: 'west',
};
const FALL: Readonly<Record<Compass, Compass>> = {
  east: 'south',
  south: 'east',
  west: 'north',
  north: 'west',
};
const EDGE_OF: Readonly<Record<Compass, string>> = {
  north: 'N',
  east: 'E',
  south: 'S',
  west: 'W',
};
/** The socket a port sits beside and the direction a pulse entering there travels. */
export function entering(port: Port): {
  socket: SocketName;
  dir: Compass;
} {
  const dir: Compass =
    port[0] === 'W'
      ? 'east'
      : port[0] === 'E'
        ? 'west'
        : port[0] === 'N'
          ? 'south'
          : 'north';
  return { socket: port[1] as SocketName, dir };
}

export interface TraceStep {
  readonly socket: SocketName;
  readonly from: Compass;
  readonly to: Compass;
  readonly fitting: Fitting;
}
export interface Trace {
  readonly steps: readonly TraceStep[];
  /** The port where the pulse leaves the stage, or null for a loop. */
  readonly exit: Port | null;
  readonly turns: number;
  readonly used: ReadonlySet<SocketName>;
}

export const fittingOf = (setup: Setup, socket: SocketName): Fitting => {
  const value = setup[socket.toLowerCase()];
  return value === 'R' || value === 'F' ? value : 'O';
};

/** Follows the pulse from its entry port until it leaves or repeats itself. */
export function trace(entry: Port, setup: Setup): Trace {
  const steps: TraceStep[] = [];
  const used = new Set<SocketName>();
  const seen = new Set<string>();
  let { socket, dir } = entering(entry);
  let turns = 0;
  for (;;) {
    const key = `${socket}-${dir}`;
    if (seen.has(key)) return { steps, exit: null, turns, used };
    seen.add(key);
    const fitting = fittingOf(setup, socket);
    const out = fitting === 'R' ? RISE[dir] : fitting === 'F' ? FALL[dir] : dir;
    if (fitting !== 'O') {
      turns += 1;
      used.add(socket);
    }
    steps.push({ socket, from: dir, to: out, fitting });
    const [col, row] = CELL[socket];
    const next = AT(col + STEP[out][0], row + STEP[out][1]);
    if (!next)
      return {
        steps,
        exit: `${EDGE_OF[out]}${socket}` as Port,
        turns,
        used,
      };
    socket = next;
    dir = out;
  }
}
/** The first fitted mirror, in alphabetical order, that no light reached. */
export function spareMirror(setup: Setup, result: Trace): SocketName | null {
  return (
    SOCKETS.find(
      (socket) => fittingOf(setup, socket) !== 'O' && !result.used.has(socket),
    ) ?? null
  );
}

function judgeWeave(
  id: string,
  data: Extract<ReefData, { mode: 'weave' }>,
  setup: Setup,
): Verdict {
  const result = trace(data.entry, setup);
  if (result.exit !== data.goal) {
    if (id === 'l5' && result.exit === 'NB') return no('reef-l5-north-b');
    if (id === 'l8' && result.exit === 'ED') return no('reef-l8-east-d');
    // Two-sided mirrors are reversible, so a pulse from an edge always leaves.
    return no(
      result.exit ? `reef-exit-${result.exit.toLowerCase()}` : 'reef-count',
    );
  }
  const spare = spareMirror(setup, result);
  if (spare) return no(`reef-spare-${spare.toLowerCase()}`);
  if (Number(setup.turns) !== result.turns) return no('reef-count');
  return yes;
}

const FITTING_WORDS: Readonly<Record<Fitting, string>> = {
  O: 'open',
  R: 'Rise',
  F: 'Fall',
};
const DIR_WORDS: Readonly<Record<Compass, string>> = {
  north: 'northwards',
  east: 'eastwards',
  south: 'southwards',
  west: 'westwards',
};
/** The ordered trace in words, for the success line and the recap. */
export function traceWords(result: Trace): string {
  const path = result.steps.map((step) => step.socket).join(', ');
  const exit = result.exit ? `out at ${portName(result.exit)}` : 'in a loop';
  return `through ${path}, ${exit}, with ${say(result.turns)} ${result.turns === 1 ? 'turn' : 'turns'}`;
}

/* ---------- Levels ---------- */

const fan = levelsFor('angle', 'fan');
const apparition = levelsFor('image', 'apparition');
const weave = levelsFor('route', 'weave');

const exitMessage = (port: Port) =>
  `The light left at ${portName(port)}. Trace back from the requested port.`;
const spareMessage = (socket: SocketName) =>
  `Socket ${socket}: this mirror never caught light. Return it to the tray by choosing Open.`;

export const glassReef: GameDefinition = {
  id: 'glass-reef',
  title: 'The Glass Reef',
  genre: 'Light-and-illusion puzzle',
  setting:
    'A pocket theatre shaped like a coral reef, where a luminous bead seems to swim behind a silver wall.',
  role: 'Illusion designer',
  guide: {
    name: 'Nelu',
    description:
      'the illusionist who runs the reef theatre and whose bead trick has gone wrong',
  },
  intro: [
    'Nelu’s signature trick makes one small luminous bead appear to swim behind a silver wall. Tonight the bead has appeared in entirely the wrong place.',
    'I can see a fish back there. Why can’t I catch its picture on the screen?',
    'Trace the travelling light. Then discover where it seems to come from.',
  ],
  invitation: 'Lift the curtain',
  mission:
    'Catch reflected rays, pin down where creatures appear to be and turn mirrors to draw a luminous path across the stage.',
  testLabel: 'Send the light',
  skills: [
    {
      id: 'angle',
      label: 'Apply equal angles',
      objective:
        'Predict a reflected ray from its angle to the normal: the angle of reflection equals the angle of incidence.',
      mechanic:
        'Set an angle gauge at the point of incidence and slide a catcher along the fan.',
      evidence: 'The gauge and the catcher agree with the source geometry.',
    },
    {
      id: 'image',
      label: 'Locate an image',
      objective:
        'Locate a virtual image, or the object that makes it, using equal perpendicular distances.',
      mechanic:
        'Move a dotted image pin, then work backwards to place an actual bead.',
      evidence:
        'Both coordinates agree, and the real light stays in front of the reflecting face.',
    },
    {
      id: 'route',
      label: 'Chain reflections',
      objective:
        'Plan multiple reflections, where more than one route can be valid.',
      mechanic:
        'Set four mirror sockets and predict the number of turns before releasing a pulse.',
      evidence:
        'The pulse reaches the named exit, uses every fitted mirror and takes the predicted number of turns.',
    },
  ],
  levels: [
    fan(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Catch a spark',
        story:
          'I’ve put the catcher beside the pearl. Will the spark come back here?',
        task: 'Set the incoming angle. Put the catcher on the outgoing path.',
        hints: [
          'Find the upright line.',
          'Keep the same angle.',
          'Set thirty and Right thirty.',
        ],
        success: 'The two angles match across the normal.',
        support:
          'A transparent copy of the pearl’s arc folds across the normal, onto the other side.',
      },
      {},
      { angle: 30, catcher: 'L30' },
      { angle: 30, catcher: 'R30' },
    ),
    apparition(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The missing minnow',
        story: 'Pin where the eye seems to be when you look in.',
        task: 'Place the dotted eye behind the mirror.',
        hints: [
          'Keep row six.',
          'Walk two spaces beyond the mirror.',
          'Choose six, six.',
        ],
        success:
          'Two spaces in front, two spaces behind. The returning light is still in front.',
        support:
          'Two matching brackets measure the eye’s distance to the mirror and the same distance behind it.',
      },
      {},
      { x: 4, y: 6 },
      { x: 6, y: 6 },
    ),
    fan(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The painted angle',
        story: 'The painter used the bottom edge of the stage.',
        task: 'Read the angle from the normal and catch the reflected light.',
        hints: [
          'Find the right angle.',
          'Take thirty from ninety.',
          'Choose sixty and Left sixty.',
        ],
        success: 'Thirty from the surface leaves sixty to the normal.',
        support:
          'A quarter circle is split into two labelled arcs: thirty degrees from the surface and sixty degrees from the normal.',
      },
      {},
      { angle: 30, catcher: 'L30' },
      { angle: 60, catcher: 'L60' },
    ),
    apparition(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'A ceiling of silver',
        story:
          'Our mirror has moved overhead. Watch which coordinate stays still.',
        task: 'Mark the apparent position of the starfish bead.',
        hints: [
          'Keep the column.',
          'Count from row three to six.',
          'Go three higher. Choose seven, nine.',
        ],
        success:
          'Three rows below became three rows above. Column seven stayed put.',
        support:
          'A vertical ruler drops through column seven, marking three equal gaps on each side of the mirror.',
      },
      {},
      { x: 3, y: 7 },
      { x: 7, y: 9 },
    ),
    weave(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The crossed currents',
        story:
          'You can cross the top first or dive straight down. The shell needs the same spark.',
        task: 'Reach East D. Pack away unused mirrors and predict the bends.',
        hints: [
          'Choose where to turn down.',
          'A second turn must restore eastward travel.',
          'Fit Fall at B and D. Leave A and C open. Count two.',
        ],
        success: 'Two turns put the light back on an eastward path.',
        support:
          'At socket B, one arrow shows where the light would go for each choice: Open carries on east, Rise sends it north and Fall sends it south.',
      },
      {},
      { a: 'O', b: 'R', c: 'O', d: 'O', turns: 1 },
      { a: 'O', b: 'F', c: 'O', d: 'F', turns: 2 },
    ),
    fan(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'A path with no corner',
        story:
          'The pearl is directly over its own reflection. Where does the outgoing spark fit?',
        task: 'Set the incidence and catch the returning ray.',
        hints: [
          'Look straight down.',
          'No gap means zero.',
          'Set zero and Centre.',
        ],
        success: 'The ray lies on the normal. Both angles are zero.',
        support:
          'The two arrows are shown one after the other on the same fixed line: first down to the mirror, then straight back up.',
      },
      {},
      { angle: 75, catcher: 'R75' },
      { angle: 0, catcher: 'C' },
    ),
    apparition(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The empty lantern',
        story: 'Someone has left me the picture and taken the prop.',
        task: 'Move the real bead so the image appears at the script mark.',
        hints: [
          'Start at the dotted mark.',
          'Count back to six and repeat the distance.',
          'Place the bead at three, four.',
        ],
        success:
          'The prop is three spaces in front. Its picture appears three behind.',
        support:
          'The two equal distances unfold as one six-space strip, with the mirror in the middle.',
      },
      {},
      { x: 5, y: 4 },
      { x: 3, y: 4 },
    ),
    weave(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The creature in the current',
        story: 'The exit decides where we look. The path decides what we see.',
        task: 'Reach North B. Use every fitted mirror. Predict how many times the pulse turns.',
        hints: [
          'Trace backwards from North B.',
          'You can enter B from the left or below.',
          'Use only Rise at B. Count one.',
        ],
        success: 'Different journeys delivered the same light.',
        support:
          'Two ghosted arrows show the only ways into the roof opening: along the top row into B, or up the right-hand column into B.',
      },
      {},
      { a: 'F', b: 'O', c: 'F', d: 'O', turns: 2 },
      { a: 'O', b: 'R', c: 'O', d: 'O', turns: 1 },
    ),
  ],
  reviews: [
    fan(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Coral arc',
        story: 'Read the floor mark again.',
        task: 'A left source makes 15° with the surface. Set incidence and catcher.',
        hints: [
          'Find the normal.',
          'Subtract fifteen from ninety.',
          'Use seventy-five and Right seventy-five.',
        ],
        success: 'Fifteen measured the other part. The coral shines.',
        support:
          'The quarter circle is marked in six equal slices of fifteen degrees, counted from the floor and from the normal.',
      },
      {},
      { angle: 15, catcher: 'R15' },
      { angle: 75, catcher: 'R75' },
    ),
    apparition(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Sea fan',
        story: 'This fan hangs above the silver floor.',
        task: 'Find the image of (3, 8) across y = 5.',
        hints: [
          'Keep column three.',
          'Count three down from five.',
          'Choose three, two.',
        ],
        success: 'Go as far below as the fan sits above. The fan has a twin.',
        support:
          'Three labelled gaps above the mirror are mirrored as three labelled gaps below it.',
      },
      {},
      { x: 3, y: 5 },
      { x: 3, y: 2 },
    ),
    weave(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Sand dollar',
        story: 'The coin lies below D.',
        task: 'Send West A to South D and predict the turns. Stow spare mirrors.',
        hints: [
          'Trace up from the floor.',
          'One mirror can work.',
          'Fit only Fall at B. Count one.',
        ],
        success:
          'Arrive at D heading south or turn there. The coin turns over.',
        support:
          'The last part of the path is sketched: a vertical line from D down to South D.',
      },
      {},
      { a: 'O', b: 'R', c: 'O', d: 'O', turns: 1 },
      { a: 'O', b: 'F', c: 'O', d: 'O', turns: 1 },
    ),
  ],
  bonus: weave(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The silent crossing',
      story: 'Can the straight line hide a much longer journey?',
      task: 'Enter from East B. Finish at West A. Stow spare mirrors and count turns.',
      hints: [
        'A straight line needs no mirror.',
        'Return every spare.',
        'Clear all four and choose zero.',
      ],
      success: 'Both paths can lead home.',
      support:
        'The direct line from East B to West A is drawn over the stage, crossing the top row.',
    },
    {},
    { a: 'O', b: 'O', c: 'R', d: 'O', turns: 0 },
    { a: 'O', b: 'O', c: 'O', d: 'O', turns: 0 },
  ),
  misconceptions: {
    'reef-normal':
      'Measure from the perpendicular. The angle of incidence starts at the upright normal, not at the mirror.',
    'reef-copy':
      'Copy the angle across the normal. The light leaves on the other side at the same angle.',
    'reef-side':
      'Cross to the opposite side. A plane mirror’s image appears behind the glass.',
    'reef-keep':
      'Keep the coordinate along the mirror. Only the distance across the mirror is mirrored.',
    'reef-gaps':
      'Count the perpendicular gaps again. The image is as far behind the mirror as the object is in front.',
    'reef-count': 'Count reflections, including any return visit.',
    'reef-l1-same':
      'The arc is the right size. Look across the normal for its partner.',
    'reef-l2-surface':
      'That is the mirror surface. Measure the eye’s distance from it.',
    'reef-l3-floor':
      'Your gauge starts at the upright line. The painted arc starts at the floor.',
    'reef-l4-swap':
      'Turning the mirror does not swap the two coordinates. Follow a perpendicular line.',
    'reef-l5-north-b':
      'You sent the light upwards at B. The shell is on the lower row.',
    'reef-l6-gap':
      'Measure the gap between the incoming ray and the normal. They coincide.',
    'reef-l7-front':
      'The prop must shine on the reflecting face. Move it to the audience’s side.',
    'reef-l8-east-d':
      'The ray reached the lower right. A turn there could send it towards the roof.',
    'reef-exit-na': exitMessage('NA'),
    'reef-exit-nb': exitMessage('NB'),
    'reef-exit-eb': exitMessage('EB'),
    'reef-exit-ed': exitMessage('ED'),
    'reef-exit-wc': exitMessage('WC'),
    'reef-exit-sc': exitMessage('SC'),
    'reef-exit-sd': exitMessage('SD'),
    'reef-spare-b': spareMessage('B'),
    'reef-spare-c': spareMessage('C'),
    'reef-spare-d': spareMessage('D'),
  },
  badges: {
    finish: 'Curtain Raiser',
    bounceBack: 'Second Take',
    secure: 'Light Designer',
  },
  collectible: 'luminous playbill tile',
  recap: [
    'Measure from the normal: the angle of reflection equals the angle of incidence on the other side, and a ray along the normal comes straight back.',
    'Trace the reflected rays backwards. They appear to come from a point as far behind the plane mirror as the object is in front, on the same perpendicular line.',
    'Follow every reflection to find where light really goes: each mirror obeys the same rule, so different routes can reach the same exit.',
  ],
  sceneNotes:
    'A dark reef theatre drawn as original line art with Nelu’s props: a fan of fifteen-degree marks over a floor mirror, an eleven-by-eleven apparition grid with a hatched mirror back, and a two-by-two weave of mirror sockets with eight named edge ports. Travelling light is a solid line with arrowheads; geometric extensions behind a mirror are dotted and labelled, and no beam is ever drawn coming out of an image.',
  controls: (level) => {
    const data = reefData(level);
    if (data.mode === 'fan')
      return [
        range('angle', 'Angle of incidence, from the normal', 0, 75, 15, '°'),
        choice(
          'catcher',
          'Catcher position on the fan',
          Object.fromEntries(
            FAN_PLACES.map((place) => [place, placeLabel(place)]),
          ),
        ),
      ];
    if (data.mode === 'apparition') {
      const what = data.kind === 'restore' ? 'Real bead' : 'Image pin';
      return [
        range('x', `${what}: column x`, 0, 10),
        range('y', `${what}: row y`, 0, 10),
      ];
    }
    return [
      ...SOCKETS.map((socket): Control =>
        choice(socket.toLowerCase(), `Socket ${socket}`, {
          O: 'Open',
          R: 'Rise mirror (/)',
          F: 'Fall mirror (\\)',
        }),
      ),
      range('turns', 'Predicted turns', 0, 4),
    ];
  },
  evaluate: (level, setup) => {
    const data = reefData(level);
    const id = short(level);
    if (data.mode === 'fan') return judgeFan(id, data, setup);
    if (data.mode === 'apparition') return judgeApparition(id, data, setup);
    return judgeWeave(id, data, setup);
  },
  describe: (level, setup) => {
    const data = reefData(level);
    if (data.mode === 'fan') {
      const source =
        data.side === 'C'
          ? 'The pearl hangs at Centre, directly above the point where the normal meets the mirror.'
          : `The pearl shines from ${placeWords(sourcePlace(data))} towards the point where the normal meets the mirror.`;
      const painted = data.painted
        ? ` A painted arc measures ${say(data.painted)} degrees between the incoming ray and the mirror surface.`
        : '';
      return `A flat mirror lies along the stage floor with its normal pointing straight up. ${source}${painted} The angle gauge is set to ${say(Number(setup.angle))} degrees from the normal and the catcher sits at ${placeWords(String(setup.catcher))}.`;
    }
    if (data.mode === 'apparition') {
      const mirror =
        data.axis === 'x'
          ? `A vertical mirror stands along column ${say(data.mirror)}, reflecting towards the ${data.front < 0 ? 'left' : 'right'}.`
          : `A horizontal mirror runs along row ${say(data.mirror)}, reflecting ${data.front < 0 ? 'downwards' : 'upwards'}.`;
      const x = Number(setup.x);
      const y = Number(setup.y);
      if (data.kind === 'restore') {
        const shines = inFront(data, [x, y])
          ? 'It is on the audience’s side and its light reaches the mirror.'
          : 'It is on or behind the mirror, so no light reaches the reflecting face.';
        return `${mirror} The script marks a virtual lantern at ${point(data.point[0], data.point[1])}. The real bead is at ${point(x, y)}. ${shines}`;
      }
      const things: Record<string, string> = {
        minnow: 'The minnow’s glowing eye',
        starfish: 'The starfish bead',
        seafan: 'The sea fan’s bead',
        lantern: 'The bead',
      };
      return `${mirror} ${things[data.prize]} is at ${point(data.point[0], data.point[1])}, in front of the mirror. The dotted image pin is at ${point(x, y)}.`;
    }
    const sockets = SOCKETS.map(
      (socket) => `${socket} ${FITTING_WORDS[fittingOf(setup, socket)]}`,
    );
    const { dir } = entering(data.entry);
    return `A pulse enters at ${portName(data.entry)}, travelling ${DIR_WORDS[dir]}. The target is ${portName(data.goal)}. Sockets: ${spokenList(sockets)}. Predicted turns: ${say(Number(setup.turns))}.`;
  },
  successFor: (level, setup) => {
    const data = reefData(level);
    if (data.mode !== 'weave' || !glassReef.evaluate(level, setup).ok)
      return level.success;
    const result = trace(data.entry, setup);
    const route = `The pulse went ${traceWords(result)}.`;
    const id = short(level);
    if (id === 'l5')
      return `${level.success} ${route} ${setup.b === 'F' ? 'The upper route draws a curling wave.' : 'The lower route draws a diving wave.'}`;
    if (id === 'l8')
      return `${level.success} ${route} ${result.turns === 1 ? 'A jellyfish canopy opens over the roof.' : 'A seahorse curls up from the lower corners.'}`;
    if (id === 'r3') return `${level.success} ${route}`;
    if (id === 'bonus')
      return `${level.success} ${route} ${result.turns === 0 ? 'A silver thread runs straight home.' : 'A woven knot of light leads home.'}`;
    return level.success;
  },
  ending: {
    label: 'Reveal the other creature',
    invite:
      'Before you send the light, predict: which sockets need mirrors for the other creature, and how many times will the pulse turn?',
    question:
      'Route the beam to the other creature. Which turn changed and which reflection rule stayed the same?',
    alternate: (solved) => ({
      ...solved,
      turns: Number(solved.turns) === 1 ? 3 : 1,
    }),
    name: (_level, setup) =>
      trace('WA', setup).turns === 3 ? 'Seahorse' : 'Jellyfish',
  },
};
