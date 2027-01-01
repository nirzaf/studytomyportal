import { minus } from './words';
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

function satisfies(
  value: number,
  stop: number,
  side: string,
  clip: string,
): boolean {
  if (side === 'low') return clip === 'in' ? value <= stop : value < stop;
  return clip === 'in' ? value >= stop : value > stop;
}

export function pointWet(
  level: Level,
  setup: Setup,
  x: number,
  y: number,
): boolean {
  if (level.mode === 'sign') {
    return satisfies(
      x,
      Number(setup.stop),
      String(setup.side),
      String(setup.clip),
    );
  }
  if (level.mode === 'wall') {
    const v = setup.axis === 'x' ? x : y;
    return satisfies(
      v,
      Number(setup.stop),
      String(setup.side),
      String(setup.clip),
    );
  }
  if (level.mode === 'corner') {
    return (
      satisfies(
        x,
        Number(setup.xStop),
        String(setup.xSide),
        String(setup.xClip),
      ) &&
      satisfies(
        y,
        Number(setup.yStop),
        String(setup.ySide),
        String(setup.yClip),
      )
    );
  }
  // river
  const v = level.goal.fixedAxis === 'y' ? y : x;
  const firstOk = satisfies(
    v,
    Number(setup.stop),
    String(setup.side),
    String(setup.clip),
  );
  const diagOk =
    setup.diagSide === 'above'
      ? setup.diagClip === 'in'
        ? y >= x
        : y > x
      : setup.diagClip === 'in'
        ? y <= x
        : y < x;
  return firstOk && diagOk;
}

export function formatRule(
  variable: string,
  stop: number,
  side: string,
  clip: string,
): string {
  const sym =
    side === 'low' ? (clip === 'in' ? '≤' : '<') : clip === 'in' ? '≥' : '>';
  return `${variable} ${sym} ${minus(stop)}`;
}

const signLevel = levelsFor('threshold', 'sign');
const wallLevel = levelsFor('axis', 'wall');
const cornerLevel = levelsFor('axis', 'corner');
const riverLevel = levelsFor('diagonal', 'river');

const misconceptions: Readonly<Record<string, string>> = {
  'l1-eq':
    'At two, the left side equals five. This sign asks for more than five.',
  'l2-horiz':
    'You can walk up the awning without changing x. Which shutter keeps x fixed?',
  'l2-out': 'At most includes the limit.',
  'l3-right':
    'At four you get minus two. That side would paint a negative reading.',
  'l3-out': 'A reading of zero is allowed.',
  'l4-stop': 'At height zero the expression is two. The origin should get wet.',
  'l4-in': 'On the line the expression becomes zero.',
  'l5-below':
    'At (1, 2) the height is greater than the first coordinate. Which bank contains it?',
  'l5-dry-diag': 'Try (1, 1). Both rules let that step through.',
  'l6-in': 'The readings tie here. The first has to be smaller.',
  'l6-right': 'At zero, minus one is greater than minus five.',
  'l7-x-in': 'At (−2, 0) the first reading is zero.',
  'l7-y-out': 'At (0, 2) the second reading is exactly six. That is allowed.',
  'l8-wet-diag':
    'At (2, 2) the coordinates match. That drop would stain the white stripe.',
  'l8-miss-edge': 'At minus one the bank still belongs to the picture.',
  'r1-left': 'At zero, nine is already less than twelve.',
  'r2-axis': 'This rule follows the height of the drain.',
  'r3-out': 'At (2, 2) both rules hold.',
  'bonus-in': 'The roof must stay dry even at the crossing.',
  'wrong-axis': 'Which coordinate stays fixed along this edge?',
  'wrong-stop': 'Find where the two sides balance.',
  'wrong-side': 'Try a drop on the other side.',
  'wrong-clip': 'Does equality belong here?',
  'wrong-diag-side': 'Compare the height with x at the marked drop.',
};

