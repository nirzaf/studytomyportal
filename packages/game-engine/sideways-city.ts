import { minus } from './words';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';
const stages: readonly Level[] = [
  {
    id: 'sideways-city-l1',
    stage: 2,
    skill: 'offset',
    mode: 'survey',
    name: 'First span',
    story:
      'The survey arm begins on the red cross. The city origin is two steps east and one step down.',
    task: 'Reach the bell from the cross. Fit the shortest straight cable that reaches exactly.',
    goal: { x: -2, y: 1, tx: 1, ty: 5 },
    start: { x: 1, y: 5, cable: '25' },
    solution: { x: 3, y: 4, cable: '25' },
    hints: [
      'Subtract the start coordinates.',
      'The two changes are three and four.',
      'Use 3, 4 and the five-tile cable.',
    ],
    success: 'Three east, four north, five straight across.',
    support:
      'Join the two guides into a right triangle. The cable crosses it diagonally.',
  },
  {
    id: 'sideways-city-l2',
    stage: 3,
    skill: 'steady',
    mode: 'drift',
    name: 'The quiet centre',
    story:
      'The council wants the bell still while the streets pass beneath it.',
    task: 'Counter one period of street motion. Keep the bell at the origin.',
    goal: {
      x: 0,
      y: 0,
      dx: 2,
      dy: -1,
      ux: 1,
      uy: 0,
      vx: 0,
      vy: 1,
      tx: 0,
      ty: 0,
    },
    start: { a: 2, b: -1 },
    solution: { a: -2, b: 1 },
    hints: [
      'Look for the opposite of D.',
      'Move two west and one north relative to the street.',
      'Set U to −2 and V to 1.',
    ],
    success: 'Movement below, no movement against the skyline.',
    support: 'Pair each drift arrow with its opposite, tip to tail.',
  },
  {
    id: 'sideways-city-l3',
    stage: 4,
    skill: 'offset',
    mode: 'survey',
    name: 'The west stair',
    story:
      'The old cable still fits if I walk the route backwards. The arm doesn’t.',
    task: 'Send the arm to the stair and fit the exact cable.',
    goal: { x: 4, y: -3, tx: 1, ty: -1 },
    start: { x: 3, y: -2, cable: '13' },
    solution: { x: -3, y: 2, cable: '13' },
    hints: [
      'The x-coordinate must decrease.',
      'Go three west, two north. Add nine and four.',
      'Choose −3, 2 and √13.',
    ],
    success:
      'The square root kept the length. The signs chose the destination.',
    support:
      'Walk the arrow backwards. The distance stays fixed but both signs reverse.',
  },
  {
    id: 'sideways-city-l4',
    stage: 4,
    skill: 'steady',
    mode: 'drift',
    name: 'Cross-grain',
    story:
      'Each wheel changes both coordinates. One goes uphill and the other downhill.',
    task: 'Keep the bell at (2, 2) after one period.',
    goal: {
      x: 2,
      y: 2,
      dx: -3,
      dy: 1,
      ux: 1,
      uy: 1,
      vx: 1,
      vy: -1,
      tx: 2,
      ty: 2,
    },
    start: { a: 3, b: -1 },
    solution: { a: 1, b: 2 },
    hints: [
      'Write the correction as aU + bV.',
      'Use a + b = 3 and a − b = −1.',
      'Turn U once and V twice.',
    ],
    success: 'Three east. One south. The square moved out from under us again.',
    support:
      'Read the diagonal wheels as two sums. East uses a + b. North uses a − b.',
  },
  {
    id: 'sideways-city-l5',
    stage: 5,
    skill: 'via',
    mode: 'junction',
    name: 'The locked arcade',
    story:
      'The final position looks right. The intermediate stop has its shutters down.',
    task: 'Reach the goal in two legs. Choose a permitted first stop and mark it.',
    goal: {
      x: 0,
      y: 0,
      ux: 2,
      uy: 1,
      vx: 1,
      vy: -1,
      tx: 4,
      ty: -1,
      A: '2,1',
      B: '2,-2',
      C: '1,-1',
      D: '4,2',
      closed: 'B',
    },
    start: { a: 1, b: 2, order: 'V', card: 'B' },
    solution: { a: 1, b: 2, order: 'U', card: 'A' },
    hints: [
      'Find the two scaled arrows.',
      'One U plus two V reaches the goal.',
      'Set 1, 2, U first and A.',
    ],
    success: 'One swap kept the destination and changed the visit.',
    support:
      'Two routes have the same end. Check which first leg avoids the shutter.',
  },
  {
    id: 'sideways-city-l6',
    stage: 5,
    skill: 'offset',
    mode: 'survey',
    name: 'Half a route',
    story:
      'The surveyor folded the map in half. This little cross marks the halfway point.',
    task: 'Reconstruct the complete displacement and cable from the midpoint.',
    goal: { x: -2, y: -1, mx: 0.5, my: -3 },
    start: { x: 3, y: -2, cable: '13' },
    solution: { x: 5, y: -4, cable: '41' },
    hints: [
      'Subtract the start from the midpoint.',
      'Double 2.5 east and 2 south.',
      'Use 5, −4 and √41.',
    ],
    success: 'Two identical half moves end at the hidden pin.',
    support:
      'Copy the exact half arrow, starting at the fold. The two halves must match.',
  },
  {
    id: 'sideways-city-l7',
    stage: 6,
    skill: 'steady',
    mode: 'drift',
    name: 'The double slide',
    story:
      'I can see the brass landing. We must let both floor panels pass first.',
    task: 'Reach (4, 2) after two drifts and one combined correction.',
    goal: {
      x: -3,
      y: -2,
      dx: 1,
      dy: 2,
      t: 2,
      ux: 2,
      uy: 1,
      vx: -1,
      vy: 2,
      tx: 4,
      ty: 2,
    },
    start: { a: 2, b: 1 },
    solution: { a: 2, b: -1 },
    hints: [
      'First subtract twice D.',
      'Solve 2a − b = 5 and a + 2b = 0.',
      'Use U twice and V once in reverse.',
    ],
    success: 'Our rollers travelled due east together.',
    support:
      'After both drifts you are at (−1, 2). Solve 2a − b = 5 and a + 2b = 0.',
  },
  {
    id: 'sideways-city-l8',
    stage: 7,
    skill: 'via',
    mode: 'junction',
    name: 'The face of the bell',
    story:
      'The last street turns the bell towards the crowd. Which face shall we show them?',
    task: 'Reach the square. Choose the street order and mark the place where the first leg ends.',
    goal: {
      x: 0,
      y: 0,
      ux: 2,
      uy: 1,
      vx: -1,
      vy: 2,
      tx: 2,
      ty: 6,
      A: '4,2',
      B: '-2,4',
      C: '2,1',
      D: '-1,2',
    },
    start: { a: 2, b: 2, order: 'U', card: 'B' },
    solution: { a: 2, b: 2, order: 'U', card: 'A' },
    hints: [
      'Solve both endpoint equations together.',
      'Double both arrows. Choose which goes first.',
      'Use 2 and 2 with U then A, or with V then B.',
    ],
    success: 'The market has its emblem.',
    support:
      'Compare the first two arrows leaving the origin. Which stop is at the end of yours?',
  },
  {
    id: 'sideways-city-r1',
    stage: 4,
    skill: 'offset',
    mode: 'survey',
    name: 'Below the arch',
    story: 'Take the short diagonal down.',
    task: 'Go from (2, 2) to (1, −1) and fit a cable.',
    goal: { x: 2, y: 2, tx: 1, ty: -1 },
    start: { x: 1, y: 3, cable: '10' },
    solution: { x: -1, y: -3, cable: '10' },
    hints: [
      'End minus start.',
      'Subtract two from each final coordinate.',
      'Use −1, −3 and √10.',
    ],
    success: 'There’s the arch.',
    support: 'Look for a right triangle one tile wide and three tiles high.',
  },
  {
    id: 'sideways-city-r2',
    stage: 4,
    skill: 'steady',
    mode: 'drift',
    name: 'A moving seat',
    story: 'Aim west of the origin.',
    task: 'Start at O. D = (2, 3), U = (1, 2), V = (−2, 1). Reach (−2, 0) after one drift.',
    goal: {
      x: 0,
      y: 0,
      dx: 2,
      dy: 3,
      ux: 1,
      uy: 2,
      vx: -2,
      vy: 1,
      tx: -2,
      ty: 0,
    },
    start: { a: -1, b: 1 },
    solution: { a: -2, b: 1 },
    hints: [
      'Seek correction (−4, −3).',
      'Try adding V to a negative multiple of U.',
      'Use −2, 1.',
    ],
    success: 'Exactly west.',
    support: 'Add the contributions (−2, −4) and (−2, 1).',
  },
  {
    id: 'sideways-city-r3',
    stage: 4,
    skill: 'via',
    mode: 'junction',
    name: 'The closed lane',
    story: 'Use the open corner.',
    task: 'Start (−1, −2), finish (−1, 2). U = (1, 2), V = (2, 0). A (1, 2) is closed. B (−3, −2), C (−2, −2) and D (0, 0) are open.',
    goal: {
      x: -1,
      y: -2,
      ux: 1,
      uy: 2,
      vx: 2,
      vy: 0,
      tx: -1,
      ty: 2,
      A: '1,2',
      B: '-3,-2',
      C: '-2,-2',
      D: '0,0',
      closed: 'A',
    },
    start: { a: 2, b: -1, order: 'U', card: 'A' },
    solution: { a: 2, b: -1, order: 'V', card: 'B' },
    hints: [
      'Double U to rise four.',
      'Cancel its eastward move using reversed V.',
      'Set 2, −1, V first and B.',
    ],
    success: 'The open corner worked.',
    support: 'Lay the reversed arrow at the actual start, not at the origin.',
  },
  {
    id: 'sideways-city-bonus',
    stage: 8,
    skill: 'via',
    mode: 'junction',
    name: 'Last street home',
    story: 'Two districts want to wave us home.',
    task: 'Start at O and reach (0, 3). U = (1, −1), V = (2, 1). Choose A (−2, 2), B (2, 1), C (1, −1) or D (−2, −1).',
    goal: {
      x: 0,
      y: 0,
      ux: 1,
      uy: -1,
      vx: 2,
      vy: 1,
      tx: 0,
      ty: 3,
      A: '-2,2',
      B: '2,1',
      C: '1,-1',
      D: '-2,-1',
    },
    start: { a: 2, b: 1, order: 'U', card: 'C' },
    solution: { a: -2, b: 1, order: 'U', card: 'A' },
    hints: [
      'Aim for zero horizontal motion.',
      'One V supplies two east and one north.',
      'Use −2, 1 with U then A or V then B.',
    ],
    success: 'We’re home.',
    support:
      'Two west and two east cancel. Compare the remaining northward parts.',
  },
];
const skills = [
  {
    id: 'offset',
    label: 'Find a vector between two points',
    objective:
      'The displacement is destination minus start. Its modulus is independent of direction.',
    mechanic:
      'Extend a two-axis arm from a moving map pin. Choose the unstretched cable length.',
    evidence:
      'The arrow ends at the specified point and the cable length equals the straight-line distance.',
  },
  {
    id: 'steady',
    label: 'Combine signed multiples',
    objective:
      'A negative scalar reverses its vector. Horizontal and vertical contributions sum separately.',
    mechanic: 'Drive two sets of rollers while the supporting street moves.',
    evidence:
      'The bell reaches the required fixed-grid position under the combined motion.',
  },
  {
    id: 'via',
    label: 'Separate path from displacement',
    objective:
      'Addition gives the same resultant in either order. Intermediate positions may differ.',
    mechanic:
      'Order two street movements, scale them and nominate the intervening stop.',
    evidence:
      'Both the final position and the recorded first stop agree with the route, including any closure.',
  },
];
export type Point = readonly [number, number];
export const address = ([x, y]: Point) => '(' + x + ', ' + y + ')';
export const cables = {
  '0': '0',
  '2': '√2',
  '5': '√5',
  '10': '√10',
  '13': '√13',
  '25': '5',
  '41': '√41',
};
export const stops = ['A', 'B', 'C', 'D'];
export const add = ([x, y]: Point, [u, v]: Point, k = 1): Point => [
  x + k * u,
  y + k * v,
];
const equal = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
export function cardAt(g: Setup, key: string): Point {
  const [x, y] = String(g[key]).split(',').map(Number);
  return [x, y];
}

