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
 * Grade 7 Mathematics (Sri Lanka), Part II, Chapter 21: ratios.
 * Every length is a whole number of centimetres. Bands run left to right
 * in the order A (amber, dotted), B (blue, waves) and C (cream, cross-hatched).
 */

export type Band = 'A' | 'B' | 'C';
export const BANDS: readonly Band[] = ['A', 'B', 'C'];
export const BAND_NAMES: Readonly<Record<Band, string>> = {
  A: 'amber',
  B: 'blue',
  C: 'cream',
};

export type LoomData =
  | {
      readonly mode: 'card';
      readonly scene: string;
      /** The sample's band lengths in centimetres, in A, B, C order. */
      readonly lengths: readonly number[];
      /** How each length is printed on the maker's label. */
      readonly labels: readonly string[];
    }
  | {
      readonly mode: 'cut';
      readonly scene: string;
      readonly stock: number;
      readonly ratio: readonly number[];
      /** A small sewn marker, in centimetres from the start, that must sit in blue. */
      readonly boat?: number;
    }
  | {
      readonly mode: 'restore';
      readonly scene: string;
      readonly ratio: readonly number[];
      readonly known: Band;
      readonly knownLength: number;
    };

const ID = 'ribbon-loom';
export const DATA: Readonly<Record<string, LoomData>> = {
  [`${ID}-l1`]: {
    mode: 'card',
    scene: 'sunrise',
    lengths: [6, 9],
    labels: ['6 cm', '9 cm'],
  },
  [`${ID}-l2`]: { mode: 'cut', scene: 'footpath', stock: 20, ratio: [3, 1] },
  [`${ID}-l3`]: {
    mode: 'card',
    scene: 'reeds',
    lengths: [8, 10],
    labels: ['80 mm', '10 cm'],
  },
  [`${ID}-l4`]: { mode: 'cut', scene: 'heron', stock: 28, ratio: [2, 5] },
  [`${ID}-l5`]: {
    mode: 'restore',
    scene: 'wave',
    ratio: [4, 3],
    known: 'B',
    knownLength: 15,
  },
  [`${ID}-l6`]: {
    mode: 'card',
    scene: 'hills',
    lengths: [12, 18, 30],
    labels: ['12 cm', '18 cm', '30 cm'],
  },
  [`${ID}-l7`]: {
    mode: 'cut',
    scene: 'boat',
    stock: 36,
    ratio: [2, 4, 3],
    boat: 22,
  },
  [`${ID}-l8`]: {
    mode: 'restore',
    scene: 'river',
    ratio: [3, 5, 2],
    known: 'C',
    knownLength: 8,
  },
  [`${ID}-r1`]: {
    mode: 'card',
    scene: 'pebbles',
    lengths: [18, 24],
    labels: ['18 cm', '24 cm'],
  },
  [`${ID}-r2`]: { mode: 'cut', scene: 'grass', stock: 24, ratio: [5, 1] },
  [`${ID}-r3`]: {
    mode: 'restore',
    scene: 'island',
    ratio: [3, 4],
    known: 'A',
    knownLength: 12,
  },
  [`${ID}-bonus`]: {
    mode: 'restore',
    scene: 'moon',
    ratio: [2, 3, 4],
    known: 'B',
    knownLength: 12,
  },
};

