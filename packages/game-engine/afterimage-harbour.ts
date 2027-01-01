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
 * Grade 11 Mathematics (Sri Lanka), Part II, Chapter 12: quadratic graphs.
 * The viewfinder runs from minus five to five on each axis, with the harbour
 * line at y equals zero. Trails stay hidden while the pupil edits.
 */

export type AfterimageData =
  | {
      readonly mode: 'pin';
      readonly h: number;
      readonly k: number;
      readonly opening: 'up' | 'down';
      readonly equation: string;
      readonly guideX?: number;
    }
  | {
      readonly mode: 'pair';
      /** Coefficients of y = a x² + b x + c. */
      readonly a: number;
      readonly b: number;
      readonly c: number;
      readonly target: number;
      readonly equation: string;
      readonly axis?: number;
      readonly readings?: readonly (readonly [number, number])[];
    }
  | {
      readonly mode: 'wheels';
      readonly zeros: readonly [number, number];
      /** Signed turning height required, when only one bend is accepted. */
      readonly turnY?: number;
      /** Distance of the turn from the harbour line, when either bend works. */
      readonly turnDistance?: number;
    };

const ID = 'afterimage-harbour';
export const DATA: Readonly<Record<string, AfterimageData>> = {
  [`${ID}-l1`]: {
    mode: 'pin',
    h: -2,
    k: 4,
    opening: 'down',
    equation: 'y = 4 − (x + 2)²',
    guideX: -2,
  },
  [`${ID}-l2`]: {
    mode: 'pair',
    a: 1,
    b: 2,
    c: 0,
    target: 3,
    equation: 'y = (x + 1)² − 1',
    axis: -1,
  },
  [`${ID}-l3`]: {
    mode: 'pin',
    h: 3,
    k: 1,
    opening: 'up',
    equation: 'y = (x − 3)² + 1',
  },
  [`${ID}-l4`]: {
    mode: 'pair',
    a: -1,
    b: 2,
    c: 3,
    target: 0,
    equation: 'y = −x² + 2x + 3',
  },
  [`${ID}-l5`]: { mode: 'wheels', zeros: [1, 3], turnY: -1 },
  [`${ID}-l6`]: {
    mode: 'pin',
    h: -3,
    k: 2,
    opening: 'down',
    equation: 'y = −x² − 6x − 7',
  },
  [`${ID}-l7`]: {
    mode: 'pair',
    a: 1,
    b: -2,
    c: -4,
    target: 4,
    equation: 'y = (x − 1)² − 5',
    readings: [
      [0, -4],
      [1, -5],
      [2, -4],
    ],
  },
  [`${ID}-l8`]: { mode: 'wheels', zeros: [-2, 2], turnDistance: 4 },
  [`${ID}-r1`]: {
    mode: 'pin',
    h: -2,
    k: -1,
    opening: 'up',
    equation: 'y = x² + 4x + 3',
  },
  [`${ID}-r2`]: {
    mode: 'pair',
    a: -1,
    b: 4,
    c: -2,
    target: -2,
    equation: 'y = 2 − (x − 2)²',
  },
  [`${ID}-r3`]: { mode: 'wheels', zeros: [-4, -2], turnY: -1 },
  [`${ID}-bonus`]: { mode: 'wheels', zeros: [-4, -1], turnDistance: 2.25 },
};

