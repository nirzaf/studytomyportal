import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  validSetup,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

const cases: readonly Level[] = [
  levelsFor('total', 'pins')(
    {
      id: 'midnight-leaf-l1',
      stage: 2,
      name: 'Light wells',
      story: 'The striped light falls first. The wall pressure lifts it.',
      task: 'Set both pins at their cells’ total water potentials.',
      success: 'Positive pressure brings the second total closer to zero.',
      hints: [
        'Begin at each striped mark.',
        'Add zero on the left and two ticks on the right.',
        'Set −0.6 and −0.4 MPa.',
      ],
      support:
        'Start at the striped mark on each number line. Lift the pin one tick per chevron.',
    },
    { ls: -6, lp: 0, rs: -6, rp: 2 },
    { left: -6, right: -8 },
    { left: -6, right: -4 },
  ),
  levelsFor('flow', 'pulse')(
    {
      id: 'midnight-leaf-l2',
      stage: 3,
      name: 'The first pulse',
      story: 'Zero looks empty on my dial. Is it the higher reading?',
      task: 'Point the net water movement and stretch the band across the potential difference.',
      success: 'Pure water here has the higher potential.',
      hints: [
        'Compare zero with a negative value.',
        'The higher reading is outside.',
        'Point In and use five ticks.',
      ],
      support: 'Read the vertical line from the higher mark downwards.',
    },
    { solute: -5, pressure: 0, outside: 0 },
    { direction: 'Out', length: 5 },
    { direction: 'In', length: 5 },
  ),
  levelsFor('total', 'pins')(
    {
      id: 'midnight-leaf-l3',
      stage: 4,
      name: 'Above zero',
      story: 'My old lens clipped everything above the zero line.',
      task: 'Place the pins, allowing either one to pass zero.',
      success:
        'The left pressure exceeds the magnitude of its solute potential.',
      hints: [
        'Add each pair separately.',
        'Three upward steps reach zero on the left. Two remain.',
        'Set +0.2 and 0.0 MPa.',
      ],
      support:
        'Pair each downward step with an upward step. Any unmatched chevrons take you above zero.',
    },
    { ls: -3, lp: 5, rs: -7, rp: 7 },
    { left: 0, right: 0 },
    { left: 2, right: 0 },
  ),
  levelsFor('flow', 'pulse')(
    {
      id: 'midnight-leaf-l4',
      stage: 4,
      name: 'The turned arrow',
      story: 'I drew my first arrow using just the striped marks.',
      task: 'Include pressure, then set direction and difference.',
      success:
        'The cell has the greater total despite its more negative solute reading.',
      hints: [
        'Build the inside total.',
        'Compare minus three with minus six.',
        'Point Out and use three ticks.',
      ],
      support:
        'Lay the five pressure steps over the solute band before comparing with the outside.',
    },
    { solute: -8, pressure: 5, outside: -6 },
    { direction: 'In', length: 2 },
    { direction: 'Out', length: 3 },
  ),
  levelsFor('balance', 'portrait')(
    {
      id: 'midnight-leaf-l5',
      stage: 5,
      name: 'Held in light',
      story: 'The light should stand still while the cell presses on its wall.',
      task: 'Keep pressure at +0.3 MPa. Choose the solute potential for zero net movement.',
      success: 'Totals match while solute readings differ.',
      hints: [
        'Match totals.',
        'The filter must begin three ticks below the exterior.',
        'Set −0.6 and +0.3 MPa.',
      ],
      support: 'Trace the bracket back three ticks from the exterior mark.',
    },
    { outside: -3, p: 3, q: 3 },
    { solute: -3, pressure: 3 },
    { solute: -6, pressure: 3 },
  ),
  levelsFor('total', 'pins')(
    {
      id: 'midnight-leaf-l6',
      stage: 5,
      name: 'Twin negatives',
      story: 'Which layer changed more between the two views?',
      task: 'Pin both totals even if they share a height.',
      success:
        'Four extra downward steps are offset by four extra upward steps.',
      hints: [
        'Use separate sums.',
        'Lift the left by five and the right by one.',
        'Set both to −0.4 MPa.',
      ],
      support:
        'Compare the two stripes with their zero marks aligned. Cancel one downward tick for each upward one.',
    },
    { ls: -9, lp: 5, rs: -5, rp: 1 },
    { left: -9, right: -5 },
    { left: -4, right: -4 },
  ),
  levelsFor('flow', 'pulse')(
    {
      id: 'midnight-leaf-l7',
      stage: 6,
      name: 'Still rain',
      story: 'The particles are moving. Should the band move too?',
      task: 'Set the net direction and the potential difference.',
      success: 'Equal opposite movements can leave no net transfer.',
      hints: [
        'Include all six upward steps.',
        'Both totals are −0.3 MPa.',
        'Choose Still and zero ticks.',
      ],
      support:
        'Look at the exchange arrows separately from the net marker. Opposite movements can balance.',
    },
    { solute: -9, pressure: 6, outside: -3 },
    { direction: 'In', length: 6 },
    { direction: 'Still', length: 0 },
  ),
  levelsFor('balance', 'portrait')(
    {
      id: 'midnight-leaf-l8',
      stage: 7,
      name: 'The moving still',
      story: 'Give me a quiet picture, either resting or braced.',
      task: 'Choose zero or +0.5 MPa pressure. Balance the cell with the outside.',
      success:
        'The net band is still. Your pressure ring tells us which portrait we have.',
      hints: [
        'The target sum is minus four.',
        'A higher pressure needs a more negative solute potential.',
        'Use −0.4 with zero, or −0.9 with +0.5 MPa.',
      ],
      support:
        'Follow either bracket down from the outside mark. Each bracket spans the selected pressure.',
    },
    { outside: -4, p: 0, q: 5 },
    { solute: -4, pressure: 5 },
    { solute: -4, pressure: 0 },
  ),
  levelsFor('total', 'pins')(
    {
      id: 'midnight-leaf-r1',
      stage: 4,
      name: 'Low moon',
      story: 'Look above the rim.',
      task: 'Set both pins.',
      success: 'One mark on each side.',
      hints: [
        'Lift each stripe.',
        'One upward step remains on the right.',
        'Use −0.5 and +0.1 MPa.',
      ],
      support:
        'The right bracket crosses zero. Follow the remaining step above it.',
    },
    { ls: -7, lp: 2, rs: -2, rp: 3 },
    { left: -5, right: -1 },
    { left: -5, right: 1 },
  ),
  levelsFor('flow', 'pulse')(
    {
      id: 'midnight-leaf-r2',
      stage: 4,
      name: 'Bright margin',
      story: 'Both marks are negative.',
      task: 'Set the net arrow and length.',
      success: 'Five ticks inward.',
      hints: ['Add one inside.', 'Start outside.', 'Choose In and five ticks.'],
      support: 'Compare both marks together on one signed line.',
    },
    { solute: -8, pressure: 1, outside: -2 },
    { direction: 'Out', length: 5 },
    { direction: 'In', length: 5 },
  ),
  levelsFor('balance', 'portrait')(
    {
      id: 'midnight-leaf-r3',
      stage: 4,
      name: 'Quiet edge',
      story: 'Hold two chevrons.',
      task: 'Balance at +0.2 MPa pressure.',
      success: 'The totals meet.',
      hints: [
        'Aim at minus five.',
        'Begin two below it.',
        'Use −0.7 and +0.2 MPa.',
      ],
      support: 'Trace the pressure span backwards from the outside value.',
    },
    { outside: -5, p: 2, q: 2 },
    { solute: -5, pressure: 2 },
    { solute: -7, pressure: 2 },
  ),
  levelsFor('balance', 'portrait')(
    {
      id: 'midnight-leaf-bonus',
      stage: 8,
      name: 'Reflected leaf',
      story: 'Both reflections press outwards.',
      task: 'Balance with two or four chevrons.',
      success: 'Both possible portraits have turgor.',
      hints: [
        'End at minus two.',
        'Subtract two or four.',
        'Use −0.4 with +0.2 or −0.6 with +0.4 MPa.',
      ],
      support:
        'Compare both pressure spans. A longer upward span needs a lower start.',
    },
    { outside: -2, p: 2, q: 4 },
    { solute: -2, pressure: 4 },
    { solute: -4, pressure: 2 },
  ),
];

