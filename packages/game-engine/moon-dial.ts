import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spoken } from './words';

/**
 * Grade 8 Science (Sri Lanka), Part II, Chapter 14.3–14.4: Moon phases and
 * eclipses. The Sun sits on the right, Earth at the centre and parallel rays
 * point left. Viewed from the north the Moon advances anticlockwise through
 * eight stops: 0 right (new), 2 top (first quarter), 4 left (full) and
 * 6 bottom (last quarter). Steps are angles, never calendar days.
 */

export type Brightness = 'dark' | 'narrow' | 'half' | 'broad' | 'full';
export type Pass = 'above' | 'centre' | 'below';
export type Receiver = 'earth' | 'moon' | 'neither';

export interface Phase {
  readonly stop: number;
  readonly name: string;
  readonly bright: Brightness;
  /** Bright share of the disc seen from Earth: (1 − cos(45° × stop)) ÷ 2. */
  readonly fraction: number;
  /** True while the bright part is growing, from new Moon to full Moon. */
  readonly waxing: boolean;
}

const PHASE_TABLE: readonly (readonly [string, Brightness])[] = [
  ['New Moon', 'dark'],
  ['Waxing crescent', 'narrow'],
  ['First quarter', 'half'],
  ['Waxing gibbous', 'broad'],
  ['Full Moon', 'full'],
  ['Waning gibbous', 'broad'],
  ['Last quarter', 'half'],
  ['Waning crescent', 'narrow'],
];

export const PHASES: readonly Phase[] = PHASE_TABLE.map(
  ([name, bright], stop) => ({
    stop,
    name,
    bright,
    fraction: (1 - Math.cos((Math.PI / 4) * stop)) / 2,
    waxing: stop > 0 && stop < 4,
  }),
);

export const phaseAt = (stop: number): Phase => PHASES[((stop % 8) + 8) % 8];

/** Where a stop sits on the dial, anticlockwise from the right-hand stop. */
export function stopPoint(
  stop: number,
  cx: number,
  cy: number,
  radius: number,
): readonly [number, number] {
  const angle = (Math.PI / 4) * stop;
  return [cx + radius * Math.cos(angle), cy - radius * Math.sin(angle)];
}

/** Forward intervals from one stop to another, with 7 followed by 0. */
export const forwardInterval = (from: number, to: number): number =>
  (((to - from) % 8) + 8) % 8;

/**
 * Where a shadow lands on one occasion of the tilted orbit. Above and Below
 * pass clear; a central pass at stop 0 puts the Moon’s shadow on Earth and
 * at stop 4 puts Earth’s shadow on the Moon. Elsewhere the shadows miss.
 */
export function shadowReceiver(stop: number, pass: Pass): Receiver {
  if (pass !== 'centre') return 'neither';
  if (stop === 0) return 'earth';
  if (stop === 4) return 'moon';
  return 'neither';
}

export type MoonData =
  | {
      readonly mode: 'sight';
      readonly stop: number;
      /** Show the phase name beside the Moon (the first two scenes). */
      readonly names?: boolean;
      /** A clear side-view pass is part of the picture. */
      readonly clearPass?: boolean;
      /** Stops drawn in the support strip after two changed misses. */
      readonly supportStops: readonly number[];
      readonly token: string;
    }
  | {
      readonly mode: 'sequence';
      readonly earlier: Brightness;
      readonly later: Brightness;
      readonly interval: number;
      /** The accepted pins, used to draw the two clue pictures. */
      readonly clues: readonly [number, number];
      readonly caption: string;
      readonly names?: boolean;
      readonly supportStops: readonly number[];
      readonly token: string;
    }
  | {
      readonly mode: 'align';
      readonly stop: number;
      readonly receiver: Exclude<Receiver, 'neither'>;
      /** Two occasions share the stop: an ordinary pass, then an eclipse. */
      readonly paired?: boolean;
      readonly eclipse: 'solar' | 'lunar';
      readonly supportStops: readonly number[];
      readonly token: string;
    };

