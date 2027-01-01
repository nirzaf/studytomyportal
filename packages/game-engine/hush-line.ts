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
import { spoken, start } from './words';

/**
 * Grade 11 Science (Sri Lanka), Part II, Chapter 13: electromagnetic
 * induction. A magnet and a coaxial coil ride separate carriages; the magnet
 * starts at 0 on the left and the coil at 10 on the right. In one slot Left
 * is -1, Hold is 0 and Right is +1. With p = +1 for a north pole facing the
 * coil (or -1 for south), w relative turns and signed displacements m and c,
 * the model pulse is p × w × (m - c) in relative display units: an
 * approaching north pole reads Up. This linear calibration is a teaching
 * assumption for the short modelled stroke, not a voltage.
 */

export type Pole = 'north' | 'south';
export type Motion = 'left' | 'hold' | 'right';
export type Mark = 'up' | 'flat' | 'down';

export const MOTION_VALUE: Readonly<Record<Motion, number>> = {
  left: -1,
  hold: 0,
  right: 1,
};
export const MOTION_LABEL: Readonly<Record<Motion, string>> = {
  left: 'Left',
  hold: 'Hold',
  right: 'Right',
};
export const MARK_LABEL: Readonly<Record<Mark, string>> = {
  up: 'Up',
  flat: 'Flat',
  down: 'Down',
};
export const poleSign = (pole: Pole) => (pole === 'north' ? 1 : -1);
export const poleName = (pole: Pole) =>
  pole === 'north' ? 'north pole' : 'south pole';

/** Signed pulse in relative display units for one slot. */
export function pulse(
  pole: Pole,
  winding: number,
  magnet: number,
  coil: number,
): number {
  return poleSign(pole) * winding * (magnet - coil);
}

export const markOf = (value: number): Mark =>
  value > 0 ? 'up' : value < 0 ? 'down' : 'flat';

/** The three marks a strip setup embosses, left to right. */
export function stripMarks(pole: Pole, tiles: readonly Motion[]): Mark[] {
  return tiles.map((tile) => markOf(pulse(pole, 1, MOTION_VALUE[tile], 0)));
}

/** Final magnet-to-coil separation after three strip tiles, from a gap of 10. */
export function stripFinalGap(tiles: readonly Motion[]): number {
  return 10 - tiles.reduce((sum, tile) => sum + MOTION_VALUE[tile], 0);
}

/** Gap after each of the three strip tiles. */
export function stripGaps(tiles: readonly Motion[]): number[] {
  let gap = 10;
  return tiles.map((tile) => (gap -= MOTION_VALUE[tile]));
}

export type HushData =
  | {
      readonly mode: 'carriages';
      readonly place: string;
      /** Fixed facing pole, or 'choose' when the selector is exposed. */
      readonly pole: Pole | 'choose';
      /** Required magnet motion, when the brief fixes it. */
      readonly magnetMust?: Motion;
      /** Required coil motion, when the brief fixes it. */
      readonly coilMust?: Motion;
      /** Required change in the gap: new gap minus 10. */
      readonly gapChange: number;
      /** Required sign on the received strip. */
      readonly sign: Mark;
    }
  | {
      readonly mode: 'amplifier';
      readonly place: string;
      readonly pole: Pole;
      /** Magnet stroke direction: +1 rightwards, -1 leftwards. */
      readonly stroke: 1 | -1;
      /** Required absolute pulse magnitude. */
      readonly magnitude: number;
      readonly maxSpeed?: number;
      readonly maxWinding?: number;
    }
  | {
      readonly mode: 'strip';
      readonly place: string;
      /** Target marks, left to right. */
      readonly target: readonly [Mark, Mark, Mark];
      /** The finished gap the brief demands, checked before the marks (L5). */
      readonly endGap?: number;
      /** The first tile must approach the coil (R3). */
      readonly approachFirst?: boolean;
    };

const ID = 'hush-line';