// Keep every operation in tenths of a megapascal, including zero crossings.
export function signed(n: number) {
  return (n < 0 ? '−' : n > 0 ? '+' : '') + (Math.abs(n) / 10).toFixed(1);
}
export function mpa(n: number) {
  return signed(n) + ' MPa';
}
export function cell(solute: number, pressure: number) {
  return { solute, pressure, total: solute + pressure };
}
export type Cell = ReturnType<typeof cell>;
export function lenses(level: Level, s: Setup): Cell[] {
  const g = level.goal;
  if (level.mode === 'pins')
    return [cell(Number(g.ls), Number(g.lp)), cell(Number(g.rs), Number(g.rp))];
  if (level.mode === 'pulse')
    return [cell(Number(g.solute), Number(g.pressure))];
  if (level.mode === 'design')
    return [1, 2, 3].map((i) =>
      cell(Number(s['solute' + i]), Number(s['pressure' + i])),
    );
  return [cell(Number(s.solute), Number(s.pressure))];
}
export function net(inside: Cell, outside: number) {
  const d = outside - inside.total;
  return {
    direction: d > 0 ? 'In' : d < 0 ? 'Out' : 'Still',
    length: Math.abs(d),
  };
}
export function windowLight(c: Cell) {
  return `solute ${mpa(c.solute)}, pressure ${mpa(c.pressure)} (${c.pressure ? 'turgid' : 'flaccid'})`;
}

