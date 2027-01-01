import {
  no,
  range,
  validSetup,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export type Point = readonly [number, number];
export type Line = readonly [number, number]; // gradient, y-intercept

const controls = [
  range('m', 'Gradient m', -4, 4),
  range('b', 'Intercept b', -6, 6),
] as const;
const point = (g: Setup, key: string): Point => [
  Number(g[key + 'x']),
  Number(g[key + 'y']),
];
/** "3x", "−x" or "−x/3": a slope of a third is never written as 0.333. */
const slopeTerm = (m: number) => {
  const sign = m < 0 ? '−' : '';
  const size = Math.abs(m);
  if (Number.isInteger(size) || Number.isInteger(size * 2))
    return `${sign}${size === 1 ? '' : size}x`;
  return `${sign}x/${Math.round(1 / size)}`;
};
export const equation = (l: Line) =>
  'y = ' +
  (l[0] === 0
    ? String(l[1]).replace('-', '−')
    : slopeTerm(l[0]) +
      (l[1] === 0 ? '' : l[1] > 0 ? ' + ' + l[1] : ' − ' + -l[1]));
export const appliedLine = (s: Setup): Line => [Number(s.m), Number(s.b)];
export const valueAt = ([m, b]: Line, x: number) => m * x + b;
export const through = (l: Line, p: Point): boolean =>
  Math.abs(valueAt(l, p[0]) - p[1]) < 1e-8;

export const references = (level: Level): readonly Line[] => {
  const g = level.goal;
  if (level.mode === 'junction' || level.mode === 'fork')
    return [
      [Number(g.r1), Number(g.c1)],
      [Number(g.r2), Number(g.c2)],
    ];
  if (level.mode === 'parallel' || level.mode === 'perpendicular')
    return [[Number(g.r1) / Number(g.d1), Number(g.c1)]];
  return [];
};
export function intersection(a: Line, b: Line): Point | undefined {
  if (a[0] === b[0]) return undefined;
  const x = (b[1] - a[1]) / (a[0] - b[0]);
  return [x, valueAt(a, x)];
}
export function targets(level: Level): readonly Point[] {
  const a = point(level.goal, 'a');
  if (level.mode === 'points') return [a, point(level.goal, 'z')];
  if (level.mode === 'junction') {
    const [one, two] = references(level);
    const crossing = intersection(one, two);
    return crossing ? [a, crossing] : [a];
  }
  return [a];
}
/** Model clipping is shared by the measured plan and its 3D table. No line extends out of the map. */
export function clipLine(l: Line, limit = 6): readonly [Point, Point] {
  const [m, b] = l;
  let lo = -limit,
    hi = limit;
  if (m !== 0) {
    const bounds = [(-limit - b) / m, (limit - b) / m].sort((a, b) => a - b);
    lo = Math.max(lo, bounds[0]);
    hi = Math.min(hi, bounds[1]);
  }
  return [
    [lo, valueAt(l, lo)],
    [hi, valueAt(l, hi)],
  ];
}
const goalPoints = (a: Point, z: Point) => ({
  ax: a[0],
  ay: a[1],
  zx: z[0],
  zy: z[1],
});
const goalJunction = (a: Point, r1: Line, r2: Line) => ({
  ax: a[0],
  ay: a[1],
  r1: r1[0],
  c1: r1[1],
  r2: r2[0],
  c2: r2[1],
});
const goalOrientation = (
  a: Point,
  numerator: number,
  denominator: number,
  c1: number,
) => ({ ax: a[0], ay: a[1], r1: numerator, d1: denominator, c1 });
const setting = (m: number, b: number): Setup => ({ m, b });

function make(
  id: string,
  stage: Level['stage'],
  skill: string,
  mode: string,
  name: string,
  story: string,
  task: string,
  goal: Setup,
  start: Setup,
  solution: Setup,
  hints: Level['hints'],
  success: string,
  support: string,
): Level {
  return {
    id: 'meridian-relay-' + id,
    stage,
    skill,
    mode,
    name,
    story,
    task,
    goal,
    start,
    solution,
    hints,
    success,
    support,
  };
}

const levels = [
  make(
    'l1',
    2,
    'equation',
    'points',
    'Beacon calibration',
    'The tide has lifted the first two relay markers. The map still knows their coordinates.',
    'Set the line through A (−2, −3) and B (2, 5).',
    goalPoints([-2, -3], [2, 5]),
    setting(0, 0),
    setting(2, 1),
    [
      'Compare the change in y with the change in x.',
      'The rise is 8 over a run of 4.',
      'Set m = 2 and substitute either point to obtain b = 1.',
    ],
    'The two markers share y = 2x + 1. The first relay is calibrated.',
    'Count eight grid intervals upward and four rightward, then follow the line back to the vertical axis.',
  ),
  make(
    'l2',
    3,
    'junction',
    'junction',
    'The canal crossing',
    'Two old paths cross beneath a footbridge. A new signal must reach the hillside marker from that junction.',
    'Find the crossing of y = x + 1 and y = −x + 5. Set a line through it and A (−1, −3).',
    goalJunction([-1, -3], [1, 1], [-1, 5]),
    setting(0, 0),
    setting(2, -1),
    [
      'Equalise the two expressions for y.',
      'They meet at (2, 3). Find the slope from A to this point.',
      'm = 2 and b = −1.',
    ],
    'Your line passes through (2, 3) and links the hillside relay.',
    'Use the two known lines to locate their common point before constructing your own.',
  ),
  make(
    'l3',
    4,
    'equation',
    'points',
    'The descending street',
    'This street descends towards the harbour; a negative gradient is not a negative length.',
    'Link A (−3, 4) and B (1, −4).',
    goalPoints([-3, 4], [1, -4]),
    setting(2, 0),
    setting(-2, -2),
    [
      'Moving right, does y go up or down?',
      'Rise/run is −8/4.',
      'Use m = −2 and b = −2.',
    ],
    'A negative gradient describes the correct descent.',
    'Keep the order of subtraction consistent in both coordinates.',
  ),
  make(
    'l4',
    4,
    'equation',
    'points',
    'The level quay',
    'The quay edge is level from east to west. Keep its height while adjusting the gradient.',
    'Join A (−2, 2) and B (2, 2).',
    goalPoints([-2, 2], [2, 2]),
    setting(1, 0),
    setting(0, 2),
    [
      'The two y-coordinates match.',
      'A horizontal line has gradient zero.',
      'Set m = 0, b = 2.',
    ],
    'The whole quay lies on y = 2.',
    'Find the line whose height does not change as x changes.',
  ),
  make(
    'l5',
    5,
    'junction',
    'junction',
    'The rooftop echo',
    'A pair of survey records fixes the old rooftop junction. The replacement relay is lower down.',
    'Through the intersection of y = 2x − 3 and y = −x + 3, reach A (0, −5).',
    goalJunction([0, -5], [2, -3], [-1, 3]),
    setting(1, -1),
    setting(3, -5),
    [
      'Find the old junction by equating y.',
      'It is (2, 1); A is the y-intercept.',
      'Set m = 3 and b = −5.',
    ],
    'The new route passes the old crossing without following either old line.',
    'The required y-intercept is the new marker at x = 0. The gradient is the remaining change.',
  ),
  make(
    'l6',
    5,
    'junction',
    'junction',
    'The archive causeway',
    'A lost junction must be recovered from the old map. The archive sits four grid intervals west of it.',
    'Build a line through the intersection of y = x − 4 and y = −2x + 5, and A (−1, 3).',
    goalJunction([-1, 3], [1, -4], [-2, 5]),
    setting(2, 0),
    setting(-1, 2),
    [
      'Solve x − 4 = −2x + 5.',
      'The crossing is (3, −1); moving right four units lowers y by four.',
      'Set m = −1, b = 2.',
    ],
    'The archive can hear the relay from the calculated junction.',
    'Substitute your candidate equation into both required points to check your result.',
  ),
  make(
    'l7',
    6,
    'orientation',
    'perpendicular',
    'The perpendicular pier',
    'This pier must meet the old channel at a right angle. A shallow channel needs a steep cross-route.',
    'Pass through A (2, 1) and be perpendicular to y = x/2 + 1.',
    goalOrientation([2, 1], 1, 2, 1),
    setting(2, 1),
    setting(-2, 5),
    [
      'For non-vertical, non-horizontal perpendicular lines, the gradients multiply to −1.',
      'The channel gradient is 1/2, so the new gradient is −2.',
      'Use b = 1 − (−2 × 2) = 5.',
    ],
    'The product of the gradients is −1, and the marker is on the route.',
    'Compare a rise of 1 over 2 with a fall of 2 over 1: the directions form a right angle.',
  ),
  make(
    'l8',
    7,
    'orientation',
    'fork',
    'Two safe corridors',
    'The council offers two corridor directions. Either works if the festival relay passes the tower.',
    'Pass through A (1, 1), parallel to either the amber corridor y = 2x + 3 or the violet corridor y = −x − 2.',
    goalJunction([1, 1], [2, 3], [-1, -2]),
    setting(0, 0),
    setting(2, -1),
    [
      'Parallel lines keep the same gradient.',
      'Choose m = 2 or m = −1, then substitute the tower coordinates.',
      'Try (m, b) = (2, −1) or (−1, 2).',
    ],
    'A safe corridor connects the festival tower.',
    'Each direction has one intercept that passes through the tower. Explore both after the mission.',
  ),
] as const;
const reviews = [
  make(
    'r-equation',
    4,
    'equation',
    'points',
    'A fresh pair of markers',
    'The survey team has placed two new markers.',
    'Link A (−2, 1) and B (2, −3).',
    goalPoints([-2, 1], [2, -3]),
    setting(1, 0),
    setting(-1, -1),
    ['Use signed changes.', '−4 divided by 4 is −1.', 'Use m = −1, b = −1.'],
    'This pair also fits your line.',
    'Check both points by substitution.',
  ),
  make(
    'r-junction',
    4,
    'junction',
    'junction',
    'The second crossing',
    'The survey map gives two lines, not the crossing itself.',
    'Join A (0, 2) to the crossing of y = 2x and y = 4.',
    goalJunction([0, 2], [2, 0], [0, 4]),
    setting(0, 0),
    setting(1, 2),
    ['Solve 2x = 4.', 'The crossing is (2, 4).', 'Use m = 1, b = 2.'],
    'The marker and crossing both fit.',
    'Read b directly from A, since x = 0 there.',
  ),
  make(
    'r-orientation',
    4,
    'orientation',
    'parallel',
    'A companion route',
    'A second route must run in the same direction but through a new marker.',
    'Pass through A (1, 1), parallel to y = 3x − 4.',
    goalOrientation([1, 1], 3, 1, -4),
    setting(0, 1),
    setting(3, -2),
    [
      'Parallel gradients are equal.',
      'Use m = 3 and substitute A.',
      'Set b = −2.',
    ],
    'The routes share a direction without coinciding.',
    'Slide the reference line rather than rotating it.',
  ),
] as const;
const bonus = make(
  'bonus',
  8,
  'orientation',
  'perpendicular',
  'The star compass',
  'A telescope restoration needs one last right-angle route.',
  'Pass through A (−1, −1), perpendicular to y = −x/3 + 2.',
  goalOrientation([-1, -1], -1, 3, 2),
  setting(-1, 0),
  setting(3, 2),
  ['Find the negative reciprocal.', 'm = 3. Substitute A.', 'Set b = 2.'],
  'The star compass is aligned.',
  'Multiply the two gradients to check the right angle.',
);
const design = make(
  'design',
  8,
  'orientation',
  'fork',
  'Design the night route',
  'Plan a new direction around the harbour and compare your ideas.',
  'Create either direction through A (−1, 1), parallel to y = 2x − 2 or y = −x + 3. Explain why both routes are valid.',
  goalJunction([-1, 1], [2, -2], [-1, 3]),
  setting(0, 0),
  setting(2, 3),
  [
    'Pick either corridor.',
    'Keep its gradient; shift the line through A.',
    'Try (2, 3) or (−1, 0).',
  ],
  'Your design keeps the chosen direction and reaches the marker.',
  'Use the equation to explain your design rather than just matching the picture.',
);

export const meridianRelay: GameDefinition = {
  id: 'meridian-relay',
  title: 'Meridian Relay',
  genre: 'Cartographic engineering and mathematical investigation',
  setting: 'A luminous coastal city, surveyed from a rooftop map table.',
  role: 'Relay route designer',
  guide: {
    name: 'Mira',
    description:
      'A mapmaker who uses the grid to test every claim about the city.',
  },
  intro: [
    'The festival starts after sunset, but the relay map needs your help.',
    'Each route is a mathematical line. Set its direction and height, locate junctions and compare the two corridors.',
  ],
  invitation: 'Can you make the city’s map and its equations agree?',
  mission:
    'Restore eight relay routes using Cartesian straight-line equations.',
  testLabel: 'Test the route',
  skills: [
    {
      id: 'equation',
      label: 'Straight-line equation',
      objective:
        'Derive y = mx + b for a non-vertical line through two points.',
      mechanic: 'Adjust gradient and y-intercept to join marked points.',
      evidence: 'Two independent equations pass both coordinate checks.',
    },
    {
      id: 'junction',
      label: 'Intersection',
      objective:
        'Construct a line through the intersection of non-parallel lines and a new point.',
      mechanic: 'Calculate the crossing and align a new route.',
      evidence: 'Two different junctions are solved without support.',
    },
    {
      id: 'orientation',
      label: 'Parallel and perpendicular',
      objective:
        'Use gradient relationships to construct non-vertical parallel and perpendicular lines.',
      mechanic: 'Choose a direction and shift it through a marker.',
      evidence:
        'Independently complete a perpendicular route and one of two parallel corridors.',
    },
  ],
  levels,
  reviews,
  bonus,
  design,
  contact: () => [580, 0.18, 0.05, 2],
  misconceptions: {
    gradient:
      'Your line does not have the required direction. Compare signed rise and run, or check the gradient relationship.',
    intercept:
      'The direction is right, but the line misses a required point. Substitute its coordinates into y = mx + b to find b.',
  },
  badges: {
    finish: 'Relay restored',
    bounceBack: 'Map detective',
    secure: 'Master surveyor',
  },
  collectible: 'Brass coordinate compass',
  recap: [
    'Gradient measures signed change in y divided by change in x.',
    'Find a crossing by making the two line equations equal, then use that point to construct a new line.',
    'Parallel lines have equal gradients; non-vertical perpendicular lines with nonzero gradients have product −1.',
  ],
  sceneViewBox: '40 0 440 450',
  sceneNotes:
    'Top-down sunset survey board with precisely scaled numbered axes, amber and violet fixed routes, an animated turquoise relay line and distinct marked coordinates. Optional 3D map follows the same clipped line geometry; accessible sliders always work without WebGL or sound.',
  controls: () => controls,
  evaluate(level, setup) {
    if (!validSetup(controls, setup)) return no('gradient');
    const l = appliedLine(setup),
      p = targets(level),
      ref = references(level);
    if (level.mode === 'parallel' && l[0] !== ref[0][0]) return no('gradient');
    if (level.mode === 'perpendicular' && Math.abs(l[0] * ref[0][0] + 1) > 1e-8)
      return no('gradient');
    if (level.mode === 'fork' && !ref.some((r) => r[0] === l[0]))
      return no('gradient');
    if (p.length === 2 && l[0] * (p[1][0] - p[0][0]) !== p[1][1] - p[0][1])
      return no('gradient');
    return p.every((pt) => through(l, pt)) ? yes : no('intercept');
  },
  describe(level, setup) {
    const l = appliedLine(setup);
    return (
      'Selected line ' +
      equation(l) +
      '. Required points: ' +
      (level.mode === 'junction' ? [targets(level)[0]] : targets(level))
        .map(([x, y]) => '(' + x + ', ' + y + ')')
        .join(' and ') +
      (level.mode === 'junction' ? ' plus the calculated intersection' : '') +
      '. Reference lines: ' +
      (references(level).map(equation).join('; ') || 'none') +
      '.'
    );
  },
  successFor(level, setup) {
    return level.mode === 'fork' && level.stage === 7
      ? Number(setup.m) === 2
        ? 'The amber hillside corridor is connected.'
        : 'The violet harbour corridor is connected.'
      : level.success;
  },
  compareEndings: {
    buttonLabel: 'Compare corridors',
    prompt:
      'Plan the other corridor through the same tower without changing your recorded mission score.',
    reflection:
      'Both lines pass through the same point, but their different gradients give different directions.',
    sameEnding:
      'That is the corridor you already restored. Choose the other direction.',
    isDifferent: (one, two) => one.m !== two.m,
    describeEnding: (_level, setup) =>
      (Number(setup.m) === 2 ? 'Amber hillside: ' : 'Violet harbour: ') +
      equation(appliedLine(setup)),
  },
};