export const DATA: Readonly<Record<string, HushData>> = {
  [`${ID}-l1`]: {
    mode: 'carriages',
    place: 'dry pen',
    pole: 'north',
    coilMust: 'hold',
    gapChange: -1,
    sign: 'up',
  },
  [`${ID}-l2`]: {
    mode: 'amplifier',
    place: 'winding drawer',
    pole: 'north',
    stroke: 1,
    magnitude: 4,
  },
  [`${ID}-l3`]: {
    mode: 'carriages',
    place: 'shared carriage',
    pole: 'north',
    magnetMust: 'right',
    gapChange: 0,
    sign: 'flat',
  },
  [`${ID}-l4`]: {
    mode: 'amplifier',
    place: 'quiet wing',
    pole: 'south',
    stroke: 1,
    magnitude: 6,
    maxSpeed: 2,
  },
  [`${ID}-l5`]: {
    mode: 'strip',
    place: 'message desk',
    target: ['up', 'flat', 'up'],
    endGap: 8,
  },
  [`${ID}-l6`]: {
    mode: 'carriages',
    place: 'retreating pair',
    pole: 'choose',
    gapChange: 2,
    sign: 'up',
  },
  [`${ID}-l7`]: {
    mode: 'amplifier',
    place: 'short winding',
    pole: 'north',
    stroke: -1,
    magnitude: 6,
    maxWinding: 2,
  },
  [`${ID}-l8`]: {
    mode: 'strip',
    place: 'librarian’s reply',
    target: ['up', 'up', 'down'],
  },
  [`${ID}-r1`]: {
    mode: 'carriages',
    place: 'moving coil',
    pole: 'south',
    magnetMust: 'hold',
    gapChange: -1,
    sign: 'down',
  },
  [`${ID}-r2`]: {
    mode: 'amplifier',
    place: 'spare desk',
    pole: 'south',
    stroke: -1,
    magnitude: 3,
  },
  [`${ID}-r3`]: {
    mode: 'strip',
    place: 'folded bookmark',
    target: ['down', 'up', 'flat'],
    approachFirst: true,
  },
  [`${ID}-bonus`]: {
    mode: 'strip',
    place: 'closing time',
    target: ['down', 'flat', 'down'],
  },
};