/** The axes stay fixed. A drift runs t times and the two rollers act together once. */
export function route(level: Level, s: Setup) {
  const g = level.goal;
  const origin: Point = [+g.x, +g.y];
  const u: Point = [+g.ux || 0, +g.uy || 0],
    v: Point = [+g.vx || 0, +g.vy || 0];
  const drift: Point = [+g.dx || 0, +g.dy || 0];
  const survey = level.mode === 'survey',
    sliding = level.mode === 'drift';
  const cornerU = add(origin, u, +s.a || 0),
    cornerV = add(origin, v, +s.b || 0);
  const corner = sliding
    ? add(origin, drift, +(g.t ?? 1))
    : s.order === 'V'
      ? cornerV
      : cornerU;
  const end = survey
    ? add(origin, [+s.x, +s.y])
    : add(add(sliding ? corner : origin, u, +s.a), v, +s.b);
  const middle: Point | null = g.mx !== undefined ? [+g.mx, +g.my] : null;
  const goal: Point = middle
    ? [2 * middle[0] - origin[0], 2 * middle[1] - origin[1]]
    : level.mode === 'plaza'
      ? end
      : [+g.tx, +g.ty];
  return {
    origin,
    u,
    v,
    drift,
    survey,
    sliding,
    cornerU,
    cornerV,
    corner,
    end,
    middle,
    goal,
  };
}
const stamps = [
  'Cross',
  'Centre',
  'Stair',
  'Diamond',
  'Arcade',
  'Fold',
  'Brass',
  'Square',
  'Arch',
  'Seat',
  'Lane',
  'Home',
];
export const routeStamp = (level: Level) =>
  stamps[stages.indexOf(level)] ?? 'Plaza';