function checkShutter(
  actual: { stop: number; side: string; clip: string },
  target: { stop: number; side: string; clip: string },
): 'ok' | 'stop' | 'side' | 'clip' {
  if (actual.stop !== target.stop) return 'stop';
  if (actual.side !== target.side) return 'side';
  if (actual.clip !== target.clip) return 'clip';
  return 'ok';
}

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.mode === 'sign') {
    const err = checkShutter(
      {
        stop: Number(setup.stop),
        side: String(setup.side),
        clip: String(setup.clip),
      },
      {
        stop: Number(level.goal.stop),
        side: String(level.goal.side),
        clip: String(level.goal.clip),
      },
    );
    if (err === 'ok') return yes;
    if (level.id === 'rain-graffiti-club-l1' && err === 'clip')
      return no('l1-eq');
    if (level.id === 'rain-graffiti-club-l3') {
      if (err === 'side') return no('l3-right');
      if (err === 'clip') return no('l3-out');
    }
    if (level.id === 'rain-graffiti-club-l6') {
      if (err === 'side') return no('l6-right');
      if (err === 'clip') return no('l6-in');
    }
    if (level.id === 'rain-graffiti-club-r1' && err === 'side')
      return no('r1-left');
    return no(
      err === 'stop'
        ? 'wrong-stop'
        : err === 'side'
          ? 'wrong-side'
          : 'wrong-clip',
    );
  }

  if (level.mode === 'wall') {
    if (setup.axis !== level.goal.axis) {
      if (level.id === 'rain-graffiti-club-l2') return no('l2-horiz');
      if (level.id === 'rain-graffiti-club-r2') return no('r2-axis');
      return no('wrong-axis');
    }
    const err = checkShutter(
      {
        stop: Number(setup.stop),
        side: String(setup.side),
        clip: String(setup.clip),
      },
      {
        stop: Number(level.goal.stop),
        side: String(level.goal.side),
        clip: String(level.goal.clip),
      },
    );
    if (err === 'ok') return yes;
    if (level.id === 'rain-graffiti-club-l2' && err === 'clip')
      return no('l2-out');
    if (level.id === 'rain-graffiti-club-l4') {
      if (err === 'stop' && Number(setup.stop) === 2) return no('l4-stop');
      if (err === 'clip') return no('l4-in');
    }
    return no(
      err === 'stop'
        ? 'wrong-stop'
        : err === 'side'
          ? 'wrong-side'
          : 'wrong-clip',
    );
  }

  if (level.mode === 'corner') {
    const xErr = checkShutter(
      {
        stop: Number(setup.xStop),
        side: String(setup.xSide),
        clip: String(setup.xClip),
      },
      {
        stop: Number(level.goal.xStop),
        side: String(level.goal.xSide),
        clip: String(level.goal.xClip),
      },
    );
    if (xErr !== 'ok') {
      if (xErr === 'clip') return no('l7-x-in');
      return no(xErr === 'stop' ? 'wrong-stop' : 'wrong-side');
    }
    const yErr = checkShutter(
      {
        stop: Number(setup.yStop),
        side: String(setup.ySide),
        clip: String(setup.yClip),
      },
      {
        stop: Number(level.goal.yStop),
        side: String(level.goal.ySide),
        clip: String(level.goal.yClip),
      },
    );
    if (yErr !== 'ok') {
      if (yErr === 'clip') return no('l7-y-out');
      return no(yErr === 'stop' ? 'wrong-stop' : 'wrong-side');
    }
    return yes;
  }

  // river
  const firstErr = checkShutter(
    {
      stop: Number(setup.stop),
      side: String(setup.side),
      clip: String(setup.clip),
    },
    {
      stop: Number(level.goal.stop),
      side: String(level.goal.side),
      clip: String(level.goal.clip),
    },
  );
  if (firstErr !== 'ok') {
    if (level.id === 'rain-graffiti-club-l8' && firstErr === 'clip')
      return no('l8-miss-edge');
    if (level.id === 'rain-graffiti-club-bonus' && firstErr === 'clip')
      return no('bonus-in');
    return no(
      firstErr === 'stop'
        ? 'wrong-stop'
        : firstErr === 'side'
          ? 'wrong-side'
          : 'wrong-clip',
    );
  }

  const wantedDiag = String(level.goal.diagSide);
  if (wantedDiag !== 'either' && setup.diagSide !== wantedDiag) {
    if (level.id === 'rain-graffiti-club-l5') return no('l5-below');
    return no('wrong-diag-side');
  }
  if (setup.diagClip !== level.goal.diagClip) {
    if (level.id === 'rain-graffiti-club-l5') return no('l5-dry-diag');
    if (level.id === 'rain-graffiti-club-l8') return no('l8-wet-diag');
    if (level.id === 'rain-graffiti-club-r3') return no('r3-out');
    return no('wrong-clip');
  }
  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'rain-graffiti-club-l8') {
    return setup.diagSide === 'above'
      ? 'A hot-air balloon lifts its basket with a short hiss. There’s a whole harbour under that basket!'
      : 'A little yellow submarine dives beneath the line with a stream of bubbles. There’s a second harbour under the water!';
  }
  if (level.id === 'rain-graffiti-club-bonus') {
    return setup.diagSide === 'above'
      ? 'The roof has a silver signature: a silver sandbag gleams above the diagonal.'
      : 'The roof has a silver signature: a silver propeller glints below the diagonal.';
  }
  return level.success;
}