export function loomData(level: Level): LoomData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No loom data for ${level.id}`);
  return data;
}

export const bandsOf = (data: LoomData): readonly Band[] =>
  BANDS.slice(
    0,
    data.mode === 'card' ? data.lengths.length : data.ratio.length,
  );

export const termKey = (band: Band) => `t${band}`;
export const cutKey = (band: Band) => `c${band}`;

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}
export const gcdAll = (values: readonly number[]) =>
  values.reduce((acc, v) => gcd(acc, v), 0);

/** The band lengths a setup produces, in A, B, C order, in centimetres. */
export function bandLengths(data: LoomData, setup: Setup): number[] {
  const bands = bandsOf(data);
  if (data.mode === 'card')
    return bands.map(
      (band) => Number(setup[termKey(band)]) * Number(setup.scale),
    );
  if (data.mode === 'cut')
    return bands.map((band) => Number(setup[cutKey(band)]));
  return bands.map((band) =>
    band === data.known ? data.knownLength : Number(setup[cutKey(band)]),
  );
}

/** The correct lengths for a cut or a restoration. */
export function targetLengths(
  data: Extract<LoomData, { mode: 'cut' | 'restore' }>,
): number[] {
  if (data.mode === 'cut') {
    const part = data.stock / data.ratio.reduce((a, b) => a + b, 0);
    return data.ratio.map((term) => term * part);
  }
  const part = data.knownLength / data.ratio[BANDS.indexOf(data.known)];
  return data.ratio.map((term) => term * part);
}

export const ratioText = (ratio: readonly number[]) => ratio.join(' ∶ ');
export const ratioWords = (ratio: readonly number[]) =>
  ratio.map(spoken).join(' to ');

function judgeCard(
  short: string,
  data: Extract<LoomData, { mode: 'card' }>,
  setup: Setup,
): Verdict {
  const bands = bandsOf(data);
  const terms = bands.map((band) => Number(setup[termKey(band)]));
  const made = bandLengths(data, setup);
  const fits = made.map((length, i) => length === data.lengths[i]);
  if (fits.every(Boolean)) {
    if (gcdAll(terms) === 1) return yes;
    if (short === 'l1' && terms.join() === '6,9' && setup.scale === 1)
      return no('loom-l1-shrink');
    if (short === 'l3' && terms.join() === '8,10' && setup.scale === 1)
      return no('loom-l3-halve');
    if (short === 'l6') return no('loom-l6-factor');
    return no('card-reduce');
  }
  if (
    short === 'l1' &&
    made[0] === data.lengths[1] &&
    made[1] === data.lengths[0]
  )
    return no('loom-l1-swap');
  if (short === 'l3' && made[0] > made[1]) return no('loom-l3-amber');
  if (short === 'l6' && fits[0] && fits[1]) return no('loom-l6-cream');
  if (short === 'r1' && fits.some(Boolean)) return no('loom-r1-same');
  return no('card-enlarge');
}

function judgeCut(
  short: string,
  data: Extract<LoomData, { mode: 'cut' }>,
  setup: Setup,
): Verdict {
  const bands = bandsOf(data);
  const made = bandLengths(data, setup);
  const target = targetLengths(data);
  const part = data.stock / data.ratio.reduce((a, b) => a + b, 0);
  const right =
    Number(setup.gauge) === part &&
    made.every((length, i) => length === target[i]);
  if (right) return yes;
  const total = made.reduce((a, b) => a + b, 0);
  if (short === 'l2' && made[0] === made[1]) return no('loom-l2-equal');
  if (short === 'l4' && made[0] === target[1] && made[1] === target[0])
    return no('loom-l4-order');
  if (short === 'l7' && data.boat !== undefined) {
    const blueStart = made[0];
    const blueEnd = made[0] + made[1];
    if (total === data.stock && blueEnd < data.boat) return no('loom-l7-short');
    if (blueStart < data.boat && data.boat <= blueEnd)
      return no('loom-l7-afloat');
  }
  if (short === 'r2' && Number(setup.gauge) === part && made[0] !== target[0])
    return no('loom-r2-larger');
  if (Number(setup.gauge) !== part) return no('cut-gauge');
  if (bands.some((band, i) => made[i] !== Number(setup.gauge) * data.ratio[i]))
    return no('cut-share');
  return no('cut-gauge');
}

function judgeRestore(
  short: string,
  data: Extract<LoomData, { mode: 'restore' }>,
  setup: Setup,
): Verdict {
  const made = bandLengths(data, setup);
  const target = targetLengths(data);
  const frame = Number(setup.frame);
  const bandsRight = made.every((length, i) => length === target[i]);
  if (!bandsRight) {
    if (short === 'l5' && Number(setup.cA) === 16) return no('loom-l5-amber');
    if (short === 'l8' && Number(setup.cA) === Number(setup.cB))
      return no('loom-l8-equal');
    if (short === 'r3') return no('loom-r3-twelve');
    return no('restore-band');
  }
  const sum = target.reduce((a, b) => a + b, 0);
  if (frame === sum) return yes;
  if (short === 'l5' && frame === data.knownLength) return no('loom-l5-frame');
  if (short === 'l8' && frame === sum - data.knownLength)
    return no('loom-l8-frame');
  if (short === 'bonus') return no('loom-bonus-nine');
  return no('restore-frame');
}

const card = levelsFor('reduce', 'card');
const cut = levelsFor('divide', 'cut');
const restore = levelsFor('recover', 'restore');

export const ribbonLoom: GameDefinition = {
  id: 'ribbon-loom',
  title: 'The Ribbon Loom',
  genre: 'Construction puzzle',
  setting:
    'A school workshop mounting a gallery of woven landscapes, after a shower has washed the numbers from the maker’s cards.',
  role: 'Workshop manager',
  guide: {
    name: 'Savi',
    description:
      'a textile designer with a folding ruler and photographs of most of the pieces',
  },
  intro: [
    'Our gallery of woven landscapes opens soon, but a shower washed the numbers off every maker’s card.',
    'The colours survived the rain. The numbers didn’t. Can you work out the pattern from what we still have?',
    'Pull a thread to change its length. Test the whole design when you’re ready.',
  ],
  invitation: 'Enter the workshop',
  mission:
    'Rebuild eight woven landscapes from their ratios and open the river gallery.',
  testLabel: 'Weave a sample',
  skills: [
    {
      id: 'reduce',
      label: 'Find the simplest pattern',
      objective: 'Reduce an ordered design to its smallest whole-number ratio.',
      mechanic:
        'Set the parts on a small design card and one enlargement dial.',
      evidence:
        'The card grows to every reference length and its terms share no factor above one.',
    },
    {
      id: 'divide',
      label: 'Share a whole in a ratio',
      objective: 'Cut a fixed length into parts in a given ratio.',
      mechanic: 'Set the size of one part, then wind each band from one roll.',
      evidence:
        'One gauge and the ordered lengths match the ratio and use all the stock.',
    },
    {
      id: 'recover',
      label: 'Work backwards from one band',
      objective:
        'Rebuild the missing amounts and the whole from one known share.',
      mechanic:
        'Keep a surviving strip fixed, rebuild the missing bands, then size the frame.',
      evidence:
        'Every missing length and the frame agree with the surviving strip.',
    },
  ],
  levels: [
    card(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'A tiny sunrise',
        story: 'My pocket card has to show the smallest whole-number pattern.',
        task: 'Set the amber and blue parts. Enlarge both with one dial to fit the sunrise.',
        hints: [
          'Look for equal-sized groups in both bands.',
          'Mark a line every three centimetres.',
          'Use two amber parts, three blue parts and scale three.',
        ],
        success:
          'Two to three makes the same sunrise when both grow threefold.',
        support:
          'The reference strip folds into groups of three centimetres, with a bracket above each group.',
      },
      {},
      { tA: 1, tB: 1, scale: 1 },
      { tA: 2, tB: 3, scale: 3 },
    ),
    cut(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The footpath',
        story: 'One bobbin needs three shares. The other needs just one.',
        task: 'Set the size of one share, then wind the two lengths. Use all 20 centimetres.',
        hints: [
          'Count all the boxes.',
          'Split twenty into four equal lengths.',
          'Set five, then wind fifteen and five.',
        ],
        success: 'Five in each part gave fifteen and five.',
        support:
          'The roll separates into four equal strips, then the first three stack together.',
      },
      {},
      { gauge: 1, cA: 10, cB: 10 },
      { gauge: 5, cA: 15, cB: 5 },
    ),
    card(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The mixed measuring tape',
        story:
          'My two rulers disagree about the numbers. Check the units before you cut.',
        task: 'Use centimetres on the loom. Make the smallest card and enlarge it to match both labels.',
        hints: [
          'Cover the numbers and compare the units.',
          'Eighty millimetres gives eight centimetres.',
          'Halve eight and ten. Set the scale to two.',
        ],
        success: 'Eight and ten fit four and five at scale two.',
        support:
          'Ten millimetre ticks line up beneath each centimetre on the second ruler.',
      },
      {},
      { tA: 8, tB: 1, scale: 1 },
      { tA: 4, tB: 5, scale: 2 },
    ),
    cut(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'A heron’s landing',
        story:
          'The heron has landed on dry sand. It should be standing in the water.',
        task: 'Keep the amber bank on the left. Make the river five parts wide. Set the gauge and both lengths.',
        hints: [
          'Add both terms.',
          'Share 28 among seven.',
          'Use four per part. Wind eight amber and twenty blue.',
        ],
        success: 'The amount was right. The order mattered.',
        support:
          'A rail with seven slots appears, with the two dotted slots on the left.',
      },
      {},
      { gauge: 4, cA: 20, cB: 8 },
      { gauge: 4, cA: 8, cB: 20 },
    ),
    restore(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A surviving wave',
        story: 'All we have is this blue piece. The frame is missing too.',
        task: 'Leave the blue piece fixed. Wind the missing amber band and stretch the frame around both.',
        hints: [
          'Find the term for blue.',
          'Share fifteen among its three parts.',
          'Four fives make twenty. Add the original fifteen.',
        ],
        success: 'One piece told us the length of the whole.',
        support:
          'The blue piece splits into three identical see-through blocks. Copies of a block fit over the amber space.',
      },
      {},
      { cA: 12, frame: 15 },
      { cA: 20, frame: 35 },
    ),
    card(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Three lines of hills',
        story:
          'That card fits my wide loom. Can you make it small enough for the pocket loom?',
        task: 'Keep all three seams in place with the smallest whole-number terms.',
        hints: [
          'Find a factor of all three lengths.',
          'The starting card can be halved.',
          'Use two, three and five. Double the original dial to six.',
        ],
        success: 'Every band shared the same scale of six.',
        support:
          'The reference lengths are grouped into six-centimetre strips, one row for each colour.',
      },
      {},
      { tA: 4, tB: 6, tC: 10, scale: 3 },
      { tA: 2, tB: 3, tC: 5, scale: 6 },
    ),
    cut(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The boat that missed the river',
        story: 'Every centimetre was used. Why is my boat on the shore?',
        task: 'Repair the three bands to match the order and place the boat inside blue.',
        hints: [
          'Add two, four and three.',
          'Each of nine parts is four centimetres.',
          'Make eight, sixteen and twelve, in order.',
        ],
        success: 'The seam moved past the boat and all nine shares fit.',
        support:
          'A see-through strip of nine boxes lies over the weaving, with the boat marked at 22 centimetres.',
      },
      {},
      { gauge: 4, cA: 8, cB: 12, cC: 16 },
      { gauge: 4, cA: 8, cB: 16, cC: 12 },
    ),
    restore(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Open the river gallery',
        story:
          'This little piece of sky has to tell us how wide the whole view is.',
        task: 'Use the cream section to restore the bank and river. Size the complete frame.',
        hints: [
          'Start with the two cream parts.',
          'Eight divided by two gives four per part.',
          'Wind three fours and five fours. Fit the frame to ten fours.',
        ],
        success:
          'A small piece of sky helped you rebuild forty centimetres of landscape.',
        support:
          'A see-through four-centimetre tile repeats across each of the three runs.',
      },
      {},
      { cA: 8, cB: 16, frame: 24 },
      { cA: 12, cB: 20, frame: 40 },
    ),
  ],
  reviews: [
    card(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Pebbles',
        story: 'The river made a new pattern.',
        task: 'Make the smallest card for 18 cm of A and 24 cm of B.',
        hints: [
          'Find a factor of both.',
          'Count groups of six.',
          'Set three, four and six.',
        ],
        success: 'Six centimetres per part.',
        support: 'Both reference bands are marked in six-centimetre groups.',
      },
      {},
      { tA: 7, tB: 7, scale: 2 },
      { tA: 3, tB: 4, scale: 6 },
    ),
    cut(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Tall grass',
        story: 'The bank needs more room today.',
        task: 'Share 24 cm in A to B order, five to one.',
        hints: [
          'Count the parts.',
          'Six parts fit.',
          'Four per part gives twenty and four.',
        ],
        success: 'A wide bank for the grass.',
        support:
          'A rail with six slots appears, with five dotted slots on the left.',
      },
      {},
      { gauge: 4, cA: 8, cB: 16 },
      { gauge: 4, cA: 20, cB: 4 },
    ),
    restore(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Island',
        story: 'One bank is still intact.',
        task: 'A to B is three to four. A measures 12 cm. Recreate B and the whole.',
        hints: [
          'Use the A term.',
          'Four in each part.',
          'Set sixteen and twenty-eight.',
        ],
        success: 'Four equal shares form the river.',
        support:
          'The amber bank splits into three see-through blocks. Copies of a block fit over the blue space.',
      },
      {},
      { cB: 8, frame: 20 },
      { cB: 16, frame: 28 },
    ),
  ],
  bonus: restore(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Moon border',
      story: 'Turn a spare strip into a border.',
      task: 'A to B to C is two to three to four. B is 12 cm. Set A, C and the frame.',
      hints: [
        'B belongs to three parts.',
        'Four centimetres per part.',
        'Set eight, sixteen and thirty-six.',
      ],
      success: 'The border fits!',
      support:
        'A see-through four-centimetre tile repeats across all nine parts of the border.',
    },
    {},
    { cA: 4, cC: 12, frame: 28 },
    { cA: 8, cC: 16, frame: 36 },
  ),
  misconceptions: {
    'card-enlarge': 'Multiply each term by the dial. Does it reach the seam?',
    'card-reduce': 'Find a number that still divides every term.',
    'cut-gauge': 'Divide the entire stock by the number of parts.',
    'cut-share': 'Use the same gauge for each coloured part.',
    'restore-band':
      'Match the surviving band to its term, then give every part that same length.',
    'restore-frame': 'Include every band once in the frame.',
    'loom-l1-shrink':
      'It fits. You can still shrink both numbers by the same factor.',
    'loom-l1-swap': 'The shorter band is first.',
    'loom-l2-equal':
      'Your two bands are equal. Look at how many boxes belong to each one.',
    'loom-l3-halve': 'The seams match. Both card numbers can still be halved.',
    'loom-l3-amber': 'Eighty millimetres fits inside ten centimetres.',
    'loom-l4-order':
      'Which colour owns the two parts? Follow the dots from the left.',
    'loom-l5-frame': 'The label belongs to the blue piece alone.',
    'loom-l5-amber':
      'There are four amber parts. What length did the three blue parts tell you to use for each?',
    'loom-l6-factor':
      'All three entries share a factor. What could you divide them by?',
    'loom-l6-cream': 'Try the same enlargement on the cream band.',
    'loom-l7-short': 'The blue band needs four shares. Trace the second seam.',
    'loom-l7-afloat':
      'The boat is afloat. Check the bank and sky against their own shares.',
    'loom-l8-frame':
      'Your new bands fit. The frame also needs the surviving sky.',
    'loom-l8-equal':
      'Three parts and five parts cannot have the same length here.',
    'loom-r1-same': 'Both runs need the same enlargement.',
    'loom-r2-larger': 'Check the larger share.',
    'loom-r3-twelve': 'Twelve covers three parts.',
    'loom-bonus-nine': 'Include all nine parts.',
  },
  badges: {
    finish: 'Gallery Maker',
    bounceBack: 'Seam Repairer',
    secure: 'Pattern Designer',
  },
  collectible: 'swatch',
  recap: [
    'Keep the colours in order: a ratio is read from left to right.',
    'Divide a whole by all its parts to find the size of one part.',
    'Divide a single band by its own parts, then rebuild the rest and the whole.',
  ],
  sceneNotes:
    'Woven bands are original patterned strips: amber with dots, blue with waves and cream with cross-hatching, so the pattern still names each band in monochrome. Fixed references and adjustable bands use one horizontal scale on separate rows, and every length is also printed as text.',
  controls: (level) => {
    const data = loomData(level);
    const bands = bandsOf(data);
    if (data.mode === 'card')
      return [
        ...bands.map((band): Control =>
          range(
            termKey(band),
            `Card: ${BAND_NAMES[band]} parts (${band})`,
            1,
            10,
          ),
        ),
        range('scale', 'Enlargement dial', 1, 10, 1, '×'),
      ];
    if (data.mode === 'cut')
      return [
        range('gauge', 'Size of one part', 1, 8, 1, ' cm'),
        ...bands.map((band): Control =>
          range(
            cutKey(band),
            `${band} · ${BAND_NAMES[band]} band`,
            1,
            20,
            1,
            ' cm',
          ),
        ),
      ];
    return [
      ...bands
        .filter((band) => band !== data.known)
        .map((band): Control =>
          range(
            cutKey(band),
            `${band} · ${BAND_NAMES[band]} band`,
            1,
            20,
            1,
            ' cm',
          ),
        ),
      range('frame', 'Frame', 1, 48, 1, ' cm'),
    ];
  },
  evaluate: (level, setup) => {
    const data = loomData(level);
    const short = level.id.slice(ID.length + 1);
    if (data.mode === 'card') return judgeCard(short, data, setup);
    if (data.mode === 'cut') return judgeCut(short, data, setup);
    return judgeRestore(short, data, setup);
  },
  describe: (level, setup) => {
    const data = loomData(level);
    const bands = bandsOf(data);
    const made = bandLengths(data, setup);
    const strip = spokenList(
      bands.map(
        (band, i) => `${BAND_NAMES[band]} ${spoken(made[i])} centimetres`,
      ),
    );
    if (data.mode === 'card')
      return `The sample shows ${spokenList(
        bands.map(
          (band, i) =>
            `${BAND_NAMES[band]} ${data.labels[i].replace('cm', 'centimetres').replace('mm', 'millimetres')}`,
        ),
      )}. The card reads ${spokenList(bands.map((band) => spoken(Number(setup[termKey(band)]))))} at scale ${spoken(
        Number(setup.scale),
      )}, which makes ${strip}.`;
    if (data.mode === 'cut') {
      const total = made.reduce((a, b) => a + b, 0);
      const boat =
        data.boat === undefined
          ? ''
          : ` A boat is sewn at ${spoken(data.boat)} centimetres, which falls in the ${
              data.boat <= made[0]
                ? 'amber'
                : data.boat <= made[0] + made[1]
                  ? 'blue'
                  : 'cream'
            } band.`;
      return `A ${spoken(data.stock)} centimetre roll for the ratio ${ratioWords(data.ratio)}. One part is set to ${spoken(
        Number(setup.gauge),
      )} centimetres. The bands are ${strip}, using ${spoken(total)} centimetres.${boat}`;
    }
    return `The ratio is ${ratioWords(data.ratio)}. The surviving ${BAND_NAMES[data.known]} band is ${spoken(
      data.knownLength,
    )} centimetres. The strip reads ${strip}, inside a frame of ${spoken(Number(setup.frame))} centimetres.`;
  },
};
