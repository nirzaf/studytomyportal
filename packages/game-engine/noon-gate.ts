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

export const metals: Readonly<Record<string, number>> = {
  Ash: 10,
  Reed: 20,
  Sun: 30,
};
const namedMetals = { Ash: 'Ash · 10', Reed: 'Reed · 20', Sun: 'Sun · 30' };
const million = 1_000_000;

export function measured(value: number) {
  const rounded = Math.round(value * 100) / 100;
  return (Math.abs(rounded - value) > 1e-8 ? '≈' : '') + rounded;
}

export function metalStrip({ goal: g }: Level, s: Setup) {
  const delta = metals[s.metal] * Number(s.L) * Number(g.T) * 1000;
  return { delta, mm: delta / million, target: Number(g.target) };
}

export function inlay({ goal: g }: Level, s: Setup) {
  const D = Number(g.D),
    T = Number(g.T);
  const change = D * metals[s.metal] * T;
  const insertChange = Math.sign(T) * Number(s.n) * 100_000;
  const clearance = change - insertChange;
  return {
    D,
    change,
    clearance,
    bore: D + change / million,
    insert: D + insertChange / million,
    mm: clearance / million,
  };
}

/** Keep the contact equation as integer products. Only the drawing uses fractions. */
export function seam({ goal: g }: Level, s: Setup) {
  const left = g.left ?? s.left,
    right = g.right ?? s.right;
  const gap = Number(g.gap ?? s.gap),
    T = Number(g.T);
  const a = metals[left] * Number(s.L),
    b = metals[right] * Number(s.R);
  const rate = a + b;
  const contact = (gap * 1000) / rate;
  const time = Math.min(T, contact);
  const delta = rate * T - gap * 1000;
  const position = (a * time) / 1000;
  const remaining = Math.max(0, -delta / 1000);
  return {
    left,
    right,
    a,
    b,
    gap,
    T,
    delta,
    contact,
    time,
    position,
    remaining,
    at(fraction: number) {
      const rise = time * fraction;
      const x = (a * rise) / 1000;
      return { rise, x, y: Math.max(x, gap - (b * rise) / 1000) };
    },
  };
}

function evaluate(level: Level, s: Setup): Verdict {
  const g = level.goal;
  if (level.mode === 'strip') {
    if (s.L < g.minLength) return no(s.metal === 'Sun' ? 'socket' : 'short');
    if (s.L > g.maxLength)
      return no(s.metal === 'Ash' && s.L === 4 ? 'roof' : 'long');
    const { delta, target } = metalStrip(level, s);
    if (delta === target * million) return yes;
    if (s.L === 4 && s.metal === 'Ash' && g.T === -40) return no('retreat');
    if (s.L === 3 && s.metal === 'Sun' && g.T === 30) return no('change');
    return no(
      Math.abs(delta) < Math.abs(target * million) ? 'increase' : 'reduce',
    );
  }
  if (level.mode === 'ring') {
    if (s.n < g.minIndex) return no('lowIndex');
    if (s.n > g.maxIndex) return no('highIndex');
    const { clearance } = inlay(level, s);
    if (clearance === Number(g.target) * million) return yes;
    // Never send the learner to change the disc when no allowed disc can work.
    const discs = Array.from({ length: 15 }, (_, i) => i + 1).filter(
      (n) => n >= Number(g.minIndex ?? 1) && n <= Number(g.maxIndex ?? 15),
    );
    if (
      !discs.some(
        (n) =>
          inlay(level, { ...s, n }).clearance === Number(g.target) * million,
      )
    )
      return no('metal');
    if (level.stage === 3 && clearance === 0) return no('exact');
    if (g.T === 30 && s.metal === 'Ash' && s.n === 2) return no('sides');
    if (g.T === -40 && clearance === 0) return no('cold');
    return no(
      clearance < 0
        ? 'blocked'
        : clearance > Number(g.target) * million
          ? 'large'
          : 'tight',
    );
  }
  const { left, right, a, b, T, delta } = seam(level, s);
  if (level.mode === 'centre' && left === right) return no('different');
  if (g.shorter && s.L >= s.R) return no(delta === 0 ? 'recess' : 'mount');
  if (delta > 0) return no('early');
  if (delta < 0) return no(level.id.endsWith('-l5') ? 'open' : 'later');
  if (level.mode === 'centre' && a !== b) return no('unequal');
  if (
    g.heron &&
    a * T !== Number(g.heron) * 1000 &&
    a * T !== Number(g.shoal) * 1000
  ) {
    if (level.stage === 8) return no('mini');
    return no(s.L === 3 && s.R === 4 ? 'between' : 'mark');
  }
  return yes;
}