export function hushData(level: Level): HushData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No hush-line data for ${level.id}`);
  return data;
}

/** The facing pole for a setup, whether fixed by the level or chosen. */
export function facingPole(level: Level, setup: Setup): Pole {
  const data = hushData(level);
  if (data.mode === 'strip') return setup.pole as Pole;
  if (data.mode === 'amplifier') return data.pole;
  return data.pole === 'choose' ? (setup.pole as Pole) : data.pole;
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'hush-l1-away':
    'The coil is on the right. A left stroke takes the magnet away.',
  'hush-l2-adding':
    'Adding the dial numbers gives four. One winding group at speed three contributes only three.',
  'hush-l3-still':
    'That makes silence, but the magnet must travel with the bookcase.',
  'hush-l4-limit': 'Six is right. The drive is still above the quiet limit.',
  'hush-l5-late': 'The end position fits. The silent slot came too late.',
  'hush-l6-pole':
    'You predicted this motion correctly. Which setup change reverses the signal without moving the carriages differently?',
  'hush-l7-sign':
    'The size fits. Check whether North is coming closer or going away.',
  'hush-l8-early':
    'You reached the right tray. The second mark fell before it should.',
  'hush-l8-stop':
    'The pen remembers the signal. The carriage remembers its own travel.',
  'hush-r1-approach':
    'The coil starts on the right. To approach, it moves left.',
  'hush-r3-pole': 'Your first stroke approaches. Which pole makes that a dip?',
  'hush-bonus-dip':
    'A dip can come from approach or retreat. Your chosen pole decides which.',
};

function judge(level: Level, setup: Setup): Verdict {
  const data = hushData(level);
  const short = level.id.slice(ID.length + 1);
  if (data.mode === 'carriages') {
    const magnet = setup.magnet as Motion;
    const coil = setup.coil as Motion;
    const pole = facingPole(level, setup);
    // The physical brief first.
    if (data.magnetMust && magnet !== data.magnetMust) {
      if (short === 'l3' && magnet === 'hold' && coil === 'hold')
        return no('hush-l3-still');
      if (short === 'r1') return no('clamp');
      return no('magnet-travel');
    }
    if (data.coilMust && coil !== data.coilMust) return no('clamp');
    const gapChange = MOTION_VALUE[coil] - MOTION_VALUE[magnet];
    if (gapChange !== data.gapChange) {
      if (short === 'l1' && magnet === 'left' && coil === 'hold')
        return no('hush-l1-away');
      if (short === 'r1' && coil === 'right') return no('hush-r1-approach');
      return no('gap-distance');
    }
    // Then the required sign on the received strip.
    const actual = markOf(
      pulse(pole, 1, MOTION_VALUE[magnet], MOTION_VALUE[coil]),
    );
    if (actual !== data.sign) {
      if (
        short === 'l6' &&
        pole === 'north' &&
        magnet === 'left' &&
        coil === 'right' &&
        setup.forecast === 'down'
      )
        return no('hush-l6-pole');
      return no('sign-pole');
    }
    // Then the pupil’s forecast of the actual sign.
    if (setup.forecast !== actual) return no('forecast');
    return yes;
  }
  if (data.mode === 'amplifier') {
    const winding = Number(setup.winding);
    const speed = Number(setup.speed);
    const peak = pulse(data.pole, winding, data.stroke * speed, 0);
    // Equipment limits before magnitude.
    if (data.maxSpeed && speed > data.maxSpeed) {
      if (short === 'l4' && Math.abs(peak) === data.magnitude)
        return no('hush-l4-limit');
      return no('speed-limit');
    }
    if (data.maxWinding && winding > data.maxWinding)
      return no('winding-limit');
    if (Math.abs(peak) !== data.magnitude) {
      if (short === 'l2' && winding === 1 && speed === 3)
        return no('hush-l2-adding');
      return no('magnitude');
    }
    if (Number(setup.peak) !== peak) {
      if (short === 'l7' && Number(setup.peak) === 6) return no('hush-l7-sign');
      return no('forecast');
    }
    return yes;
  }
  const tiles = [setup.tile1, setup.tile2, setup.tile3] as Motion[];
  const pole = setup.pole as Pole;
  // Any physical route condition first.
  if (data.approachFirst && tiles[0] !== 'right') return no('approach-first');
  if (data.endGap !== undefined && stripFinalGap(tiles) !== data.endGap)
    return no('net-movement');
  // Then all three pulse signs, left to right.
  const marks = stripMarks(pole, tiles);
  const wrongAt = marks.findIndex((mark, i) => mark !== data.target[i]);
  if (wrongAt >= 0) {
    if (
      short === 'l5' &&
      pole === 'north' &&
      tiles.join() === 'right,right,hold'
    )
      return no('hush-l5-late');
    if (
      short === 'l8' &&
      pole === 'north' &&
      tiles.join() === 'right,left,right'
    )
      return no('hush-l8-early');
    if (short === 'r3' && pole === 'north' && wrongAt === 0)
      return no('hush-r3-pole');
    if (short === 'bonus') return no('hush-bonus-dip');
    return no('strip-mark');
  }
  // Then the final gap pin.
  if (Number(setup.stop) !== stripFinalGap(tiles)) {
    if (short === 'l8') return no('hush-l8-stop');
    return no('net-movement');
  }
  return yes;
}

const carriages = levelsFor('gap', 'carriages');
const amplifier = levelsFor('gain', 'amplifier');
const strip = levelsFor('signal', 'strip');

const motionOptions = { left: 'Left', hold: 'Hold', right: 'Right' };
const markOptions = { up: 'Up', flat: 'Flat', down: 'Down' };
const poleOptions = { north: 'North pole', south: 'South pole' };

const signedSpoken = (value: number) =>
  value > 0
    ? `plus ${spoken(value)}`
    : value < 0
      ? `minus ${spoken(-value)}`
      : 'zero';

export const hushLine: GameDefinition = {
  id: 'hush-line',
  title: 'The Hush Line',
  genre: 'Silent communication puzzle',
  setting:
    'An enormous reading room, where a magnet and coil on sliding carriages emboss tiny paper strips between two ends of a revolving bookcase.',
  role: 'Evening operator',
  guide: {
    name: 'Juni',
    description:
      'the librarian on the far balcony, holding half of an illustrated book without words',
  },
  intro: [
    'Two librarians built a private messaging desk to reach opposite ends of the revolving bookcase. Its pen leaves a raised mark, a dip or a blank, and it has no ink.',
    'The last operator left three marks. I’ve found the pen, but it has no ink.',
    'Put a magnet and coil in motion to send a message through the reading room.',
  ],
  invitation: 'Sit at the desk',
  mission:
    'Complete eight transmissions and send Juni the missing instruction for the wordless book.',
  testLabel: 'Send the strip',
  skills: [
    {
      id: 'gap',
      label: 'Predict induction',
      objective:
        'Distinguish relative movement of magnet and coil from shared movement.',
      mechanic:
        'Move two carriages independently and place a forecast marker for the pulse.',
      evidence:
        'The required physical movement and the predicted meter sign both hold, including a moving silence.',
    },
    {
      id: 'gain',
      label: 'Compare magnitudes',
      objective:
        'Change pulse magnitude with drive speed and number of winding groups.',
      mechanic:
        'Fit a winding cartridge, choose a drive speed and predict a signed peak.',
      evidence:
        'The design satisfies the speed or winding constraint, the intended magnitude and the signed reading.',
    },
    {
      id: 'signal',
      label: 'Reverse and reconstruct',
      objective:
        'Predict or reproduce the direction of an induced signal by controlling the facing pole and stroke.',
      mechanic:
        'Set the facing pole, lay down three motion tiles and place the final carriage stop.',
      evidence:
        'Three correct signs occur in order with a physically consistent final separation.',
    },
  ],
  levels: [
    carriages(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The dry pen',
        story: 'My first mark has to rise. Bring the magnet closer.',
        task: 'Keep the coil still. Close the gap by one and predict the pulse. The north pole faces the coil.',
        hints: [
          'Look at the two positions.',
          'Move the left carriage towards the right.',
          'Set Right, Hold and Up.',
        ],
        success: 'It rises during the stroke. See it settle afterwards?',
        support: 'Two stills show gaps of ten and nine.',
      },
      { pole: 'north', gapChange: -1, sign: 'up' },
      { magnet: 'left', coil: 'hold', forecast: 'up' },
      { magnet: 'right', coil: 'hold', forecast: 'up' },
    ),
    amplifier(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Four ridges',
        story: 'A faint stroke disappears under the thick paper.',
        task: 'Make a pulse of magnitude four. Predict its signed peak. The north pole strokes rightwards.',
        hints: [
          'Each group records the same change.',
          'Make two equal groups of two.',
          'Use 2, 2 and plus 4.',
        ],
        success: 'Two groups, twice the change in each.',
        support: 'A rectangle of winding rows and speed columns is built up.',
      },
      { pole: 'north', magnitude: 4 },
      { winding: 1, speed: 3, peak: 3 },
      { winding: 2, speed: 2, peak: 4 },
    ),
    carriages(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'A moving silence',
        story: 'Keep the desk moving, but leave this part of the paper blank.',
        task: 'Move the magnet right. Keep the gap unchanged and mark the meter’s direction.',
        hints: [
          'Compare the two displacements.',
          'Give the coil the same movement.',
          'Choose Right, Right and Flat.',
        ],
        success: 'Both moved and the field through the coil stayed the same.',
        support: 'A measuring bar is pinned to both carriages.',
      },
      { pole: 'north', gapChange: 0, sign: 'flat' },
      { magnet: 'right', coil: 'hold', forecast: 'up' },
      { magnet: 'right', coil: 'right', forecast: 'flat' },
    ),
    amplifier(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The quiet wing',
        story: 'I need the same size mark without using the fast setting.',
        task: 'Stay at speed two or less. Reach magnitude six and predict its sign. The south pole strokes rightwards.',
        hints: [
          'Keep the product six.',
          'Put the larger factor into turns.',
          'Use 3, 2 and minus 6.',
        ],
        success: 'The opposite pole sent the pen down.',
        support: 'A two-by-three dot card rotates into three rows of two.',
      },
      { pole: 'south', magnitude: 6, maxSpeed: 2 },
      { winding: 2, speed: 3, peak: -6 },
      { winding: 3, speed: 2, peak: -6 },
    ),
    strip(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The space in the word',
        story:
          'A space in the middle changes the word. Keep it exactly where it is.',
        task: 'Place an upward mark on either side of a pause: up, flat, up. End with a gap of eight and set the stop.',
        hints: [
          'Move twice towards the coil.',
          'Hold in the middle. Approach with the pole that gives Up.',
          'Use North, Right, Hold, Right and eight.',
        ],
        success: 'The gap stayed nine during the middle slot.',
        support: 'The three gap changes sit directly below their slots.',
      },
      { target: 'up,flat,up', endGap: 8 },
      { pole: 'north', tile1: 'right', tile2: 'right', tile3: 'hold', stop: 8 },
      { pole: 'north', tile1: 'right', tile2: 'hold', tile3: 'right', stop: 8 },
    ),
    carriages(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The retreating pair',
        story:
          'My paper needs a rise while the desk opens. Can you turn the effect round?',
        task: 'Increase the gap by two, produce an upward mark and forecast its direction.',
        hints: [
          'Move the magnet left and coil right.',
          'North gives a dip on retreat. Turn it before recording.',
          'Set South, Left, Right and Up.',
        ],
        success: 'Both carriages moved apart. The new pole made the mark rise.',
        support:
          'The same outward arrows appear on two drawings with opposite polarities.',
      },
      { gapChange: 2, sign: 'up' },
      { pole: 'north', magnet: 'left', coil: 'right', forecast: 'down' },
      { pole: 'south', magnet: 'left', coil: 'right', forecast: 'up' },
    ),
    amplifier(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The short winding',
        story:
          'The thick winding won’t fit. I still need a mark six divisions deep.',
        task: 'Use at most two winding groups. Produce magnitude six and predict the signed peak. The north pole retreats left.',
        hints: [
          'Find two factors of six that fit the desk.',
          'Use the larger factor for speed. The gap grows.',
          'Set 2, 3 and minus 6.',
        ],
        success: 'A faster retreat made up for fewer turns.',
        support:
          'The quiet-wing and short-winding rectangles sit side by side, with each stroke direction labelled.',
      },
      { pole: 'north', magnitude: 6, maxWinding: 2 },
      { winding: 3, speed: 2, peak: -6 },
      { winding: 2, speed: 3, peak: -6 },
    ),
    strip(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The librarian’s reply',
        story:
          'I know what the three marks mean. I can’t tell which tray the last operator used.',
        task: 'Send up, up, down. Choose either pole. Predict the final gap and set the stop.',
        hints: [
          'The first two movements must match.',
          'With North, approach twice. With South, retreat twice. Reverse once.',
          'Try North, Right, Right, Left with nine, or South, Left, Left, Right with eleven.',
        ],
        success: 'I thought the child was reaching for a book.',
        support: 'Separate rows keep the carriage arrows and pen marks apart.',
      },
      { target: 'up,up,down' },
      { pole: 'north', tile1: 'right', tile2: 'left', tile3: 'right', stop: 9 },
      { pole: 'north', tile1: 'right', tile2: 'right', tile3: 'left', stop: 9 },
    ),
  ],
  reviews: [
    carriages(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Moving coil',
        story: 'The magnet must stay on its printed dot.',
        task: 'Hold the magnet still, move the coil one step closer and predict the pulse. The south pole faces the coil.',
        hints: [
          'Leave the left carriage alone.',
          'Shorten the gap with South facing.',
          'Choose Hold, Left and Down.',
        ],
        success: 'Moving the coil worked too.',
        support: 'The ten and nine gap bars are aligned.',
      },
      { pole: 'south', gapChange: -1, sign: 'down' },
      { magnet: 'hold', coil: 'right', forecast: 'up' },
      { magnet: 'hold', coil: 'left', forecast: 'down' },
    ),
    amplifier(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Spare desk',
        story: 'There are two ways to get three.',
        task: 'Make magnitude three and forecast the peak. The south pole retreats left.',
        hints: [
          'Make a product of three.',
          'One factor must be one. The pen rises.',
          'Use 1 and 3, or 3 and 1, with plus 3.',
        ],
        success: 'Different equipment. Equal peak.',
        support: 'A three-dot strip turns through a quarter turn.',
      },
      { pole: 'south', magnitude: 3 },
      { winding: 2, speed: 1, peak: 2 },
      { winding: 1, speed: 3, peak: 3 },
    ),
    strip(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Folded bookmark',
        story: 'Start towards the coil.',
        task: 'Approach first. Send down, up, flat and place the final stop.',
        hints: [
          'Approach and return.',
          'Use South, then hold after returning.',
          'Set South, Right, Left, Hold and ten.',
        ],
        success: 'Back at the starting point.',
        support: 'The first stroke is aligned with the calibration plate.',
      },
      { target: 'down,up,flat', approachFirst: 1 },
      { pole: 'north', tile1: 'right', tile2: 'left', tile3: 'hold', stop: 10 },
      { pole: 'south', tile1: 'right', tile2: 'left', tile3: 'hold', stop: 10 },
    ),
  ],
  bonus: strip(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Closing time',
      story: 'Leave a space between two dips.',
      task: 'Send down, flat, down. Set the final stop.',
      hints: [
        'Repeat the outside strokes.',
        'North retreats twice. South approaches twice.',
        'Use North, Left, Hold, Left with twelve or South, Right, Hold, Right with eight.',
      ],
      success: 'The evening shift is over.',
      support: 'The two possible gap sequences are traced.',
    },
    { target: 'down,flat,down' },
    { pole: 'south', tile1: 'right', tile2: 'hold', tile3: 'right', stop: 12 },
    { pole: 'north', tile1: 'left', tile2: 'hold', tile3: 'left', stop: 12 },
  ),
  misconceptions: {
    clamp: 'Check the clamp symbol.',
    'magnet-travel': 'The magnet has to travel with the bookcase.',
    'gap-distance': 'Compare the new distance with ten.',
    'sign-pole': 'North gives a dip on retreat. Turn it before recording.',
    forecast:
      'Check the facing pole and whether the gap grows, shrinks or stays fixed.',
    'speed-limit': 'The drive is still above the quiet limit.',
    'winding-limit': 'The thick winding won’t fit in the shallow drawer.',
    magnitude:
      'Each winding group sees the same rate of change. Count the groups and the speed together.',
    'approach-first': 'Start towards the coil.',
    'strip-mark': 'Which movement made this mark?',
    'net-movement': 'Count the net movement from ten.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Quiet Operator',
    bounceBack: 'Second Impression',
    secure: 'Induction Designer',
  },
  collectible: 'embossed strip',
  recap: [
    'A changing field through the coil makes the signal; shared movement at a fixed gap makes none.',
    'Speed and turns affect its size: each winding group records the same rate of change.',
    'Reverse the pole and the stroke together and the same mark returns.',
  ],
  sceneNotes:
    'Two aligned carriage tracks in a lamplit reading room, the facing pole labelled N or S at the magnet tip, a centre-zero meter with fixed leads, and a paper strip whose embossed marks sit on a separate ribbon from the motion arrows. A flat mark made during movement is drawn as a pressed blank, distinct from the meter resting at zero after a slot. Every stroke, tile and stop can be set by tapping the scene.',
  controls: (level) => {
    const data = hushData(level);
    if (data.mode === 'carriages') {
      const controls = [];
      if (data.pole === 'choose')
        controls.push(choice('pole', 'Facing pole', poleOptions));
      controls.push(
        choice('magnet', 'Magnet motion', motionOptions),
        choice('coil', 'Coil motion', motionOptions),
        choice('forecast', 'Forecast mark', markOptions),
      );
      return controls;
    }
    if (data.mode === 'amplifier')
      return [
        range('winding', 'Winding groups', 1, 3),
        range('speed', 'Drive speed', 1, 3),
        range('peak', 'Predicted peak', -9, 9),
      ];
    return [
      choice('pole', 'Facing pole', poleOptions),
      choice('tile1', 'First motion', motionOptions),
      choice('tile2', 'Second motion', motionOptions),
      choice('tile3', 'Third motion', motionOptions),
      range('stop', 'Final separation stop', 7, 13),
    ];
  },
  evaluate: judge,
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return setup.pole === 'south'
        ? 'Someone sent a message over the shelves.'
        : 'I thought the child was reaching for a book.';
    if (level.id === `${ID}-bonus`)
      return setup.pole === 'south'
        ? 'A wooden shutter closes softly. The evening shift is over.'
        : 'A brass shutter closes softly. The evening shift is over.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = hushData(level);
    const pole = facingPole(level, setup);
    if (data.mode === 'carriages') {
      const magnet = setup.magnet as Motion;
      const coil = setup.coil as Motion;
      const gap = 10 + MOTION_VALUE[coil] - MOTION_VALUE[magnet];
      const actual = markOf(
        pulse(pole, 1, MOTION_VALUE[magnet], MOTION_VALUE[coil]),
      );
      return `${start(poleName(pole))} facing the coil. Magnet ${magnet === 'hold' ? 'still' : magnet}, coil ${coil === 'hold' ? 'still' : coil}, gap ${spoken(gap)}. The pen mark is ${actual}. Your forecast is ${String(setup.forecast)}.`;
    }
    if (data.mode === 'amplifier') {
      const winding = Number(setup.winding);
      const speed = Number(setup.speed);
      const peak = pulse(data.pole, winding, data.stroke * speed, 0);
      return `${start(poleName(data.pole))} facing the coil, stroking ${data.stroke > 0 ? 'rightwards towards the coil' : 'leftwards away from the coil'}. Winding ${spoken(winding)} ${winding === 1 ? 'group' : 'groups'}, drive speed ${spoken(speed)}. The pulse peak is ${signedSpoken(peak)}, a mark ${markOf(peak)}. Your predicted peak is ${signedSpoken(Number(setup.peak))}. The target magnitude is ${spoken(data.magnitude)}.`;
    }
    const tiles = [setup.tile1, setup.tile2, setup.tile3] as Motion[];
    const marks = stripMarks(pole, tiles);
    const gaps = stripGaps(tiles);
    return `${start(poleName(pole))} facing the coil. Target strip ${data.target.join(', ')}. Your motions are ${tiles.join(', ')}, giving marks ${marks.join(', ')} with gaps ${gaps.map((gap) => spoken(gap)).join(', ')}. Your final separation stop is set to ${spoken(Number(setup.stop))}.`;
  },
  ending: {
    label: 'Open the other tray',
    invite:
      'The facing pole has changed; the strokes and stop are yours to revise. Predict which motions now send the same three marks.',
    question:
      'Two opposite performances, one message. What did reversing the pole force you to reverse as well?',
    alternate: (solved) => ({
      ...solved,
      pole: solved.pole === 'south' ? 'north' : 'south',
    }),
    name: (_level, setup) =>
      setup.pole === 'south'
        ? 'Message over the shelves'
        : 'Reaching for a book',
  },
};
