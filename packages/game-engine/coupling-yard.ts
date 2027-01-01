import {
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

export function signed(n: number) {
  return (n > 0 ? '+' : n < 0 ? '−' : '') + Number(Math.abs(n).toFixed(2));
}

/** The net force acts for t seconds only. Coasting starts at the switch-off position. */
export function pulseAt(
  m: number,
  u: number,
  F: number,
  t: number,
  elapsed: number,
) {
  const s = Math.min(t, elapsed);
  const v = u + (F * s) / m;
  return {
    v,
    x: u * s + (F * s * s) / (2 * m) + v * (elapsed - s),
    p: m * u + F * s,
  };
}

/** Positions are those of the mating faces. Both share the same trajectory after contact. */
export function convoy({ goal: g }: Level, s: Setup) {
  const M = Number(g.M),
    N = Number(g.N),
    a = Number(s.a),
    b = Number(s.b);
  const east = M * a,
    west = -N * b,
    total = east + west,
    w = total / (M + N);
  const contact = 12 / (a + b);
  const point = contact * a;
  const initial = (M * a * a + N * b * b) / 2,
    retained = ((M + N) * w * w) / 2;
  return {
    M,
    N,
    a,
    b,
    east,
    west,
    total,
    w,
    contact,
    point,
    initial,
    retained,
    at(time: number) {
      const x = point + w * (time - contact);
      return time < contact
        ? { left: a * time, right: 12 - b * time }
        : { left: x, right: x };
    },
  };
}

export function dispatchLimit(level: Level, s: Setup) {
  const g = level.goal;
  if (s.m > g.maxMass) return s.v === 2 && s.m === 3 ? 'hoist' : 'tooHeavy';
  if (s.m < g.minMass) return 'atlas';
  if (g.odd && Number(s.m) % 2 === 0)
    return s.m === 2 && s.v === -5 ? 'socket' : 'odd';
  if (Math.abs(Number(s.v)) > Number(g.speedLimit)) return 'bridge';
  if (s.t < g.minTime || s.t > g.maxTime) {
    if (g.minTime === g.maxTime) return 'window';
    return g.minTime ? 'slow' : 'cut';
  }
  if (g.closing && Number(s.a) + Number(s.b) !== g.closing) return 'closing';
  return null;
}

function evaluate(level: Level, s: Setup): Verdict {
  const g = level.goal;
  if (level.mode === 'twins') {
    if (s.t === s.t2) return no('stretch');
    return Number(s.F) * Number(s.t) === -12 &&
      Number(s.F2) * Number(s.t2) === -12
      ? yes
      : no('moving');
  }
  const limit = dispatchLimit(level, s);
  if (limit) return no(limit);
  if (level.mode === 'load') {
    const p = Number(s.m) * Number(s.v),
      target = Number(g.p);
    if (p === target) return yes;
    if (p * target < 0) return no('reverse');
    return no(Math.abs(p) < Math.abs(target) ? 'longer' : 'shorter');
  }
  if (level.mode === 'pulse') {
    const impulse = Number(s.F) * Number(s.t);
    if (impulse === Number(g.m) * (Number(g.v) - Number(g.u))) return yes;
    if (level.stage === 3 && impulse === 8) return no('movingStart');
    if (g.m === 3 && impulse === -6) return no('stop');
    if (g.m === 4 && impulse === 8) return no('final');
    return no('area');
  }
  const { total, M, N } = convoy(level, s);
  if (
    g.speed
      ? Math.abs(total) === Number(g.speed) * (M + N)
      : total === Number(g.w) * (M + N)
  )
    return yes;
  if (level.stage === 7 && !total) return no('equal');
  if (level.stage === 8 && Math.abs(total) === 2) return no('express');
  if (g.w === 1 && !total) return no('cancel');
  if (g.w === 0 && s.a === s.b) return no('unequal');
  return no('shared');
}

export function yardOrder(level: Level, s: Setup) {
  const g = level.goal;
  switch (level.mode) {
    case 'load':
      return `Load ${s.m} kg at ${signed(Number(s.v))} m/s. Order ${signed(Number(g.p))} kg m/s.`;
    case 'pulse':
      return `${g.m} kg starts at ${signed(Number(g.u))} m/s. Apply ${signed(Number(s.F))} N for ${s.t} s. Target ${signed(Number(g.v))} m/s.`;
    case 'twins':
      return `Two 3 kg cases at +4 m/s. A gets ${signed(Number(s.F))} N for ${s.t} s. B gets ${signed(Number(s.F2))} N for ${s.t2} s.`;
    default:
      return `West case ${g.M} kg at +${s.a} m/s. East case ${g.N} kg at −${s.b} m/s. Drives off, no external impulse.`;
  }
}

export function yardResult(level: Level, s: Setup) {
  const g = level.goal;
  if (dispatchLimit(level, s)) return 'Stop arm down. No dispatch.';
  if (level.mode === 'load')
    return `Scanner reads ${signed(Number(s.m) * Number(s.v))} kg m/s.`;
  if (level.mode === 'pulse') {
    const J = Number(s.F) * Number(s.t);
    const p = Number(g.m) * Number(g.u) + J;
    return `Impulse ${signed(J)} N s. Momentum ${signed(p)} kg m/s. Final velocity ${signed(p / Number(g.m))} m/s. Remaining change ${signed(Number(g.m) * Number(g.v) - p)} N s.`;
  }
  if (level.mode === 'twins') {
    const a = Number(s.F) * Number(s.t),
      b = Number(s.F2) * Number(s.t2);
    return `A gives ${signed(a)} N s and leaves at ${signed(4 + a / 3)} m/s. B gives ${signed(b)} N s and leaves at ${signed(4 + b / 3)} m/s.`;
  }
  const { east, west, total, w, initial, retained } = convoy(level, s);
  return `Latch shut. ${signed(east)} and ${signed(west)} kg m/s give ${signed(total)} kg m/s. Joint velocity ${signed(w)} m/s. ${Number((initial - retained).toFixed(2))} J becomes internal energy and sound.`;
}

const pulseControls = (suffix: string, prefix: string) => [
  range('F' + suffix, prefix + 'Force', -6, 6, 1, 'N'),
  range('t' + suffix, prefix + 'Duration', 1, 4, 1, 's'),
];

const dispatchCues: Readonly<
  Record<
    string,
    readonly [string, ReturnType<NonNullable<GameDefinition['contact']>>]
  >
> = {
  'coupling-yard-l1': [
    'The scanner zips out a striped slip.',
    [762, 0.16, 0.66, 3],
  ],
  'coupling-yard-l2': [
    'Six cells click into the momentum strip.',
    [821, 0.1, 0.2, 1],
  ],
  'coupling-yard-l3': [
    'The atlas brushes the arch. Savi stamps the seal.',
    [196, 0.24, 0.84, 2],
  ],
  'coupling-yard-l4': [
    'Two muted taps mark the reversal trace.',
    [154, 0.13, 0.46, 2],
  ],
  'coupling-yard-l5': [
    'The brass catch snaps. Savi saves its rubbing.',
    [324, 0.17, 0.27, 2],
  ],
  'coupling-yard-l6': [
    'The centre lock clicks over the spine.',
    [264, 0.14, 0.35, 1],
  ],
  'coupling-yard-l7': [
    'The relay ticks at the crossing.',
    [937, 0.08, 0.38, 1],
  ],
  'coupling-yard-l8': [
    'A splash marks the river crossing on the map.',
    [282, 0.33, 0.8, 4],
  ],
  'coupling-yard-r1': [
    'The bridge plate lifts with a clank.',
    [174, 0.21, 0.54, 1],
  ],
  'coupling-yard-r2': [
    'The slow relay opens with a double click.',
    [560, 0.14, 0.34, 2],
  ],
  'coupling-yard-r3': [
    'A stamp lands on the stationary latch.',
    [119, 0.19, 0.55, 1],
  ],
  'coupling-yard-bonus': [
    'A second map unrolls with a rustle.',
    [436, 0.23, 0.88, 3],
  ],
  'coupling-yard-design': ['Two stop switches click.', [482, 0.16, 0.4, 2]],
  alternative: [
    'The ridge road unfolds with a paper rustle.',
    [502, 0.32, 0.94, 3],
  ],
};

export function dispatchCue(l: Level, s: Setup) {
  return l.id === 'coupling-yard-l8' && s.b > s.a
    ? dispatchCues.alternative
    : dispatchCues[l.id];
}

export const couplingYard: GameDefinition = {
  contact: (l, s) => dispatchCue(l, s)[1],
  id: 'coupling-yard',
  title: 'The Coupling Yard',
  genre: 'Railway dispatch puzzle',
  setting: 'A magnetic railway between the river and the ridge.',
  role: 'Map dispatcher',
  guide: {
    name: 'Savi',
    description: 'The dispatcher with the brass latch and blue signal cap.',
  },
  intro: [
    'The river is on one edge. The road is on the other. Which will we see first?',
    'Each canister holds half a map. Latch the halves together so the rollers can read the edge that arrives first.',
  ],
  mission:
    'Send the maps through the yard. A rightward arrow counts as positive.',
  invitation: 'Open the dispatch board',
  testLabel: 'Release the modules',
  skills: [
    {
      id: 'momentum',
      label: 'Set a signed momentum',
      objective: 'Mass scales momentum. The velocity sign sets direction.',
      mechanic: 'Load unit blocks and pull a velocity arrow.',
      evidence:
        'A permitted load passes the scanner with the requested signed product.',
    },
    {
      id: 'impulse',
      label: 'Change velocity',
      objective:
        'The signed area equals final momentum minus initial momentum.',
      mechanic: 'Draw a rectangular pulse above or below a force axis.',
      evidence:
        'The chosen force and duration produce the target velocity within the controller limit.',
    },
    {
      id: 'couple',
      label: 'Predict a joint departure',
      objective:
        'Opposite momenta subtract. Both masses travel at one final velocity.',
      mechanic: 'Set the two inward speeds and let the catches latch.',
      evidence:
        'The joined pair satisfies the receiving speed and any closing-speed constraint.',
    },
  ],
  levels: [
    {
      id: 'coupling-yard-l1',
      name: 'First post',
      story: 'The hoist can lift two kilos at most.',
      task: 'Send +6 kg m/s through the scanner with at most 2 kg.',
      stage: 2,
      skill: 'momentum',
      mode: 'load',
      hints: [
        'Point east.',
        'Share six between two kilos.',
        'Load 2 kg and set +3 m/s.',
      ],
      success: 'Three units of velocity for each kilo.',
      support:
        'Stack one equal arrow per kilogram. Together they must cover six cells east.',
      goal: { p: 6, maxMass: 2 },
      start: { m: 1, v: 2 },
      solution: { m: 2, v: 3 },
    },
    {
      id: 'coupling-yard-l2',
      name: 'The two-second window',
      story: 'Our switch stays on for exactly two seconds.',
      task: 'Reach +4 m/s with a two-second pulse.',
      stage: 3,
      skill: 'impulse',
      mode: 'pulse',
      hints: [
        'Find the velocity change.',
        'Two kilos gain three metres per second.',
        'Draw +3 N for 2 s.',
      ],
      success: 'We added six to the two it already had.',
      support:
        'Bracket the gap from +2 to +8 kg m/s. The pulse has to fill just that gap.',
      goal: { m: 2, u: 1, v: 4, minTime: 2, maxTime: 2 },
      start: { F: 2, t: 1 },
      solution: { F: 3, t: 2 },
    },
    {
      id: 'coupling-yard-l3',
      name: 'Westbound atlas',
      story: 'Four kilos before we even add a cover.',
      task: 'Carry at least 4 kg west with momentum −12 kg m/s.',
      stage: 4,
      skill: 'momentum',
      mode: 'load',
      hints: [
        'West is negative.',
        'Which allowed mass divides twelve?',
        'Use 4 kg at −3 m/s.',
      ],
      success: 'West, with twelve on the scanner.',
      support:
        'Draw four equal arrows pointing west. How long must each be to make twelve?',
      goal: { p: -12, minMass: 4 },
      start: { m: 4, v: 3 },
      solution: { m: 4, v: -3 },
    },
    {
      id: 'coupling-yard-l4',
      name: 'Back through zero',
      story: 'Stopping here leaves the label under the roller.',
      task: 'Turn +2 m/s into −2 m/s within 2 s.',
      stage: 4,
      skill: 'impulse',
      mode: 'pulse',
      hints: [
        'Cross zero.',
        'The change is −4 m/s for 3 kg.',
        'Use −6 N for 2 s.',
      ],
      success: 'Six to stop and six more to leave.',
      support:
        'Split the change at zero. First reach rest, then gain the same amount of speed westward.',
      goal: { m: 3, u: 2, v: -2, maxTime: 2 },
      start: { F: -3, t: 2 },
      solution: { F: -6, t: 2 },
    },
    {
      id: 'coupling-yard-l5',
      name: 'The brass catch',
      story: 'The latch wants four metres per second between them.',
      task: 'Close at 4 m/s and leave together at +1 m/s.',
      stage: 5,
      skill: 'couple',
      mode: 'join',
      hints: [
        'Keep both speeds adding to four.',
        'The combined mass needs +4 kg m/s.',
        'Launch each at 2 m/s.',
      ],
      success: 'Six east against two west leaves four for four kilos.',
      support:
        'Lay the opposed bars end to end. Their difference must move all four kilograms.',
      goal: { M: 3, N: 1, closing: 4, w: 1 },
      start: { a: 1, b: 3 },
      solution: { a: 2, b: 2 },
    },
    {
      id: 'coupling-yard-l6',
      name: 'A spine down the middle',
      story: 'The spine must sit exactly in the middle.',
      task: 'Use an odd whole number of kilograms to send −10 kg m/s west.',
      stage: 5,
      skill: 'momentum',
      mode: 'load',
      hints: [
        'Consider one, three or five.',
        'One would need more speed than the rail allows.',
        'Use 5 kg and −2 m/s.',
      ],
      success: 'Five positions, one spine.',
      support:
        'Pair the sockets either side of the spine. The rail allows no more than 5 m/s.',
      goal: { p: -10, odd: 1 },
      start: { m: 2, v: -5 },
      solution: { m: 5, v: -2 },
    },
    {
      id: 'coupling-yard-l7',
      name: 'The long crossing',
      story: 'The east dock needs the case moving before it arrives.',
      task: 'Send this module out at +2 m/s with one pulse.',
      stage: 6,
      skill: 'impulse',
      mode: 'pulse',
      hints: [
        'Subtract the signed starting velocity.',
        'Fit twenty squares under the pulse.',
        'Set +5 N for 4 s.',
      ],
      success: 'From minus twelve to plus eight. Twenty newton seconds.',
      support:
        'Place −12, zero and +8 on the same momentum strip. Measure all the way across.',
      goal: { m: 4, u: -3, v: 2 },
      start: { F: 2, t: 4 },
      solution: { F: 5, t: 4 },
    },
    {
      id: 'coupling-yard-l8',
      name: 'Two ways home',
      story:
        'Either edge will do. The rollers need exactly one metre per second.',
      task: 'Close at 6 m/s. Make the joined map travel at 1 m/s towards either dock.',
      stage: 7,
      skill: 'couple',
      mode: 'join',
      hints: [
        'The sum controls how the cases meet.',
        'For equal masses the departure velocity is half the speed difference.',
        'Use speeds 4 and 2 in either order.',
      ],
      success: 'The ferry crossed here.',
      support:
        'Keep the six-cell strip full. Slide the divider and look at the signed difference.',
      goal: { M: 2, N: 2, closing: 6, speed: 1 },
      start: { a: 3, b: 3 },
      solution: { a: 4, b: 2 },
    },
  ],
  reviews: [
    {
      id: 'coupling-yard-r1',
      name: 'Narrow bridge',
      story: 'The bridge allows three metres per second at most.',
      task: 'Deliver +8 kg m/s with speed at most 3 m/s.',
      stage: 4,
      skill: 'momentum',
      mode: 'load',
      hints: ['Go east.', 'Share eight over more kilos.', 'Use 4 kg at +2.'],
      success: 'The bridge plate reads eight.',
      support:
        'Mark both speed limits, −3 and +3 m/s. Which loads keep the speed inside them?',
      goal: { p: 8, speedLimit: 3 },
      start: { m: 2, v: 4 },
      solution: { m: 4, v: 2 },
    },
    {
      id: 'coupling-yard-r2',
      name: 'Slow switch',
      story: 'This switch needs at least three seconds.',
      task: 'Reach −4 m/s in at least 3 s.',
      stage: 4,
      skill: 'impulse',
      mode: 'pulse',
      hints: ['The change is westwards.', 'Make area −6.', 'Use −2 N for 3 s.'],
      success: 'Three seconds on the strip.',
      support:
        'Stretch a six-square rectangle to at least three seconds. Keep it below zero.',
      goal: { m: 2, u: -1, v: -4, minTime: 3 },
      start: { F: -3, t: 2 },
      solution: { F: -2, t: 3 },
    },
    {
      id: 'coupling-yard-r3',
      name: 'Still point',
      story: 'Let the reader catch up.',
      task: 'Leave the latched pair stationary.',
      stage: 4,
      skill: 'couple',
      mode: 'join',
      hints: [
        'Cancel both momenta.',
        'Use six each way.',
        'Give the west case 3 and the east 2.',
      ],
      success: 'The latch holds still.',
      support:
        'Overlay the opposing momentum bars. They must be the same length.',
      goal: { M: 2, N: 3, w: 0 },
      start: { a: 2, b: 2 },
      solution: { a: 3, b: 2 },
    },
  ],
  bonus: {
    id: 'coupling-yard-bonus',
    name: 'Express copy',
    story: 'A lighter print can travel faster.',
    task: 'Close at 6 m/s and depart at speed 2 m/s.',
    stage: 8,
    skill: 'couple',
    mode: 'join',
    hints: [
      'Keep the sum.',
      'Make a difference of four.',
      'Use 5 and 1 in either order.',
    ],
    success: 'The duplicate has arrived.',
    support:
      'Keep the same six cells but double the previous offset from the middle.',
    goal: { M: 1, N: 1, closing: 6, speed: 2 },
    start: { a: 4, b: 2 },
    solution: { a: 5, b: 1 },
  },
  badges: {
    finish: 'Map Reader',
    bounceBack: 'Revised Order',
    secure: 'Yard Controller',
  },
  collectible: 'dispatch record',
  recap: [
    'Mass multiplies signed velocity.',
    'A force pulse changes momentum by its signed area.',
    'The latch shares the total across both masses.',
  ],
  sceneNotes:
    'Positive is east. Motion on the level rail has no drag. The force grid tracks momentum change. At contact, two map canisters lock together.',
  controls(level) {
    if (level.mode === 'load')
      return [
        range('m', 'Total mass', 1, 5, 1, 'kg'),
        range('v', 'Velocity', -5, 5, 1, 'm/s'),
      ];
    if (level.mode === 'join')
      return [
        range('a', 'West case going east', 1, 5, 1, 'm/s'),
        range('b', 'East case going west', 1, 5, 1, 'm/s'),
      ];
    return level.mode === 'twins'
      ? [...pulseControls('', 'A · '), ...pulseControls('2', 'B · ')]
      : pulseControls('', '');
  },
  describe: (l, s) => 'East is positive. ' + yardOrder(l, s),
  evaluate,
  misconceptions: {
    hoist: 'The scanner would agree. The hoist cannot lift that load.',
    tooHeavy: 'The hoist holds at most two kilograms. Take off some blocks.',
    atlas:
      'That would leave part of the atlas here. Fit at least four kilograms.',
    socket: 'The product fits. There is no single central socket.',
    odd: 'Keep an odd number of sockets for a single spine.',
    bridge: 'A lighter case would cross too fast. Use at most 3 m/s.',
    window: 'The switch must stay on for exactly two seconds.',
    cut: 'The switch cuts out after two seconds. Shorten your pulse.',
    slow: 'Keep the same target area over a longer interval of at least three seconds.',
    closing: 'Check the two approach speeds together.',
    reverse: 'The momentum arrow points the wrong way. Reverse the velocity.',
    longer: 'The momentum arrow is too short. Increase the mass or the speed.',
    shorter: 'The momentum arrow is too long. Reduce the mass or the speed.',
    movingStart:
      'That adds the full final momentum again. The module was moving already.',
    stop: 'The load has stopped. It still needs westward momentum.',
    final:
      'That is the desired final momentum. The case still carries momentum to the west.',
    area: 'Adjust the signed area by the remaining momentum change.',
    equal:
      'The catches meet, but equal and opposite momenta leave the paper still.',
    express: 'The previous pair gives only half the required speed.',
    cancel:
      'The incoming momenta cancelled. Shift one speed step towards the heavier case.',
    unequal: 'Equal speeds leave the heavier side ahead. Balance the momenta.',
    shared:
      'Divide the signed total by the combined mass and adjust an approach speed.',
  },
  successLine: (level, s) =>
    level.stage === 7 && s.b > s.a
      ? 'The road followed the ridge.'
      : level.success,
  compareEndings: {
    buttonLabel: 'Read the other edge',
    predictionInvite:
      'Predict which dock receives the joined map first if you swap the two approach speeds.',
    prompt:
      'Which dock will read the opposite edge? Keep the closing speed at 6 m/s and reverse the departure.',
    reflection:
      'Why does exchanging the approach speeds of the equal masses reverse the convoy without changing its speed?',
    isDifferent: (a, b) => a.a > a.b !== b.a > b.b,
    initialSetup: (s) => ({ ...s }),
    describeEnding: (_, s) =>
      s.a > s.b ? 'River map · +1 m/s east' : 'Ridge road · −1 m/s west',
  },
  design: {
    id: 'coupling-yard-design',
    name: 'Two ways to stop',
    stage: 7,
    skill: 'impulse',
    mode: 'twins',
    story: 'Can two switches with different timings both stop the cargo?',
    task: 'Bring two identical 3 kg cases travelling at +4 m/s to rest with different pulses. Use different durations.',
    goal: { m: 3, u: 4, v: 0 },
    start: { F: -2, t: 2, F2: -3, t2: 2 },
    solution: { F: -6, t: 2, F2: -3, t2: 4 },
    hints: [
      'Both cases need the same impulse.',
      'Each must lose 12 kg m/s.',
      'Try −6 N for 2 s and −3 N for 4 s.',
    ],
    success:
      'Both cases stop. Different pulse shapes delivered the same impulse.',
    support: 'The two signed areas must match.',
  },
  designMisconceptions: {
    stretch: 'Stretch one pulse.',
    moving: 'Compare its signed area with minus twelve.',
  },
};