function describe(level: Level, setup: Setup): string {
  if (level.mode === 'sign') {
    return `Number line (${String(level.goal.expr)}): shutter at ${formatRule('x', Number(setup.stop), String(setup.side), String(setup.clip))}.`;
  }
  if (level.mode === 'wall') {
    const v = String(setup.axis);
    return `Wall plane (${String(level.goal.expr)}): shutter at ${formatRule(v, Number(setup.stop), String(setup.side), String(setup.clip))}.`;
  }
  if (level.mode === 'corner') {
    const xr = formatRule(
      'x',
      Number(setup.xStop),
      String(setup.xSide),
      String(setup.xClip),
    );
    const yr = formatRule(
      'y',
      Number(setup.yStop),
      String(setup.ySide),
      String(setup.yClip),
    );
    return `Courtyard corner: ${xr} and ${yr}.`;
  }
  const fv = String(level.goal.fixedAxis ?? 'x');
  const r1 = formatRule(
    fv,
    Number(setup.stop),
    String(setup.side),
    String(setup.clip),
  );
  const dSym =
    setup.diagSide === 'above'
      ? setup.diagClip === 'in'
        ? '≥'
        : '>'
      : setup.diagClip === 'in'
        ? '≤'
        : '<';
  return `River wall: ${r1} and y ${dSym} x.`;
}

function sideLabels(isY: boolean): Readonly<Record<string, string>> {
  return isY ? { low: 'Below', high: 'Above' } : { low: 'Left', high: 'Right' };
}