const ID = 'moon-dial';
export const DATA: Readonly<Record<string, MoonData>> = {
  [`${ID}-l1`]: {
    mode: 'sight',
    stop: 4,
    names: true,
    clearPass: true,
    supportStops: [0, 2, 4],
    token: 'ceiling token',
  },
  [`${ID}-l2`]: {
    mode: 'sequence',
    earlier: 'dark',
    later: 'narrow',
    interval: 1,
    clues: [0, 1],
    caption: 'one forward step',
    names: true,
    supportStops: [7, 0, 1, 2],
    token: 'thread token',
  },
  [`${ID}-l3`]: {
    mode: 'sight',
    stop: 2,
    supportStops: [0, 1, 2],
    token: 'semicircle token',
  },
  [`${ID}-l4`]: {
    mode: 'sequence',
    earlier: 'half',
    later: 'narrow',
    interval: 1,
    clues: [6, 7],
    caption: 'one forward step',
    supportStops: [2, 3, 6, 7],
    token: 'paired token',
  },
  [`${ID}-l5`]: {
    mode: 'align',
    stop: 0,
    receiver: 'earth',
    eclipse: 'solar',
    supportStops: [0, 4],
    token: 'globe token',
  },
  [`${ID}-l6`]: {
    mode: 'sight',
    stop: 7,
    clearPass: true,
    supportStops: [5, 6, 7, 0],
    token: 'crescent token',
  },
  [`${ID}-l7`]: {
    mode: 'sequence',
    earlier: 'broad',
    later: 'broad',
    interval: 2,
    clues: [3, 5],
    caption: 'two forward steps',
    supportStops: [3, 4, 5],
    token: 'three-frame token',
  },
  [`${ID}-l8`]: {
    mode: 'align',
    stop: 4,
    receiver: 'moon',
    paired: true,
    eclipse: 'lunar',
    supportStops: [3, 4, 5],
    token: 'twin token',
  },
  [`${ID}-r1`]: {
    mode: 'sight',
    stop: 3,
    supportStops: [2, 3, 4],
    token: 'lantern token',
  },
  [`${ID}-r2`]: {
    mode: 'sequence',
    earlier: 'narrow',
    later: 'narrow',
    interval: 2,
    clues: [7, 1],
    caption: 'two forward steps',
    supportStops: [7, 0, 1],
    token: 'bridge token',
  },
  [`${ID}-r3`]: {
    mode: 'align',
    stop: 4,
    receiver: 'moon',
    eclipse: 'lunar',
    supportStops: [0, 4],
    token: 'cone token',
  },
  [`${ID}-bonus`]: {
    mode: 'align',
    stop: 0,
    receiver: 'earth',
    paired: true,
    eclipse: 'solar',
    supportStops: [7, 0, 1],
    token: 'sun token',
  },
};