export const sidewaysCity: GameDefinition = {
  id: 'sideways-city',
  title: 'The Sideways City',
  genre: 'Spatial strategy',
  setting: 'A hillside city with a parade on sliding streets.',
  role: 'Route designer',
  guide: {
    name: 'Suren',
    description: 'City surveyor with a rolled map and a brass sight.',
  },
  intro: [
    'Look at the paving. Now look at the bell. Which one would you call still?',
  ],
  invitation: 'Open the survey map',
  mission:
    'Use the fixed grid to plan each move. Bring the bell to the crossing and discover the picture on its far side.',
  testLabel: 'Move the streets',
  skills,
  levels: stages.slice(0, 8),
  reviews: stages.slice(8, 11),
  bonus: stages[11],
  design: {
    id: 'sideways-city-design',
    stage: 7,
    skill: 'via',
    name: 'Invent a moving plaza',
    mode: 'plaza',
    story: 'Make two distinct paths from the fountain to one destination.',
    task: 'Choose a non-zero setting for each wheel. Place a pin at each first stop, once with U first and once with V first.',
    start: { a: 0, b: 0, ux: 0, uy: 0, vx: 0, vy: 0 },
    goal: { x: 0, y: 0, ux: 2, uy: 1, vx: -1, vy: 2 },
    solution: { a: 1, b: -1, ux: 2, uy: 1, vx: 1, vy: -2 },
    hints: [
      'Use two non-zero legs.',
      'Multiply each arrow separately.',
      'Put its pin at its tip.',
    ],
    support: 'Track each first move separately.',
    success:
      'Two routes frame one plaza. The diagonal shows the shared displacement.',
  },
  designMisconceptions: {
    zero: 'The two paths have collapsed into one. Give both wheels a non-zero setting.',
    pinU: 'Follow the scaled U arrow from the fountain and reset its pin.',
    pinV: 'Follow the scaled V arrow from the fountain and reset its pin.',
  },
  misconceptions: {
    x: 'Which coordinate did the arm start at? Subtract its east coordinate from the target’s.',
    y: 'Which coordinate did the arm start at? Subtract its north coordinate from the target’s.',
    length: 'Square the components, add and take the square root.',
    drift:
      'Take the street’s movement out of the required journey before setting the rollers.',
    end: 'Check the total of the two full arrows.',
    closed: 'This stop is closed. Try the other street first.',
    card: 'Follow the first scaled arrow from the real start.',
  },
  feedback(level, setup, key) {
    const { end, goal } = route(level, setup);
    if (Object.keys(level.start).every((k) => level.start[k] === setup[k]))
      return (
        [
          'You used the bell’s address as a move. Where did your arm start?',
          'Both rollers are helping the drift. Reverse the correction.',
          'That goes from the stair back to the arm.',
          'Those are the components you need. The wheels are pointing in different directions now.',
          'Do the same two moves in the other order.',
          'Keep the half tile until you double the whole displacement.',
          'Both rollers added northward motion. The drift already supplied all four northward tiles.',
          'The destination works. Your card belongs to the other first move.',
          'Both coordinates must fall.',
          'One more reversed U would remove the remaining height.',
          'The first step must go west.',
          'The eastward parts must cancel.',
        ][stages.indexOf(level)] ??
        this.designMisconceptions?.[key] ??
        this.misconceptions[key]
      );
    if (level.goal.mx !== undefined && key === 'x' && [4, 6].includes(+setup.x))
      return 'Keep the half tile until you double the whole displacement.';
    if (key === 'drift') {
      const axis = end[0] === goal[0] ? 1 : 0;
      return (
        'Remaining ' +
        (axis ? 'north' : 'east') +
        ' component: ' +
        (goal[axis] - end[axis]) +
        '. ' +
        this.misconceptions[key]
      );
    }
    return this.designMisconceptions?.[key] ?? this.misconceptions[key];
  },
  badges: {
    finish: 'Parade Planner',
    bounceBack: 'New Bearings',
    secure: 'City Surveyor',
  },
  collectible: 'route stamp',
  recap: [
    'Subtract the start from the destination.',
    'A negative multiplier reverses an arrow.',
    'Swapping the legs changes the stop but keeps the sum.',
  ],
  sceneNotes:
    'A fixed ivory survey grid over moving ochre tiles. Trace the bell’s route and inspect the intermediate stop.',
  controls(level) {
    const g = level.goal;
    if (level.mode === 'survey')
      return [
        range('x', 'East component x', -6, 6),
        range('y', 'North component y', -6, 6),
        choice('cable', 'Cable length in tiles', cables),
      ];
    const limit = level.mode === 'plaza' ? 2 : 3;
    const wheels = [
      range('a', minus('Roller U (' + g.ux + ', ' + g.uy + ')'), -limit, limit),
      range('b', minus('Roller V (' + g.vx + ', ' + g.vy + ')'), -limit, limit),
    ];
    if (level.mode === 'drift') return wheels;
    if (level.mode === 'plaza')
      return [
        ...wheels,
        ...['U', 'V'].flatMap((letter) =>
          ['x', 'y'].map((axis) =>
            range(
              letter.toLowerCase() + axis,
              letter + ' first · ' + axis,
              -6,
              6,
            ),
          ),
        ),
      ];
    return [
      ...wheels,
      choice('order', 'Street order', { U: 'U first', V: 'V first' }),
      choice(
        'card',
        'First stop',
        Object.fromEntries(
          stops.map((k) => [
            k,
            k +
              ' ' +
              minus(address(cardAt(g, k))) +
              (g.closed === k ? ' · closed' : ''),
          ]),
        ),
      ),
    ];
  },
  evaluate(level, s) {
    const p = route(level, s);
    if (p.survey) {
      if (p.end[0] !== p.goal[0]) return no('x');
      if (p.end[1] !== p.goal[1]) return no('y');
      return (+s.x) ** 2 + (+s.y) ** 2 === +s.cable ? yes : no('length');
    }
    if (p.sliding) return equal(p.goal, p.end) ? yes : no('drift');
    if (level.mode === 'plaza') {
      if (!s.a || !s.b) return no('zero');
      if (!equal(p.cornerU, [+s.ux, +s.uy])) return no('pinU');
      return equal(p.cornerV, [+s.vx, +s.vy]) ? yes : no('pinV');
    }
    if (!equal(p.end, p.goal)) return no('end');
    if (
      level.goal.closed &&
      equal(p.corner, cardAt(level.goal, String(level.goal.closed)))
    )
      return no('closed');
    return equal(p.corner, cardAt(level.goal, String(s.card)))
      ? yes
      : no('card');
  },
  describe(level, s) {
    const p = route(level, s);
    const target = p.middle
      ? 'Midpoint ' + address(p.middle)
      : level.mode === 'plaza'
        ? 'Fountain'
        : 'Goal ' + address(p.goal);
    const start = 'Start ' + address(p.origin) + '. ' + target + '. ';
    if (p.survey)
      return (
        start +
        'East ' +
        s.x +
        ', north ' +
        s.y +
        '. Cable ' +
        cables[s.cable as keyof typeof cables] +
        ' tiles.'
      );
    const wheels =
      'U ' +
      address(p.u) +
      ' × ' +
      s.a +
      ', V ' +
      address(p.v) +
      ' × ' +
      s.b +
      '. ';
    if (p.sliding)
      return (
        start +
        'Drift ' +
        address(p.drift) +
        ' × ' +
        (level.goal.t ?? 1) +
        '. ' +
        wheels
      );
    if (level.mode === 'plaza')
      return (
        start +
        wheels +
        'Pins ' +
        address([+s.ux, +s.uy]) +
        ' and ' +
        address([+s.vx, +s.vy]) +
        '.'
      );
    return (
      start +
      wheels +
      s.order +
      ' first. Stop card ' +
      s.card +
      ' ' +
      address(cardAt(level.goal, String(s.card))) +
      '.' +
      (level.goal.closed ? ' Closed: ' + level.goal.closed + '.' : '')
    );
  },
  successLine(level, s) {
    return level.stage === 7 && level.mode === 'junction' && s.order === 'V'
      ? 'The weavers found their mark.'
      : level.success;
  },
  compareEndings: {
    buttonLabel: 'Turn the bell round',
    predictionInvite:
      'Before swapping the legs, predict which intermediate corner the bell will visit first.',
    prompt:
      'Keep both wheels at two. Change the street order and mark the other first stop.',
    reflection:
      'Why does the bell reach the same crossing after visiting a different corner?',
    lockedKeys: ['a', 'b'],
    initialSetup: (first) => ({ ...first }),
    isDifferent: (a, b) => a.order !== b.order,
    describeEnding: (level, s) =>
      (s.order === 'U'
        ? 'Cinnamon branch · market'
        : 'Woven sail · textile quarter') +
      ' via ' +
      address(route(level, s).corner) +
      ' to (2, 6).',
  },
};