function describe(level: Level, s: Setup) {
  const { goal: g } = level;
  if (level.mode === 'strip')
    return `${s.L} m of ${s.metal}, ${metals[s.metal]} millionths per kelvin, fixed at the left. ${level.stage === 5 ? 'From 20 °C to 50 °C.' : 'Temperature change ' + g.T + ' K.'}`;
  if (level.mode === 'ring')
    return `Free ${s.metal} ring, ${metals[s.metal]} millionths per kelvin. Original bore ${g.D} mm. Insert ${s.n} measures ${measured(inlay(level, s).insert)} mm. Temperature change ${g.T} K.`;
  const { left, right, gap } = seam(level, s);
  return `Left ${s.L} m of ${left} (${metals[left]} millionths per kelvin), right ${s.R} m of ${right} (${metals[right]} millionths per kelvin). Initial gap ${gap} mm.${g.heron ? ' Heron at ' + g.heron + ' mm. Shoal at ' + g.shoal + ' mm.' : ''}`;
}

export function gateResult(level: Level, s: Setup) {
  if (level.mode === 'strip') {
    const { mm } = metalStrip(level, s);
    return `Tip shift ${mm > 0 ? '+' : ''}${measured(mm)} mm. Target ${level.goal.target} mm.`;
  }
  if (level.mode === 'ring') {
    const { mm, bore, insert } = inlay(level, s);
    return `Final bore ${measured(bore)} mm. Insert ${measured(insert)} mm. ${mm < 0 ? 'Disc blocked above the opening.' : 'Disc lowered.'} Diametral clearance ${measured(mm)} mm.${mm > 0 ? ' Each edge has ' + measured(mm / 2) + ' mm.' : ''}`;
  }
  const { remaining, position, contact, T } = seam(level, s);
  return remaining > 0
    ? `After ${T} K, ${measured(remaining)} mm remains open.`
    : `First contact after ${measured(contact)} K at ${measured(position)} mm from the original left tip. Motion stops.`;
}

const tracingCues: Readonly<
  Record<
    string,
    readonly [string, ReturnType<NonNullable<GameDefinition['contact']>>]
  >
> = {
  'noon-gate-l1': [
    'The awning tip clicks against the shade line.',
    [796, 0.15, 0.27, 1],
  ],
  'noon-gate-l2': [
    'The disc drops into the ring with a hollow tap.',
    [213, 0.36, 0.19, 1],
  ],
  'noon-gate-l3': [
    'The strip slides back along the shadow line.',
    [334, 0.26, 0.81, 2],
  ],
  'noon-gate-l4': ['Two taps mark the hairline border.', [584, 0.17, 0.2, 2]],
  'noon-gate-l5': ['The tips meet with a muted knock.', [113, 0.18, 0.38, 1]],
  'noon-gate-l6': ['A scrape reveals the painted arch.', [407, 0.29, 0.88, 3]],
  'noon-gate-l7': ['The disc settles with a soft plop.', [185, 0.21, 0.17, 1]],
  'noon-gate-l8': [
    'Reeds rustle as the heron raises its head.',
    [498, 0.31, 0.96, 4],
  ],
  'noon-gate-r1': ['A roof tile settles with a click.', [322, 0.23, 0.23, 1]],
  'noon-gate-r2': [
    'The blue rim chimes around the disc.',
    [766, 0.37, 0.17, 1],
  ],
  'noon-gate-r3': ['The short wing closes with a knock.', [160, 0.17, 0.4, 1]],
  'noon-gate-bonus': [
    'The miniature gate opens with a click.',
    [554, 0.13, 0.29, 2],
  ],
  'noon-gate-design': [
    'The centre seal closes with a tap.',
    [409, 0.22, 0.34, 1],
  ],
  alternative: ['The shoal parts with a ripple.', [371, 0.35, 0.67, 4]],
};

