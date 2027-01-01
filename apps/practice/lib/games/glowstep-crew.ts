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
 * Grade 7 Science (Sri Lanka), Part II, Chapter 16.1: distance and displacement.
 * Each grid interval is one metre, with north at the top of the stage.
 */

export type Compass = 'north' | 'east' | 'south' | 'west';
export const COMPASS: readonly Compass[] = ['north', 'east', 'south', 'west'];
export interface Move {
  readonly dir: Compass;
  readonly m: number;
}
const STEP: Readonly<Record<Compass, readonly [number, number]>> = {
  north: [0, -1],
  east: [1, 0],
  south: [0, 1],
  west: [-1, 0],
};
const OPPOSITE: Readonly<Record<Compass, Compass>> = {
  north: 'south',
  south: 'north',
  east: 'west',
  west: 'east',
};

/** Every corner of a route, starting at the ring (0, 0). x grows east and y grows south. */
export function corners(moves: readonly Move[]): [number, number][] {
  const points: [number, number][] = [[0, 0]];
  for (const { dir, m } of moves) {
    const [x, y] = points[points.length - 1];
    points.push([x + STEP[dir][0] * m, y + STEP[dir][1] * m]);
  }
  return points;
}
export const distance = (moves: readonly Move[]) =>
  moves.reduce((total, { m }) => total + m, 0);

/** The displacement as a length and a compass direction, or none for zero. */
export function displacement(moves: readonly Move[]): {
  readonly m: number;
  readonly dir: Compass | 'none';
} {
  const [x, y] = corners(moves).at(-1) ?? [0, 0];
  if (x === 0 && y === 0) return { m: 0, dir: 'none' };
  if (x !== 0 && y !== 0)
    throw new Error('Assessed endpoints lie on one compass axis');
  if (x > 0) return { m: x, dir: 'east' };
  if (x < 0) return { m: -x, dir: 'west' };
  return y > 0 ? { m: y, dir: 'south' } : { m: -y, dir: 'north' };
}

export type GlowData =
  | {
      readonly mode: 'cut';
      readonly act: string;
      /** One route per strip, in control order. */
      readonly routes: readonly {
        readonly key: string;
        readonly label: string;
        readonly moves: readonly Move[];
      }[];
      /** A reel whose remainder must be set aside on a second control. */
      readonly reel?: number;
      readonly props?: string;
    }
  | {
      readonly mode: 'beam';
      readonly act: string;
      readonly moves: readonly Move[];
      readonly props?: string;
    }
  | {
      readonly mode: 'circuit';
      readonly act: string;
      readonly moves: readonly Move[];
      readonly props?: string;
    }
  | {
      readonly mode: 'mirror';
      readonly act: string;
      readonly lamp: Move;
      readonly strip: number;
    }
  | {
      readonly mode: 'reversal';
      readonly act: string;
      readonly gate: Move | null;
      readonly finish: Move;
      readonly strip: number;
    };