export const rainGraffitiClub: GameDefinition = {
  id: 'rain-graffiti-club',
  title: 'The Rain Graffiti Club',
  genre: 'Coordinate mural & shutter puzzle',
  setting: 'An authorised school art wall under a controllable rain curtain',
  role: 'Rain shutter director',
  guide: {
    name: 'Ariya',
    description:
      'The cheerful founder of the Rain Graffiti Club in a yellow raincoat.',
  },
  intro: [
    'My submarine keeps trying to fly. I think the rain is getting through both shutters.',
    'Practise on the club sign. Then decide which part of the wall the rain can reach.',
  ],
  invitation: 'Unroll the rain curtain',
  mission:
    'Solve linear inequalities, place axis-parallel shutters and intersect half-planes with y = x.',
  testLabel: 'Let it rain',
  skills: [
    {
      id: 'threshold',
      label: 'Solve a linear inequality',
      objective:
        'Find the boundary value, direction and open/closed endpoint on a number line.',
      mechanic: 'Set nozzle stop, spray direction and In/Out edge clip.',
      evidence: 'Two independent rays (L3 and L6).',
    },
    {
      id: 'axis',
      label: 'Paint an axis-parallel region',
      objective:
        'Distinguish vertical (x) and horizontal (y) boundaries and combine two.',
      mechanic: 'Orient shutters, slide stops and pick the wet side and clip.',
      evidence: 'Two independent panels (L4 and L7).',
    },
    {
      id: 'diagonal',
      label: 'Compare two coordinates',
      objective:
        'Intersect an outer shutter with the region above or below y = x.',
      mechanic: 'Layer a fixed axis shutter with a diagonal y = x shutter.',
      evidence: 'Two independent intersections (L5 and L8).',
    },
  ],
  levels: [
    signLevel(
      {
        id: 'rain-graffiti-club-l1',
        stage: 2,
        name: 'A drip on the dot',
        story: 'We’re a drop too generous. Try the dot itself in the rule.',
        task: 'Spray every position where 2x + 1 > 5.',
        hints: [
          'Find the point where both sides are equal.',
          'Try three, then try two.',
          'Set two, spray right and leave the point out.',
        ],
        success: 'The bead on two stayed dry.',
        support: 'Compare the values at 1, 2 and 3 above their ticks.',
      },
      { expr: '2x + 1 > 5', stop: 2, side: 'high', clip: 'out', zoomDot: 2 },
      { stop: 2, side: 'high', clip: 'in' },
      { stop: 2, side: 'high', clip: 'out' },
    ),
    wallLevel(
      {
        id: 'rain-graffiti-club-l2',
        stage: 3,
        name: 'Under the awning',
        story: 'Every bead on this awning has the same first coordinate.',
        task: 'Soak the whole side where x is at most −1, including the awning.',
        hints: [
          'Follow the first coordinate.',
          'Minus two belongs to the wet side.',
          'Use x, minus one, Left, In.',
        ],
        success: 'All along that edge x stays at minus one.',
        support: 'Arrows project both ends of the awning onto x = −1.',
      },
      { expr: 'x ≤ −1', axis: 'x', stop: -1, side: 'low', clip: 'in' },
      { axis: 'y', stop: -1, side: 'low', clip: 'in' },
      { axis: 'x', stop: -1, side: 'low', clip: 'in' },
    ),
    signLevel(
      {
        id: 'rain-graffiti-club-l3',
        stage: 4,
        name: 'The backwards gutter',
        story: 'The further right I go, the smaller the reading gets.',
        task: 'Wet every point where 6 − 2x ≥ 0.',
        hints: [
          'Subtract six from both sides.',
          'Dividing by minus two reverses the comparison.',
          'Set three, Left, In.',
        ],
        success: 'The negative divisor turned the comparison round.',
        support: 'Gutter readings read 2, 0 and −2 above x = 2, 3 and 4.',
      },
      { expr: '6 − 2x ≥ 0', stop: 3, side: 'low', clip: 'in' },
      { stop: 3, side: 'high', clip: 'in' },
      { stop: 3, side: 'low', clip: 'in' },
    ),
    wallLevel(
      {
        id: 'rain-graffiti-club-l4',
        stage: 4,
        name: 'The tide mark',
        story:
          'The tide line is under the origin. Our last mark is up in the clouds.',
        task: 'Raise the harbour from every point where y + 2 > 0.',
        hints: [
          'Find the height that gives zero.',
          'Subtract two, then look above the line.',
          'Choose y, minus two, Above, Out.',
        ],
        success: 'Even a height of minus one works.',
        support: 'Points (−3, −2) and (4, −2) both sit at height −2.',
      },
      { expr: 'y + 2 > 0', axis: 'y', stop: -2, side: 'high', clip: 'out' },
      { axis: 'y', stop: 2, side: 'high', clip: 'out' },
      { axis: 'y', stop: -2, side: 'high', clip: 'out' },
    ),
    riverLevel(
      {
        id: 'rain-graffiti-club-l5',
        stage: 5,
        name: 'A staircase in the rain',
        story:
          'The stone steps can get wet. The column at three must stay dry.',
        task: 'Paint only where x < 3 and y ≥ x.',
        hints: [
          'Cover the columns from three onwards.',
          'In the rest, keep heights at least as large as x.',
          'Use three, Left, Out. Then Above, In.',
        ],
        success: 'The steps belong right up to the other shutter.',
        support: 'Compare the two separate wet sheets and their overlap.',
      },
      {
        fixedAxis: 'x',
        expr: 'x < 3 and y ≥ x',
        stop: 3,
        side: 'low',
        clip: 'out',
        diagSide: 'above',
        diagClip: 'in',
      },
      { stop: 3, side: 'low', clip: 'out', diagSide: 'below', diagClip: 'in' },
      { stop: 3, side: 'low', clip: 'out', diagSide: 'above', diagClip: 'in' },
    ),
    signLevel(
      {
        id: 'rain-graffiti-club-l6',
        stage: 5,
        name: 'The two shopfronts',
        story:
          'The first shop only wants the stretch where its reading is smaller.',
        task: 'Spray the sign where 4x − 1 < 2x − 5.',
        hints: [
          'Take two lots of x from both sides.',
          'Add one to both sides and halve.',
          'Use minus two, Left, Out.',
        ],
        success: 'At minus two both meters read minus nine.',
        support: 'Compare meter readings at −3, −2 and −1.',
      },
      { expr: '4x − 1 < 2x − 5', stop: -2, side: 'low', clip: 'out' },
      { stop: -2, side: 'low', clip: 'in' },
      { stop: -2, side: 'low', clip: 'out' },
    ),
    cornerLevel(
      {
        id: 'rain-graffiti-club-l7',
        stage: 6,
        name: 'Corner of the courtyard',
        story: 'One shutter lets a border in. The other keeps a border out.',
        task: 'Reveal exactly the courtyard where 2x + 4 > 0 and 3y ≤ 6.',
        hints: [
          'Solve each chalk rule on its own.',
          'Keep right of minus two and at or below two.',
          'Set minus two, Right, Out. Then two, Below, In.',
        ],
        success: 'The roof is wet wherever the left edge lets it through.',
        support:
          'The crossing point (−2, 2) stays dry because the x shutter is Out.',
      },
      {
        expr: '2x + 4 > 0 and 3y ≤ 6',
        xStop: -2,
        xSide: 'high',
        xClip: 'out',
        yStop: 2,
        ySide: 'low',
        yClip: 'in',
      },
      {
        xStop: -2,
        xSide: 'high',
        xClip: 'in',
        yStop: 2,
        ySide: 'low',
        yClip: 'out',
      },
      {
        xStop: -2,
        xSide: 'high',
        xClip: 'out',
        yStop: 2,
        ySide: 'low',
        yClip: 'in',
      },
    ),
    riverLevel(
      {
        id: 'rain-graffiti-club-l8',
        stage: 7,
        name: 'One river, two secrets',
        story:
          'I hid a different vehicle on each bank. Choose which one gets to move.',
        task: 'Keep x at least −1. On that part of the wall wet one whole bank of y = x. Keep the white line dry.',
        hints: [
          'Set the outer edge first.',
          'The outer edge admits equality. The river excludes it.',
          'Use minus one, Right, In. Pick Above or Below and set Out.',
        ],
        success:
          'A hot-air balloon lifts its basket with a short hiss. There’s a whole harbour under that basket!',
        support: 'Test (0, 3) above, (2, 2) on the line, and (3, 0) below.',
      },
      {
        fixedAxis: 'x',
        expr: 'x ≥ −1, one bank dry of y = x',
        stop: -1,
        side: 'high',
        clip: 'in',
        diagSide: 'either',
        diagClip: 'out',
      },
      { stop: -1, side: 'high', clip: 'in', diagSide: 'above', diagClip: 'in' },
      {
        stop: -1,
        side: 'high',
        clip: 'in',
        diagSide: 'above',
        diagClip: 'out',
      },
    ),
  ],
  reviews: [
    signLevel(
      {
        id: 'rain-graffiti-club-r1',
        stage: 4,
        name: 'Puddle trail',
        story: 'The numbers drop as we move right.',
        task: 'Spray 9 − 3x < 12.',
        hints: [
          'Subtract nine.',
          'Divide by minus three and reverse.',
          'Use minus one, Right, Out.',
        ],
        success: 'The trail leads right.',
        support: 'Readings at −2, −1 and 0 are 15, 12 and 9.',
      },
      { expr: '9 − 3x < 12', stop: -1, side: 'high', clip: 'out' },
      { stop: -1, side: 'low', clip: 'out' },
      { stop: -1, side: 'high', clip: 'out' },
    ),
    wallLevel(
      {
        id: 'rain-graffiti-club-r2',
        stage: 4,
        name: 'Drain cover',
        story: 'Leave the cover in the wet area.',
        task: 'Wet y ≤ −3.',
        hints: [
          'Follow y.',
          'Include the whole row at minus three.',
          'Set y, minus three, Below, In.',
        ],
        success: 'The drain shows through.',
        support: 'Mark the entire horizontal line y = −3 from edge to edge.',
      },
      { expr: 'y ≤ −3', axis: 'y', stop: -3, side: 'low', clip: 'in' },
      { axis: 'x', stop: -3, side: 'low', clip: 'in' },
      { axis: 'y', stop: -3, side: 'low', clip: 'in' },
    ),
    riverLevel(
      {
        id: 'rain-graffiti-club-r3',
        stage: 4,
        name: 'Footbridge',
        story: 'The bridge sits on the diagonal.',
        task: 'With the x shutter, wet x > 0 and y ≤ x.',
        hints: [
          'Avoid the vertical axis.',
          'Include the bridge on the lower bank.',
          'Use zero, Right, Out. Then Below, In.',
        ],
        success: 'The bridge reaches the bank.',
        support: 'Tag (0, 0) dry and (2, 2) wet separately.',
      },
      {
        fixedAxis: 'x',
        expr: 'x > 0 and y ≤ x',
        stop: 0,
        side: 'high',
        clip: 'out',
        diagSide: 'below',
        diagClip: 'in',
      },
      {
        stop: 0,
        side: 'high',
        clip: 'out',
        diagSide: 'below',
        diagClip: 'out',
      },
      { stop: 0, side: 'high', clip: 'out', diagSide: 'below', diagClip: 'in' },
    ),
  ],
  bonus: riverLevel(
    {
      id: 'rain-graffiti-club-bonus',
      stage: 8,
      name: 'Rooftop twins',
      story: 'Let the stripe turn silver.',
      task: 'Below y = 2, wet either whole bank and include its diagonal edge.',
      hints: [
        'Keep heights below two.',
        'Wet equal coordinates if the first shutter allows them.',
        'Set two, Below, Out. Choose either bank with In.',
      ],
      success:
        'The roof has a silver signature: a silver sandbag gleams above the diagonal.',
      support: '(1, 1) is wet on either bank while (2, 2) stays dry.',
    },
    {
      fixedAxis: 'y',
      expr: 'y < 2, one bank including y = x',
      stop: 2,
      side: 'low',
      clip: 'out',
      diagSide: 'either',
      diagClip: 'in',
    },
    { stop: 2, side: 'low', clip: 'in', diagSide: 'above', diagClip: 'out' },
    { stop: 2, side: 'low', clip: 'out', diagSide: 'above', diagClip: 'in' },
  ),
  misconceptions,
  badges: {
    finish: 'Wall Artist',
    bounceBack: 'Dry and Retry',
    secure: 'Rain Director',
  },
  collectible: 'mural tile',
  recap: [
    'Dividing both sides by a negative number reverses the inequality sign.',
    'A solid edge (In) includes equality; a dashed edge (Out) excludes it.',
    'A drop gets through only when it satisfies every shutter at once.',
  ],
  sceneNotes:
    'Authorised dry concrete wall with subtle rain hatching, solid/dashed shutter boundaries, the white diagonal y = x, and balloon or submarine reveal.',
  controls: (level, setup): readonly Control[] => {
    if (level.mode === 'sign') {
      return [
        range('stop', 'Nozzle stop', -4, 4, 1, ''),
        choice('side', 'Spray side', sideLabels(false)),
        choice('clip', 'Endpoint clip', {
          in: 'In (solid)',
          out: 'Out (dashed)',
        }),
      ];
    }
    if (level.mode === 'wall') {
      const isY = setup.axis === 'y';
      return [
        choice('axis', 'Shutter axis', {
          x: 'x (vertical)',
          y: 'y (horizontal)',
        }),
        range('stop', 'Edge stop', -4, 4, 1, ''),
        choice('side', 'Wet side', sideLabels(isY)),
        choice('clip', 'Edge clip', { in: 'In (solid)', out: 'Out (dashed)' }),
      ];
    }
    if (level.mode === 'corner') {
      return [
        range('xStop', 'x shutter stop', -4, 4, 1, ''),
        choice('xSide', 'x wet side', sideLabels(false)),
        choice('xClip', 'x edge clip', {
          in: 'In (solid)',
          out: 'Out (dashed)',
        }),
        range('yStop', 'y shutter stop', -4, 4, 1, ''),
        choice('ySide', 'y wet side', sideLabels(true)),
        choice('yClip', 'y edge clip', {
          in: 'In (solid)',
          out: 'Out (dashed)',
        }),
      ];
    }
    const isY = level.goal.fixedAxis === 'y';
    return [
      range('stop', `${isY ? 'y' : 'x'} shutter stop`, -4, 4, 1, ''),
      choice('side', `${isY ? 'y' : 'x'} wet side`, sideLabels(isY)),
      choice('clip', `${isY ? 'y' : 'x'} edge clip`, {
        in: 'In (solid)',
        out: 'Out (dashed)',
      }),
      choice('diagSide', 'Diagonal bank (y = x)', {
        above: 'Above',
        below: 'Below',
      }),
      choice('diagClip', 'Diagonal clip', {
        in: 'In (solid)',
        out: 'Out (dashed)',
      }),
    ];
  },
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Find the other vehicle',
    prompt:
      'Keep the x ≥ −1 shutter locked. Switch banks and keep y = x dry to reveal the other vehicle.',
    reflection:
      'What happens to (2, 2) when the rain changes banks? Which rule keeps it dry?',
    lockedKeys: ['stop', 'side', 'clip'],
    isDifferent: (first, second) => first.diagSide !== second.diagSide,
    describeEnding: (_level, setup) =>
      setup.diagSide === 'above'
        ? 'Above bank (x ≥ −1 and y > x): Hot-air balloon revealed. (0, 3) is wet, (2, 2) stays dry.'
        : 'Below bank (x ≥ −1 and y < x): Yellow submarine revealed. (3, 0) is wet, (2, 2) stays dry.',
  },
};
