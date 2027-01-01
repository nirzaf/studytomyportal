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
import { spoken } from './words';

/**
 * Grade 8 Mathematics (Sri Lanka), Part I, Chapter 1: number patterns.
 * A position n is a positive whole number from 1 to 12. Four design drums
 * turn a position into a bead count, each by a different construction, so
 * the same total can hide two different arrangements.
 */

export type Drum = 'columns' | 'elbow' | 'square' | 'steps';
export const DRUMS: readonly Drum[] = ['columns', 'elbow', 'square', 'steps'];
export const DRUM_NAMES: Readonly<Record<Drum, string>> = {
  columns: 'Columns',
  elbow: 'Elbow',
  square: 'Square',
  steps: 'Steps',
};
/** The general term printed on each drum face. */
export const DRUM_RULE: Readonly<Record<Drum, string>> = {
  columns: '3n',
  elbow: '2n − 1',
  square: 'n²',
  steps: 'n(n + 1) ÷ 2',
};
/** The same rule read aloud, the way the narrator says it. */
export const DRUM_WORDS: Readonly<Record<Drum, string>> = {
  columns: 'three times n',
  elbow: 'two n take away one',
  square: 'n squared',
  steps: 'n times n plus one, halved',
};
/** How each drum is built, in one short phrase for the plaque. */
export const DRUM_BUILD: Readonly<Record<Drum, string>> = {
  columns: 'columns three beads high',
  elbow: 'two arms sharing one corner',
  square: 'as many rows as columns',
  steps: 'rows of 1, 2, 3 and so on',
};

/** Beads in the picture a drum makes at position n. */
export function beadCount(drum: Drum, n: number): number {
  if (drum === 'columns') return 3 * n;
  if (drum === 'elbow') return 2 * n - 1;
  if (drum === 'square') return n * n;
  return (n * (n + 1)) / 2;
}

export interface Socket {
  readonly col: number;
  readonly row: number;
}

/**
 * The sockets of a drum's picture at position n, in reading order
 * (top row first, left to right), so beads fill the way a reader scans.
 * Columns stand three high; the elbow's corner is bottom left; steps are
 * aligned left with the shortest row at the top.
 */
export function sockets(drum: Drum, n: number): Socket[] {
  const cells: Socket[] = [];
  if (drum === 'columns')
    for (let row = 0; row < 3; row += 1)
      for (let col = 0; col < n; col += 1) cells.push({ col, row });
  else if (drum === 'elbow') {
    for (let row = 0; row < n - 1; row += 1) cells.push({ col: 0, row });
    for (let col = 0; col < n; col += 1) cells.push({ col, row: n - 1 });
  } else if (drum === 'square')
    for (let row = 0; row < n; row += 1)
      for (let col = 0; col < n; col += 1) cells.push({ col, row });
  else
    for (let row = 0; row < n; row += 1)
      for (let col = 0; col <= row; col += 1) cells.push({ col, row });
  return cells;
}

/** The width and height, in sockets, of a drum's picture at position n. */
export const pictureSize = (drum: Drum, n: number) => ({
  width: n,
  height: drum === 'columns' ? 3 : n,
});

export type LanternData =
  | {
      readonly mode: 'fit';
      /** Names the miniature pinned on the arcade map when solved. */
      readonly miniature: string;
      /** The fixed position the commission asks for. */
      readonly position: number;
      /** The drum whose construction matches the growth diagram. */
      readonly drum: Drum;
    }
  | {
      readonly mode: 'wind';
      readonly miniature: string;
      /** The drum already bolted to the arch. */
      readonly drum: Drum;
      /** The position the order names. */
      readonly position: number;
      /** A working square already in place; only its new rim is loaded. */
      readonly existing?: number;
    }
  | {
      readonly mode: 'restore';
      readonly miniature: string;
      /** The surviving panel whose bead stock is known. */
      readonly source: Drum;
      readonly stock: number;
      /** The empty panel that shares the recovered position. */
      readonly dest: Drum;
      /**
       * The hundred-bead gate: one tray feeds both panels, and the reel
       * sets the source panel's share while the rest falls to the other.
       */
      readonly combined?: boolean;
    }
  | {
      readonly mode: 'twin';
      readonly miniature: string;
      /** Beads to spend on two complete squares, smaller on the left. */
      readonly stock: number;
    };

