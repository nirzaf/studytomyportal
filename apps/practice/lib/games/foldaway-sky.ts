import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spoken } from './words';

/**
 * Grade 11 Mathematics (Sri Lanka), Part III, Chapter 19: matrices.
 * Boards are read row by row, top row first. Stock counts and length units
 * are kept distinct; each rail uses a uniform scale of 0 to 15 metres.
 */

export type Matrix = readonly (readonly number[])[];

export interface Kit {
  readonly name: string;
  readonly rib: number;
  readonly link: number;
}

export const KITS: Readonly<Record<string, Kit>> = {
  quartz: { name: 'Quartz', rib: 3, link: 1 },
  opal: { name: 'Opal', rib: 1, link: 3 },
  slate: { name: 'Slate', rib: 2, link: 2 },
};

export type FoldawayData =
  | {
      readonly mode: 'drawer';
      readonly rowLabels: readonly string[];
      readonly colLabels: readonly string[];
      readonly board: Matrix;
      /** One-based row and column of the drawer the clue names. */
      readonly target: readonly [number, number];
    }
  | {
      readonly mode: 'tray';
      readonly stock: Matrix;
      readonly tray: Matrix;
      /** The North entry that must hold after the correction. */
      readonly north: { readonly column: 0 | 1; readonly value: number };
    }
  | {
      readonly mode: 'rail';
      readonly board: Matrix;
      /** Fixed lengths, or null when the pupil selects a kit. */
      readonly lengths: { readonly rib: number; readonly link: number } | null;
      readonly constraint?: 'differ-four' | 'one-ten';
    };

const ID = 'foldaway-sky';
export const DATA: Readonly<Record<string, FoldawayData>> = {
  [`${ID}-l1`]: {
    mode: 'drawer',
    rowLabels: ['North', 'South'],
    colLabels: ['Ribs', 'Links', 'Clips'],
    board: [
      [4, 2, 6],
      [3, 5, 1],
    ],
    target: [2, 2],
  },
  [`${ID}-l2`]: {
    mode: 'tray',
    stock: [
      [1, 2],
      [2, 1],
    ],
    tray: [
      [2, 1],
      [1, 3],
    ],
    north: { column: 0, value: 3 },
  },
  [`${ID}-l3`]: {
    mode: 'drawer',
    rowLabels: ['Ribs', 'Links', 'Clips'],
    colLabels: ['North', 'South'],
    board: [
      [6, 4],
      [0, 2],
      [3, 1],
    ],
    target: [2, 1],
  },
  [`${ID}-l4`]: {
    mode: 'tray',
    stock: [
      [5, 6],
      [6, 5],
    ],
    tray: [
      [2, 3],
      [1, 2],
    ],
    north: { column: 1, value: 3 },
  },
  [`${ID}-l5`]: {
    mode: 'rail',
    board: [
      [2, 1],
      [1, 3],
    ],
    lengths: { rib: 2, link: 3 },
  },
  [`${ID}-l6`]: {
    mode: 'drawer',
    rowLabels: ['North', 'South'],
    colLabels: ['Ribs', 'Links', 'Clips'],
    board: [
      [8, 3, 5],
      [5, 2, 4],
    ],
    target: [1, 3],
  },
  [`${ID}-l7`]: {
    mode: 'tray',
    stock: [
      [7, 4],
      [4, 7],
    ],
    tray: [
      [3, 2],
      [2, 1],
    ],
    north: { column: 0, value: 1 },
  },
  [`${ID}-l8`]: {
    mode: 'rail',
    board: [
      [3, 1],
      [1, 3],
    ],
    lengths: null,
    constraint: 'differ-four',
  },
  [`${ID}-r1`]: {
    mode: 'drawer',
    rowLabels: ['Clips', 'Ribs', 'Links'],
    colLabels: ['South', 'North'],
    board: [
      [6, 2],
      [3, 5],
      [4, 1],
    ],
    target: [3, 1],
  },
  [`${ID}-r2`]: {
    mode: 'tray',
    stock: [
      [1, 0],
      [2, 1],
    ],
    tray: [
      [1, 2],
      [2, 1],
    ],
    north: { column: 1, value: 4 },
  },
  [`${ID}-r3`]: {
    mode: 'rail',
    board: [
      [0, 4],
      [3, 1],
    ],
    lengths: { rib: 3, link: 2 },
  },
  [`${ID}-bonus`]: {
    mode: 'rail',
    board: [
      [2, 3],
      [3, 1],
    ],
    lengths: null,
    constraint: 'one-ten',
  },
};