export function afterimageData(level: Level): AfterimageData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No afterimage data for ${level.id}`);
  return data;
}

const num = (setup: Setup, key: string) => Number(setup[key]);
export const signOf = (setup: Setup) => (setup.opening === 'down' ? -1 : 1);

/** The height of a pair level's curve at x. */
export const pairHeight = (
  data: Extract<AfterimageData, { mode: 'pair' }>,
  x: number,
) => data.a * x * x + data.b * x + data.c;

/** The turning point of a wheels trail, from its two offsets and bend. */
export function wheelTurn(setup: Setup): readonly [number, number] {
  const p = num(setup, 'p');
  const q = num(setup, 'q');
  return [-(p + q) / 2, (-signOf(setup) * (p - q) ** 2) / 4];
}

/** Signed notation for a factor, such as x − 3, x + 2 or x. */
export function factorText(offset: number): string {
  if (offset === 0) return 'x';
  return offset > 0 ? `x + ${offset}` : `x − ${-offset}`;
}

/** A signed whole or quarter number in words, for spoken descriptions. */
export function signedWords(value: number): string {
  if (value === 0) return 'zero';
  const sign = value < 0 ? 'minus ' : '';
  const abs = Math.abs(value);
  if (Number.isInteger(abs)) return `${sign}${spoken(abs)}`;
  const whole = Math.floor(abs);
  const frac = abs - whole;
  const fracWords =
    frac === 0.25
      ? 'a quarter'
      : frac === 0.5
        ? 'a half'
        : frac === 0.75
          ? 'three quarters'
          : String(frac);
  return whole
    ? `${sign}${spoken(whole)} and ${fracWords}`
    : `${sign}${fracWords}`;
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'after-l1-bracket': 'At two the bracket gives four. Where does it give zero?',
  'after-l1-opening':
    'Subtracting a square brings every other part below the turn.',
  'after-l2-mirror':
    'Your shutters mirror each other about zero. Find the axis marked on this shot.',
  'after-l3-bracket':
    'At minus three, subtracting three gives minus six. Move until the bracket closes.',
  'after-l3-opening': 'The turn needs to be a minimum.',
  'after-l4-top':
    'Try x = 1. That is the top of the curve. A crossing has height zero.',
  'after-l4-twice': 'You found one crossing twice.',
  'after-l5-opposite':
    'Those brackets become zero on the opposite side of the camera.',
  'after-l5-invert':
    'The middle rose above the line. Keep the roots and invert the bend.',
  'after-l6-axis':
    'Your axis fits. Substitute minus three into the whole expression.',
  'after-l6-minus': 'Take out the leading minus before completing the square.',
  'after-l7-centre':
    'The equal readings at zero and two tell you where the centre lies.',
  'after-l7-rise':
    'The rise from minus five to four is nine. What distance has that square?',
  'after-l8-one-post':
    'Both factors vanish at minus two. The other post needs its own crossing.',
  'after-l8-distance':
    'The distance between the moorings is fixed. Test each bracket at a post.',
  'after-r1-intercept': 'Three is the intercept, not the height of the turn.',
  'after-r3-offset': 'A negative crossing needs a positive offset.',
  'after-bonus-midpoint':
    'The midpoint may be between ticks. Test each bracket at a post.',
};

function judgePin(
  level: Level,
  data: Extract<AfterimageData, { mode: 'pin' }>,
  setup: Setup,
): Verdict {
  const h = num(setup, 'h');
  const k = num(setup, 'k');
  // Check h, then k, then the opening.
  if (h !== data.h) {
    if (level.id === `${ID}-l1` && h === 2) return no('after-l1-bracket');
    if (level.id === `${ID}-l3` && h === -3) return no('after-l3-bracket');
    if (level.id === `${ID}-l6` && h === 3) return no('after-l6-minus');
    return no('pin-axis');
  }
  if (k !== data.k) {
    if (level.id === `${ID}-l6` && k === -4) return no('after-l6-axis');
    if (level.id === `${ID}-r1` && k === 3) return no('after-r1-intercept');
    return no('pin-height');
  }
  if (setup.opening !== data.opening) {
    if (level.id === `${ID}-l1`) return no('after-l1-opening');
    if (level.id === `${ID}-l3`) return no('after-l3-opening');
    return no('pin-opening');
  }
  return yes;
}

function judgePair(
  level: Level,
  data: Extract<AfterimageData, { mode: 'pair' }>,
  setup: Setup,
): Verdict {
  const left = num(setup, 'left');
  const right = num(setup, 'right');
  // Coincident or reversed shutters are handled first.
  if (left === right) {
    if (level.id === `${ID}-l4` && pairHeight(data, left) === data.target)
      return no('after-l4-twice');
    return no('pair-same');
  }
  if (left > right) return no('pair-order');
  if (level.id === `${ID}-l2` && left === -3 && right === 3)
    return no('after-l2-mirror');
  if (level.id === `${ID}-l7` && left === -3 && right === 3)
    return no('after-l7-centre');
  const leftHeight = pairHeight(data, left);
  const rightHeight = pairHeight(data, right);
  if (leftHeight !== data.target || rightHeight !== data.target) {
    if (
      level.id === `${ID}-l7` &&
      (left + right) / 2 === 1 &&
      leftHeight === rightHeight
    )
      return no('after-l7-rise');
    if (level.id === `${ID}-l4` && left === -3 && right === 1)
      return no('after-l4-top');
    return no(leftHeight !== data.target ? 'pair-left' : 'pair-right');
  }
  return yes;
}

function judgeWheels(
  level: Level,
  data: Extract<AfterimageData, { mode: 'wheels' }>,
  setup: Setup,
): Verdict {
  const p = num(setup, 'p');
  const q = num(setup, 'q');
  const roots = [-p, -q].sort((a, b) => a - b);
  const zeros = [...data.zeros].sort((a, b) => a - b);
  // The unordered root pair is checked before the turning constraint.
  if (roots[0] !== zeros[0] || roots[1] !== zeros[1]) {
    if (level.id === `${ID}-l5` && roots.join() === '-3,-1')
      return no('after-l5-opposite');
    if (level.id === `${ID}-l8` && p === 2 && q === 2)
      return no('after-l8-one-post');
    if (level.id === `${ID}-r3` && roots.join() === '2,4')
      return no('after-r3-offset');
    if (level.id === `${ID}-bonus` && roots.join() === '-4,-2')
      return no('after-bonus-midpoint');
    if (level.id === `${ID}-l8`) return no('after-l8-distance');
    return no(
      roots.includes(zeros[0]) || roots.includes(zeros[1])
        ? 'wheels-one-root'
        : 'wheels-roots',
    );
  }
  const [, turnY] = wheelTurn(setup);
  if (data.turnY !== undefined && turnY !== data.turnY) {
    if (level.id === `${ID}-l5`) return no('after-l5-invert');
    return no('wheels-turn');
  }
  if (data.turnDistance !== undefined && Math.abs(turnY) !== data.turnDistance)
    return no('wheels-turn');
  return yes;
}

const pin = levelsFor('vertex', 'pin');
const pair = levelsFor('synchronise', 'pair');
const wheels = levelsFor('factor', 'wheels');

const openingControl = () =>
  choice('opening', 'Opening', { up: 'Up', down: 'Down' });

export const afterimageHarbour: GameDefinition = {
  id: 'afterimage-harbour',
  title: 'Afterimage Harbour',
  genre: 'Choreography and photography puzzle',
  setting:
    'A virtual waterfront studio at night. In a long exposure, one moving light can leave a whole shape behind, and the harbour’s first ferry survives only as two mooring marks and a torn sketch.',
  role: 'Light-drone choreographer',
  guide: {
    name: 'Iru',
    description:
      'the photographer commissioned to draw the first ferry with a single light',
  },
  intro: [
    'The photographer closed the shutter just before the ferry came in. We can draw it with a single light.',
    'Use the equations to frame each trail. Assemble the harbour photograph one exposure at a time.',
  ],
  invitation: 'Set up the camera',
  mission:
    'Expose eight trails for the centenary photograph, ending with either the ferry’s canopy or its hull.',
  testLabel: 'Expose the trail',
  skills: [
    {
      id: 'vertex',
      label: 'Locate and classify a turn',
      objective:
        'In y = s(x − h)² + k the squared term vanishes at h. The sign s determines minimum or maximum.',
      mechanic:
        'Pin a turning point to the viewfinder and bend the path upwards or downwards.',
      evidence:
        'Position and curvature reproduce the given function, including one in expanded form.',
    },
    {
      id: 'synchronise',
      label: 'Find an equal-height pair',
      objective:
        'Distinct solutions at one height lie equally far from the axis.',
      mechanic:
        'Plant a left shutter and a right shutter on the horizontal rail.',
      evidence:
        'Both captured points meet the specified height in the correct spatial order.',
    },
    {
      id: 'factor',
      label: 'Control the zeros',
      objective:
        'Each factor fixes a root. Interchanging factors preserves the graph. Changing the leading sign reflects it in the x-axis.',
      mechanic: 'Turn two factor wheels and invert the path if required.',
      evidence:
        'Both moorings are reached and the turn satisfies the commission.',
    },
  ],
  levels: [
    pin(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The customs arch',
        story:
          'The top of the arch belongs over the customs sign. My camera put it over the next building.',
        task: 'Match y = 4 − (x + 2)². Place its turn and choose its opening.',
        hints: [
          'Make x plus two vanish.',
          'The remaining height is four.',
          'Pin minus two, four and choose Down.',
        ],
        success: 'Four is the highest point.',
        support:
          'A zero bracket sits on the guide, with the heights one unit away compared on either side.',
      },
      { equation: 'y = 4 − (x + 2)²' },
      { h: 2, k: 4, opening: 'down' },
      { h: -2, k: 4, opening: 'down' },
    ),
    pair(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Twin mastheads',
        story:
          'The lamps should line up. Our centre has wandered off the middle of the frame.',
        task: 'Catch both mastheads at height 3.',
        hints: [
          'Add one to the requested height.',
          'Walk two units each way from minus one.',
          'Set the left shutter to minus three and the right to one.',
        ],
        success: 'Both lamps sit on the same row.',
        support:
          'Matching two-unit brackets reach out from the axis to each shutter.',
      },
      { equation: 'y = (x + 1)² − 1', height: 3 },
      { left: -3, right: 3 },
      { left: -3, right: 1 },
    ),
    pin(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The hanging cable',
        story: 'The lowest lamp must clear the harbour line by one unit.',
        task: 'Recreate y = (x − 3)² + 1.',
        hints: [
          'Find the zero inside the bracket.',
          'The square is added to one.',
          'Choose three, one, Up.',
        ],
        success: 'The square can grow but it cannot go below zero.',
        support:
          'The values at x = 2, 3 and 4 stand on three small height columns.',
      },
      { equation: 'y = (x − 3)² + 1' },
      { h: -3, k: 1, opening: 'down' },
      { h: 3, k: 1, opening: 'up' },
    ),
    pair(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The landing line',
        story:
          'The lamps in this photograph touch the line on both sides of the arch.',
        task: 'Catch both points with y = 0.',
        hints: [
          'Find two x values giving zero.',
          'The square of x minus one must equal four.',
          'Use minus one and three.',
        ],
        success: 'The crossings are two steps either side of one.',
        support:
          'The completed square, 4 − (x − 1)², sits beside an empty two-sided distance scale.',
      },
      { equation: 'y = −x² + 2x + 3', height: 0 },
      { left: -3, right: 1 },
      { left: -1, right: 3 },
    ),
    wheels(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The first keel',
        story:
          'The old camera recorded where the light crossed the harbour line. Can we use those marks as instructions?',
        task: 'Cross at one and three. Make the turn one unit below the harbour line.',
        hints: [
          'Make a factor zero at each mark.',
          'Between the roots one factor is negative.',
          'Set minus one and minus three, then Up.',
        ],
        success: 'Each bracket goes dark at its own crossing.',
        support:
          'Each bracket’s value at 1, 2 and 3 is displayed under the markers.',
      },
      { zeros: '1 and 3', turn: 'one unit below the line' },
      { p: 1, q: 3, opening: 'up' },
      { p: -1, q: -3, opening: 'up' },
    ),
    pin(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The fog signal',
        story:
          'The constant lies outside our frame. The turning point is still somewhere inside it.',
        task: 'Find the turn of the missing trail and rebuild it.',
        hints: [
          'Group the terms as minus the sum of x squared and six x.',
          'Completing the square introduces nine.',
          'Set minus three, two, Down.',
        ],
        success:
          'The turn sits at height two. Minus seven belongs to the vertical intercept.',
        support:
          'Two three-unit strips pair with the missing three-by-three square, and the compensation is recorded.',
      },
      { equation: 'y = −x² − 6x − 7' },
      { h: -3, k: -4, opening: 'down' },
      { h: -3, k: 2, opening: 'down' },
    ),
    pair(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The three surviving frames',
        story: 'Three frames survived. The two distant lights did not.',
        task: 'Rebuild the path from the three readings. Place the two shutters at height 4.',
        hints: [
          'Find the point halfway between zero and two.',
          'Walk three steps each way from one.',
          'Use minus two and four.',
        ],
        success: 'The missing frames agree.',
        support:
          'The two outer readings are mirrored and a nine-unit vertical ruler is added.',
      },
      { readings: '(0, −4), (1, −5), (2, −4)', height: 4 },
      { left: -3, right: 3 },
      { left: -2, right: 4 },
    ),
    wheels(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The missing ferry',
        story:
          'The torn sketch never said which side of the line held the light. Choose the picture you want to send.',
        task: 'Cross at both moorings. Make the turn exactly four units from the line. Choose the upper canopy or lower hull.',
        hints: [
          'One factor must vanish at each post.',
          'Changing the outside sign preserves both zeros.',
          'Set plus two and minus two. Down gives the canopy, Up gives the hull.',
        ],
        success: 'Someone could stand under that.',
        support:
          'The two fixed posts and the two possible turns are overlaid without joining them.',
      },
      { zeros: '−2 and 2', turn: 'four units from the line' },
      { p: 2, q: 2, opening: 'up' },
      { p: 2, q: -2, opening: 'down' },
    ),
  ],
  reviews: [
    pin(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Anchor chain',
        story: 'Find the low link.',
        task: 'Match y = x² + 4x + 3.',
        hints: [
          'Halve four.',
          'Write the square of x plus two, then subtract one.',
          'Pin minus two, minus one, Up.',
        ],
        success: 'The chain hangs correctly.',
        support: 'The completed square is shown beside the frame.',
      },
      { equation: 'y = x² + 4x + 3' },
      { h: 2, k: 3, opening: 'up' },
      { h: -2, k: -1, opening: 'up' },
    ),
    pair(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Quay glints',
        story: 'Both reflections sit low.',
        task: 'For y = 2 − (x − 2)² catch height −2.',
        hints: [
          'The square equals four.',
          'Count two either way.',
          'Set zero and four.',
        ],
        success: 'The quay is level.',
        support: 'The centre of the curve is marked on the rail.',
      },
      { equation: 'y = 2 − (x − 2)²', height: -2 },
      { left: -2, right: 2 },
      { left: 0, right: 4 },
    ),
    wheels(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Skiff',
        story: 'Try the left edge.',
        task: 'Cross at −4 and −2 with a minimum one unit below the line.',
        hints: [
          'Zero each bracket.',
          'The turn is at minus three.',
          'Choose four, two, Up.',
        ],
        success: 'The little hull is back.',
        support: 'Each offset is paired with its opposite crossing.',
      },
      { zeros: '−4 and −2', turn: 'one unit below the line' },
      { p: -4, q: -2, opening: 'up' },
      { p: 4, q: 2, opening: 'up' },
    ),
  ],
  bonus: wheels(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The half-step berth',
      story: 'The last boat sits between marks.',
      task: 'Cross at −4 and −1. Keep the turn exactly 2¼ units from the line.',
      hints: [
        'Halve the three-unit gap.',
        'One and a half squared is two and a quarter.',
        'Use four and one with either bend.',
      ],
      success: 'A half step was enough.',
      support: 'Half ticks are shown at x = −2.5 on the harbour line.',
    },
    { zeros: '−4 and −1', turn: '2¼ units from the line' },
    { p: 4, q: 2, opening: 'down' },
    { p: 4, q: 1, opening: 'down' },
  ),
  misconceptions: {
    'pin-axis':
      'Find where the square vanishes. That x-coordinate is where the turn stands.',
    'pin-height':
      'Read the height there. Substitute the turning x-coordinate into the whole expression.',
    'pin-opening':
      'Check whether the turn is a peak or a trough, then choose the opening to match.',
    'pair-same':
      'The two shutters are on the same spot. The pair needs two distinct positions.',
    'pair-order':
      'The left shutter must stand to the left of the right shutter. Swap their positions.',
    'pair-left':
      'The left shutter’s height does not match the target yet. Compare it with the requested height and move it along the rail.',
    'pair-right':
      'The right shutter’s height does not match the target yet. Equal heights sit at equal distances from the axis.',
    'wheels-roots':
      'Which x makes the marked factor zero? Test each bracket at a crossing.',
    'wheels-one-root':
      'One bracket vanishes at its crossing. The other crossing needs its own factor.',
    'wheels-turn':
      'Read the direction and height of the turn. Keep the roots and check the bend.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Harbour Photographer',
    bounceBack: 'Second Exposure',
    secure: 'Flight Director',
  },
  collectible: 'exposure',
  recap: [
    'A completed square gives the turn.',
    'Equal heights sit at equal distances from the axis.',
    'The factors fix the crossings.',
  ],
  sceneNotes:
    'A square viewfinder from minus five to five on each axis over a faint harbour silhouette, with the horizontal harbour line raised at y equals zero. Pins, shutters and factor wheels show while editing; the measured trail appears only on exposure, and a failed exposure stays as a faint dashed afterimage. Both crossings are labelled independently of the direction of flight.',
  controls: (level) => {
    const data = afterimageData(level);
    if (data.mode === 'pin')
      return [
        range('h', 'Turning x-coordinate', -3, 3),
        range('k', 'Turning height', -4, 4),
        openingControl(),
      ];
    if (data.mode === 'pair')
      return [
        range('left', 'Left shutter x-coordinate', -5, 5),
        range('right', 'Right shutter x-coordinate', -5, 5),
      ];
    return [
      range('p', 'First factor offset', -4, 4),
      range('q', 'Second factor offset', -4, 4),
      openingControl(),
    ];
  },
  evaluate: (level, setup) => {
    const data = afterimageData(level);
    if (data.mode === 'pin') return judgePin(level, data, setup);
    if (data.mode === 'pair') return judgePair(level, data, setup);
    return judgeWheels(level, data, setup);
  },
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return setup.opening === 'down'
        ? 'Someone could stand under that.'
        : 'The keel reaches four units down.';
    if (level.id === `${ID}-bonus`)
      return setup.opening === 'down'
        ? 'A half step was enough. A small canopy snaps into place.'
        : 'A half step was enough. A small hull splashes into place.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = afterimageData(level);
    if (data.mode === 'pin')
      return `A viewfinder from x-coordinate minus five to five and y-coordinate minus five to five, with the harbour line at y-coordinate zero. The requested trail is ${data.equation}. The turning pin is at x-coordinate ${signedWords(num(setup, 'h'))}, y-coordinate ${signedWords(num(setup, 'k'))}, opening ${setup.opening === 'down' ? 'downwards' : 'upwards'}.`;
    if (data.mode === 'pair') {
      const left = num(setup, 'left');
      const right = num(setup, 'right');
      const readings = data.readings
        ? ` Three surviving readings are ${data.readings
            .map(
              ([x, y]) =>
                `x-coordinate ${signedWords(x)}, y-coordinate ${signedWords(y)}`,
            )
            .join('; ')}.`
        : ` The curve is ${data.equation}.`;
      return `A viewfinder with the harbour line at y-coordinate zero.${readings} Both shutters must catch height y-coordinate ${signedWords(data.target)}. The left shutter is at x-coordinate ${signedWords(left)}, where the height is y-coordinate ${signedWords(pairHeight(data, left))}. The right shutter is at x-coordinate ${signedWords(right)}, where the height is y-coordinate ${signedWords(pairHeight(data, right))}.`;
    }
    const p = num(setup, 'p');
    const q = num(setup, 'q');
    const [turnX, turnY] = wheelTurn(setup);
    const wanted =
      data.turnY !== undefined
        ? `a turn at y-coordinate ${signedWords(data.turnY)}`
        : `a turn exactly ${signedWords(data.turnDistance ?? 0)} units from the harbour line`;
    return `Two mooring marks on the harbour line at x-coordinate ${signedWords(data.zeros[0])} and x-coordinate ${signedWords(data.zeros[1])}, wanting ${wanted}. The factor wheels read ${factorText(p)} and ${factorText(q)}, opening ${setup.opening === 'down' ? 'downwards' : 'upwards'}, so the trail crosses at x-coordinate ${signedWords(-p)} and x-coordinate ${signedWords(-q)} and turns at x-coordinate ${signedWords(turnX)}, y-coordinate ${signedWords(turnY)}.`;
  },
  ending: {
    label: 'Develop a double exposure',
    invite:
      'The offsets stay locked. Predict where the turn will sit if you reverse the bend, then expose the other picture.',
    question:
      'The crossings never moved. What did reversing the bend change, and what stayed exactly the same?',
    alternate: (solved) => ({
      ...solved,
      opening: solved.opening === 'down' ? 'up' : 'down',
    }),
    name: (_level, setup) => (setup.opening === 'down' ? 'Canopy' : 'Hull'),
  },
};