const ID = 'glowstep-crew';
const mv = (dir: Compass, m: number): Move => ({ dir, m });
export const DATA: Readonly<Record<string, GlowData>> = {
  [`${ID}-l1`]: {
    mode: 'cut',
    act: 'corner',
    routes: [
      {
        key: 'trail',
        label: 'Light strip',
        moves: [mv('east', 3), mv('north', 2)],
      },
    ],
    props: 'post-drum',
  },
  [`${ID}-l2`]: {
    mode: 'beam',
    act: 'turn',
    moves: [mv('east', 5), mv('west', 2)],
    props: 'flag',
  },
  [`${ID}-l3`]: {
    mode: 'cut',
    act: 'reel',
    routes: [
      {
        key: 'trail',
        label: 'Trail',
        moves: [mv('east', 4), mv('north', 3), mv('west', 4), mv('south', 1)],
      },
    ],
    reel: 16,
  },
  [`${ID}-l4`]: {
    mode: 'beam',
    act: 'moon',
    moves: [mv('east', 2), mv('south', 5), mv('west', 2)],
    props: 'moon',
  },
  [`${ID}-l5`]: {
    mode: 'mirror',
    act: 'wings',
    lamp: mv('north', 4),
    strip: 14,
  },
  [`${ID}-l6`]: {
    mode: 'cut',
    act: 'twins',
    routes: [
      { key: 'solo', label: 'Solo strip', moves: [mv('west', 7)] },
      {
        key: 'duet',
        label: 'Duet strip',
        moves: [mv('south', 2), mv('west', 7), mv('north', 2)],
      },
    ],
  },
  [`${ID}-l7`]: {
    mode: 'circuit',
    act: 'orbit',
    moves: [mv('north', 4), mv('east', 3), mv('south', 4), mv('west', 3)],
  },
  [`${ID}-l8`]: {
    mode: 'reversal',
    act: 'gate',
    gate: mv('east', 4),
    finish: mv('west', 3),
    strip: 13,
  },
  [`${ID}-r1`]: {
    mode: 'cut',
    act: 'curtains',
    routes: [
      { key: 'solo', label: 'Solo strip', moves: [mv('north', 4)] },
      {
        key: 'duet',
        label: 'Duet strip',
        moves: [mv('east', 3), mv('north', 4), mv('west', 3)],
      },
    ],
  },
  [`${ID}-r2`]: {
    mode: 'beam',
    act: 'arch',
    moves: [mv('south', 3), mv('west', 4), mv('north', 3)],
    props: 'arch',
  },
  [`${ID}-r3`]: {
    mode: 'reversal',
    act: 'sweep',
    gate: mv('west', 3),
    finish: mv('east', 3),
    strip: 11,
  },
  [`${ID}-bonus`]: {
    mode: 'reversal',
    act: 'encore',
    gate: null,
    finish: mv('east', 2),
    strip: 10,
  },
};

