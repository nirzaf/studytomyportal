import { levelsFor } from './level';
import {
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
 * Grade 9 Science (Sri Lanka), Part I, Chapter 5: pressure exerted by solids.
 * Every lowered scale touches the clay with 1 m². The piston force is the
 * whole perpendicular force on the panel, so pressure = force ÷ contact area.
 */

/** The picture a print reveals when its pressure is inside its band. */
export type Motif =
  | 'paw'
  | 'reed'
  | 'ripple'
  | 'dragonfly'
  | 'drum'
  | 'drum-big'
  | 'tip'
  | 'curl'
  | 'spray'
  | 'fish'
  | 'bank-up'
  | 'bank-down'
  | 'wing-left'
  | 'body'
  | 'wing-right'
  | 'otter'
  | 'shell'
  | 'shell-small'
  | 'stream-left'
  | 'stream-mid'
  | 'stream-right'
  | 'shore-left'
  | 'channel'
  | 'shore-right';

/** A pressure band in pascals. A missing end has no limit. */
export interface Band {
  readonly lo: number | null;
  readonly hi: number | null;
}

/** One print on the strip: its piston, its fan (or a fixed area) and its band. */
export interface Print extends Band {
  readonly label: string;
  readonly motif: Motif;
  /** Fixed force in newtons, when the piston is locked. */
  readonly force?: number;
  /** Fixed contact in square metres, when the fan is pinned. */
  readonly area?: number;
  /** A protected bank must stay blank: its band is an upper limit only. */
  readonly guard?: boolean;
}

export type ClayData =
  | {
      readonly mode: 'rubbing';
      readonly motif: Motif;
      readonly cols: number;
      readonly rows: number;
      /** Raised or folded scales, as [column, row] from the front left. */
      readonly raised: readonly (readonly [number, number])[];
      readonly forces: readonly number[];
      /** What the raised scales are called on screen. */
      readonly gap: 'raised' | 'folded' | 'tucked';
    }
  | {
      readonly mode: 'stride';
      /** Which control is locked for both steps. */
      readonly lock: 'force' | 'area';
      readonly prints: readonly Print[];
    }
  | {
      readonly mode: 'mural';
      readonly prints: readonly Print[];
    };

export const STOCK = 12;
export const FORCES = [60, 120, 180, 240, 300, 360] as const;

const ID = 'clayback-parade';
const print = (
  label: string,
  motif: Motif,
  band: Band,
  extra: Partial<Print> = {},
): Print => ({ label, motif, ...band, ...extra });
const band = (lo: number | null, hi: number | null): Band => ({ lo, hi });

export const DATA: Readonly<Record<string, ClayData>> = {
  [`${ID}-l1`]: {
    mode: 'rubbing',
    motif: 'paw',
    cols: 2,
    rows: 2,
    raised: [],
    forces: [160],
    gap: 'raised',
  },
  [`${ID}-l2`]: {
    mode: 'stride',
    lock: 'force',
    prints: [
      print('Reed', 'reed', band(35, 45), { force: 120 }),
      print('Ripple', 'ripple', band(20, 20), { force: 120 }),
    ],
  },
  [`${ID}-l3`]: {
    mode: 'rubbing',
    motif: 'dragonfly',
    cols: 4,
    rows: 2,
    raised: [
      [1, 0],
      [2, 0],
    ],
    forces: [240],
    gap: 'raised',
  },
  [`${ID}-l4`]: {
    mode: 'stride',
    lock: 'area',
    prints: [
      print('Small drum', 'drum', band(50, 70), { area: 3 }),
      print('Big drum', 'drum-big', band(95, 105), { area: 3 }),
    ],
  },
  [`${ID}-l5`]: {
    mode: 'mural',
    prints: [
      print('Tail tip', 'tip', band(60, 60), { force: 120 }),
      print('Curl', 'curl', band(24, 30), { force: 120 }),
      print('Spray', 'spray', band(20, 24), { force: 120 }),
    ],
  },
  [`${ID}-l6`]: {
    mode: 'rubbing',
    motif: 'fish',
    cols: 3,
    rows: 2,
    raised: [[2, 1]],
    forces: [180, 120],
    gap: 'folded',
  },
  [`${ID}-l7`]: {
    mode: 'stride',
    lock: 'force',
    prints: [
      print('Near bank', 'bank-up', band(60, 60), { force: 120 }),
      print('Far bank', 'bank-down', band(60, 60), { force: 240 }),
    ],
  },
  [`${ID}-l8`]: {
    mode: 'mural',
    prints: [
      print('Left wing', 'wing-left', band(30, 40), { force: 120 }),
      print('Body', 'body', band(30, 45), { force: 180 }),
      print('Right wing', 'wing-right', band(60, 120), { force: 240 }),
    ],
  },
  [`${ID}-r1`]: {
    mode: 'rubbing',
    motif: 'otter',
    cols: 3,
    rows: 2,
    raised: [
      [0, 1],
      [2, 1],
    ],
    forces: [200, 80],
    gap: 'tucked',
  },
  [`${ID}-r2`]: {
    mode: 'stride',
    lock: 'force',
    prints: [
      print('First shell', 'shell', band(60, 60), { force: 180 }),
      print('Second shell', 'shell-small', band(60, 60), { force: 120 }),
    ],
  },
  [`${ID}-r3`]: {
    mode: 'mural',
    prints: [
      print('Left stream', 'stream-left', band(24, 30), { force: 120 }),
      print('Centre stream', 'stream-mid', band(80, 120), { force: 240 }),
      print('Right stream', 'stream-right', band(30, 36), { force: 180 }),
    ],
  },
  [`${ID}-bonus`]: {
    mode: 'mural',
    prints: [
      print('Left bank', 'shore-left', band(null, 36), {
        force: 180,
        guard: true,
      }),
      print('Middle', 'channel', band(60, null), { force: 120 }),
      print('Right bank', 'shore-right', band(null, 60), {
        force: 240,
        guard: true,
      }),
    ],
  },
};

export function clayData(level: Level): ClayData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No print data for ${level.id}`);
  return data;
}

const sum = (values: readonly number[]) =>
  values.reduce((total, value) => total + value, 0);

/** Lowered scales on a rubbing pad, each 1 m² of contact. */
export const contactOf = (data: Extract<ClayData, { mode: 'rubbing' }>) =>
  data.cols * data.rows - data.raised.length;
export const isRaised = (
  data: Extract<ClayData, { mode: 'rubbing' }>,
  col: number,
  row: number,
) => data.raised.some(([c, r]) => c === col && r === row);

/** Plates assigned across the feet of a mural. */
export const plates = (setup: Setup) =>
  Number(setup.a1) + Number(setup.a2) + Number(setup.a3);

/** How a print looks on the peeled sheet. */
export type PrintState = 'faint' | 'fill' | 'spread' | 'blank' | 'inked';

export interface Reading {
  readonly print: Print;
  readonly force: number;
  readonly area: number;
  /** Exact pressure; every scripted reading is a whole number of pascals. */
  readonly pressure: number;
  readonly state: PrintState;
}

/** Compares force with the band's limits times the area, so no rounding happens. */
export function stateOf(
  item: Band & { guard?: boolean },
  force: number,
  area: number,
): PrintState {
  const below = item.lo !== null && force < item.lo * area;
  const above = item.hi !== null && force > item.hi * area;
  if (item.guard) return above ? 'inked' : 'blank';
  if (below) return 'faint';
  if (above) return 'spread';
  return 'fill';
}

/** The force and area each print receives under a setup, in walking order. */
export function readings(level: Level, setup: Setup): Reading[] {
  const data = clayData(level);
  if (data.mode === 'rubbing') return [];
  return data.prints.map((item, i) => {
    const force = item.force ?? Number(setup[`f${i + 1}`]);
    const area = item.area ?? Number(setup[`a${i + 1}`]);
    return {
      print: item,
      force,
      area,
      pressure: force / area,
      state: stateOf(item, force, area),
    };
  });
}

/** The rubbing's true contact, total force and pressure. */
export function rubbing(level: Level) {
  const data = clayData(level);
  if (data.mode !== 'rubbing') throw new Error(`${level.id} is not a rubbing`);
  const area = contactOf(data);
  const force = sum(data.forces);
  return { data, area, force, pressure: force / area };
}

export type Bird = 'kingfisher' | 'heron' | 'kite';
/** The bird a finale print makes: the wider wing decides the flight. */
export function birdOf(setup: Setup): Bird {
  const left = Number(setup.a1);
  const right = Number(setup.a3);
  if (right > left) return 'kingfisher';
  if (left > right) return 'heron';
  return 'kite';
}
export const BIRD_NAMES: Readonly<Record<Bird, string>> = {
  kingfisher: 'Diving kingfisher',
  heron: 'Turning heron',
  kite: 'Gliding kite',
};

/** The tail a solved Level 5 makes. */
export const tailOf = (setup: Setup): 'fan' | 'spiral' =>
  Number(setup.a2) === Number(setup.a3) ? 'spiral' : 'fan';

const SPECIFIC: Readonly<Record<string, string>> = {
  'clay-l1-two': 'The back row touches too. Count both rows.',
  'clay-l2-faint': 'The push is spreading too widely. Fold some scales in.',
  'clay-l3-eight':
    'The outline includes two air gaps. What actually left a mark?',
  'clay-l4-weak':
    'Three squares share that force. Each needs close to one hundred newtons.',
  'clay-l5-tip': 'Thirty pascals leaves the tip faint. Concentrate the push.',
  'clay-l6-fifty': 'One folded scale is still carrying no load.',
  'clay-l7-equal':
    'Equal areas with a doubled force give twice the pressure on the second bank.',
  'clay-l8-five':
    'That gives 48 Pa. The lowest working pressure here is 60 Pa.',
  'clay-r1-small': 'Include the smaller push too.',
  'clay-r2-fewer': 'The lighter step needs fewer scales.',
  'clay-r3-centre': 'Narrow the centre to increase its pressure.',
  'clay-bonus-outer': 'The outer feet must spread their load.',
};

const ORDINAL = ['first', 'second', 'third'] as const;

/** The level's own feedback, checked before the general explanations. */
function levelFeedback(
  short: string,
  setup: Setup,
  list: Reading[],
): string | null {
  const a = (n: number) => Number(setup[`a${n}`]);
  switch (short) {
    case 'l2':
      return list[0].state === 'faint' ? 'clay-l2-faint' : null;
    case 'l4':
      return Number(setup.f2) < 300 ? 'clay-l4-weak' : null;
    case 'l5':
      return a(1) === 4 ? 'clay-l5-tip' : null;
    case 'l7':
      return a(1) === a(2) ? 'clay-l7-equal' : null;
    case 'l8':
      return a(3) === 5 ? 'clay-l8-five' : null;
    case 'r2':
      return a(2) >= a(1) ? 'clay-r2-fewer' : null;
    case 'r3':
      return list[1].state === 'faint' ? 'clay-r3-centre' : null;
    case 'bonus':
      return list[0].state === 'inked' && list[2].state === 'inked'
        ? 'clay-bonus-outer'
        : null;
    default:
      return null;
  }
}

function judge(level: Level, setup: Setup): Verdict {
  const data = clayData(level);
  const short = level.id.slice(ID.length + 1);
  if (data.mode === 'rubbing') {
    const truth = rubbing(level);
    const area = Number(setup.area);
    const pressure = Number(setup.pressure);
    if (short === 'l1' && area === 2) return no('clay-l1-two');
    if (short === 'l3' && area === 8) return no('clay-l3-eight');
    if (short === 'l6' && pressure === 50) return no('clay-l6-fifty');
    if (short === 'r1' && pressure === 50) return no('clay-r1-small');
    // The frame is checked against the real contact, then the dial against force ÷ contact.
    if (area !== truth.area) return no('count-contact');
    if (pressure * truth.area !== truth.force) return no('share-force');
    return yes;
  }
  if (data.mode === 'mural') {
    const used = plates(setup);
    if (used < STOCK) return no('rack-left');
    if (used > STOCK) return no('rack-over');
  }
  const list = readings(level, setup);
  const specific = levelFeedback(short, setup, list);
  if (specific) return no(specific);
  for (const [i, item] of list.entries()) {
    if (item.state === 'faint') return no(`faint-${i + 1}`);
    if (item.state === 'spread') return no(`spread-${i + 1}`);
    if (item.state === 'inked') return no(`bank-${i + 1}`);
  }
  return yes;
}

/* ---------- Words for the screen reader ---------- */

/** Forces and pressures read as figures; small counts as words. */
const say = (value: number) => String(value);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const squares = (value: number) =>
  `${spoken(value)} square ${value === 1 ? 'metre' : 'metres'}`;
const scales = (value: number) =>
  `${spoken(value)} ${value === 1 ? 'scale' : 'scales'}`;
const pascals = (value: number) =>
  `${say(value)} ${value === 1 ? 'pascal' : 'pascals'}`;
export function bandWords(item: Band): string {
  if (item.lo !== null && item.hi !== null)
    return item.lo === item.hi
      ? `exactly ${pascals(item.lo)}`
      : `${say(item.lo)} to ${pascals(item.hi)}`;
  if (item.hi !== null) return `at or below ${pascals(item.hi)}`;
  return `${pascals(item.lo ?? 0)} or more`;
}
/** A short band label for the picture, such as “35–45 Pa”. */
export function bandText(item: Band): string {
  if (item.lo !== null && item.hi !== null)
    return item.lo === item.hi ? `${item.lo} Pa` : `${item.lo}–${item.hi} Pa`;
  if (item.hi !== null) return `≤ ${item.hi} Pa`;
  return `≥ ${item.lo ?? 0} Pa`;
}

function describe(level: Level, setup: Setup): string {
  const data = clayData(level);
  if (data.mode === 'rubbing') {
    const total = data.cols * data.rows;
    const pistons =
      data.forces.length === 1
        ? `One piston pushes straight down with ${say(data.forces[0])} newtons.`
        : `Two parallel pistons push straight down on one rigid shoe, with ${spokenList(
            data.forces.map((f) => `${say(f)} newtons`),
          )}.`;
    const gaps = data.raised.length
      ? ` ${capital(spoken(data.raised.length))} of them ${data.raised.length === 1 ? 'is' : 'are'} ${data.gap}, with a visible gap above the clay: ${spokenList(
          data.raised.map(
            ([c, r]) =>
              `${r === 0 ? 'front' : 'back'} row, ${ORDINAL[c] ?? spoken(c + 1)} from the left`,
          ),
        )}.`
      : ' Every scale is lowered.';
    return `The sole is a pad of ${scales(total)}, ${spoken(data.cols)} across and ${spoken(
      data.rows,
    )} deep.${gaps} ${pistons} The measuring frame covers ${squares(
      Number(setup.area),
    )} and the pressure dial is set to ${pascals(Number(setup.pressure))}.`;
  }
  const list = readings(level, setup);
  const parts = list.map((item) => {
    const control =
      data.mode === 'stride' && data.lock === 'area'
        ? `a pinned sole of ${squares(item.area)} under a push of ${say(item.force)} newtons`
        : `${say(item.force)} newtons on a fan of ${scales(item.area)}`;
    const need = item.print.guard
      ? `must stay blank, ${bandWords(item.print)}`
      : `needs ${bandWords(item.print)}`;
    return `${item.print.label}: ${control}; it ${need}.`;
  });
  if (data.mode === 'mural') {
    const used = plates(setup);
    const rack =
      used === STOCK
        ? 'All twelve scales are assigned and the rack is empty.'
        : used < STOCK
          ? `${capital(spoken(used))} of the twelve scales are assigned; ${spoken(STOCK - used)} ${STOCK - used === 1 ? 'remains' : 'remain'} on the rack.`
          : `${capital(spoken(used))} scales are asked for, ${spoken(used - STOCK)} more than the rack holds, so the last foot shows empty sockets.`;
    return `Three hinged feet walk in order. ${parts.join(' ')} ${rack}`;
  }
  const locked =
    data.lock === 'force'
      ? 'The pistons are locked; only the fans can change.'
      : 'The fans are pinned; only the pistons can change.';
  return `Two steps in walking order. ${locked} ${parts.join(' ')}`;
}

const read = levelsFor('read', 'rubbing');
const stride = levelsFor('stride', 'stride');
const compose = levelsFor('compose', 'mural');

const BIRD_LINES: Readonly<Record<Bird, string>> = {
  kingfisher:
    'A diving kingfisher! You chose a flight path with the size of your footprints.',
  heron:
    'A turning heron! You chose a flight path with the size of your footprints.',
  kite: 'A kite gliding overhead! You chose a flight path with the size of your footprints.',
};

export const claybackParade: GameDefinition = {
  id: 'clayback-parade',
  title: 'The Clayback Parade',
  genre: 'Printmaking puzzle',
  setting:
    'A walking print studio that unfolds from the back of Polo, a huge mechanical pangolin, above strips of pressure-sensitive clay on a riverside parade route.',
  role: 'Puppeteer of Polo’s feet',
  guide: {
    name: 'Ami',
    description:
      'a young mural artist who has hidden a river scene inside eight strips of pressure-sensitive clay',
  },
  intro: [
    'Under the transparent floor, a broad foot settles and lifts. On the paper above, a reed appears, but the river vanishes.',
    'Can you make a picture with the spaces Polo leaves untouched?',
    'Look underneath the soles. Plan where to press hard and where to tread lightly.',
  ],
  invitation: 'Climb aboard',
  mission:
    'Programme Polo’s feet, walk each fresh strip and peel it up to reveal all eight panels of Ami’s river float.',
  testLabel: 'Walk the print',
  skills: [
    {
      id: 'read',
      label: 'Read a contact patch',
      objective:
        'Find the mean pressure of a sole from its real contact area and the total downward force.',
      mechanic:
        'Take a rubbing, frame the scales that touch and calibrate the pressure dial.',
      evidence:
        'The frame matches the real contact and the dial matches force ÷ area, even with raised scales or two pistons.',
    },
    {
      id: 'stride',
      label: 'Control one variable',
      objective:
        'Change pressure by changing only the contact area or only the force.',
      mechanic: 'Programme two footprints with one control locked.',
      evidence:
        'Both prints land inside their bands, including when the load changes between steps.',
    },
    {
      id: 'compose',
      label: 'Share a fixed supply',
      objective:
        'Share twelve plates across three feet so every print meets its own pressure condition.',
      mechanic: 'Partition the plate rack across three hinged feet.',
      evidence:
        'All twelve plates are used once and every zone responds as specified.',
    },
  ],
  levels: [
    read(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The printer’s paw',
        story:
          'I can see two scales across the front. Tip the puppet and look behind them.',
        task: 'Measure the whole contact patch. Set the pressure in pascals.',
        hints: [
          'Follow the marks on the clay.',
          'There are four equal marks.',
          'Set four square metres and forty pascals.',
        ],
        success: 'Forty newtons on each square metre gives forty pascals.',
        support: 'Sixteen 10 N counters are shared out among the four prints.',
      },
      {},
      { area: 2, pressure: 80 },
      { area: 4, pressure: 40 },
    ),
    stride(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Reeds and ripples',
        story: 'Can the second step be gentler with the same push?',
        task: 'Unfold a fan for each print. Make the reed first and the ripple second.',
        hints: [
          'Both feet push equally.',
          'Try sharing 120 among three.',
          'Use three, then six.',
        ],
        success: 'Twice the area halved the pressure.',
        support: 'One 120 N strip is laid separately across both widths.',
      },
      {},
      { a1: 6, a2: 3 },
      { a1: 3, a2: 6 },
    ),
    read(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The false footprint',
        story: 'Two scales came back perfectly clean.',
        task: 'Measure only the contact. Calibrate the dragonfly stamp.',
        hints: [
          'Look through the side window.',
          'Remove two from eight.',
          'Divide 240 by six. Choose six and forty.',
        ],
        success: 'The load went through six touching scales.',
        support: 'A rubbing shows the pad with two unmarked squares.',
      },
      {},
      { area: 8, pressure: 30 },
      { area: 6, pressure: 40 },
    ),
    stride(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The double drum',
        story: 'The fans are pinned shut. Make the second print stronger.',
        task: 'Programme two pushes. Reveal both drum patterns.',
        hints: [
          'The area stays at three.',
          'Multiply each band’s middle value by three.',
          'Use 180 N, then 300 N.',
        ],
        success: 'With equal contact, the stronger push gave greater pressure.',
        support: 'Three equal force arrows sit under each piston.',
      },
      {},
      { f1: 300, f2: 180 },
      { f1: 180, f2: 300 },
    ),
    compose(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A tail made of water',
        story: 'Every scale you lend the tail is one the spray cannot use.',
        task: 'Share all twelve scales. Print every part of the tail.',
        hints: [
          'Fix the exact target first.',
          'Two scales at the tip leave ten.',
          'Try two, four and six.',
        ],
        success: 'Two designs can satisfy the same three bands.',
        support: 'Ten movable plate outlines wait between the last two feet.',
      },
      {},
      { a1: 4, a2: 4, a3: 4 },
      { a1: 2, a2: 4, a3: 6 },
    ),
    read(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The hidden piston',
        story: 'The small piston joined in. There is only one footprint.',
        task: 'Calibrate the shared sole. Include both pushes.',
        hints: [
          'Check both arrows.',
          'The total is 300 N.',
          'Choose five and sixty.',
        ],
        success: 'Add both downward forces before sharing.',
        support:
          'The two arrows merge into thirty 10 N counters above five patches.',
      },
      {},
      { area: 6, pressure: 50 },
      { area: 5, pressure: 60 },
    ),
    stride(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'Two banks, one river',
        story:
          'The second bank must match the first even though the push doubles.',
        task: 'Choose both contact areas. Keep the river at sixty pascals.',
        hints: [
          'Set the lighter step first.',
          'Each square takes 60 N.',
          'Use two, then four.',
        ],
        success:
          'Doubling force and area together kept the pressure unchanged.',
        support:
          'A copy of the first force-and-area diagram sits beside itself.',
      },
      {},
      { a1: 2, a2: 2 },
      { a1: 2, a2: 4 },
    ),
    compose(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The bird inside the river',
        story: 'The wings can face three ways. Which bird will your feet draw?',
        task: 'Share twelve scales across the three presses. Reveal a bird with every feather intact.',
        hints: [
          'Find the working widths for each part.',
          'The left wing takes three or four scales.',
          'Try three, five and four.',
        ],
        success: 'You chose a flight path with the size of your footprints.',
        support:
          'Valid widths are shaded on three six-place rails beside the rack of twelve.',
      },
      {},
      { a1: 2, a2: 5, a3: 5 },
      { a1: 3, a2: 5, a3: 4 },
    ),
  ],
  reviews: [
    read(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'The otter’s toes',
        story: 'This pad has two tucked toes.',
        task: 'Six scales, two raised. Combine downward pushes of 200 and 80 N. Measure area and pressure.',
        hints: ['Count contact.', 'Add to 280 N.', 'Set four and seventy.'],
        success: 'The otter has four clear toes.',
        support: 'A 280 N bar splits into four equal parts.',
      },
      {},
      { area: 4, pressure: 50 },
      { area: 4, pressure: 70 },
    ),
    stride(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Twin shells',
        story: 'Now the push falls.',
        task: 'Keep 60 Pa as forces fall from 180 to 120 N.',
        hints: ['Divide by sixty.', 'Start at three.', 'Use three then two.'],
        success: 'The twin shells match.',
        support: 'One 60 N arrow and its matching plate are taken away.',
      },
      {},
      { a1: 2, a2: 3 },
      { a1: 3, a2: 2 },
    ),
    compose(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The delta mouth',
        story: 'Three streams share one mouth.',
        task: 'Use twelve scales. Pushes are 120, 240 and 180 N. Meet 24–30, 80–120 and 30–36 Pa.',
        hints: [
          'Start in the middle.',
          'Use two or three there.',
          'Try four, two, six.',
        ],
        success: 'Three channels meet.',
        support: 'Each stream’s limits are laid over its print.',
      },
      {},
      { a1: 4, a2: 4, a3: 4 },
      { a1: 4, a2: 2, a3: 6 },
    ),
  ],
  bonus: compose(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The unprinted river',
      story: 'Leave the banks untouched.',
      task: 'Use twelve scales under 180, 120 and 240 N. Keep the banks at or below 36 and 60 Pa respectively. Print the middle at 60 Pa or above.',
      hints: [
        'Keep the centre narrow.',
        'Reserve at least five plates on the left.',
        'Try six, two, four.',
      ],
      success: 'The white spaces drew the banks.',
      support:
        'The protected banks are hatched: they must stay blank, and the middle fills once it reaches 60 Pa.',
    },
    {},
    { a1: 4, a2: 4, a3: 4 },
    { a1: 5, a2: 1, a3: 6 },
  ),
  misconceptions: {
    'rack-left': 'Some scales are still on the rack.',
    'rack-over': 'The last foot is borrowing plates already in use.',
    'count-contact': 'Count only touching scales.',
    'share-force': 'Share the whole downward force.',
    'faint-1': 'The first print is too faint: its pressure is below the band.',
    'faint-2': 'The second print is too faint: its pressure is below the band.',
    'spread-1': 'The first print has spread: its pressure is above the band.',
    'spread-2': 'The second print has spread: its pressure is above the band.',
    'spread-3': 'The third print has spread: its pressure is above the band.',
    'bank-1': 'The left bank took an unwanted print.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Parade Pilot',
    bounceBack: 'Fresh Sheet',
    secure: 'Master Printmaker',
  },
  collectible: 'float relief',
  recap: [
    'Count contact: only scales that touch the clay carry the push, and each adds one square metre.',
    'Share the force: pressure in pascals is the whole downward force in newtons divided by the contact area in square metres.',
    'Multiply force and area by the same number to keep the pressure steady; more area spreads a push and more force concentrates it.',
  ],
  sceneNotes:
    'A cutaway of Polo, an original mechanical pangolin, with brass pistons over a strip of ochre clay and each sole drawn from below. Lowered scales are textured and numbered; raised scales are hatched with a visible gap and labelled. Each print shows its band before the walk; after the walk the peeled sheet keeps the exact reading, with a dotted outline below the band, a filled motif inside it, spread ink above it and a white space for a protected bank.',
  controls: (level) => {
    const data = clayData(level);
    if (data.mode === 'rubbing')
      return [
        range('area', 'Frame: contact area', 1, 8, 1, ' m²'),
        range('pressure', 'Pressure dial', 10, 240, 10, ' Pa'),
      ];
    return data.prints.map((item, i): Control => {
      if (data.mode === 'stride' && data.lock === 'area')
        return range(`f${i + 1}`, `${item.label} push`, 60, 360, 60, ' N');
      return range(`a${i + 1}`, `${item.label} scales`, 1, 6, 1, ' m²');
    });
  },
  evaluate: judge,
  describe,
  successFor: (level, setup) => {
    const short = level.id.slice(ID.length + 1);
    if (short === 'l8') return BIRD_LINES[birdOf(setup)];
    if (short === 'l5')
      return tailOf(setup) === 'spiral'
        ? 'The tail coils into a spiral. Two designs can satisfy the same three bands.'
        : 'The tail fans out wide. Two designs can satisfy the same three bands.';
    return level.success;
  },
  ending: {
    label: 'Try another bird',
    invite:
      'Keep every pressure in range. Can you make the opposite wing wider? If your wings matched, give one wing more scales than the other.',
    question:
      'Print a different bird using the same twelve scales. Which pressure changed when you moved a plate?',
    alternate: (solved) => ({ a1: solved.a1, a2: solved.a2, a3: solved.a3 }),
    name: (_level, setup) => BIRD_NAMES[birdOf(setup)],
  },
};