const ID = 'lantern-arcade';
export const DATA: Readonly<Record<string, LanternData>> = {
  [`${ID}-l1`]: {
    mode: 'wind',
    miniature: 'bar',
    drum: 'columns',
    position: 4,
  },
  [`${ID}-l2`]: {
    mode: 'fit',
    miniature: 'window',
    position: 5,
    drum: 'square',
  },
  [`${ID}-l3`]: { mode: 'fit', miniature: 'hook', position: 8, drum: 'elbow' },
  [`${ID}-l4`]: {
    mode: 'wind',
    miniature: 'stair',
    drum: 'steps',
    position: 6,
  },
  [`${ID}-l5`]: {
    mode: 'restore',
    miniature: 'crate',
    source: 'steps',
    stock: 45,
    dest: 'elbow',
  },
  [`${ID}-l6`]: { mode: 'fit', miniature: 'fan', position: 11, drum: 'steps' },
  [`${ID}-l7`]: {
    mode: 'wind',
    miniature: 'rim',
    drum: 'square',
    position: 7,
    existing: 6,
  },
  [`${ID}-l8`]: {
    mode: 'restore',
    miniature: 'gate',
    source: 'square',
    stock: 100,
    dest: 'steps',
    combined: true,
  },
  [`${ID}-r1`]: {
    mode: 'fit',
    miniature: 'reed',
    position: 12,
    drum: 'columns',
  },
  [`${ID}-r2`]: {
    mode: 'wind',
    miniature: 'hinge',
    drum: 'elbow',
    position: 12,
  },
  [`${ID}-r3`]: {
    mode: 'restore',
    miniature: 'rail',
    source: 'columns',
    stock: 33,
    dest: 'square',
  },
  [`${ID}-bonus`]: { mode: 'twin', miniature: 'twin arch', stock: 65 },
};