export function glowData(level: Level): GlowData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No stage data for ${level.id}`);
  return data;
}

/** The route a design setting asks Loop to skate. */
export function designMoves(data: GlowData, setup: Setup): Move[] {
  if (data.mode === 'mirror') {
    const arm = Number(setup.arm);
    return [
      mv('east', arm),
      mv(setup.turn === 'south' ? 'south' : 'north', Number(setup.span)),
      mv('west', arm),
    ];
  }
  if (data.mode === 'reversal') {
    const first: Compass = setup.first === 'west' ? 'west' : 'east';
    return [
      mv(first, Number(setup.out)),
      mv(OPPOSITE[first], Number(setup.back)),
    ];
  }
  return [];
}

/** Every route shown on stage for a level, the pupil's design included. */
export function routesFor(data: GlowData, setup: Setup): Move[][] {
  if (data.mode === 'cut') return data.routes.map((item) => [...item.moves]);
  if (data.mode === 'beam' || data.mode === 'circuit') return [[...data.moves]];
  return [designMoves(data, setup)];
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'glow-l1-post': 'The light got as far as the post. Trace the next leg too.',
  'glow-l1-ring':
    'We measure spaces between marks. The starting ring takes no strip.',
  'glow-l2-seven':
    'Seven describes the whole skate. Your arrow only joins the two rings.',
  'glow-l2-west':
    'That was the last movement. Look at which side of the starting ring Loop is on.',
  'glow-l3-joins':
    'That joins the start to the finish. Follow all four arrows with the strip.',
  'glow-l3-reserve':
    'Put your cut and your spare strip together. Can they rebuild the full reel?',
  'glow-l4-nine':
    'Nine metres measures the longer route around the scenery. Which column holds both ends?',
  'glow-l4-west':
    'West brought Loop back into line with the start. Is Loop above or below it?',
  'glow-l5-side': 'The wings close on the wrong side of the ring.',
  'glow-l5-span':
    'The two arms cancel sideways. Match the middle move to the lamp.',
  'glow-l5-total':
    'Each arm takes the same amount. Share the remaining strip equally.',
  'glow-l6-same':
    'Both reach the lamp. The second skater makes two extra trips.',
  'glow-l6-nine': 'The detour goes down and comes up again.',
  'glow-l7-no-cut':
    'The floor still shows four glowing legs. How much strip lit them?',
  'glow-l7-apart': 'Place a finger on each endpoint. How far apart are they?',
  'glow-l7-clear': 'The rings coincide. Clear the direction.',
  'glow-l8-one-metre':
    'The cut is exact. Loop ends only one metre west. Move the turn one metre nearer and give that metre to the return.',
  'glow-r1-same': 'Mark both visits to the side of the stage.',
  'glow-r2-north': 'The last move restores the original row.',
  'glow-r3-beyond': 'The return needs three metres beyond the start.',
  'glow-bonus-longer': 'The eastward glide must be longer.',
};

function judgeStrip(cut: number, length: number): Verdict | null {
  if (cut < length) return no('trail-short');
  if (cut > length) return no('trail-excess');
  return null;
}

function judgeBeam(
  short: string,
  moves: readonly Move[],
  setup: Setup,
): Verdict {
  const want = displacement(moves);
  const length = Number(setup.length);
  if (length !== want.m) {
    if (short === 'l2' && length === 7) return no('glow-l2-seven');
    if (short === 'l4' && length === 9) return no('glow-l4-nine');
    if (short === 'l7') return no('glow-l7-apart');
    return no('beam-length');
  }
  if (setup.bearing !== want.dir) {
    if (short === 'l2' && setup.bearing === 'west') return no('glow-l2-west');
    if (short === 'l4' && setup.bearing === 'west') return no('glow-l4-west');
    if (short === 'r2' && setup.bearing === 'north') return no('glow-r2-north');
    if (want.dir === 'none') return no('glow-l7-clear');
    return no('beam-bearing');
  }
  return yes;
}

function judge(level: Level, setup: Setup): Verdict {
  const data = glowData(level);
  const short = level.id.slice(ID.length + 1);
  if (data.mode === 'cut') {
    const cuts = data.routes.map((item) => Number(setup[item.key]));
    const lengths = data.routes.map((item) => distance(item.moves));
    if (short === 'l6' && cuts[0] === 7 && cuts[1] === 7)
      return no('glow-l6-same');
    if (short === 'l6' && cuts[0] === 7 && cuts[1] === 9)
      return no('glow-l6-nine');
    if (short === 'r1' && cuts[0] === cuts[1]) return no('glow-r1-same');
    for (const [i, item] of data.routes.entries()) {
      if (cuts[i] === lengths[i]) continue;
      if (short === 'l1' && cuts[i] === 3) return no('glow-l1-post');
      if (short === 'l1' && cuts[i] === lengths[i] + 1)
        return no('glow-l1-ring');
      if (short === 'l3' && cuts[i] === displacement(item.moves).m)
        return no('glow-l3-joins');
      return judgeStrip(cuts[i], lengths[i]) ?? yes;
    }
    if (
      data.reel !== undefined &&
      Number(setup.reserve) !== data.reel - lengths[0]
    )
      return no('glow-l3-reserve');
    return yes;
  }
  if (data.mode === 'beam') return judgeBeam(short, data.moves, setup);
  if (data.mode === 'circuit') {
    const trail = Number(setup.trail);
    const length = distance(data.moves);
    if (trail !== length)
      return trail === 0
        ? no('glow-l7-no-cut')
        : (judgeStrip(trail, length) ?? yes);
    return judgeBeam(short, data.moves, setup);
  }
  if (data.mode === 'mirror') {
    if (setup.turn !== data.lamp.dir) return no('glow-l5-side');
    if (Number(setup.span) !== data.lamp.m) return no('glow-l5-span');
    if (2 * Number(setup.arm) + Number(setup.span) !== data.strip)
      return no('glow-l5-total');
    return yes;
  }
  const moves = designMoves(data, setup);
  if (data.gate && (moves[0].dir !== data.gate.dir || moves[0].m < data.gate.m))
    return no('design-gate');
  if (distance(moves) !== data.strip) return no('design-total');
  const end = displacement(moves);
  if (end.dir === data.finish.dir && end.m === data.finish.m) return yes;
  if (short === 'l8' && moves[0].m === 6 && moves[1].m === 7)
    return no('glow-l8-one-metre');
  if (short === 'r3') return no('glow-r3-beyond');
  if (
    short === 'bonus' &&
    end.m === data.finish.m &&
    end.dir === OPPOSITE[data.finish.dir]
  )
    return no('glow-bonus-longer');
  return no('design-shift');
}

const routeWords = (moves: readonly Move[]) =>
  spokenList(moves.map(({ dir, m }) => `${spoken(m)} metres ${dir}`));
const offset = (move: Move) =>
  move.m === 0
    ? 'at the start'
    : `${spoken(move.m)} metres ${move.dir} of the start`;

const trail = levelsFor('trail', 'cut');
const beam = levelsFor('beam', 'beam');
const design = levelsFor('design', 'design');

const bearingOptions = {
  north: 'North',
  east: 'East',
  south: 'South',
  west: 'West',
  none: 'No direction',
};

export const glowstepCrew: GameDefinition = {
  id: 'glowstep-crew',
  title: 'The Glowstep Crew',
  genre: 'Choreography puzzle',
  setting:
    'A dark school stage where Loop, a little roller-skating robot, draws shapes with a glowing trail and a spotlight waits at the starting mark.',
  role: 'Performance director',
  guide: {
    name: 'Sena',
    description:
      'the lighting designer, who runs a spotlight from the starting mark to wherever Loop finishes',
  },
  intro: [
    'Loop rolls out of the starting ring, circles a box and glides back into the ring. The spotlight never moved.',
    'I watched Loop skate all that way. Why is my light still needed at the start?',
    'The reel measures the journey. The lamp follows the finish. Take charge of both.',
  ],
  invitation: 'Enter rehearsal',
  mission:
    'Light every metre of Loop’s dances and aim the spotlight at each finish, for all eight acts.',
  testLabel: 'Run the routine',
  skills: [
    {
      id: 'trail',
      label: 'Measure distance',
      objective:
        'Measure the whole path travelled, including any part that is skated twice.',
      mechanic:
        'Cut light strips along a route and set aside what is left on the reel.',
      evidence:
        'Every leg is lit exactly, with the right amount left on the reel.',
    },
    {
      id: 'beam',
      label: 'Show displacement',
      objective:
        'Show the change in position from start to finish as a directed arrow.',
      mechanic:
        'Anchor the spotlight arrow at the start, choose its direction and stretch it to the finish.',
      evidence:
        'The arrow reaches the final mark with the right length and direction, or collapses to zero.',
    },
    {
      id: 'design',
      label: 'Plan a route for two measures',
      objective:
        'Plan a route that uses an exact distance and ends at a given displacement.',
      mechanic:
        'Set a mirrored move or a reversal so one run meets both targets.',
      evidence: 'The run uses the whole reel and finishes under the spotlight.',
    },
  ],
  levels: [
    trail(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The bent ribbon',
        story:
          'Loop wants the corner to glow as brightly as the straight bits.',
        task: 'Unroll enough light to go 3 m east, then 2 m north. Leave no tail.',
        hints: [
          'Trace both legs.',
          'Count three spaces, then two.',
          'Cut five metres.',
        ],
        success: 'Five metres lit the whole turn.',
        support:
          'The two legs straighten out end to end, with the post still marking the join.',
      },
      {},
      { trail: 0 },
      { trail: 5 },
    ),
    beam(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'Back on the same track',
        story:
          'Loop’s skates face west now. Where is Loop compared with the starting ring?',
        task: 'Aim the lamp from the ring to the finish. Set its reach and direction.',
        hints: [
          'Mark the turn.',
          'Walk back two marks from five.',
          'Aim three metres east.',
        ],
        success:
          'Loop moved west at the end and still finished east of the start.',
        support:
          'The return strip folds back beside the outward strip, and the three unpaired metres are outlined.',
      },
      {},
      { length: 0, bearing: 'north' },
      { length: 3, bearing: 'east' },
    ),
    trail(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The double stripe',
        story: 'Keep the unused strip for tomorrow’s rehearsal.',
        task: 'Cover the entire dance and set aside exactly what remains of the sixteen metres.',
        hints: [
          'Keep both four-metre legs.',
          'Add four, three, four and one.',
          'Cut twelve and reserve four.',
        ],
        success: 'Twelve metres on stage, four on the reel.',
        support:
          'Four loose strips hang above an empty tray with sixteen one-metre slots.',
      },
      {},
      { trail: 0, reserve: 0 },
      { trail: 12, reserve: 4 },
    ),
    beam(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'Behind the scenery',
        story:
          'The skater went round the moon. My lamp can shine straight across it.',
        task: 'Place the displacement arrow from the starting ring to Loop’s final mark.',
        hints: [
          'Compare the start and finish columns.',
          'Cover the two horizontal legs.',
          'Point five metres south.',
        ],
        success: 'Five metres south, even with that detour.',
        support:
          'Tracing paper shows the two rings through the scenery, with their shared column highlighted.',
      },
      {},
      { length: 0, bearing: 'north' },
      { length: 5, bearing: 'south' },
    ),
    design(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The folding wings',
        story:
          'Stretch both wings together. The middle move decides where the dance ends.',
        task: 'Reach the north lamp and use all fourteen metres. Adjust the arm, span and direction.',
        hints: [
          'Set the middle move first.',
          'Keep four metres for north.',
          'Split ten into two five-metre arms.',
        ],
        success: 'The wings changed the distance and kept the finish in place.',
        support:
          'Two equal arm strips move to the sides of a four-metre window.',
      },
      {},
      { arm: 2, span: 2, turn: 'south' },
      { arm: 5, span: 4, turn: 'north' },
    ),
    trail(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'Twin spotlights',
        story:
          'One lamp can catch both finishes. Can one length of strip suit both dances?',
        task: 'Cut one exact strip for each route.',
        hints: [
          'Find the shared seven.',
          'Include two extra lengths of two.',
          'Cut seven for Solo and eleven for Duet.',
        ],
        success: 'Different distances. Both finish seven metres west.',
        support:
          'The two trails straighten out side by side, with their western sections lined up.',
      },
      {},
      { solo: 0, duet: 0 },
      { solo: 7, duet: 11 },
    ),
    beam(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The invisible arrow',
        story: 'The reel is turning. Why can’t I see an arrow?',
        task: 'Set the total strip, displacement length and direction for the full circuit.',
        hints: [
          'Trace all four sides.',
          'Match each move with its opposite.',
          'Keep fourteen for the trail. Set zero and No direction for the beam.',
        ],
        success: 'A full journey can have zero displacement.',
        support:
          'The completed loop sits beside a straightened fourteen-metre strip.',
      },
      {},
      { trail: 0, length: 0, bearing: 'north' },
      { trail: 14, length: 0, bearing: 'none' },
    ),
    design(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Through the silver gate',
        story:
          'Pass the gate on your first glide. Turn once and finish in the light.',
        task: 'Reach or pass the east gate before turning. Use thirteen metres exactly. Finish three metres west of the start.',
        hints: [
          'Save the last three metres for the west side.',
          'Ten metres remain for the trip out and back.',
          'Go five east and eight west.',
        ],
        success: 'Thirteen metres of dancing, three metres west of the start.',
        support:
          'The return glide splits into a retraced section and a final extension, drawn on a second track.',
      },
      {},
      { first: 'west', out: 4, back: 2 },
      { first: 'east', out: 5, back: 8 },
    ),
  ],
  reviews: [
    trail(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Side curtains',
        story: 'Both skaters head for the curtains.',
        task: 'Cut both strips.',
        hints: [
          'Trace Solo first.',
          'Add both sideways legs.',
          'Cut four and ten.',
        ],
        success: 'Six extra metres, same finish.',
        support:
          'The two trails straighten out side by side, with their northward sections lined up.',
      },
      {},
      { solo: 0, duet: 0 },
      { solo: 4, duet: 10 },
    ),
    beam(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'The archway',
        story: 'Our stage has turned.',
        task: 'Aim the lamp after 3 m south, 4 m west and 3 m north.',
        hints: [
          'Compare the endpoints.',
          'Match the vertical moves.',
          'Aim four west.',
        ],
        success: 'The arrow crosses the arch.',
        support:
          'The shared row of the two rings is isolated, with everything else greyed out.',
      },
      {},
      { length: 0, bearing: 'north' },
      { length: 4, bearing: 'west' },
    ),
    design(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Reverse sweep',
        story: 'Swap the sides.',
        task: 'Reach the gate 3 m west before turning. Use 11 m. Finish 3 m east.',
        hints: [
          'Start west.',
          'Save three metres.',
          'Go four west and seven east.',
        ],
        success: 'Eleven travelled, three east.',
        support:
          'The return glide splits into a retraced section and a final extension, drawn on a second track.',
      },
      {},
      { first: 'east', out: 3, back: 4 },
      { first: 'west', out: 4, back: 7 },
    ),
  ],
  bonus: design(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Choose your opening',
      story: 'You choose which way to begin.',
      task: 'Turn once, use ten metres and finish two metres east.',
      hints: [
        'Check the side of the lamp.',
        'Reserve two metres for east.',
        'Try six east, then four west.',
      ],
      success: 'Two openings, one final position.',
      support:
        'Both possible openings are drawn as faint traces that end under the same lamp.',
    },
    {},
    { first: 'west', out: 4, back: 2 },
    { first: 'east', out: 6, back: 4 },
  ),
  misconceptions: {
    'trail-short':
      'Trace the unlit section. Every metre skated needs its own strip.',
    'trail-excess':
      'Check the tail tray. Some strip is left over past the finish.',
    'beam-length':
      'Compare the gaps between the rings. The beam joins the start and the finish directly.',
    'beam-bearing': 'Point from the start towards the finish.',
    'design-gate': 'The first glide must reach the striped gate.',
    'design-total': 'Every metre of the return uses light too.',
    'design-shift': 'Keep the reel length and shift the turn.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Show Director',
    bounceBack: 'Thoughtful Rehearsal',
    secure: 'Master Choreographer',
  },
  collectible: 'choreography card',
  recap: [
    'Count every metre skated: retraced parts of the path count again.',
    'Join the two positions for displacement: one straight arrow from start to finish, with a direction.',
    'When Loop comes home, the displacement is zero and has no direction.',
  ],
  sceneNotes:
    'A dark stage with a one-metre grid and north at the top. Loop is an original round skating robot. Repeated passes run on parallel patterned tracks, the spotlight beam is a directed arrow from the ring, unlit metres stay dotted and the actual finish ring is always drawn beside the predicted lamp.',
  controls: (level) => {
    const data = glowData(level);
    if (data.mode === 'cut') {
      const out: Control[] = data.routes.map((item) =>
        range(item.key, item.label, 0, 16, 1, ' m'),
      );
      if (data.reel !== undefined)
        out.push(range('reserve', 'Reserve', 0, 16, 1, ' m'));
      return out;
    }
    const beamControls = [
      range('length', 'Beam length', 0, 16, 1, ' m'),
      choice('bearing', 'Beam direction', bearingOptions),
    ];
    if (data.mode === 'beam') return beamControls;
    if (data.mode === 'circuit')
      return [range('trail', 'Trail', 0, 16, 1, ' m'), ...beamControls];
    if (data.mode === 'mirror')
      return [
        range('arm', 'Arm', 1, 8, 1, ' m'),
        range('span', 'Span', 1, 8, 1, ' m'),
        choice('turn', 'Middle move', { north: 'North', south: 'South' }),
      ];
    return [
      choice('first', 'First glide', { east: 'East', west: 'West' }),
      range('out', 'First glide length', 1, 8, 1, ' m'),
      range('back', 'Return glide length', 1, 8, 1, ' m'),
    ];
  },
  evaluate: judge,
  describe: (level, setup) => {
    const data = glowData(level);
    if (data.mode === 'cut')
      return data.routes
        .map(
          (item) =>
            `${item.label}: Loop skates ${routeWords(item.moves)}. The strip is set to ${spoken(Number(setup[item.key]))} metres.`,
        )
        .concat(
          data.reel === undefined
            ? []
            : [
                `The reserve is ${spoken(Number(setup.reserve))} metres of a ${spoken(data.reel)} metre reel.`,
              ],
        )
        .join(' ');
    if (data.mode === 'beam' || data.mode === 'circuit') {
      const lamp =
        setup.bearing === 'none'
          ? 'with no direction'
          : `pointing ${String(setup.bearing)}`;
      const strip =
        data.mode === 'circuit'
          ? ` The trail strip is ${spoken(Number(setup.trail))} metres.`
          : '';
      return `Loop skates ${routeWords(data.moves)}.${strip} The spotlight beam is ${spoken(Number(setup.length))} metres long, ${lamp}.`;
    }
    const moves = designMoves(data, setup);
    const end = displacement(moves);
    const target =
      data.mode === 'mirror'
        ? `The lamp is ${offset(data.lamp)}.`
        : `${data.gate ? `The gate is ${offset(data.gate)}. ` : ''}The lamp is ${offset(data.finish)}.`;
    return `${target} A ${spoken(data.strip)} metre strip. Loop’s planned route: ${routeWords(moves)}, ending ${offset(
      {
        dir: end.dir === 'none' ? 'north' : end.dir,
        m: end.m,
      },
    )}.`;
  },
};