export function moonData(level: Level): MoonData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No dial data for ${level.id}`);
  return data;
}

const short = (level: Level) => level.id.slice(ID.length + 1);
const stopOf = (setup: Setup, key: string) => Number(setup[key]);

function judgeSight(level: Level, setup: Setup): Verdict {
  const data = moonData(level);
  if (data.mode !== 'sight') throw new Error('Not a sight scene');
  const stop = stopOf(setup, 'stop');
  // Position first, then the prediction disc.
  if (stop !== data.stop) {
    if (short(level) === 'l1' && stop === 0) return no('moon-l1-behind');
    if (short(level) === 'l3' && stop === 6) return no('moon-l3-after-full');
    if (short(level) === 'l6' && stop === 1) return no('moon-l6-grows');
    if (short(level) === 'r1' && stop === 5) return no('moon-r1-shrinking');
    return no('moon-stop');
  }
  if (setup.prediction !== phaseAt(data.stop).bright) {
    if (short(level) === 'l1' && setup.prediction === 'half')
      return no('moon-l1-half');
    if (short(level) === 'l3' && setup.prediction === 'narrow')
      return no('moon-l3-boundary');
    if (short(level) === 'l6' && setup.prediction === 'dark')
      return no('moon-l6-thin-strip');
    return no('moon-lit-portion');
  }
  return yes;
}

function judgeSequence(level: Level, setup: Setup): Verdict {
  const data = moonData(level);
  if (data.mode !== 'sequence') throw new Error('Not a sequence scene');
  const earlier = stopOf(setup, 'earlier');
  const later = stopOf(setup, 'later');
  const name = short(level);
  // The authored pairs that tell the story backwards come first.
  if (name === 'l2' && earlier === 7 && later === 0)
    return no('moon-l2-disappears');
  if (name === 'l4' && earlier === 2 && later === 1)
    return no('moon-l4-backwards');
  if (name === 'l7' && earlier === 5 && later === 3)
    return no('moon-l7-reversed');
  if (name === 'r2' && earlier === 1 && later === 7)
    return no('moon-r2-through-zero');
  // Then the earlier observation, the forward interval and the later one.
  if (phaseAt(earlier).bright !== data.earlier) return no('moon-earlier');
  const interval = forwardInterval(earlier, later);
  if (interval !== data.interval) {
    if (name === 'l2' && earlier === 0 && later === 2)
      return no('moon-l2-skipped');
    if (name === 'l7' && interval === 1) return no('moon-l7-adjacent');
    return no('moon-forward-marks');
  }
  if (phaseAt(later).bright !== data.later) {
    if (name === 'l4' && earlier === 2 && later === 3)
      return no('moon-l4-grows');
    return no('moon-later');
  }
  return yes;
}

function judgeAlign(level: Level, setup: Setup): Verdict {
  const data = moonData(level);
  if (data.mode !== 'align') throw new Error('Not an align scene');
  const stop = stopOf(setup, 'stop');
  const name = short(level);
  // Position, then the passes in order, then the receiver.
  if (stop !== data.stop) {
    if (name === 'l5' && stop === 4) return no('moon-l5-earth-blocks');
    if (name === 'r3' && stop === 0) return no('moon-r3-earth-middle');
    if (name === 'bonus' && stop === 4) return no('moon-bonus-intercept');
    return no('moon-align-stop');
  }
  if (data.paired) {
    if (setup.firstPass === 'centre' && setup.secondPass === 'centre')
      return no('moon-both-centre');
    if (setup.firstPass === 'centre') return no('moon-side-view');
    if (setup.secondPass !== 'centre') return no('moon-side-view');
  } else if (setup.pass !== 'centre') {
    if (name === 'l5') return no('moon-l5-clear');
    return no('moon-side-view');
  }
  if (setup.receiver !== data.receiver) {
    if (name === 'l8' && setup.receiver === 'earth')
      return no('moon-l8-earth-casts');
    return no('moon-trace-shadow');
  }
  return yes;
}

function judge(level: Level, setup: Setup): Verdict {
  const data = moonData(level);
  if (data.mode === 'sight') return judgeSight(level, setup);
  if (data.mode === 'sequence') return judgeSequence(level, setup);
  return judgeAlign(level, setup);
}

const sight = levelsFor('sight', 'sight');
const sequence = levelsFor('sequence', 'sequence');
const align = levelsFor('align', 'align');

const stopOptions = Object.fromEntries(
  PHASES.map((phase) => [String(phase.stop), String(phase.stop)]),
);
const predictionOptions = {
  dark: 'Dark',
  narrow: 'Narrow',
  half: 'Half',
  broad: 'Broad',
  full: 'Full',
};
const passOptions = { above: 'Above', centre: 'Centre', below: 'Below' };
const receiverOptions = { earth: 'Earth', moon: 'Moon', neither: 'Neither' };

const brightWords: Readonly<Record<Brightness, string>> = {
  dark: 'a dark disc',
  narrow: 'a narrow crescent',
  half: 'a half-bright disc',
  broad: 'a broad disc, more than half bright',
  full: 'a full bright disc',
};

const passSpoken = (pass: unknown) =>
  pass === 'centre' ? 'through the centre' : String(pass);

const RECEIVER_SPOKEN: Readonly<Record<string, string>> = {
  earth: 'on the Earth',
  moon: 'on the Moon',
  neither: 'on neither the Earth nor the Moon',
};

export const moonDial: GameDefinition = {
  id: 'moon-dial',
  title: 'The Moon Dial',
  genre: 'Planetarium puzzle',
  setting:
    'A travelling planetarium tent where a brass Moon dial projects pictures onto the ceiling, and visitors think Earth’s shadow takes a bite out of the Moon each night.',
  role: 'Dial maker',
  guide: {
    name: 'Leela',
    description:
      'the projectionist, who runs the brass Moon dial and wants an interactive demonstration for the visitors',
  },
  intro: [
    'A narrow bright crescent glows on the tent ceiling. On the floor lies a loose shadow mask.',
    'The shadow mask fell off yesterday. Why can the projector still make a crescent?',
    'Try the dial from above, then borrow the view from Earth.',
  ],
  invitation: 'Raise the tent',
  mission:
    'Restore eight scenes on the brass dial and present two full Moons with different shadow paths.',
  testLabel: 'Turn the dial',
  skills: [
    {
      id: 'sight',
      label: 'Predict a view from Earth',
      objective:
        'Predict the illuminated portion of the Moon seen from Earth at a chosen orbital stop.',
      mechanic:
        'Set the Moon’s position on the dial and choose a matching bright area on a separate prediction disc.',
      evidence:
        'The orbital stop and the predicted appearance jointly fit the observation.',
    },
    {
      id: 'sequence',
      label: 'Order the phases',
      objective:
        'Reconstruct how the bright area grows and shrinks around the cycle.',
      mechanic:
        'Pin a pair of observations, Earlier and Later, to the forward-moving ring.',
      evidence:
        'Both pins match their clues and the exact number of forward intervals, including across the start of the cycle.',
    },
    {
      id: 'align',
      label: 'Explain an eclipse',
      objective:
        'Distinguish an ordinary phase from an eclipse by following the shadow in side view.',
      mechanic:
        'Set the orbital position, choose a side-view pass and route the shadow to its receiver.',
      evidence:
        'The correct body intercepts the shadow, while an ordinary comparison pass clears it where required.',
    },
  ],
  levels: [
    sight(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'A ceiling full of light',
        story:
          'My lamp lights half the ball. Can the audience see a whole bright circle?',
        task: 'Move the Moon to the far side of Earth from the Sun. Choose how much of the circle the audience will see on a clear pass.',
        hints: [
          'Find the lamp.',
          'Put Earth between the lamp and the Moon in the overhead picture.',
          'Choose stop four and Full.',
        ],
        success: 'The sunlit half faces our audience. We see a full disc.',
        support:
          'The lit hemisphere and the hemisphere facing Earth are outlined with two matching arcs.',
      },
      {},
      { stop: '0', prediction: 'half' },
      { stop: '4', prediction: 'full' },
    ),
    sequence(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The first silver thread',
        story: 'I need the first sliver after the dark frame.',
        task: 'Pin the new Moon and the very next sample, in that order.',
        hints: [
          'Start with the dark circle.',
          'Move one gap in the arrow’s direction.',
          'Pin zero, then one.',
        ],
        success:
          'After new Moon the bright part begins to grow. We call this waxing.',
        support:
          'Stops seven, zero, one and two are unwrapped into a strip with four small views.',
      },
      {},
      { earlier: '7', later: '0' },
      { earlier: '0', later: '1' },
    ),
    sight(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'A quarter of the way',
        story:
          'Our ticket says first quarter. Someone cut a tiny quarter-circle for the ceiling.',
        task: 'Move one quarter of a complete cycle forward from new Moon. Fit a prediction disc for the Earth view.',
        hints: [
          'Count the eight gaps.',
          'A quarter of eight is two.',
          'Stop at two. Pick Half.',
        ],
        success:
          'Quarter describes the journey. Half the visible disc is bright.',
        support: 'A quarter-ring lies beside two equal semicircles.',
      },
      {},
      { stop: '6', prediction: 'narrow' },
      { stop: '2', prediction: 'half' },
    ),
    sequence(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The shrinking pair',
        story:
          'Both pictures look right on the pins. The projector seems to be running backwards.',
        task: 'Place Half followed by Narrow, exactly one forward step apart.',
        hints: [
          'Find both half-lit positions.',
          'Start after full Moon.',
          'Pin six, then seven.',
        ],
        success:
          'The lit area is shrinking. This is the waning part of the cycle.',
        support:
          'The two quarter positions are shown with each following view on the same forward arrow.',
      },
      {},
      { earlier: '2', later: '1' },
      { earlier: '6', later: '7' },
    ),
    align(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'A dot on the globe',
        story:
          'The visitors want a shadow to cross a small part of Earth. Which object should block the lamp?',
        task: 'Place the Moon on the correct side, select a pass and put the receiving screen where the Moon’s shadow falls.',
        hints: [
          'Trace light from the Sun.',
          'The Moon must intercept it before Earth.',
          'Choose zero, Centre and Earth.',
        ],
        success:
          'At new Moon, a close enough alignment can give a solar eclipse.',
        support:
          'The clear and central passes are stacked with the receiving surface outlined.',
      },
      {},
      { stop: '4', pass: 'above', receiver: 'moon' },
      { stop: '0', pass: 'centre', receiver: 'earth' },
    ),
    sight(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The mask on the floor',
        story:
          'Here’s our opening mystery again. Nobody has put the shadow mask back.',
        task: 'Set the last sample before new Moon. Predict the lit area without using an eclipse.',
        hints: [
          'Find zero on the ring.',
          'Look one interval before it.',
          'Choose seven and Narrow.',
        ],
        success:
          'Only a small part of the sunlit half faces us. Earth’s shadow missed the Moon.',
        support:
          'The line of sight from Earth is drawn and the sunlit strip visible along that line is outlined.',
      },
      {},
      { stop: '1', prediction: 'dark' },
      { stop: '7', prediction: 'narrow' },
    ),
    sequence(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The lost middle frame',
        story:
          'The middle frame fell into the machine. Can you make the dial reveal it?',
        task: 'Place the two broad views two forward steps apart, growing first.',
        hints: [
          'Find the brightest frame.',
          'Stand one step either side of it.',
          'Pin three and five.',
        ],
        success:
          'The same amount of light appeared on both sides of full Moon.',
        support:
          'Three frames are joined by two forward arrows with Full in the middle.',
      },
      {},
      { earlier: '5', later: '3' },
      { earlier: '3', later: '5' },
    ),
    align(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Two full Moons',
        story:
          'Our guests think every full Moon must pass through Earth’s shadow. Let’s show them two different months.',
        task: 'Keep both views at full Moon. Make the first pass clear, the second a lunar eclipse. Place the receiver for the second shadow.',
        hints: [
          'Use the position opposite the Sun.',
          'Let the first Moon pass above or below the shadow.',
          'Try four, Above, Centre, Moon.',
        ],
        success:
          'Same phase, different alignment. Only the second Moon entered Earth’s shadow.',
        support:
          'Both passes are overlaid with a common reference line and two labelled endpoints.',
      },
      {},
      {
        stop: '0',
        firstPass: 'centre',
        secondPass: 'above',
        receiver: 'earth',
      },
      { stop: '4', firstPass: 'above', secondPass: 'centre', receiver: 'moon' },
    ),
  ],
  reviews: [
    sight(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Swelling lantern',
        story: 'The lantern is almost full.',
        task: 'Set the sample immediately before full Moon and predict its face.',
        hints: ['Find full.', 'Move one step back.', 'Choose three and Broad.'],
        success: 'More than half and still growing.',
        support: 'The views at stops two, three and four are compared.',
      },
      {},
      { stop: '5', prediction: 'half' },
      { stop: '3', prediction: 'broad' },
    ),
    sequence(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'The narrow bridge',
        story: 'A dark frame belongs between two crescents.',
        task: 'Place Narrow twice, two forward intervals apart across new Moon.',
        hints: [
          'Find the join.',
          'One stop on either side.',
          'Pin seven then one.',
        ],
        success: 'The cycle continues through zero.',
        support: 'The crossing from seven through zero to one is unwrapped.',
      },
      {},
      { earlier: '1', later: '7' },
      { earlier: '7', later: '1' },
    ),
    align(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'A shadow on the Moon',
        story: 'Earth must cast the shadow this time.',
        task: 'Set a lunar eclipse and catch the shadow.',
        hints: [
          'Trace the rays.',
          'Choose the full phase.',
          'Four, Centre, Moon.',
        ],
        success: 'The Moon crossed Earth’s shadow.',
        support: 'The shadow cone behind Earth is outlined.',
      },
      {},
      { stop: '0', pass: 'below', receiver: 'earth' },
      { stop: '4', pass: 'centre', receiver: 'moon' },
    ),
  ],
  bonus: align(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The daytime pair',
      story: 'Can you tell the same story at new Moon?',
      task: 'Set an ordinary new Moon followed by a solar eclipse. Catch the second shadow.',
      hints: [
        'Begin at new Moon.',
        'Clear first, centred second.',
        'Try zero, Below, Centre, Earth.',
      ],
      success: 'Only the aligned shadow reached Earth.',
      support: 'The two Moon-shadow paths are outlined.',
    },
    {},
    { stop: '4', firstPass: 'centre', secondPass: 'below', receiver: 'moon' },
    { stop: '0', firstPass: 'above', secondPass: 'centre', receiver: 'earth' },
  ),
  misconceptions: {
    'moon-stop':
      'Follow the forward marks around the ring to the stop the task describes.',
    'moon-lit-portion':
      'Compare the lit portion: how much of the face towards Earth lies in the sunlit half?',
    'moon-earlier':
      'Compare the lit portion on the Earlier pin with the first picture.',
    'moon-forward-marks':
      'Follow the forward marks and count the intervals from Earlier to Later.',
    'moon-later':
      'Compare the lit portion on the Later pin with the second picture.',
    'moon-align-stop':
      'Trace light from the Sun and check which side of Earth the Moon must be on.',
    'moon-side-view':
      'Check the side view: the pass decides whether the shadow reaches its target or clears it.',
    'moon-trace-shadow':
      'Trace the shadow to its destination, away from the Sun.',
    'moon-l1-behind': 'The lamp is behind the Moon from Earth’s viewpoint.',
    'moon-l1-half':
      'Half of the whole ball is lit. How much of the face towards Earth lies in that half?',
    'moon-l2-disappears':
      'You found a sliver that disappears. We want one that appears.',
    'moon-l2-skipped': 'Your arm skipped a sample.',
    'moon-l3-after-full':
      'That half-lit view comes after full Moon. Here the bright part is growing.',
    'moon-l3-boundary': 'Trace the boundary through the centre of the circle.',
    'moon-l4-backwards':
      'You travelled one interval backwards. Which other position gives a half-lit disc?',
    'moon-l4-grows': 'Your route goes forward, but the next disc grows.',
    'moon-l5-earth-blocks':
      'In that order Earth can block sunlight reaching the Moon.',
    'moon-l5-clear':
      'Look sideways. The Moon’s shadow passes clear of Earth this time.',
    'moon-l6-grows':
      'That crescent grows after new Moon. Travel back one stop from zero.',
    'moon-l6-thin-strip':
      'A thin strip of the bright hemisphere still faces Earth.',
    'moon-l7-reversed':
      'That journey takes six forward steps. Which broad view comes just before full Moon?',
    'moon-l7-adjacent': 'Leave one sample between the two pictures.',
    'moon-both-centre':
      'Both demonstrations would cross the shadow if both were centred.',
    'moon-l8-earth-casts':
      'Earth casts this shadow. Follow it to the body beyond.',
    'moon-r1-shrinking': 'That view is shrinking.',
    'moon-r2-through-zero': 'Pass through zero on the way.',
    'moon-r3-earth-middle': 'Put Earth in the middle.',
    'moon-bonus-intercept': 'The Moon must intercept the light first.',
  },
  badges: {
    finish: 'Dial Maker',
    bounceBack: 'Careful Observer',
    secure: 'Planetarium Guide',
  },
  collectible: 'brass token',
  recap: [
    'The Sun lights the Moon. Our viewpoint changes the bright area we see.',
    'Phases come from the changing view of the sunlit half, not from Earth’s shadow biting the Moon.',
    'An eclipse needs a shadow to reach another body, so the tilted orbit lets most full and new Moons pass clear.',
  ],
  sceneNotes:
    'A planetarium tent at night: a brass dial with eight numbered orbital stops around a central Earth, the Sun on the right with parallel rays pointing left, and anticlockwise forward marks. The plan-view Moon ball always shows its sunward half lit; a separate audience disc shows the prediction, and the true Earth view is revealed by a shutter when the dial is turned. Sequence scenes pin Earlier and Later beside two clue pictures. Align scenes add a side-view lens with shadow cones and a receiving screen; paired scenes stack an ordinary pass above an eclipse pass. Diagrams are schematic and steps are angles, not days.',
  controls: (level): readonly Control[] => {
    const data = moonData(level);
    if (data.mode === 'sight')
      return [
        choice('stop', 'Moon stop', stopOptions),
        choice('prediction', 'Prediction disc', predictionOptions),
      ];
    if (data.mode === 'sequence')
      return [
        choice('earlier', 'Earlier pin', stopOptions),
        choice('later', 'Later pin', stopOptions),
      ];
    if (data.paired)
      return [
        choice('stop', 'Moon stop', stopOptions),
        choice('firstPass', 'Ordinary pass', passOptions),
        choice('secondPass', 'Eclipse pass', passOptions),
        choice('receiver', 'Shadow receiver', receiverOptions),
      ];
    return [
      choice('stop', 'Moon stop', stopOptions),
      choice('pass', 'Side-view pass', passOptions),
      choice('receiver', 'Shadow receiver', receiverOptions),
    ];
  },
  evaluate: judge,
  describe: (level, setup) => {
    const data = moonData(level);
    if (data.mode === 'sight') {
      const stop = stopOf(setup, 'stop');
      const prediction = setup.prediction as Brightness;
      return `Overhead dial: the Sun is on the right, Earth at the centre and the Moon at stop ${spoken(stop)}. The prediction disc shows ${brightWords[prediction]}.`;
    }
    if (data.mode === 'sequence') {
      const earlier = stopOf(setup, 'earlier');
      const later = stopOf(setup, 'later');
      const interval = forwardInterval(earlier, later);
      return `The clue pictures show ${brightWords[data.earlier]} followed by ${brightWords[data.later]}, ${data.caption} apart. The Earlier pin is at stop ${spoken(earlier)} and the Later pin at stop ${spoken(later)}, which is ${spoken(interval)} forward ${interval === 1 ? 'interval' : 'intervals'}.`;
    }
    const stop = stopOf(setup, 'stop');
    const receiver = String(setup.receiver);
    if (data.paired)
      return `Overhead dial: the Moon is at stop ${spoken(stop)}. In the side lenses the ordinary pass goes ${passSpoken(setup.firstPass)} and the eclipse pass goes ${passSpoken(setup.secondPass)}. The receiving screen is ${RECEIVER_SPOKEN[receiver] ?? 'not placed'} for the second shadow.`;
    return `Overhead dial: the Moon is at stop ${spoken(stop)}. In the side lens the pass goes ${passSpoken(setup.pass)}, and the receiving screen is ${RECEIVER_SPOKEN[receiver] ?? 'not placed'}.`;
  },
};