export function lanternData(level: Level): LanternData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No lantern data for ${level.id}`);
  return data;
}

/** Spoken form for counts up to the fullest reel of 144 beads. */
export const beadWords = spoken;

/** Beads a wind level asks the reel for: the whole picture, or only a new rim. */
export function windNeed(data: Extract<LanternData, { mode: 'wind' }>): number {
  const whole = beadCount(data.drum, data.position);
  return data.existing === undefined
    ? whole
    : whole - beadCount(data.drum, data.existing);
}

/** The position a restore level hides, found by direct substitution. */
export function recoveredPosition(
  data: Extract<LanternData, { mode: 'restore' }>,
): number {
  for (let n = 1; n <= 12; n += 1) {
    const fits = data.combined
      ? beadCount(data.source, n) + beadCount(data.dest, n) === data.stock
      : beadCount(data.source, n) === data.stock;
    if (fits) return n;
  }
  throw new Error('No position fits the surviving stock');
}

function judgeFit(
  short: string,
  data: Extract<LanternData, { mode: 'fit' }>,
  setup: Setup,
): Verdict {
  // The drum is checked against the growth instruction before the load:
  // a matching total in the wrong arrangement cannot pass.
  if (setup.drum !== data.drum) {
    if (short === 'l2' && setup.drum === 'columns')
      return no('lantern-l2-columns');
    if (short === 'l6' && setup.drum === 'square')
      return no('lantern-l6-square');
    if (short === 'r1' && setup.drum === 'square')
      return no('lantern-r1-square');
    return no('drum-growth');
  }
  const beads = Number(setup.beads);
  if (beads === beadCount(data.drum, data.position)) return yes;
  if (short === 'l3' && beads === 16) return no('lantern-l3-corner');
  return no('supply-count');
}

function judgeWind(
  short: string,
  data: Extract<LanternData, { mode: 'wind' }>,
  setup: Setup,
): Verdict {
  const position = Number(setup.position);
  if (position !== data.position) {
    if (short === 'l7' && position <= (data.existing ?? 0))
      return no('lantern-l7-small');
    return no('position-order');
  }
  const beads = Number(setup.beads);
  if (beads === windNeed(data)) return yes;
  if (short === 'l1' && beads === 4) return no('lantern-l1-one-each');
  if (short === 'l4' && beads === 42) return no('lantern-l4-two');
  if (short === 'l4' && beads === 36) return no('lantern-l4-square');
  if (short === 'l7' && beads === 49) return no('lantern-l7-replace');
  if (short === 'l7' && beads === 14) return no('lantern-l7-corner');
  if (short === 'r2' && beads === 24) return no('lantern-r2-hinge');
  return no('supply-count');
}

function judgeRestore(
  short: string,
  data: Extract<LanternData, { mode: 'restore' }>,
  setup: Setup,
): Verdict {
  const position = Number(setup.position);
  const beads = Number(setup.beads);
  // The position is checked against the given stock before the allocation.
  if (position !== recoveredPosition(data)) {
    if (short === 'l5' && position === 8) return no('lantern-l5-eight');
    if (short === 'l8' && position === 7) return no('lantern-l8-seven');
    if (data.combined) return no('combined-stock');
    return no('recover-position');
  }
  if (data.combined && beads > data.stock) return no('lantern-l8-over');
  const share = beadCount(data.combined ? data.source : data.dest, position);
  if (beads === share) return yes;
  if (short === 'l5' && beads === 45) return no('lantern-l5-travels');
  if (short === 'l8' && beads === 36) return no('lantern-l8-swapped');
  if (short === 'r3' && beads === 33) return no('lantern-r3-rail');
  return no('supply-count');
}

function judgeTwin(
  data: Extract<LanternData, { mode: 'twin' }>,
  setup: Setup,
): Verdict {
  const left = Number(setup.left);
  const right = Number(setup.right);
  if (left * left + right * right !== data.stock) return no('twin-total');
  if (left > right) return no('lantern-bonus-swap');
  return yes;
}

const fit = levelsFor('rule', 'fit');
const wind = levelsFor('assemble', 'wind');
const restore = levelsFor('recover', 'restore');
const twin = levelsFor('recover', 'twin');

export const lanternArcade: GameDefinition = {
  id: 'lantern-arcade',
  title: 'The Lantern Arcade',
  genre: 'Construction puzzle',
  setting:
    'A covered walkway booked for an evening puppet parade, where beads of light should open into a different growing shape beneath each of eight arches.',
  role: 'Pattern engineer',
  guide: {
    name: 'Imani',
    description:
      'the puppet company’s lantern maker, who can still turn the hand crank but needs the right design drum on each arch',
  },
  intro: [
    'A puppet company has booked this covered walkway for an evening parade. Beneath each arch, beads of light should open into a different growing shape.',
    'The numbered design drums have come loose. I can still turn the hand crank, but I need a pattern engineer to put the right drum on each arch.',
    'One turn moves us to the next picture. How much light should each picture use? Set the workshop controls and try the crank. You can always wind the beads back.',
  ],
  invitation: 'Take the crank',
  mission:
    'Fit the right drum to each arch, load its beads, and light the whole arcade for the parade.',
  testLabel: 'Light the arch',
  skills: [
    {
      id: 'rule',
      label: 'Infer a general term',
      objective:
        'Fit a drum to a growth diagram and load a distant frame, knowing an expression must describe how the shape grows at every position.',
      mechanic:
        'Choose one of four design drums for a fixed position, then wind the supply reel.',
      evidence:
        'The selected mechanism matches the construction and the bead count fits the requested frame.',
    },
    {
      id: 'assemble',
      label: 'Evaluate a specified term',
      objective:
        'Advance a ratchet to the requested position and wind the supply reel, keeping position and term value apart.',
      mechanic:
        'Set the position and the bead load for a drum that is already fixed.',
      evidence: 'Both the ratchet and the amount released are correct.',
    },
    {
      id: 'recover',
      label: 'Find a missing position',
      objective:
        'Fit a surviving stock to a complete shape and transfer its position to a second shape.',
      mechanic:
        'Set one common position and allocate beads to the named destination panel.',
      evidence: 'Both panels fit their constraints with no unused beads.',
    },
  ],
  levels: [
    wind(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Three high',
        story: 'Four is written on the order. Shall I load four beads?',
        task: 'Build the fourth picture. Set the position and load enough beads for every column.',
        hints: [
          'Follow the numbers under the columns.',
          'Count three beads in every column.',
          'Set position four and load twelve.',
        ],
        success: 'Four tells us where. Twelve tells us how many.',
        support:
          'The columns separate into four identical trays of three beads each.',
      },
      {},
      { position: 1, beads: 4 },
      { position: 4, beads: 12 },
    ),
    fit(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Nine lights, two designs',
        story:
          'Both drums gave me nine. Let’s see what the fifth picture looks like.',
        task: 'Choose the drum that keeps the sides equal and load its fifth picture.',
        hints: [
          'Check how both sides grow.',
          'The fifth picture is five high and five wide.',
          'Choose n squared and load twenty-five.',
        ],
        success: 'Both made nine at three. Only this drum keeps a square.',
        support:
          'A three-by-five rectangle overlays a five-by-five square, with the two extra rows outlined.',
      },
      {},
      { drum: 'columns', beads: 15 },
      { drum: 'square', beads: 25 },
    ),
    fit(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'One corner to share',
        story: 'My two measuring sticks touch the same bead.',
        task: 'Fit a drum that extends both arms by one at each turn. Supply the eighth frame.',
        hints: [
          'Trace both arms from the bend.',
          'Count the bend only once.',
          'Use two n take away one. Double eight and take away one.',
        ],
        success: 'One corner serves both arms.',
        support:
          'Two eight-bead strips lie over one common socket, and the duplicate lifts away.',
      },
      {},
      { drum: 'columns', beads: 16 },
      { drum: 'elbow', beads: 15 },
    ),
    wind(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The garden staircase',
        story: 'The bottom row is six wide. There are five rows above it.',
        task: 'Set the six-row frame. Load one complete staircase.',
        hints: [
          'Add the row lengths from one to six.',
          'Or pair the staircase with a reversed copy.',
          'Set six. Halve six times seven to get twenty-one.',
        ],
        success: 'Two matching staircases would fill a rectangle of forty-two.',
        support: 'Two patterned halves fit into a six-by-seven frame.',
      },
      {},
      { position: 3, beads: 6 },
      { position: 6, beads: 21 },
    ),
    restore(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A crate without a label',
        story:
          'The crate gives us a total. I need the number that went on the crank.',
        task: 'Find the Steps position that uses 45 beads. Keep that position and load the Elbow panel.',
        hints: [
          'Double the crate total.',
          'Which consecutive whole numbers multiply to ninety?',
          'Use position nine and load seventeen for the elbow.',
        ],
        success: 'Same position, different amounts.',
        support:
          'A rectangle of ninety spaces shows an adjustable divider between the two copies.',
      },
      {},
      { position: 5, beads: 9 },
      { position: 9, beads: 17 },
    ),
    fit(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The growing fan',
        story:
          'The rim grows like a square’s edge, but look at the rows inside.',
        task: 'Choose a drum that keeps every earlier row and adds the next longer row. Supply picture eleven.',
        hints: [
          'Read the first three row lengths.',
          'Pair the fan with an upside-down copy.',
          'Choose Steps. Halve one hundred and thirty-two.',
        ],
        success: 'The new row has eleven. The whole fan has sixty-six.',
        support:
          'The new row is coloured with diagonal hatching and all earlier rows stay unchanged.',
      },
      {},
      { drum: 'square', beads: 121 },
      { drum: 'steps', beads: 66 },
    ),
    wind(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The missing rim',
        story:
          'All thirty-six old lights still work. We only need the extension.',
        task: 'Set the next square position. Load only the new lights.',
        hints: [
          'Keep the lit square.',
          'Count just the new elbow.',
          'Choose seven and release thirteen.',
        ],
        success: 'Seven across the base and six up the side.',
        support:
          'The old square slides away, leaving the new L-shaped edge on its own.',
      },
      {},
      { position: 7, beads: 49 },
      { position: 7, beads: 13 },
    ),
    restore(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The hundred-bead gate',
        story: 'Two shapes, one crank, one last box.',
        task: 'Find the common position that uses exactly one hundred. Allocate the square’s share. Leave the rest for Steps.',
        hints: [
          'Test one position for both shapes.',
          'Compare seven rows with eight.',
          'Use eight and send sixty-four to Square.',
        ],
        success: 'Sixty-four and thirty-six. Both panels are picture eight.',
        support:
          'The two demand strips stack against a ruler ending at one hundred.',
      },
      {},
      { position: 7, beads: 49 },
      { position: 8, beads: 64 },
    ),
  ],
  reviews: [
    fit(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Tall reeds',
        story: 'The reeds never grow taller.',
        task: 'Each turn adds one column of three. Supply picture twelve.',
        hints: [
          'Check one column.',
          'Twelve groups of three.',
          'Use three n and thirty-six.',
        ],
        success: 'The reeds kept their height.',
        support: 'Three fixed rows stand beside a growing square.',
      },
      {},
      { drum: 'square', beads: 144 },
      { drum: 'columns', beads: 36 },
    ),
    wind(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Side door',
        story: 'The hinge counts once.',
        task: 'Build the twelfth elbow.',
        hints: [
          'Count each arm.',
          'Find the shared bead.',
          'Set twelve and twenty-three.',
        ],
        success: 'The door turns on one corner.',
        support: 'One duplicate hinge lifts away from the corner.',
      },
      {},
      { position: 6, beads: 12 },
      { position: 12, beads: 23 },
    ),
    restore(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Roundabout',
        story: 'The three-high rail holds thirty-three.',
        task: 'Recover the Columns position and load a Square at that position.',
        hints: [
          'Group by threes.',
          'Eleven groups fit.',
          'Load eleven squared.',
        ],
        success: 'Eleven marks each side.',
        support: 'Eleven column tags rotate onto both square axes.',
      },
      {},
      { position: 3, beads: 9 },
      { position: 11, beads: 121 },
    ),
  ],
  bonus: twin(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Twin squares',
      story: 'Which pair would you choose?',
      task: 'Spend 65 beads on two complete squares with the smaller on the left.',
      hints: [
        'Start with a large square.',
        'Try seven on the right.',
        'Sixteen left over makes a four-by-four square.',
      ],
      success: 'Two ways to spend the same box!',
      support: 'Both counts stack against sixty-five.',
    },
    {},
    { left: 4, right: 6 },
    { left: 1, right: 8 },
  ),
  misconceptions: {
    'drum-growth': 'Compare the way the next row grows.',
    'position-order': 'Check which picture the order names.',
    'combined-stock': 'Add the two panels at this position.',
    'supply-count': 'Compare empty sockets with beads left over.',
    'recover-position':
      'Put that position into the surviving panel’s rule and compare it with the stock.',
    'twin-total': 'Compare your two square totals with sixty-five.',
    'lantern-l1-one-each':
      'You have one for each column. Each column has two more sockets.',
    'lantern-l2-columns':
      'At five, that drum gives five columns only three high. Read the maker’s stamp again.',
    'lantern-l3-corner':
      'I can seat the last bead only by putting it on top of another. Where did we count twice?',
    'lantern-l4-two': 'You have enough for two staircases.',
    'lantern-l4-square':
      'The top row needs only one socket. The rows have different lengths.',
    'lantern-l5-eight': 'Eight rows hold thirty-six. How long is the next row?',
    'lantern-l5-travels': 'Only the position travels between drums.',
    'lantern-l6-square':
      'This drum lengthens the old rows as well. Our first row must stay one bead long.',
    'lantern-l7-small':
      'That frame is too small for the panel that already works. The new square must be larger.',
    'lantern-l7-replace': 'That would replace the old panel too.',
    'lantern-l7-corner': 'The bottom-right bead is in both edge counts.',
    'lantern-l8-seven': 'The total is seventy-seven. A larger pair can fit.',
    'lantern-l8-swapped': 'You gave the square the staircase’s share.',
    'lantern-l8-over':
      'That asks for more beads than the tray holds. The square’s share cannot pass one hundred.',
    'lantern-r1-square': 'Only the width grows.',
    'lantern-r2-hinge': 'One hinge has two owners.',
    'lantern-r3-rail': 'A square has as many rows as columns.',
    'lantern-bonus-swap': 'Swap the two frames.',
  },
  badges: {
    finish: 'Parade Maker',
    bounceBack: 'Workshop Detective',
    secure: 'Pattern Engineer',
  },
  collectible: 'lantern miniature',
  recap: [
    'Read how the picture grows.',
    'Put the position into its rule to find how many beads that term needs.',
    'Check that a recovered position works in every panel.',
  ],
  sceneNotes:
    'An evening arcade of arches in deep indigo and warm amber. The left window shows the reference or surviving panel and the right window the pupil’s mechanism, with the supply reel in a tray below. Sockets are labelled rings, filled beads glow, an empty socket keeps a hollow ring and surplus beads stay striped in the tray, so no meaning rests on colour alone.',
  controls: (level): readonly Control[] => {
    const data = lanternData(level);
    if (data.mode === 'fit')
      return [
        choice(
          'drum',
          'Design drum',
          Object.fromEntries(
            DRUMS.map((drum) => [
              drum,
              `${DRUM_NAMES[drum]} · ${DRUM_RULE[drum]}`,
            ]),
          ),
        ),
        range('beads', 'Beads on the reel', 1, 144, 1, ' beads'),
      ];
    if (data.mode === 'wind')
      return [
        range('position', 'Position', 1, 12),
        range(
          'beads',
          data.existing === undefined ? 'Beads on the reel' : 'New beads only',
          1,
          144,
          1,
          ' beads',
        ),
      ];
    if (data.mode === 'restore')
      return [
        range('position', 'Position', 1, 12),
        range(
          'beads',
          `Beads for the ${DRUM_NAMES[data.combined ? data.source : data.dest]}`,
          1,
          144,
          1,
          ' beads',
        ),
      ];
    return [
      range('left', 'Left square position', 1, 12),
      range('right', 'Right square position', 1, 12),
    ];
  },
  evaluate: (level, setup) => {
    const data = lanternData(level);
    const short = level.id.slice(ID.length + 1);
    if (data.mode === 'fit') return judgeFit(short, data, setup);
    if (data.mode === 'wind') return judgeWind(short, data, setup);
    if (data.mode === 'restore') return judgeRestore(short, data, setup);
    return judgeTwin(data, setup);
  },
  describe: (level, setup) => {
    const data = lanternData(level);
    if (data.mode === 'fit') {
      const drum = setup.drum as Drum;
      return `The commission asks for picture ${beadWords(data.position)}. The ${DRUM_NAMES[drum]} drum is fitted, which builds ${DRUM_BUILD[drum]} and counts ${DRUM_WORDS[drum]}. The reel holds ${beadWords(Number(setup.beads))} beads.`;
    }
    if (data.mode === 'wind') {
      const rim =
        data.existing === undefined
          ? ''
          : ` A working ${beadWords(data.existing)} by ${beadWords(data.existing)} square is already bolted in, and only the new rim needs beads.`;
      return `The ${DRUM_NAMES[data.drum]} drum is fixed and counts ${DRUM_WORDS[data.drum]}. The order names picture ${beadWords(data.position)}. The ratchet is set to position ${beadWords(Number(setup.position))} and the reel holds ${beadWords(Number(setup.beads))} beads.${rim}`;
    }
    if (data.mode === 'restore') {
      const position = Number(setup.position);
      const beads = Number(setup.beads);
      if (data.combined)
        return `A Square panel and a Steps panel share one crank and one tray of ${beadWords(data.stock)} beads. The common position is set to ${beadWords(position)}, with ${beadWords(beads)} beads allocated to the Square and the rest left for Steps.`;
      return `A sealed ${DRUM_NAMES[data.source]} panel holds exactly ${beadWords(data.stock)} beads, but its position label is missing. The position is set to ${beadWords(position)} and ${beadWords(beads)} ${beads === 1 ? 'bead is' : 'beads are'} loaded for the empty ${DRUM_NAMES[data.dest]} panel at the same position.`;
    }
    const left = Number(setup.left);
    const right = Number(setup.right);
    return `Two empty square frames share a box of ${beadWords(data.stock)} beads. The left frame is set to position ${beadWords(left)}, using ${beadWords(left * left)} beads, and the right frame to position ${beadWords(right)}, using ${beadWords(right * right)} beads.`;
  },
};
