import { levelsFor } from './level';
import {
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
 * Grade 11 Science (Sri Lanka), Part I, Chapter 4: waves.
 * An ideal transverse travelling wave on a stretched cord: tags keep their
 * horizontal positions while the crest pattern travels. Freeze reads a spatial
 * profile (metres along, centimetres up), Loop reads one tag through time
 * (ticks along, twelve ticks per simulated second) and Launch designs a wave
 * whose crest spacing times its drive equals the posted speed.
 */

export type RavineData =
  | {
      readonly mode: 'freeze';
      readonly place: string;
      /** Furthest displacement from rest, in centimetres. */
      readonly amplitude: number;
      /** Distance to the next point in the same phase, in metres. */
      readonly wavelength: number;
      /** Where the bridge begins, in metres. */
      readonly anchor: number;
      readonly anchorKind: 'crest' | 'trough';
      /** Right-hand end of the metre scale shown. */
      readonly extent: number;
      /** A cabin hides the next crest (L6). */
      readonly cabin?: boolean;
    }
  | {
      readonly mode: 'loop';
      readonly place: string;
      /** Ticks in one complete cycle. */
      readonly period: number;
      /** Tick where the cut starts. */
      readonly startTick: number;
      /** What the tag is doing at the start tick. */
      readonly startKind: 'peak' | 'trough' | 'up-zero';
      /** Right-hand end of the tick scale shown. */
      readonly extent: number;
    }
  | {
      readonly mode: 'launch';
      readonly place: string;
      /** Wave speed on this cord, in metres per second. */
      readonly speed: number;
      /** Rows of crest targets the pupil may match; one row, or either of two. */
      readonly rows: readonly {
        readonly name: string;
        readonly lift: number;
        readonly spacing: number;
        readonly extent: number;
      }[];
    };

const ID = 'neon-ravine';

export const DATA: Readonly<Record<string, RavineData>> = {
  [`${ID}-l1`]: {
    mode: 'freeze',
    place: 'ticket booth',
    amplitude: 3,
    wavelength: 6,
    anchor: 0,
    anchorKind: 'crest',
    extent: 12,
  },
  [`${ID}-l2`]: {
    mode: 'loop',
    place: 'brass tag',
    period: 6,
    startTick: 0,
    startKind: 'peak',
    extent: 12,
  },
  [`${ID}-l3`]: {
    mode: 'freeze',
    place: 'lower ledge',
    amplitude: 4,
    wavelength: 8,
    anchor: 2,
    anchorKind: 'trough',
    extent: 14,
  },
  [`${ID}-l4`]: {
    mode: 'loop',
    place: 'two ways through zero',
    period: 4,
    startTick: 2,
    startKind: 'up-zero',
    extent: 14,
  },
  [`${ID}-l5`]: {
    mode: 'launch',
    place: 'cliff arches',
    speed: 12,
    rows: [{ name: 'arches', lift: 2, spacing: 4, extent: 8 }],
  },
  [`${ID}-l6`]: {
    mode: 'freeze',
    place: 'cabin',
    amplitude: 5,
    wavelength: 5,
    anchor: 1,
    anchorKind: 'crest',
    extent: 13,
    cabin: true,
  },
  [`${ID}-l7`]: {
    mode: 'loop',
    place: 'unfinished recording',
    period: 3,
    startTick: 1,
    startKind: 'trough',
    extent: 15,
  },
  [`${ID}-l8`]: {
    mode: 'launch',
    place: 'two skylines',
    speed: 12,
    rows: [
      { name: 'arcade', lift: 2, spacing: 3, extent: 12 },
      { name: 'vaults', lift: 4, spacing: 6, extent: 12 },
    ],
  },
  [`${ID}-r1`]: {
    mode: 'freeze',
    place: 'rope store',
    amplitude: 2,
    wavelength: 6,
    anchor: 3,
    anchorKind: 'trough',
    extent: 15,
  },
  [`${ID}-r2`]: {
    mode: 'loop',
    place: 'slow lift',
    period: 12,
    startTick: 0,
    startKind: 'up-zero',
    extent: 12,
  },
  [`${ID}-r3`]: {
    mode: 'launch',
    place: 'east rail',
    speed: 6,
    rows: [{ name: 'east rail', lift: 3, spacing: 3, extent: 6 }],
  },
  [`${ID}-bonus`]: {
    mode: 'launch',
    place: 'summit shelter',
    speed: 18,
    rows: [
      { name: 'low windows', lift: 3, spacing: 6, extent: 18 },
      { name: 'tall windows', lift: 5, spacing: 9, extent: 18 },
    ],
  },
};

export function ravineData(level: Level): RavineData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No ravine data for ${level.id}`);
  return data;
}

/** Displacement in centimetres of the frozen cord at x metres. */
export function freezeDisplacement(
  data: Extract<RavineData, { mode: 'freeze' }>,
  x: number,
): number {
  const phase = data.anchorKind === 'crest' ? 0 : Math.PI;
  return (
    data.amplitude *
    Math.cos((2 * Math.PI * (x - data.anchor)) / data.wavelength + phase)
  );
}

/** Amplitude of the recorded tag in Loop view, in centimetres. */
export const LOOP_AMPLITUDE = 3;

/** Displacement in centimetres of the followed tag at a (possibly fractional) tick. */
export function loopDisplacement(
  data: Extract<RavineData, { mode: 'loop' }>,
  tick: number,
): number {
  const phase =
    data.startKind === 'peak'
      ? 0
      : data.startKind === 'trough'
        ? Math.PI
        : -Math.PI / 2;
  return (
    LOOP_AMPLITUDE *
    Math.cos((2 * Math.PI * (tick - data.startTick)) / data.period + phase)
  );
}

/** Which way the tag is moving at a tick: 1 up, -1 down, 0 at an extreme. */
export function loopDirection(
  data: Extract<RavineData, { mode: 'loop' }>,
  tick: number,
): number {
  const slope =
    loopDisplacement(data, tick + 0.01) - loopDisplacement(data, tick - 0.01);
  return Math.abs(slope) < 0.001 ? 0 : Math.sign(slope);
}

/** Crest spacing in metres of a launched wave: speed divided by drive. */
export const launchSpacing = (speed: number, drive: number) => speed / drive;

/** At the start a crest sits at zero. Both x and the wave’s travel are measured in metres. */
export function launchDisplacement(
  lift: number,
  spacing: number,
  x: number,
  travelled = 0,
): number {
  return lift * Math.cos((2 * Math.PI * (x - travelled)) / spacing);
}

/** The row a lift belongs to, when the lift matches one of the rows. */
export const rowForLift = (
  data: Extract<RavineData, { mode: 'launch' }>,
  lift: number,
) => data.rows.find((row) => row.lift === lift);

const SPECIFIC: Readonly<Record<string, string>> = {
  'ravine-l1-height':
    'That spans the trough and crest together. Start at the centre line.',
  'ravine-l2-drive':
    'Your loop fits twice between zero and twelve. Count both copies.',
  'ravine-l3-bridge':
    'You reached the opposite extreme. How far to the next low point?',
  'ravine-l4-duration':
    'The positions agree. Watch which way the tag is going.',
  'ravine-l5-drive':
    'At four cycles per second each wave has only three metres of space.',
  'ravine-l6-two-waves': 'Your bridge crosses two full waves.',
  'ravine-l6-position': 'Six is a position. How far did you travel from one?',
  'ravine-l7-duration':
    'Four counts cycles. Share the twelve elapsed ticks among them.',
  'ravine-l8-extra':
    'Your high crests meet the vaults but an extra one appears halfway across every gap.',
  'ravine-r1-height': 'Measure from zero.',
  'ravine-r2-duration': 'At six ticks the direction is reversed.',
  'ravine-r3-drive': 'The speed changed.',
  'ravine-bonus-extra': 'Check for extra crests.',
};

function judge(level: Level, setup: Setup): Verdict {
  const data = ravineData(level);
  const short = level.id.slice(ID.length + 1);
  if (data.mode === 'freeze') {
    if (setup.height !== data.amplitude) {
      if (short === 'l1' && setup.height === 6) return no('ravine-l1-height');
      if (short === 'r1' && setup.height === 4) return no('ravine-r1-height');
      return no('freeze-height');
    }
    if (setup.bridge !== data.wavelength) {
      if (short === 'l3' && setup.bridge === 4) return no('ravine-l3-bridge');
      if (short === 'l6' && setup.bridge === 10)
        return no('ravine-l6-two-waves');
      if (short === 'l6' && setup.bridge === 6) return no('ravine-l6-position');
      return no('freeze-bridge');
    }
    return yes;
  }
  if (data.mode === 'loop') {
    if (setup.duration !== data.period) {
      if (short === 'l4' && setup.duration === 2)
        return no('ravine-l4-duration');
      if (short === 'l7' && setup.duration === 4)
        return no('ravine-l7-duration');
      if (short === 'r2' && setup.duration === 6)
        return no('ravine-r2-duration');
      return no('loop-duration');
    }
    if (Number(setup.duration) * Number(setup.drive) !== 12) {
      if (short === 'l2' && setup.drive === 1) return no('ravine-l2-drive');
      return no('loop-drive');
    }
    return yes;
  }
  const row = rowForLift(data, Number(setup.lift));
  if (!row) return no('launch-lift');
  if (Number(setup.drive) * row.spacing !== data.speed) {
    if (short === 'l5' && setup.drive === 4) return no('ravine-l5-drive');
    if (short === 'l8' && setup.lift === 4 && setup.drive === 4)
      return no('ravine-l8-extra');
    if (short === 'r3' && setup.drive === 4) return no('ravine-r3-drive');
    if (short === 'bonus' && setup.lift === 5 && setup.drive === 3)
      return no('ravine-bonus-extra');
    return no('launch-drive');
  }
  if (setup.peg !== row.spacing) return no('launch-peg');
  return yes;
}

const freeze = levelsFor('span', 'freeze');
const loop = levelsFor('cycle', 'loop');
const launch = levelsFor('synchronise', 'launch');

const fractionOfSecond = (ticks: number) => {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const d = gcd(ticks, 12);
  if (ticks === 12) return 'one whole second';
  const denominator: Record<number, string> = {
    2: 'half',
    3: 'third',
    4: 'quarter',
    6: 'sixth',
    12: 'twelfth',
  };
  const word = denominator[12 / d] ?? `${spoken(12 / d)}th`;
  return `${spoken(ticks / d)} ${word}${ticks / d === 1 ? '' : 's'} of a second`;
};

export const neonRavine: GameDefinition = {
  id: 'neon-ravine',
  title: 'Neon Ravine',
  genre: 'Wave-measuring installation puzzle',
  setting:
    'A night market in a mountain ravine, where a glowing cyan cord is stretched over the pass and brass tags hang above their own bolts.',
  role: 'Motion artist',
  guide: {
    name: 'Rini',
    description:
      'the installation designer, reopening the night market with a cord of travelling light',
  },
  intro: [
    'A ripple of glowing cyan appears to race along the cord over the pass, yet every brass tag stays above its own bolt.',
    'If that brass tag raced across the ravine, how did it get back to its bolt?',
    'Measure the cord, replay a tag and design the market’s closing illusion.',
  ],
  invitation: 'Enter the pass',
  mission:
    'Restore eight sections of the mountain path so the night market can reopen under a travelling wave.',
  testLabel: 'Send the wave',
  skills: [
    {
      id: 'span',
      label: 'Read a frozen profile',
      objective:
        'Measure amplitude and wavelength from a frozen profile of the cord.',
      mechanic:
        'Raise a vertical gauge from rest and extend a horizontal bridge from a marked crest or trough.',
      evidence:
        'The gauge and bridge fit both axes, including an offset scale and a hidden crest.',
    },
    {
      id: 'cycle',
      label: 'Recover the period',
      objective:
        'Isolate one oscillation in a tag’s time trace and recover its frequency.',
      mechanic:
        'Cut a loop at the first full return, then set a drive wheel to repeat it.',
      evidence:
        'The loop joins smoothly at the first full return and the drive reproduces its rate in hertz.',
    },
    {
      id: 'synchronise',
      label: 'Design a wave',
      objective:
        'Build a travelling wave for a fixed speed and a chosen row of arches.',
      mechanic:
        'Set the drive, lift and predicted crest spacing to match an architectural outline.',
      evidence:
        'Actual crests and the predicted next crest align with consecutive marked arches at the required height.',
    },
  ],
  levels: [
    freeze(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The ticket booth',
        story: 'Those two long rulers got mixed up.',
        task: 'Lift the gauge from rest to the first crest. Bridge one whole wave from that crest.',
        hints: [
          'Read the labels on the axes.',
          'Find the nearest matching high point.',
          'Set three centimetres and six metres.',
        ],
        success: 'Three centimetres up. Six metres along.',
        support:
          'The vertical and horizontal rulers are separated into two aligned stills.',
      },
      { amplitude: 3, wavelength: 6 },
      { height: 6, bridge: 3 },
      { height: 3, bridge: 6 },
    ),
    loop(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The brass tag',
        story: 'Look how often the same scratch on the tag reaches the top.',
        task: 'Cut one complete cycle from tick zero. Match the drive to the recording.',
        hints: [
          'End at the next peak.',
          'Each tick lasts one twelfth of a second.',
          'Cut six ticks and choose two hertz.',
        ],
        success: 'Two cycles fit one second.',
        support: 'Two six-tick strips lie under a one-second brace.',
      },
      { period: 6, frequency: 2 },
      { duration: 6, drive: 1 },
      { duration: 6, drive: 2 },
    ),
    freeze(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The lower ledge',
        story: 'They moved the anchor to the low point.',
        task: 'Set the amplitude and bridge one wavelength starting at the first trough.',
        hints: [
          'Amplitude is a distance.',
          'Subtract the anchor position from the next trough’s position.',
          'Use four and eight.',
        ],
        success: 'Both ends reach their lowest point at the same instant.',
        support: 'Two equal half-wave braces meet at the crest.',
      },
      { amplitude: 4, wavelength: 8 },
      { height: 4, bridge: 4 },
      { height: 4, bridge: 8 },
    ),
    loop(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'Two ways through zero',
        story: 'The ends touch but the tag jumps backwards.',
        task: 'Cut a loop that repeats the motion smoothly. Set its frequency.',
        hints: [
          'Compare the arrows.',
          'Count from tick two to tick six.',
          'Use four ticks and three hertz.',
        ],
        success: 'One third of a second per cycle.',
        support:
          'The start and proposed end sit beside one another with motion arrows.',
      },
      { period: 4, frequency: 3 },
      { duration: 2, drive: 6 },
      { duration: 4, drive: 3 },
    ),
    launch(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The cliff arches',
        story: 'The crest is arriving between the posts.',
        task: 'Match the height. Put consecutive crests at the three posts and peg the next crest after zero. The cord carries waves at 12 metres per second.',
        hints: [
          'Read the gaps between posts.',
          'Divide speed by the required gap.',
          'Set two, three and four.',
        ],
        success: 'Each cycle carries the pattern four metres.',
        support: 'A twelve-metre strip is divided into equal four-metre spans.',
      },
      { speed: 12, lift: 2, spacing: 4 },
      { lift: 2, drive: 4, peg: 3 },
      { lift: 2, drive: 3, peg: 4 },
    ),
    freeze(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Behind the cabin',
        story: 'The cabin keeper counted one hidden peak.',
        task: 'Set the amplitude. Place the bridge end at the hidden crest. Exactly two complete waves lie between the visible peaks.',
        hints: [
          'Find the total span first.',
          'Split ten metres equally.',
          'Use five centimetres and five metres.',
        ],
        success: 'A five-metre span ends at the six-metre mark.',
        support: 'Two empty equal-width rectangles cross the hidden stretch.',
      },
      { amplitude: 5, wavelength: 5 },
      { height: 5, bridge: 10 },
      { height: 5, bridge: 5 },
    ),
    loop(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The unfinished recording',
        story: 'Someone left the recorder spinning.',
        task: 'Start at the first low point. Isolate one complete cycle and match its rate.',
        hints: [
          'Use matching low points.',
          'Subtract one from thirteen before dividing.',
          'Set three ticks and four hertz.',
        ],
        success:
          'Four cycles in twelve ticks. The extra tail belongs to the next one.',
        support:
          'The complete section folds into four equal lengths, leaving the tail free.',
      },
      { period: 3, frequency: 4 },
      { duration: 4, drive: 3 },
      { duration: 3, drive: 4 },
    ),
    launch(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Two skylines',
        story: 'Which skyline should the valley see first?',
        task: 'Match either complete row. Peg its next crest and leave no extra crest between neighbours. The speed stays 12 metres per second.',
        hints: [
          'Choose a row by its height.',
          'Both rows use the same wave speed.',
          'Use two, four, three or four, two, six.',
        ],
        success: 'The market has opened.',
        support:
          'The row matching the lift is isolated, showing the distance between neighbours.',
      },
      {
        speed: 12,
        arcadeLift: 2,
        arcadeSpacing: 3,
        vaultLift: 4,
        vaultSpacing: 6,
      },
      { lift: 4, drive: 4, peg: 6 },
      { lift: 2, drive: 4, peg: 3 },
    ),
  ],
  reviews: [
    freeze(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Rope store',
        story: 'Two low hooks, one length.',
        task: 'Troughs at 3 and 9 metres reach −2 centimetres. Start at the first. Measure height and span.',
        hints: [
          'Check the unit.',
          'Count from three to nine.',
          'Set two and six.',
        ],
        success: 'One span fits.',
        support: 'A centre line is overlaid on the profile.',
      },
      { amplitude: 2, wavelength: 6 },
      { height: 4, bridge: 6 },
      { height: 2, bridge: 6 },
    ),
    loop(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Slow lift',
        story: 'It takes a while to come back.',
        task: 'The tag passes zero upwards at ticks 0 and 12, and downwards at 6. Loop from zero and set the drive.',
        hints: [
          'Follow the arrows.',
          'Wait for another upward crossing.',
          'Use twelve ticks and one hertz.',
        ],
        success: 'One entire second.',
        support: 'Identical arrows are joined at the loop ends.',
      },
      { period: 12, frequency: 1 },
      { duration: 6, drive: 2 },
      { duration: 12, drive: 1 },
    ),
    launch(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'East rail',
        story: 'This cord carries a slower wave.',
        task: 'At 6 metres per second, match posts at 0, 3 and 6 metres with lift 3 centimetres. Peg the first gap.',
        hints: [
          'Keep the spacing.',
          'Divide six by three.',
          'Use three, two, three.',
        ],
        success: 'Two spans a second.',
        support: 'One second of travel is marked along the cord.',
      },
      { speed: 6, lift: 3, spacing: 3 },
      { lift: 3, drive: 4, peg: 3 },
      { lift: 3, drive: 2, peg: 3 },
    ),
  ],
  bonus: launch(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Summit shelter',
      story: 'A new cord, two possible signatures.',
      task: 'At 18 metres per second, light the row of 3 centimetre crests every 6 metres or 5 centimetre crests every 9 metres. Both run from 0 to 18 metres. Peg the first gap.',
      hints: [
        'Choose the lift first.',
        'Divide eighteen by the gap.',
        'Use three, three, six or five, two, nine.',
      ],
      success: 'The summit shelter is open.',
      support: 'One interval per row is bracketed.',
    },
    { speed: 18, lowLift: 3, lowSpacing: 6, tallLift: 5, tallSpacing: 9 },
    { lift: 5, drive: 3, peg: 9 },
    { lift: 3, drive: 3, peg: 6 },
  ),
  misconceptions: {
    'freeze-height': 'Measure up or down from rest.',
    'freeze-bridge': 'Stop at the next matching point.',
    'loop-duration': 'Find the first full return.',
    'loop-drive': 'How many such loops fit one second?',
    'launch-lift': 'Match one row’s height.',
    'launch-drive': 'More drive cycles mean closer crests at this speed.',
    'launch-peg': 'Place the peg one spacing from zero.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Skyline Artist',
    bounceBack: 'Clean Join',
    secure: 'Wave Designer',
  },
  collectible: 'brass tag',
  recap: [
    'Measure one spacing horizontally, from a point to the next point in the same phase.',
    'Measure one cycle at a single tag, and take frequency as one over the period in seconds.',
    'Multiply spacing by cycles per second for speed: at a fixed speed, more drive means closer crests.',
  ],
  sceneNotes:
    'A glowing cyan cord crosses a charcoal ravine above stepped market stalls. The metre scale is a brass ruler with square notches; the tick scale is a violet film strip with round sprocket holes, so the two axes differ in texture as well as title. The frozen profile stays still. During a launch each brass tag moves vertically while the crest pattern travels to the right. Gauges, bridges, loop cuts and prediction pegs can all be set by tapping the scene.',
  controls: (level) => {
    const data = ravineData(level);
    if (data.mode === 'freeze')
      return [
        range('height', 'Gauge height', 1, 6, 1, 'cm'),
        range('bridge', 'Bridge length', 1, 12, 1, 'm'),
      ];
    if (data.mode === 'loop')
      return [
        range('duration', 'Loop duration', 1, 12, 1, 'ticks'),
        range('drive', 'Drive', 1, 6, 1, 'Hz'),
      ];
    return [
      range('lift', 'Lift', 1, 6, 1, 'cm'),
      range('drive', 'Drive', 1, 6, 1, 'Hz'),
      range('peg', 'Prediction peg', 1, 12, 1, 'm'),
    ];
  },
  evaluate: judge,
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return setup.lift === 4
        ? 'The cliff vaults are back.'
        : 'The market has opened.';
    if (level.id === `${ID}-bonus`)
      return setup.lift === 5
        ? 'Three tall windows brighten. The summit shelter is open.'
        : 'Four low windows brighten. The summit shelter is open.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = ravineData(level);
    if (data.mode === 'freeze')
      return `Frozen cord at the ${data.place}. Horizontal axis first: distance along the cord in metres, from zero to ${spoken(data.extent)}. Vertical axis: displacement in centimetres from the rest line, reaching ${spoken(data.amplitude)} centimetres above and below. The bridge starts at the ${data.anchorKind} at ${spoken(data.anchor)} metres${data.cabin ? ', and a cabin hides the next crest' : ''}. Your gauge is set to ${spoken(Number(setup.height))} centimetres and your bridge to ${spoken(Number(setup.bridge))} metres.`;
    if (data.mode === 'loop') {
      const kind =
        data.startKind === 'peak'
          ? 'at its highest point'
          : data.startKind === 'trough'
            ? 'at its lowest point'
            : 'crossing zero upwards';
      return `${data.place === 'brass tag' ? 'One brass tag followed through time.' : `One brass tag followed through time at the ${data.place}.`} Horizontal axis first: elapsed time in ticks, twelve ticks per simulated second, from zero to ${spoken(data.extent)}. Vertical axis: displacement in centimetres. The cut starts at tick ${spoken(data.startTick)}, with the tag ${kind}. Your loop lasts ${spoken(Number(setup.duration))} ticks, which is ${fractionOfSecond(Number(setup.duration))}, and your drive is ${spoken(Number(setup.drive))} hertz.`;
    }
    const rows = data.rows
      .map(
        (row) =>
          `the ${row.name} row, lift ${spoken(row.lift)} centimetres with posts every ${spoken(row.spacing)} metres to ${spoken(row.extent)} metres`,
      )
      .join('; or ');
    return `A cord at the ${data.place} carrying waves at ${spoken(data.speed)} metres per second. Horizontal axis first: distance in metres. Crest targets: ${rows}. Your lift is ${spoken(Number(setup.lift))} centimetres, your drive is ${spoken(Number(setup.drive))} hertz, giving crests every ${launchSpacing(data.speed, Number(setup.drive)).toFixed(1).replace(/\.0$/, '')} metres, and your prediction peg is at ${spoken(Number(setup.peg))} metres.`;
  },
  ending: {
    label: 'Race the crests',
    invite:
      'Predict first: with the other lift, what spacing and drive keep the speed at twelve metres per second?',
    question:
      'Both skylines travel at the same speed. How did spacing and drive trade places to keep it so?',
    alternate: (solved) => ({
      ...solved,
      lift: Number(solved.lift) === 4 ? 2 : 4,
    }),
    name: (_level, setup) =>
      Number(setup.lift) === 4 ? 'Cliff vaults' : 'Market arcade',
  },
};