export function tracingCue(l: Level, s: Setup) {
  return l.id === 'noon-gate-l8' && s.L === 5
    ? tracingCues.alternative
    : tracingCues[l.id];
}

export const noonGate: GameDefinition = {
  contact: (l, s) => tracingCue(l, s)[1],
  id: 'noon-gate',
  title: 'The Noon Gate',
  genre: 'Architectural puzzle',
  setting: 'A sunlit model plaza with two hidden mosaics.',
  role: 'Thermal designer',
  guide: { name: 'Ravi', description: 'A model maker in a woven sun hat.' },
  intro: [
    'There is no handle. What if the day itself moves the gate?',
    'As the two leaves warm, their tips approach. Their first touch will complete a heron or reveal a hidden shoal. The model metals Ash, Reed and Sun expand by 10, 20 and 30 millionths per kelvin respectively.',
  ],
  mission: 'Choose each metal part, then watch its edge against the ruler.',
  invitation: 'Unfold the plaza',
  testLabel: 'Advance the sun',
  skills: [
    {
      id: 'span',
      label: 'Control length change',
      objective:
        'Change depends on initial length, linear expansivity and signed temperature difference.',
      mechanic: 'Select a metal and extend a strip from a fixed end.',
      evidence:
        'The free tip reaches its engraved mark within any mounting limit.',
    },
    {
      id: 'aperture',
      label: 'Set clearance',
      objective:
        'A free hole scales with its surrounding material. Diameter difference is twice the radial clearance.',
      mechanic: 'Select a ring material and size a centred insert.',
      evidence:
        'The final bore exceeds the insert diameter by exactly the requested amount.',
    },
    {
      id: 'seam',
      label: 'Time first contact',
      objective:
        'Their inward changes add. Each contribution determines the meeting position.',
      mechanic:
        'Extend two leaves away from their starting tips towards outer anchors.',
      evidence:
        'First contact occurs at the target temperature and satisfies the design brief.',
    },
  ],
  levels: [
    {
      id: 'noon-gate-l1',
      name: 'A line of shade',
      story: 'The tip should reach the far side of this fine line.',
      task: 'Warm by 50 K. Move the tip +1.5 mm using at least 2 m.',
      stage: 2,
      skill: 'span',
      mode: 'strip',
      hints: [
        'Compare the growth per metre.',
        'Ash grows 0.5 mm per metre here.',
        'Fit 3 m of Ash.',
      ],
      success: 'Half a millimetre per metre.',
      support:
        'Each half-millimetre on the enlarged ruler represents one metre of Ash at this rise.',
      goal: { T: 50, target: 1.5, minLength: 2 },
      start: { metal: 'Ash', L: 2 },
      solution: { metal: 'Ash', L: 3 },
    },
    {
      id: 'noon-gate-l2',
      name: 'The floating circle',
      story: 'The circular opening changes with the metal.',
      task: 'Warm by 40 K. Fit index 4 or higher with 0.1 mm diametral clearance.',
      stage: 3,
      skill: 'aperture',
      mode: 'ring',
      hints: [
        'The hole grows too.',
        'Sun adds 0.6 mm to the diameter.',
        'Use Sun and index 5.',
      ],
      success: 'A tenth across the whole diameter.',
      support:
        'Imagine a solid disc filling the bore. Its diameter grows with the ring. Remove its centre again.',
      goal: { T: 40, D: 500, minIndex: 4, target: 0.1 },
      start: { metal: 'Reed', n: 4 },
      solution: { metal: 'Sun', n: 5 },
    },
    {
      id: 'noon-gate-l3',
      name: 'Evening retreat',
      story: 'The tip must come back towards its anchor.',
      task: 'Cool by 40 K and move the tip −3.2 mm.',
      stage: 4,
      skill: 'span',
      mode: 'strip',
      hints: [
        'Use a negative change.',
        'The metal number times length must be 80.',
        'Fit 4 m of Reed.',
      ],
      success: 'Four metres each lost eight tenths of a millimetre.',
      support:
        'All four metres shrink. Add the leftward movements beneath the original strip.',
      goal: { T: -40, target: -3.2 },
      start: { metal: 'Ash', L: 4 },
      solution: { metal: 'Reed', L: 4 },
    },
    {
      id: 'noon-gate-l4',
      name: 'The hairline border',
      story: 'I want one tenth of a millimetre on each side.',
      task: 'Warm by 30 K. Leave 0.2 mm across the diameter using index 3 or lower.',
      stage: 4,
      skill: 'aperture',
      mode: 'ring',
      hints: [
        'Double the gap on one side.',
        'Ash opens the bore by 0.3 mm.',
        'Use Ash and index 1.',
      ],
      success: 'Two side gaps make the diameter difference.',
      support:
        'Bracket equal gaps at opposite edges. Both contribute to the diameter difference.',
      goal: { T: 30, D: 1000, maxIndex: 3, target: 0.2 },
      start: { metal: 'Ash', n: 2 },
      solution: { metal: 'Ash', n: 1 },
    },
    {
      id: 'noon-gate-l5',
      name: 'Unequal leaves',
      story: 'The tips must meet just as the model reaches noon.',
      task: 'Make first contact after a rise of exactly 50 K.',
      stage: 5,
      skill: 'seam',
      mode: 'gate',
      hints: [
        'Add both inward changes.',
        'One metre of Reed contributes 1 mm.',
        'Use 2 m left and 1 m right.',
      ],
      success: 'Twice the length compensated for half the expansivity.',
      support:
        'Draw the two inward changes on one ruler. The tips need to cover 2 mm between them.',
      goal: { T: 50, left: 'Ash', right: 'Reed', gap: 2 },
      start: { L: 1, R: 1 },
      solution: { L: 2, R: 1 },
    },
    {
      id: 'noon-gate-l6',
      name: 'The high arch',
      story: 'The old drawing supplies temperatures instead of a rise.',
      task: 'Move the free tip +4.5 mm as the temperature goes from 20 °C to 50 °C.',
      stage: 5,
      skill: 'span',
      mode: 'strip',
      hints: [
        'Find the difference.',
        'Sun gives 0.9 mm per metre for this rise.',
        'Use 5 m of Sun.',
      ],
      success: 'Thirty kelvin of warming did it.',
      support:
        'Link the two readings. From 20 °C to 50 °C is a change of 30 K.',
      goal: { T: 30, target: 4.5 },
      start: { metal: 'Sun', L: 3 },
      solution: { metal: 'Sun', L: 5 },
    },
    {
      id: 'noon-gate-l7',
      name: 'After the shade returns',
      story: 'A larger index now selects a smaller disc.',
      task: 'Cool by 40 K. Choose index 6 or higher and leave 0.1 mm across the diameter.',
      stage: 6,
      skill: 'aperture',
      mode: 'ring',
      hints: [
        'Subtract the shrinkage.',
        'Sun loses 0.6 mm.',
        'Choose Sun and index 7.',
      ],
      success: 'The hole shrank with the ring.',
      support:
        'Align the cold bore and the insert at the same zero. Subtract their diameters.',
      goal: { T: -40, D: 500, minIndex: 6, target: 0.1 },
      start: { metal: 'Sun', n: 6 },
      solution: { metal: 'Sun', n: 7 },
    },
    {
      id: 'noon-gate-l8',
      name: 'Beneath the seam',
      story: 'The gate can finish either picture.',
      task: 'Make first contact after exactly 50 K of warming, directly over either mark.',
      stage: 7,
      skill: 'seam',
      mode: 'gate',
      hints: [
        'At noon each metre gives 1 mm.',
        'Keep seven metres altogether.',
        'Use 2 and 5 in either order.',
      ],
      success: 'The long right leaf reached the bird.',
      support:
        'Hold the sum at seven. Exchange one metre to move the seam by one millimetre.',
      goal: { T: 50, left: 'Reed', right: 'Reed', gap: 7, heron: 2, shoal: 5 },
      start: { L: 3, R: 4 },
      solution: { L: 2, R: 5 },
    },
  ],
  reviews: [
    {
      id: 'noon-gate-r1',
      name: 'Low roof',
      story: 'Only three metres fit.',
      task: 'Warm by 20 K and gain 0.8 mm with at most 3 m.',
      stage: 4,
      skill: 'span',
      mode: 'strip',
      hints: [
        'Find a product of 40.',
        'Reed gives 0.4 mm per metre.',
        'Use Reed at 2 m.',
      ],
      success: 'The roof fits.',
      support:
        'Overlay the roof limit at three metres. Use a shorter, more expansive strip.',
      goal: { T: 20, target: 0.8, maxLength: 3 },
      start: { metal: 'Ash', L: 4 },
      solution: { metal: 'Reed', L: 2 },
    },
    {
      id: 'noon-gate-r2',
      name: 'Blue rim',
      story: 'The small lift is back.',
      task: 'Warm by 20 K and leave 0.2 mm diametral clearance with index at most 3.',
      stage: 4,
      skill: 'aperture',
      mode: 'ring',
      hints: [
        'Add two tenths to the disc.',
        'Reed gains four tenths.',
        'Use Reed and index 2.',
      ],
      success: 'A clear rim.',
      support:
        'Add the two equal side gaps to find the required diameter difference.',
      goal: { T: 20, D: 1000, maxIndex: 3, target: 0.2 },
      start: { metal: 'Ash', n: 2 },
      solution: { metal: 'Reed', n: 2 },
    },
    {
      id: 'noon-gate-r3',
      name: 'Short wing',
      story: 'The left recess is shorter.',
      task: 'Meet after +50 K with the left leaf shorter than the right.',
      stage: 4,
      skill: 'seam',
      mode: 'gate',
      hints: [
        'Compare lengths first.',
        'The left contributes 1 mm.',
        'Use 1 m left and 3 m right.',
      ],
      success: 'Both tips fit.',
      support:
        'The left recess is shorter. Each metre there contributes twice as much.',
      goal: { T: 50, left: 'Reed', right: 'Ash', gap: 2.5, shorter: 1 },
      start: { L: 2, R: 1 },
      solution: { L: 1, R: 3 },
    },
  ],
  bonus: {
    id: 'noon-gate-bonus',
    name: 'Small gate',
    story: 'The smaller carving has two marks too.',
    task: 'Meet after +40 K at 0.8 or 1.2 mm from the initial left tip.',
    stage: 8,
    skill: 'seam',
    mode: 'gate',
    hints: [
      'Each metre gives 0.4 mm.',
      'Keep five metres total.',
      'Use 2 and 3 in either order.',
    ],
    success: 'The small gate opens.',
    support:
      'Divide the 2 mm gap into five equal intervals. Each metre contributes one.',
    goal: { T: 40, left: 'Ash', right: 'Ash', gap: 2, heron: 0.8, shoal: 1.2 },
    start: { L: 1, R: 4 },
    solution: { L: 2, R: 3 },
  },
  badges: {
    finish: 'Plaza Keeper',
    bounceBack: 'Fine Adjustment',
    secure: 'Thermal Designer',
  },
  collectible: 'tracing',
  recap: [
    'Measure the temperature change.',
    'A free hole scales with the metal.',
    'Both tips close the gap, but the left tip tells us where they meet.',
  ],
  sceneNotes:
    'The model uses free, uniform linear expansion. The tips begin at a fixed gap. An enlarged scale shows the true millimetre measurements and stops at first contact.',
  controls(level) {
    const material = choice(
      'metal',
      'Metal · millionths per kelvin',
      namedMetals,
    );
    if (level.mode === 'strip')
      return [material, range('L', 'Initial length', 1, 5, 1, 'm')];
    if (level.mode === 'ring')
      return [
        material,
        {
          ...range('n', 'Insert index', 1, 15),
          format: (n: number) =>
            `${n} · ${measured(inlay(level, { n, metal: 'Ash' }).insert)} mm`,
        },
      ];
    const lengths = [
      range('L', 'Left length', 1, 6, 1, 'm'),
      range('R', 'Right length', 1, 6, 1, 'm'),
    ];
    return level.mode === 'centre'
      ? [
          choice('left', 'Left metal', namedMetals),
          choice('right', 'Right metal', namedMetals),
          ...lengths,
          choice('gap', 'Initial gap', {
            '2': '2 mm',
            '4': '4 mm',
            '6': '6 mm',
          }),
        ]
      : lengths;
  },
  describe,
  evaluate,
  misconceptions: {
    socket: 'That reaches the line but cannot span the socket.',
    short: 'The socket needs at least 2 m. Lengthen the strip.',
    roof: 'The displacement fits, but the roof is shorter.',
    long: 'Only three metres fit under the roof.',
    retreat: 'The direction is right. The retreat is only half the distance.',
    change: 'Fifty is the final reading. Subtract the starting reading first.',
    increase:
      'Increase the travel with a longer strip or a higher metal number.',
    reduce: 'Reduce the travel with a shorter strip or a lower metal number.',
    metal:
      'No allowed disc leaves that gap in a ring of this metal. Try a different metal.',
    lowIndex: 'Use an index at or above the stated minimum.',
    highIndex: 'The lift only accepts indices 1 to 3.',
    exact: 'The diameters match exactly. Leave room for the requested gap.',
    sides: 'That leaves 0.1 mm across both sides combined.',
    cold: 'The disc just matches the cooled hole. Make it a tenth smaller.',
    blocked: 'The disc is too wide. Choose a smaller diameter.',
    large: 'The disc leaves too much room. Choose a larger diameter.',
    tight: 'Leave more clearance across the full diameter.',
    recess: 'Contact is on time. Check which leaf must be shorter.',
    mount:
      'The left recess is shorter. Make the left leaf shorter than the right.',
    early: 'The tips touch too soon. Reduce their total growth.',
    open: 'Half a millimetre is still open. Compare what each extra metre would add.',
    later: 'Increase the total travel to close the remaining gap.',
    between:
      'Noon is right. The seam falls between the pictures. Move length from one side to the other.',
    mark: 'Keep the total length. Shift the contact point to a marked position.',
    mini: 'Check where the tips meet.',
  },
  successLine: (l, s) =>
    l.stage === 7 && l.mode === 'gate' && s.L === 5
      ? 'The long left leaf reached the fish.'
      : l.success,
  compareEndings: {
    buttonLabel: 'Reveal the other mosaic',
    predictionInvite:
      'Predict where the seam will meet when you trade length between the left and right leaves.',
    prompt:
      'Keep the contact temperature. Predict where the seam will fall and bring the other picture to life.',
    reflection:
      'Why does exchanging the two lengths move the seam but preserve the contact temperature?',
    initialSetup: (s) => ({ ...s }),
    isDifferent: (a, b) => a.L !== b.L,
    describeEnding: (_, s) =>
      s.L === 2 ? 'Heron · 2 mm at +50 K' : 'Shoal · 5 mm at +50 K',
  },
  design: {
    id: 'noon-gate-design',
    name: 'Centre the seal',
    stage: 7,
    skill: 'seam',
    mode: 'centre',
    story: 'Both halves of the seal should meet at the centre.',
    task: 'Make different metals meet exactly halfway across a gap after a rise of 50 K.',
    goal: { T: 50 },
    start: { left: 'Ash', right: 'Reed', L: 1, R: 1, gap: '2' },
    solution: { left: 'Ash', right: 'Reed', L: 4, R: 2, gap: '4' },
    hints: [
      'Equal travel means equal growth.',
      'Match each length times its metal number.',
      'Try Ash at 4 m and Reed at 2 m across 4 mm.',
    ],
    success: 'Two different metals met at the centre at exactly 50 K.',
    support: 'Compare each length times its metal number.',
  },
  designMisconceptions: {
    different: 'Choose different metals.',
    unequal: 'Match each length times its metal number.',
  },
};