export function foldawayData(level: Level): FoldawayData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No foldaway data for ${level.id}`);
  return data;
}

const num = (setup: Setup, key: string) => Number(setup[key]);

/** The stock board after adding or removing the chosen number of trays. */
export function trayResult(
  data: Extract<FoldawayData, { mode: 'tray' }>,
  setup: Setup,
): number[][] {
  const sign = setup.operation === 'remove' ? -1 : 1;
  const count = num(setup, 'trays');
  return data.stock.map((row, r) =>
    row.map((value, c) => value + sign * count * data.tray[r][c]),
  );
}

/** The kit in use: the fixed lengths, or the pupil's selected kit. */
export function railLengths(
  data: Extract<FoldawayData, { mode: 'rail' }>,
  setup: Setup,
): { rib: number; link: number } {
  if (data.lengths) return data.lengths;
  const kit = KITS[String(setup.kit)] ?? KITS.slate;
  return { rib: kit.rib, link: kit.link };
}

/** North and South reaches: each row of counts meets the length column. */
export function railReaches(
  data: Extract<FoldawayData, { mode: 'rail' }>,
  setup: Setup,
): readonly [number, number] {
  const { rib, link } = railLengths(data, setup);
  return [
    data.board[0][0] * rib + data.board[0][1] * link,
    data.board[1][0] * rib + data.board[1][1] * link,
  ];
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'fold-l1-north': 'The clips match this drawer, but you visited North.',
  'fold-l3-headings': 'Read the new headings. That is South’s rib drawer.',
  'fold-l6-amount': 'Five fits the amount. Which row does the tag name?',
  'fold-l2-delivery': 'That is the delivery alone. Look underneath it.',
  'fold-l4-upper':
    'You corrected the upper drawer only. Each crate has a lower row too.',
  'fold-l7-downstairs':
    'You returned the second batch upstairs. Account for it downstairs too.',
  'fold-r2-one-van': 'One delivery provides only two links.',
  'fold-l5-links-alone': 'That measures the links alone. Include the rib.',
  'fold-l8-slate': 'Both pins fit. Equal lengths missed the four-metre offset.',
  'fold-bonus-opal': 'Eleven is beyond the lamp.',
};

function judgeDrawer(
  level: Level,
  data: Extract<FoldawayData, { mode: 'drawer' }>,
  setup: Setup,
): Verdict {
  const row = num(setup, 'row');
  const column = num(setup, 'column');
  const clips = num(setup, 'clips');
  // The row cue comes before the column cue.
  if (row !== data.target[0]) {
    if (level.id === `${ID}-l1` && row === 1 && column === 2 && clips === 2)
      return no('fold-l1-north');
    if (level.id === `${ID}-l3` && row === 1 && column === 2)
      return no('fold-l3-headings');
    if (level.id === `${ID}-l6` && row === 2 && column === 1 && clips === 5)
      return no('fold-l6-amount');
    return no('drawer-row');
  }
  if (column !== data.target[1]) return no('drawer-column');
  if (clips !== data.board[row - 1][column - 1]) return no('drawer-clips');
  return yes;
}

function judgeTray(
  level: Level,
  data: Extract<FoldawayData, { mode: 'tray' }>,
  setup: Setup,
): Verdict {
  const result = trayResult(data, setup);
  // A shortage is reported before any entry is compared.
  if (result.some((row) => row.some((value) => value < 0)))
    return no('tray-shortage');
  if (result[0][data.north.column] !== data.north.value) {
    if (
      level.id === `${ID}-r2` &&
      setup.operation === 'add' &&
      num(setup, 'trays') === 1
    )
      return no('fold-r2-one-van');
    return no('tray-north');
  }
  const southRibs = num(setup, 'southRibs');
  const southLinks = num(setup, 'southLinks');
  if (southRibs !== result[1][0]) {
    if (level.id === `${ID}-l2` && southRibs === 1 && southLinks === 3)
      return no('fold-l2-delivery');
    if (level.id === `${ID}-l4` && southRibs === 6 && southLinks === 5)
      return no('fold-l4-upper');
    if (level.id === `${ID}-l7` && southRibs === 2 && southLinks === 6)
      return no('fold-l7-downstairs');
    return no('tray-south-ribs');
  }
  if (southLinks !== result[1][1]) return no('tray-south-links');
  return yes;
}

function judgeRail(
  level: Level,
  data: Extract<FoldawayData, { mode: 'rail' }>,
  setup: Setup,
): Verdict {
  const [north, south] = railReaches(data, setup);
  // The design constraint is checked before either catch.
  if (data.constraint === 'differ-four' && Math.abs(north - south) !== 4) {
    if (
      level.id === `${ID}-l8` &&
      setup.kit === 'slate' &&
      num(setup, 'northCatch') === north &&
      num(setup, 'southCatch') === south
    )
      return no('fold-l8-slate');
    return no('rail-offset');
  }
  if (data.constraint === 'one-ten' && (north === 10) === (south === 10)) {
    if (
      level.id === `${ID}-bonus` &&
      setup.kit === 'opal' &&
      num(setup, 'northCatch') === north &&
      num(setup, 'southCatch') === south
    )
      return no('fold-bonus-opal');
    return no('rail-lamp');
  }
  if (num(setup, 'northCatch') !== north) return no('rail-north');
  if (num(setup, 'southCatch') !== south) {
    if (
      level.id === `${ID}-l5` &&
      num(setup, 'northCatch') === 7 &&
      num(setup, 'southCatch') === 9
    )
      return no('fold-l5-links-alone');
    return no('rail-south');
  }
  return yes;
}

const drawer = levelsFor('locate', 'drawer');
const tray = levelsFor('refit', 'tray');
const rail = levelsFor('extend', 'rail');

export const foldawaySky: GameDefinition = {
  id: 'foldaway-sky',
  title: 'The Foldaway Sky',
  genre: 'Mechanical construction puzzle',
  setting:
    'A mountain plateau at last light. Two lorries carry what looks like a single flat sheet; lift its corners and a portable observatory begins to emerge, its two arms reaching for the latches on an observing platform.',
  role: 'Deployment engineer',
  guide: {
    name: 'Nalin',
    description:
      'the expedition’s instrument designer, who packed the instructions underneath the observatory',
  },
  intro: [
    'I made an observatory that packs flat. I may have packed the instructions underneath it.',
    'Read the part trays and decide where each arm should stop before you unfold it.',
  ],
  invitation: 'Take the engineer’s seat',
  mission:
    'Find the parts, repair the deliveries and place both catches so the observatory opens on the night sky.',
  testLabel: 'Unfold the array',
  skills: [
    {
      id: 'locate',
      label: 'Read an entry',
      objective:
        'The row comes first, even if the headings move. An entry of zero has a valid address.',
      mechanic:
        'Cross a row rail with a column rail and prepare the right number of clips.',
      evidence:
        'Both rails identify the named drawer and the clip count equals its value.',
    },
    {
      id: 'refit',
      label: 'Apply a scaled adjustment',
      objective:
        'Addition and subtraction operate on corresponding positions. A scalar affects every entry.',
      mechanic:
        'Stack or lift whole supply trays and set two counters for the unlabelled row.',
      evidence:
        'The visible constraint, the complete non-negative stock and both predictions agree.',
    },
    {
      id: 'extend',
      label: 'Compute and interpret a product',
      objective:
        'Each output uses a row of counts and the same column of lengths.',
      mechanic: 'Select segment lengths and place catches along the two arms.',
      evidence:
        'Both catches match the calculated lengths and the requested arrangement works.',
    },
  ],
  levels: [
    drawer(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'A rattle in the tray',
        story: 'I heard something in the lower row. Follow the links down.',
        task: 'Find South’s links and give each one a retaining clip.',
        hints: [
          'Read down the left edge first.',
          'Keep the second column.',
          'Set row two, column two and five clips.',
        ],
        success: 'Second row, second column. Five links accounted for.',
        support: 'The two handles are traced in order: row first, then column.',
      },
      { row: 'South', column: 'Links' },
      { row: 1, column: 2, clips: 2 },
      { row: 2, column: 2, clips: 5 },
    ),
    tray(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'A late delivery',
        story:
          'The van brought two ribs for North. I still need the total downstairs.',
        task: 'Give North three ribs. Set the counters for everything South will have.',
        hints: [
          'North begins with one rib.',
          'Add the two lower rows entry by entry.',
          'Add one tray. Set South to three ribs and four links.',
        ],
        success: 'The old parts stayed in their drawers.',
        support:
          'The two layers are offset so both rows of stock and delivery remain visible.',
      },
      { northRibs: 3 },
      { operation: 'add', trays: 1, southRibs: 1, southLinks: 3 },
      { operation: 'add', trays: 1, southRibs: 3, southLinks: 4 },
    ),
    drawer(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The sideways manifest',
        story:
          'Someone turned the labels round. An empty drawer is still a drawer.',
        task: 'Inspect North’s links and take one retaining clip for every link there.',
        hints: [
          'Links is now a row.',
          'North is the first column.',
          'Set two, one, zero.',
        ],
        success: 'Zero links. The drawer was in exactly the right place.',
        support:
          'Each heading is linked to its former position and the empty cell stays outlined.',
      },
      { row: 'Links', column: 'North' },
      { row: 1, column: 2, clips: 4 },
      { row: 2, column: 1, clips: 0 },
    ),
    tray(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The duplicate crate',
        story: 'We counted a crate twice. Take back the entire crate.',
        task: 'Restore the North link count to three and predict South’s remaining pair.',
        hints: [
          'Six links must fall to three.',
          'One tray contains three North links.',
          'Remove one. Leave five ribs and three links in South.',
        ],
        success: 'One crate left all four drawers.',
        support: 'One matching group is outlined in every cell of the board.',
      },
      { northLinks: 3 },
      { operation: 'add', trays: 1, southRibs: 7, southLinks: 7 },
      { operation: 'remove', trays: 1, southRibs: 5, southLinks: 3 },
    ),
    rail(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'First extension',
        story:
          'There are three parts in the first arm. That doesn’t make it three metres long.',
        task: 'Place both catches where the two arms will end.',
        hints: [
          'Give each type its own length.',
          'North has two lots of two and one lot of three.',
          'Pin North at seven and South at eleven.',
        ],
        success: 'One length column served both arms.',
        support:
          'Full-size ruler segments lie directly below both rows of parts.',
      },
      { ribLength: 2, linkLength: 3 },
      { northCatch: 3, southCatch: 4 },
      { northCatch: 7, southCatch: 11 },
    ),
    drawer(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'An incomplete address',
        story:
          'The label only says ‘North, two more than the links’. There are two fives on this rack.',
        task: 'Find North’s drawer holding two more pieces than North’s links. Set its address and clip count.',
        hints: [
          'Work along North only.',
          'Three links plus two gives five.',
          'Use row one, column three and five clips.',
        ],
        success: 'The number alone could have sent us to the other arm.',
        support:
          'South is masked temporarily and the two neighbouring North cells are linked.',
      },
      { row: 'North', clue: 'two more than the links' },
      { row: 2, column: 1, clips: 5 },
      { row: 1, column: 3, clips: 5 },
    ),
    tray(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'Two empty sockets',
        story: 'The travelling cases must go back. North can keep one rib.',
        task: 'Leave exactly one North rib. Predict both South entries after returning complete trays.',
        hints: [
          'Seven must fall by six.',
          'Subtract two copies of every tray entry.',
          'Remove two. Set South to zero ribs and five links.',
        ],
        success: 'A zero kept both rows in alignment.',
        support:
          'Two trays together are displayed as 6 4 / 4 2 beside the stock board.',
      },
      { northRibs: 1 },
      { operation: 'remove', trays: 1, southRibs: 2, southLinks: 6 },
      { operation: 'remove', trays: 2, southRibs: 0, southLinks: 5 },
    ),
    rail(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Two windows in the dark',
        story:
          'There are two windows in the clouds. We have enough parts for either.',
        task: 'Choose one kit for both arms. Make their reaches differ by four metres and place both catches.',
        hints: [
          'Compare the counts of ribs on the two arms.',
          'Use a kit in which one part is two metres longer.',
          'Quartz needs ten then six. Opal needs six then ten.',
        ],
        success: 'North has the long reach. Look at that pair of galaxies.',
        support:
          'The two possible rulers are superimposed at the same zero mark.',
      },
      { difference: 4 },
      { kit: 'slate', northCatch: 8, southCatch: 8 },
      { kit: 'quartz', northCatch: 10, southCatch: 6 },
    ),
  ],
  reviews: [
    drawer(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'South latch',
        story: 'South has moved.',
        task: 'Clip South’s links.',
        hints: [
          'Read the header above each column.',
          'Use the bottom row.',
          'Choose three, one, four.',
        ],
        success: 'Ready for transport.',
        support: 'The two labels are spotlighted in sequence.',
      },
      { row: 'Links', column: 'South' },
      { row: 3, column: 2, clips: 1 },
      { row: 3, column: 1, clips: 4 },
    ),
    tray(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Double delivery',
        story: 'Two vans look identical.',
        task: 'Give North four links. Predict South.',
        hints: [
          'North begins at zero links.',
          'Double both entries in the bottom tray row.',
          'Add two and set six, three.',
        ],
        success: 'Both vans accounted for.',
        support: 'Both South deliveries are outlined against the old stock.',
      },
      { northLinks: 4 },
      { operation: 'add', trays: 1, southRibs: 4, southLinks: 2 },
      { operation: 'add', trays: 2, southRibs: 6, southLinks: 3 },
    ),
    rail(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The soft joint',
        story: 'No North ribs today.',
        task: 'Set both catches.',
        hints: [
          'Read the links in the second column.',
          'North reaches four times two.',
          'Place eight then eleven.',
        ],
        success: 'Four links did the whole first job.',
        support:
          'The zero-width rib contribution stays named in the visual sum.',
      },
      { ribLength: 3, linkLength: 2 },
      { northCatch: 12, southCatch: 5 },
      { northCatch: 8, southCatch: 11 },
    ),
  ],
  bonus: rail(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The ten-metre mark',
      story: 'One lamp must land exactly at ten.',
      task: 'Put exactly one end at ten metres. Predict both reaches.',
      hints: [
        'Either arm can light it.',
        'Try equal lengths or longer ribs.',
        'Use Quartz at nine and ten, or Slate at ten and eight.',
      ],
      success: 'That is our aim point.',
      support: 'The lamp is placed across both rulers at ten metres.',
    },
    { lamp: 10 },
    { kit: 'opal', northCatch: 11, southCatch: 6 },
    { kit: 'quartz', northCatch: 9, southCatch: 10 },
  ),
  misconceptions: {
    'drawer-row':
      'Read the drawer label on the left first. The row comes before the column.',
    'drawer-column':
      'Trace the heading down from the top to find the right column.',
    'drawer-clips': 'Pair every item with one clip.',
    'tray-shortage':
      'This tray would remove more pieces than this drawer holds.',
    'tray-north':
      'Which way should North’s count move? Use the same sign and multiplier on this entry.',
    'tray-south-ribs':
      'Use the same sign and multiplier on this entry. South’s ribs change with the whole tray.',
    'tray-south-links':
      'Use the same sign and multiplier on this entry. South’s links change with the whole tray.',
    'rail-offset':
      'The reaches must differ by four metres. Compare the two arms before placing the catches.',
    'rail-lamp':
      'Exactly one end must land at ten metres. Compare both reaches with the lamp.',
    'rail-north':
      'Count each part at its own length on this arm. The North catch is not where the arm ends.',
    'rail-south':
      'Count each part at its own length on this arm. The South catch is not where the arm ends.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'First Light',
    bounceBack: 'Field Repair',
    secure: 'Deployment Engineer',
  },
  collectible: 'field-log drawing',
  recap: [
    'A drawer has a row and a column.',
    'A tray changes every matching position.',
    'Each row meets the same length column.',
  ],
  sceneNotes:
    'A drawer table on the left and a folded observatory model on the right, under a dusk sky. Ribs have square ends and links have round ends, one texture for each. Both arms extend from the same zero mark along one ruler, North above South, so the longer arm can change sides while the total reach stays fixed.',
  controls: (level) => {
    const data = foldawayData(level);
    if (data.mode === 'drawer')
      return [
        range('row', 'Row', 1, data.board.length),
        range('column', 'Column', 1, data.board[0].length),
        range('clips', 'Retaining clips', 0, 9),
      ];
    if (data.mode === 'tray')
      return [
        choice('operation', 'Trays', { add: 'Add', remove: 'Remove' }),
        range('trays', 'Identical trays', 1, 3),
        range('southRibs', 'South ribs afterwards', 0, 9),
        range('southLinks', 'South links afterwards', 0, 9),
      ];
    const catches = [
      range('northCatch', 'North catch', 0, 15, 1, 'm'),
      range('southCatch', 'South catch', 0, 15, 1, 'm'),
    ];
    return data.lengths
      ? catches
      : [
          choice('kit', 'Length kit', {
            quartz: 'Quartz (rib 3 m, link 1 m)',
            opal: 'Opal (rib 1 m, link 3 m)',
            slate: 'Slate (rib 2 m, link 2 m)',
          }),
          ...catches,
        ];
  },
  evaluate: (level, setup) => {
    const data = foldawayData(level);
    if (data.mode === 'drawer') return judgeDrawer(level, data, setup);
    if (data.mode === 'tray') return judgeTray(level, data, setup);
    return judgeRail(level, data, setup);
  },
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return setup.kit === 'quartz'
        ? 'North has the long reach. Look at that pair of galaxies.'
        : 'South found the tail.';
    if (level.id === `${ID}-bonus`)
      return setup.kit === 'quartz'
        ? 'That is our aim point. The South end lights the blue finder.'
        : 'That is our aim point. The North end lights the amber finder.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = foldawayData(level);
    if (data.mode === 'drawer') {
      const row = num(setup, 'row');
      const column = num(setup, 'column');
      const board = data.board
        .map(
          (entries, r) =>
            `Row ${spoken(r + 1)}, ${data.rowLabels[r]}: ${entries
              .map(
                (value, c) =>
                  `column ${spoken(c + 1)}, ${data.colLabels[c]}, ${spoken(value)}`,
              )
              .join('; ')}`,
        )
        .join('. ');
      return `A drawer board with ${spoken(data.board.length)} rows by ${spoken(data.board[0].length)} columns. ${board}. The carriage is at row ${spoken(row)}, ${data.rowLabels[row - 1]}, column ${spoken(column)}, ${data.colLabels[column - 1]}, which holds ${spoken(data.board[row - 1][column - 1])}, with ${spoken(num(setup, 'clips'))} retaining clips prepared.`;
    }
    if (data.mode === 'tray') {
      const read = (matrix: Matrix) =>
        matrix
          .map(
            (entries, r) =>
              `${r === 0 ? 'North' : 'South'} row: ${spoken(entries[0])} ribs, ${spoken(entries[1])} links`,
          )
          .join('; ');
      const result = trayResult(data, setup);
      return `A stock board, ${read(data.stock)}. Each tray holds ${read(data.tray)}. The plan is to ${setup.operation === 'remove' ? 'remove' : 'add'} ${num(setup, 'trays') === 1 ? 'one tray' : `${spoken(num(setup, 'trays'))} identical trays`}, giving ${read(result)}. North must end with ${spoken(data.north.value)} ${data.north.column === 0 ? 'ribs' : 'links'}. The counters predict South will have ${spoken(num(setup, 'southRibs'))} ribs and ${spoken(num(setup, 'southLinks'))} links.`;
    }
    const lengths = railLengths(data, setup);
    const [north, south] = railReaches(data, setup);
    const kitText = data.lengths
      ? `The fixed lengths are ${spoken(lengths.rib)} metres per rib and ${spoken(lengths.link)} metres per link.`
      : `The ${KITS[String(setup.kit)]?.name ?? 'Slate'} kit gives ${spoken(lengths.rib)} metres per rib and ${spoken(lengths.link)} metres per link.`;
    const constraint =
      data.constraint === 'differ-four'
        ? ' The reaches must differ by four metres.'
        : data.constraint === 'one-ten'
          ? ' Exactly one end must land at ten metres.'
          : '';
    return `A count board with North row ${spoken(data.board[0][0])} ribs and ${spoken(data.board[0][1])} links, South row ${spoken(data.board[1][0])} ribs and ${spoken(data.board[1][1])} links. ${kitText}${constraint} North reaches ${spoken(north)} metres with its catch at ${spoken(num(setup, 'northCatch'))} metres; South reaches ${spoken(south)} metres with its catch at ${spoken(num(setup, 'southCatch'))} metres.`;
  },
  ending: {
    label: 'Visit the other window',
    invite:
      'The count board stays fixed. Swap the two kit lengths in your head first: which arm will reach further, and where will its catch sit?',
    question:
      'Both windows share the same combined reach of sixteen metres. Which product changed places to open the other one?',
    alternate: (solved) => ({
      ...solved,
      kit: solved.kit === 'quartz' ? 'opal' : 'quartz',
    }),
    name: (_level, setup) =>
      setup.kit === 'quartz' ? 'North galaxies' : 'South comet',
  },
};