const scale = (
  key: string,
  label: string,
  min: number,
  max: number,
): Control => ({
  kind: 'range',
  key,
  label,
  min,
  max,
  step: 1,
  unit: '',
  format: mpa,
});
const settings = (index = '') => [
  scale(
    'solute' + index,
    (index ? 'Window ' + index + ' · ' : '') + 'Solute filter',
    -9,
    -1,
  ),
  scale(
    'pressure' + index,
    (index ? 'Window ' + index + ' · ' : '') + 'Pressure ring',
    0,
    8,
  ),
];
const scales: Record<string, Control[]> = {
  pins: [
    scale('left', 'Left total pin', -9, 7),
    scale('right', 'Right total pin', -9, 7),
  ],
  pulse: [
    choice('direction', 'Net direction', {
      In: 'In',
      Out: 'Out',
      Still: 'Still',
    }),
    scale('length', 'Band length', 0, 16),
  ],
  portrait: settings(),
  design: [
    scale('outside', 'Outside solution', -6, -1),
    ...settings('1'),
    ...settings('2'),
    ...settings('3'),
  ],
};
const misconceptions: Record<string, string> = {
  'midnight-leaf-l1':
    'Minus eight goes down two more steps. Follow the upward pressure chevrons.',
  'midnight-leaf-l2':
    'Out would start at minus five ticks. Start where the potential is higher.',
  'midnight-leaf-l3':
    'Pure water at atmospheric pressure defines zero. A pressurised cell can have a positive total.',
  'midnight-leaf-l4':
    'Comparing minus eight with minus six leaves out five pressure ticks.',
  'midnight-leaf-l5':
    'Matching solute readings gives a cell total of zero here. The outside is still negative.',
  'midnight-leaf-l6':
    'The two solute marks alone are four ticks apart. Compare the pressure difference as well.',
  'midnight-leaf-l7':
    'Six ticks separate the solute readings. The pressure contribution cancels that difference.',
  'midnight-leaf-l8':
    'Five pressure ticks lift the current total to +0.1 MPa. Lower the filter or release the pressure.',
  'midnight-leaf-r1': 'The right pressure passes zero.',
  'midnight-leaf-r2': 'Minus two is higher than minus seven.',
  'midnight-leaf-r3': 'This total sits two ticks too high.',
  'midnight-leaf-bonus': 'The filter must offset the positive pressure.',
  omitted: 'The pin marks the solute reading alone. Add the pressure.',
  reversed: 'Pressure lifts the total. Add it instead of subtracting it.',
  misplaced: 'Place the pin at the sum of both readings.',
  direction:
    'Begin at the higher total and point towards the lower one. Identical totals give no net transfer.',
  length:
    'Measure the absolute difference. Only a stationary band has zero length.',
  commission:
    'Choose a commissioned pressure before adjusting the solute filter.',
  unequal: 'Adjust the filter until the two water potentials match.',
};
const designMisconceptions: Record<string, string> = {
  window: 'Balance each window with the outside solution.',
  rising: 'Increase pressure strictly from one cell to the next.',
};
const design = levelsFor('balance', 'design')(
  {
    id: 'midnight-leaf-design',
    name: 'Three quiet windows',
    stage: 7,
    story:
      'Compose three cells in the same outside solution with strictly increasing turgor and no net movement.',
    task: 'Set the outside reading. Balance all three windows while increasing pressure from left to right.',
    hints: [
      'Match each cell to the same outside reading.',
      'Increase pressure and lower solute potential by equal steps.',
      'Try −0.3 MPa outside and pressures 0.0, +0.2 and +0.5 MPa.',
    ],
    support: 'Keep all three totals on one level.',
    success: 'Three different pressures, one still band.',
  },
  {},
  {
    outside: -3,
    solute1: -3,
    pressure1: 0,
    solute2: -3,
    pressure2: 0,
    solute3: -3,
    pressure3: 0,
  },
  {
    outside: -3,
    solute1: -3,
    pressure1: 0,
    solute2: -5,
    pressure2: 2,
    solute3: -8,
    pressure3: 5,
  },
);
function evaluate(level: Level, s: Setup) {
  if (!validSetup(scales[level.mode], s)) return no('misplaced');
  const g = level.goal;
  const cells = lenses(level, s);
  if (level.mode === 'design') {
    if (cells.some((c) => c.total !== s.outside)) return no('window');
    return cells[0].pressure < cells[1].pressure &&
      cells[1].pressure < cells[2].pressure
      ? yes
      : no('rising');
  }
  const mistake = (kind: string) =>
    no(
      Object.entries(level.start).every(([key, value]) => s[key] === value)
        ? level.id
        : kind,
    );
  if (level.mode === 'pins') {
    for (const [index, key] of ['left', 'right'].entries()) {
      const pin = s[key];
      const c = cells[index];
      if (pin === c.total) continue;
      if (pin === c.solute) return mistake('omitted');
      if (pin === c.solute - c.pressure) return mistake('reversed');
      return mistake('misplaced');
    }
    return yes;
  }
  if (level.mode === 'pulse') {
    const pulse = net(cells[0], Number(g.outside));
    if (s.direction !== pulse.direction) return mistake('direction');
    return s.length === pulse.length ? yes : mistake('length');
  }
  if (s.pressure !== g.p && s.pressure !== g.q) return mistake('commission');
  return cells[0].total === g.outside ? yes : mistake('unequal');
}
function feedback(level: Level, s: Setup, error: string) {
  const cells = lenses(level, s);
  const g = level.goal;
  const outside = Number(g.outside ?? s.outside);
  const text = misconceptions[error] ?? designMisconceptions[error];
  if (error === 'rising')
    return `${text} Check windows ${cells[0].pressure >= cells[1].pressure ? 'one and two' : 'two and three'}.`;
  if (error === 'window') {
    const i = cells.findIndex((c) => c.total !== outside);
    return `Window ${i + 1} has total ${mpa(cells[i].total)}, outside ${mpa(outside)}. ${text}`;
  }
  if (level.mode === 'pins') {
    const i = s.left === cells[0].total ? 1 : 0;
    const c = cells[i];
    return `${i ? 'Right' : 'Left'} lens. ${text} ${mpa(c.solute)} plus ${mpa(c.pressure)} gives ${mpa(c.total)}.`;
  }
  if (error === 'commission')
    return `${text} The commission asks for ${mpa(Number(g.p))}${g.p === g.q ? '' : ' or ' + mpa(Number(g.q))}.`;
  const total = cells[0].total;
  const readings = `Inside ${mpa(total)}, outside ${mpa(outside)}.`;
  if (level.mode === 'pulse')
    return `${readings} ${text}${error === 'length' ? ' The gap is ' + mpa(Math.abs(total - outside)) + '.' : ''}`;
  return `${text} ${readings} The ${total > outside ? 'inside' : 'outside'} total is higher.`;
}
export const midnightLeaf: GameDefinition = {
  title: 'The Midnight Leaf',
  genre: 'Optical design puzzle',
  setting: 'A dark gallery beneath a translucent leaf',
  role: 'Optical designer',
  guide: {
    name: 'Ari',
    description: 'A projection artist wearing a glowing leaf lens.',
  },
  intro: [
    'I want a still picture in which the water keeps moving. Can those two things happen together?',
    'Eight lenses project different living cells onto a giant leaf. Striped light falls with solute potential. Pressure lifts the second mark.',
  ],
  invitation: 'Look through the lens',
  mission:
    'Set the light levels, predict the movement and design the last cell.',
  badges: {
    finish: 'Light Keeper',
    bounceBack: 'Refocus',
    secure: 'Water Artist',
  },
  collectible: 'lit vein',
  recap: [
    'Add both components.',
    'Compare the totals to predict the net movement.',
    'Equal totals can hide very different pressures.',
  ],
  sceneNotes:
    'Each tick represents 0.1 MPa. Compare snapshots at equal height and temperature. Ignore gravity and matrix effects. The outside solution is open to atmospheric pressure. The membrane passes water and retains solute. The band encodes the initial driving difference, with no prediction of rate or volume.',
  id: 'midnight-leaf',
  skills: [
    {
      id: 'total',
      label: 'Combine components',
      mechanic:
        'Place two light pins on a signed scale from two recorded cell states.',
      objective:
        'Add a non-positive solute potential and a non-negative pressure potential for these cells.',
      evidence:
        'Both pins coincide with the calculated totals, including any zero crossing.',
    },
    {
      id: 'flow',
      label: 'Predict net movement',
      mechanic: 'Shape and orient the light band across the membrane.',
      objective:
        'Water tends to move from higher to lower water potential. Band length measures a potential difference.',
      evidence:
        'Arrow direction and length encode the correct initial sign and magnitude together.',
    },
    {
      id: 'balance',
      label: 'Build equilibrium',
      mechanic:
        'Slide a solute filter and inflate a pressure ring to meet an external light level.',
      objective:
        'Equal total potentials permit different solute concentrations and turgor pressures.',
      evidence:
        'The selected components sum to the outside value and satisfy the commissioned wall pressure.',
    },
  ],
  testLabel: 'Release the water',
  levels: cases.slice(0, 8),
  reviews: cases.slice(8, 11),
  bonus: cases[11],
  design,
  misconceptions,
  designMisconceptions,
  controls: (level) => scales[level.mode],
  evaluate,
  feedback,
  describe(level, s) {
    const cells = lenses(level, s);
    if (level.mode === 'pins')
      return `Left ${windowLight(cells[0])}, pin ${mpa(Number(s.left))}. Right ${windowLight(cells[1])}, pin ${mpa(Number(s.right))}.`;
    const outer = mpa(Number(level.goal.outside ?? s.outside));
    if (level.mode === 'pulse')
      return `Cell with ${windowLight(cells[0])}. Outside ${outer}. Proposed net movement ${s.direction}, driving difference ${mpa(Number(s.length))}.`;
    return `Outside ${outer}. ${cells.map((c, i) => (level.mode === 'design' ? `Window ${i + 1} with ` : 'Cell with ') + windowLight(c)).join('. ')}.`;
  },
  successLine: (level, s) =>
    level.stage === 7 && level.mode === 'portrait'
      ? `${s.pressure ? 'Five chevrons light the wall.' : 'The cell rests at zero pressure.'} ${level.success}`
      : level.success,
  compareEndings: {
    buttonLabel: 'Project the other outline',
    predictionInvite:
      'Before revealing the other outline, predict whether the solute filter must move further below zero when wall pressure increases from 0.0 MPa to +0.5 MPa.',
    prompt:
      'Use the other pressure and a fresh filter. Which cell presses harder against its wall?',
    initialSetup: (s) => ({ ...s, pressure: s.pressure ? 0 : 5 }),
    isDifferent: (first, second) =>
      (first.pressure === 0) !== (second.pressure === 0),
    describeEnding: (_, s) =>
      `${s.pressure ? 'Turgid' : 'Flaccid'} cell. Solute ${mpa(Number(s.solute))}, pressure ${mpa(Number(s.pressure))}. Total −0.4 MPa, zero net movement.`,
    reflection:
      'How can a flaccid cell and a turgid cell have equal total water potential?',
  },
};
