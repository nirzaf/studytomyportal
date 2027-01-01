import { controlsFor, levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

/** Grade 6 Maths (Sri Lanka National Curriculum, Part II Ch. 25 & Ch. 15): area and perimeter. */

export interface FrameEdges {
  readonly rows: readonly number[];
  readonly horizontal: number;
  readonly vertical: number;
  readonly total: number;
  readonly top: number;
  readonly bottom: number;
  readonly stepDiffs: readonly number[];
  readonly area: number;
}

export function parseRows(value: unknown): number[] {
  return String(value ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isFinite(n) && n > 0);
}

/**
 * Computes exposed boundary lengths for left-aligned unit-square rows.
 * Horizontal = top + bottom + sum(|row[i] - row[i-1]|).
 * Vertical = 2 * rowCount.
 */
export function frameEdges(rows: readonly number[]): FrameEdges {
  if (!rows.length) {
    return {
      rows,
      horizontal: 0,
      vertical: 0,
      total: 0,
      top: 0,
      bottom: 0,
      stepDiffs: [],
      area: 0,
    };
  }
  const top = rows[0];
  const bottom = rows[rows.length - 1];
  const stepDiffs: number[] = [];
  let diffSum = 0;
  for (let i = 1; i < rows.length; i++) {
    const diff = Math.abs(rows[i] - rows[i - 1]);
    stepDiffs.push(diff);
    diffSum += diff;
  }
  const horizontal = top + bottom + diffSum;
  const vertical = rows.length * 2;
  const area = rows.reduce((sum, w) => sum + w, 0);
  return {
    rows,
    horizontal,
    vertical,
    total: horizontal + vertical,
    top,
    bottom,
    stepDiffs,
    area,
  };
}

export interface StampInfo {
  readonly boardW: number;
  readonly boardH: number;
  readonly blockW: number;
  readonly blockH: number;
  readonly fits: boolean;
  readonly cols: number;
  readonly rows: number;
  readonly capacity: number;
  readonly blockArea: number;
  readonly boardArea: number;
}

export function stampInfo(level: Level, setup: Setup): StampInfo {
  const boardW = Number(level.goal.bw);
  const boardH = Number(level.goal.bh);
  const baseW = Number(level.goal.sw);
  const baseH = Number(level.goal.sh);
  const dir = String(setup.dir ?? level.goal.fixedDir ?? 'across');
  const rotatable = Boolean(level.goal.rotatable);
  const turn = rotatable && dir === 'down';
  const blockW = turn ? baseH : baseW;
  const blockH = turn ? baseW : baseH;
  const fits = boardW % blockW === 0 && boardH % blockH === 0;
  const cols = Math.floor(boardW / blockW);
  const rows = Math.floor(boardH / blockH);
  return {
    boardW,
    boardH,
    blockW,
    blockH,
    fits,
    cols,
    rows,
    capacity: cols * rows,
    blockArea: blockW * blockH,
    boardArea: boardW * boardH,
  };
}

const ALL_CONTROLS: Readonly<Record<string, Control>> = {
  impressions: range('impressions', 'Number of presses', 0, 36),
  area: range('area', 'Painted area', 0, 36),
  unit: choice('unit', 'Area label', {
    choose: 'Choose a unit',
    cm: 'cm',
    cm2: 'cm²',
  }),
  dir: choice('dir', 'Block direction', {
    across: 'Across',
    down: 'Down',
  }),
  horiz: range('horiz', 'Horizontal copper', 0, 24, 1, ' cm'),
  vert: range('vert', 'Vertical copper', 0, 16, 1, ' cm'),
  total: range('total', 'Total copper cut', 0, 40, 1, ' cm'),
  width: range('width', 'Plaque width', 2, 6, 1, ' cm'),
  height: range('height', 'Plaque height', 2, 5, 1, ' cm'),
  top: range('top', 'Top row tiles', 1, 6),
  mid: range('mid', 'Middle row tiles', 1, 6),
  base: range('base', 'Base row tiles', 1, 6),
  cut: range('cut', 'New edging cut', 0, 24, 1, ' cm'),
  saving: range('saving', 'Copper saved', 0, 16, 1, ' cm'),
};

const stamp = levelsFor('measure', 'stamp');
const frame = levelsFor('rim', 'frame');
const rect = levelsFor('make', 'rect');
const rows = levelsFor('make', 'rows');
const reframe = levelsFor('rim', 'reframe');

export const mosaicFerry: GameDefinition = {
  id: 'mosaic-ferry',
  title: 'The Mosaic Ferry',
  genre: 'Adaptive construction puzzle',
  setting:
    'A sunlit river ferry workshop carrying ceramic tiles, printing blocks and reels of copper edging between enamel-plaque landings.',
  role: 'Sign maker',
  guide: {
    name: 'Pipiri',
    description:
      'a green day gecko with a rolled paper measure tucked under one arm',
  },
  intro: [
    'A square covers a patch. A strip follows an edge.',
    'Can you make a sign for every stop along our river?',
  ],
  mission:
    'Cover each enamel plaque without waste, trace its exposed copper rim, and remake the final sign using less copper.',
  testLabel: 'Try the fit',
  skills: [
    {
      id: 'measure',
      label: 'Measure a surface in blocks and cm²',
      objective:
        'Stamp a grid, set the number of impressions and label the area in square centimetres.',
      mechanic:
        'Stamp plaques with single and double printing blocks, turning blocks to fit whole groups.',
      evidence:
        'Covers every cell once, orders the right number of presses and labels the area in cm².',
    },
    {
      id: 'make',
      label: 'Build a specified area',
      objective:
        'Arrange unit squares into rectangles or multi-row shapes with fixed totals and constraints.',
      mechanic:
        'Stretch a rectangle or adjust three left-aligned rows using an exact tile stock.',
      evidence:
        'Uses every tile once and satisfies every shape and mounting constraint.',
    },
    {
      id: 'rim',
      label: 'Measure the exposed boundary',
      objective:
        'Count horizontal and vertical exposed edges and redesign a frame to save copper while keeping area.',
      mechanic:
        'Lay horizontal and vertical copper strips around rectangles and recessed plaques.',
      evidence:
        'Counts recessed edges accurately and remakes a plaque within the copper limit.',
    },
  ],
  levels: [
    stamp(
      {
        id: 'mosaic-ferry-l1',
        stage: 2,
        name: 'Reed Pier',
        story:
          'One press paints one little square. Try a row and see where the next press lands.',
        task: 'Cover the raft sign with square stamps. Set the number of presses, then label the painted area.',
        hints: [
          'Count the spaces between the lines.',
          'There are four spaces in each row.',
          'Make two groups of four and use square centimetres.',
        ],
        success: 'Eight presses covered eight square centimetres.',
        support:
          'Separate the rows into two strips of four and slide them back together.',
      },
      { bw: 4, bh: 2, sw: 1, sh: 1, rotatable: 0, fixedDir: 'across' },
      { impressions: 0, area: 0, unit: 'choose' },
      { impressions: 8, area: 8, unit: 'cm2' },
    ),
    frame(
      {
        id: 'mosaic-ferry-l2',
        stage: 3,
        name: 'Twin Posts',
        story:
          'Copper goes round the sign. Run a finger along the outside with me.',
        task: 'Lay the sideways strips, then the upright strips. Cut one length equal to both sets together.',
        hints: [
          'Follow the outside only.',
          'Top and bottom match. Left and right match.',
          'Lay two fives and two twos, then add.',
        ],
        success: 'Four sides, one loop, fourteen centimetres.',
        support:
          'Unfold the boundary into four end-to-end pieces with matching end symbols.',
      },
      { rows: '5,5', landmark: 'posts' },
      { horiz: 0, vert: 0, total: 0 },
      { horiz: 10, vert: 4, total: 14 },
    ),
    stamp(
      {
        id: 'mosaic-ferry-l3',
        stage: 4,
        name: 'Shell Bank',
        story:
          'I joined two little shells into one stamp. Has the board changed size?',
        task: 'Cover the board with double stamps. Put the area in square centimetres on the delivery label.',
        hints: [
          'Find a pair in the top row.',
          'Two pairs fit across. Count all four rows.',
          'Eight pairs give eight groups of two square centimetres.',
        ],
        success: 'Eight pairs covered sixteen squares.',
        support:
          'Lift one transparent stamp and reveal its two single-square footprints.',
      },
      { bw: 4, bh: 4, sw: 2, sh: 1, rotatable: 0, fixedDir: 'across' },
      { impressions: 2, area: 2, unit: 'choose' },
      { impressions: 8, area: 16, unit: 'cm2' },
    ),
    rect(
      {
        id: 'mosaic-ferry-l4',
        stage: 4,
        name: 'Kite Jetty',
        story:
          'Our plaque has to lie sideways beneath that kite. We can use every tile.',
        task: 'Build a rectangle wider than it is tall. Use all 18 tiles exactly once.',
        hints: [
          'Share the tiles into equal rows.',
          'Try three rows.',
          'Share eighteen among three rows. Give each row six.',
        ],
        success: 'Three rows of six, and the tray is empty.',
        support:
          'Deal tiles into three trays one round at a time until all 18 are placed.',
      },
      { total: 18, landmark: 'kite' },
      { width: 4, height: 4 },
      { width: 6, height: 3 },
    ),
    frame(
      {
        id: 'mosaic-ferry-l5',
        stage: 5,
        name: 'Crab Cove',
        story:
          'The crab likes its little doorway. Our copper has to follow it all the way in and out.',
        task: 'Repair the order. Follow every exposed edge, including both shelves inside the notch.',
        hints: [
          'Start at the top right and follow each turn.',
          'Each shelf is five minus two centimetres.',
          'Add two threes to the two fives. Keep six upright centimetres.',
        ],
        success: 'The two shelves needed six extra centimetres.',
        support:
          'Unfold the two shelves separately onto a ruler, with a triangle at each matching corner.',
      },
      { rows: '5,2,5', landmark: 'crab' },
      { horiz: 10, vert: 6, total: 16 },
      { horiz: 16, vert: 6, total: 22 },
    ),
    stamp(
      {
        id: 'mosaic-ferry-l6',
        stage: 5,
        name: 'Palm Bend',
        story:
          'The printer says ten presses. Why do I still see bare wood when I try them sideways?',
        task: 'Turn the block if needed. Cover the plaque with whole prints and label the painted area.',
        hints: [
          'Find the strip left bare.',
          'Which side divides evenly into threes?',
          'Stamp downwards twice in each of five columns. Count three squares per stamp.',
        ],
        success:
          'Ten presses, three squares each. Turning the block made them fit.',
        support:
          'Compare one column split into two threes beside one row split into three and two.',
      },
      { bw: 5, bh: 6, sw: 3, sh: 1, rotatable: 1, fixedDir: 'across' },
      { impressions: 0, area: 0, unit: 'choose', dir: 'across' },
      { impressions: 10, area: 30, unit: 'cm2', dir: 'down' },
    ),
    rows(
      {
        id: 'mosaic-ferry-l7',
        stage: 6,
        name: 'Step Falls',
        story:
          'Give the water a new ledge on every row. How many different waterfalls could we make?',
        task: 'Make the base six tiles wide. Each row must be wider than the one above. Use all 13 tiles. One design is enough.',
        hints: [
          'Reserve six for the base.',
          'Split seven between two unequal rows, both shorter than six.',
          'Try two at the top and five in the middle.',
        ],
        success: 'Each ledge sticks out. Both designs use thirteen squares.',
        support:
          'Lock six tiles in a base tray and slide a divider across seven more tiles to explore pairs.',
      },
      { kind: 'steps', total: 13, base: 6, landmark: 'falls' },
      { top: 3, mid: 3, base: 6 },
      { top: 2, mid: 5, base: 6 },
    ),
    reframe(
      {
        id: 'mosaic-ferry-l8',
        stage: 7,
        name: 'Lantern Quay',
        story:
          'The lantern needs a small loop of copper too. Can we spare some without losing a single tile?',
        task: 'Remake all 12 tiles into a rectangle wider than it is tall. Use at most 14 cm of edging. Set the new cut and show how much of the original 16 cm is left.',
        hints: [
          'Keep the tray total fixed.',
          'Try three rows of four.',
          'Add four, three, four and three. Take that length from sixteen.',
        ],
        success: 'Same twelve squares. Two centimetres saved!',
        support:
          'Pair old and new tiles one to one. Straighten both boundaries onto the same ruler.',
      },
      { total: 12, oldW: 6, oldH: 2, oldCut: 16, maxCut: 14 },
      { width: 6, height: 2, cut: 16, saving: 0 },
      { width: 4, height: 3, cut: 14, saving: 2 },
    ),
  ],
  reviews: [
    stamp(
      {
        id: 'mosaic-ferry-r1',
        stage: 4,
        name: 'Sandbar',
        story: 'A shorter block has arrived.',
        task: 'Cover the 6 × 3 plaque with a 2 × 1 stamp and label the area.',
        hints: [
          'Look at the leftover strip.',
          'Turn across the six.',
          'Use three pairs per row for three rows.',
        ],
        success: 'Three pairs in each of three rows.',
        support: 'Split a horizontal pair into two single squares.',
      },
      { bw: 6, bh: 3, sw: 2, sh: 1, rotatable: 1, fixedDir: 'across' },
      { impressions: 0, area: 0, unit: 'choose', dir: 'down' },
      { impressions: 9, area: 18, unit: 'cm2', dir: 'across' },
    ),
    rows(
      {
        id: 'mosaic-ferry-r2',
        stage: 4,
        name: 'Fish Tail',
        story: 'Make three fins.',
        task: 'Use ten tiles in strictly widening rows with a five-tile base.',
        hints: [
          'Set the base first.',
          'Five tiles remain.',
          'Split five into two and three.',
        ],
        success: 'Five below and five shared above.',
        support:
          'Lock five tiles in the base tray and slide a divider across the remaining five.',
      },
      { kind: 'steps', total: 10, base: 5, landmark: 'fish' },
      { top: 4, mid: 3, base: 5 },
      { top: 1, mid: 4, base: 5 },
    ),
    frame(
      {
        id: 'mosaic-ferry-r3',
        stage: 4,
        name: 'Heron Dock',
        story: 'Follow the zigzag.',
        task: 'Edge rows of 2, 5, 3 and 4 tiles from top to bottom.',
        hints: [
          'Trace the right side.',
          'Widths change by three, two and one.',
          'Add these to two and four, then add eight upright centimetres.',
        ],
        success: 'The turns added six sideways units to the top and bottom.',
        support:
          'Unfold all three ledges onto the ruler beside top and bottom.',
      },
      { rows: '2,5,3,4', landmark: 'heron' },
      { horiz: 8, vert: 8, total: 16 },
      { horiz: 12, vert: 8, total: 20 },
    ),
  ],
  bonus: rows(
    {
      id: 'mosaic-ferry-bonus',
      stage: 8,
      name: 'Butterfly Mooring',
      story: 'Give both wings the same reach.',
      task: 'Use fourteen tiles. Make the top and base equal, with a shorter middle row.',
      hints: [
        'Build the outer rows as a pair.',
        'Try five tiles in each wing.',
        'Ten in the wings leaves four in the middle.',
      ],
      success: 'Equal wings, narrow waist, fourteen squares.',
      support:
        'Pair counters on opposite sides of an empty middle tray to balance both wings.',
    },
    { kind: 'wings', total: 14, landmark: 'butterfly' },
    { top: 4, mid: 4, base: 4 },
    { top: 5, mid: 4, base: 5 },
  ),
  misconceptions: {
    'stamp-turn':
      'Turn the block so that whole prints fit. This way round leaves bare wood along one side.',
    'stamp-one-row':
      'You covered one row. There’s another below it waiting for stamps.',
    'stamp-count': 'Look for bare patches or unused blocks on the board.',
    'stamp-counted-presses':
      'Your press count is right. How many little squares did each press cover?',
    'stamp-area': 'Count all the small squares under every print.',
    'stamp-unit-cm':
      'That measures a line along one side. Which label measures a patch?',
    'stamp-unit-missing': 'Use square centimetres for a surface.',
    'frame-half': 'You stopped at the opposite corner. Trace your way home.',
    'frame-area':
      'The ten tiles fill the sign. Trace the edges that face the river.',
    'frame-spanned-notch':
      'You spanned the opening. Which edges would still be bare?',
    'frame-one-shelf':
      'The strip goes in along one shelf and out along another.',
    'frame-missing-turns':
      'Mark each change in width along the zigzag side and add those sideways runs.',
    'frame-horiz': 'Trace every sideways run, top, bottom and every step.',
    'frame-vert': 'Mark the left and right ends of every row.',
    'frame-total': 'Join both sets of copper strips end to end.',
    'rect-short-tiles':
      'Your fourth row needs more tiles than we have. Could fewer, longer rows work?',
    'rect-tile-total': 'Compare the tray with the spaces to fill.',
    'rows-total':
      'Compare the tile stock with the spaces filled across all three rows.',
    'rows-base': 'Match the bottom row to the rail width.',
    'rows-end-tie':
      'The tile count fits, but two rows end together. Every ledge needs to stick out.',
    'rows-reversed': 'Place the shorter row above the wider row below it.',
    'rows-equal-wings':
      'Line up the two wing tips first so top and base match.',
    'rows-waist': 'The waist must tuck inside both wing tips.',
    'reframe-total': 'Keep all 12 tiles from the old sign.',
    'reframe-portrait': 'Turn the longer side across the rail.',
    'reframe-limit':
      'Bring the side lengths closer so the edging fits within 14 cm.',
    'reframe-cut-area':
      'Twelve measures the surface in squares. Walk the four sides for your copper cut.',
    'reframe-cut': 'Add all four sides to find the new edging cut.',
    'reframe-saving': 'Take the new cut from the original 16 cm length.',
  },
  badges: {
    finish: 'River Sign Maker',
    bounceBack: 'Careful Refitter',
    secure: 'Master of the Three Tools',
  },
  collectible: 'landing marker',
  recap: [
    'A printing block may cover several square centimetres.',
    'Count occupied squares for area (cm²).',
    'Count every exposed outside edge, including notches, for perimeter (cm).',
  ],
  sceneNotes:
    'A top-down sunlit teak workshop floating on a calm teal river. Plaques show crisp 1 cm × 1 cm ceramic tiles, distinct diagonal-hatched copper edging with arrowheads, landmark art outside the grid, and a matching 3D tabletop diorama.',
  controls: (level) => controlsFor(level, ALL_CONTROLS),
  evaluate(level, setup) {
    if (level.mode === 'stamp') {
      const info = stampInfo(level, setup);
      const presses = Number(setup.impressions);
      const area = Number(setup.area);
      const unit = String(setup.unit);
      if (!info.fits) return no('stamp-turn');
      if (level.id === 'mosaic-ferry-l1' && presses === 4)
        return no('stamp-one-row');
      if (presses !== info.capacity) return no('stamp-count');
      if (info.blockArea > 1 && area === info.capacity)
        return no('stamp-counted-presses');
      if (area !== info.boardArea) return no('stamp-area');
      if (unit === 'cm') return no('stamp-unit-cm');
      if (unit !== 'cm2') return no('stamp-unit-missing');
      return yes;
    }
    if (level.mode === 'frame') {
      const edges = frameEdges(parseRows(level.goal.rows));
      const horiz = Number(setup.horiz);
      const vert = Number(setup.vert);
      const total = Number(setup.total);
      if (
        level.id === 'mosaic-ferry-l2' &&
        horiz === 5 &&
        vert === 2 &&
        total === 7
      )
        return no('frame-half');
      if (
        level.id === 'mosaic-ferry-l2' &&
        total === 10 &&
        horiz === 10 &&
        vert === 4
      )
        return no('frame-area');
      if (level.id === 'mosaic-ferry-l5' && horiz === 10)
        return no('frame-spanned-notch');
      if (level.id === 'mosaic-ferry-l5' && horiz === 13)
        return no('frame-one-shelf');
      if (level.id === 'mosaic-ferry-r3' && horiz !== edges.horizontal)
        return no('frame-missing-turns');
      if (horiz !== edges.horizontal) return no('frame-horiz');
      if (vert !== edges.vertical) return no('frame-vert');
      if (total !== edges.total) return no('frame-total');
      return yes;
    }
    if (level.mode === 'rect') {
      const w = Number(setup.width);
      const h = Number(setup.height);
      const target = Number(level.goal.total);
      if (w * h === 20 && target === 18) return no('rect-short-tiles');
      if (w * h !== target) return no('rect-tile-total');
      return yes;
    }
    if (level.mode === 'rows') {
      const top = Number(setup.top);
      const mid = Number(setup.mid);
      const base = Number(setup.base);
      const total = Number(level.goal.total);
      if (top + mid + base !== total) return no('rows-total');
      if (level.goal.kind === 'wings') {
        if (top !== base) return no('rows-equal-wings');
        if (mid >= top) return no('rows-waist');
        return yes;
      }
      const needBase = Number(level.goal.base);
      if (base !== needBase) return no('rows-base');
      if (top === mid || mid === base || top === base)
        return no('rows-end-tie');
      if (top > mid || mid > base) return no('rows-reversed');
      return yes;
    }
    // reframe
    const w = Number(setup.width);
    const h = Number(setup.height);
    const cut = Number(setup.cut);
    const saving = Number(setup.saving);
    const total = Number(level.goal.total);
    const oldCut = Number(level.goal.oldCut);
    const maxCut = Number(level.goal.maxCut);
    const perimeter = 2 * (w + h);
    if (w * h !== total) return no('reframe-total');
    if (w <= h) return no('reframe-portrait');
    if (perimeter > maxCut) return no('reframe-limit');
    if (cut === total) return no('reframe-cut-area');
    if (cut !== perimeter) return no('reframe-cut');
    if (saving !== oldCut - perimeter) return no('reframe-saving');
    return yes;
  },
  describe(level, setup) {
    if (level.mode === 'stamp') {
      const info = stampInfo(level, setup);
      const unitText =
        setup.unit === 'cm2'
          ? 'square centimetres'
          : setup.unit === 'cm'
            ? 'centimetres'
            : 'no unit chosen';
      const dirText = level.goal.rotatable
        ? ` Block turned ${String(setup.dir)}.`
        : '';
      const pressWord = Number(setup.impressions) === 1 ? 'press' : 'presses';
      return `Board ${info.boardW} by ${info.boardH} centimetres with a ${info.blockW} by ${info.blockH} stamp.${dirText} ${setup.impressions} ${pressWord} entered, ${setup.area} with ${unitText}.`;
    }
    if (level.mode === 'frame') {
      const rowList = parseRows(level.goal.rows);
      const names =
        rowList.length === 2
          ? 'Two left-aligned rows.'
          : `${rowList.length} left-aligned rows.`;
      const notch =
        level.id === 'mosaic-ferry-l5' ? ' The gap opens on the right.' : '';
      return `${names} ${rowList.join(' tiles, ')} tiles.${notch} Copper order: ${setup.horiz} cm horizontal, ${setup.vert} cm vertical, ${setup.total} cm total.`;
    }
    if (level.mode === 'rect') {
      return `Rectangle ${setup.width} tiles wide by ${setup.height} tiles tall on a horizontal rail. Stock: ${level.goal.total} tiles.`;
    }
    if (level.mode === 'rows') {
      return `Three left-aligned rows: top ${setup.top} tiles, middle ${setup.mid} tiles, base ${setup.base} tiles. Stock: ${level.goal.total} tiles.`;
    }
    return `Remade sign ${setup.width} cm wide by ${setup.height} cm tall. New edging cut ${setup.cut} cm, copper saved ${setup.saving} cm from ${level.goal.oldCut} cm.`;
  },
};
