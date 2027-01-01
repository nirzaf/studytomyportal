import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Stage,
} from './types';

export const components = {
  cell: 'Cell',
  lamp: 'Lamp',
  motor: 'Motor',
  buzzer: 'Buzzer',
  switch: 'Switch',
  wire: 'Wire',
} as const;
export type Component = keyof typeof components;
export type Output = 'lamp' | 'buzzer' | 'motor';

/** Written descriptions of the original schematic tiles, usable without sight. */
export const symbols = {
  cell: 'Long and short parallel lines',
  lamp: 'Circle with a cross',
  motor: 'Circle with M',
  buzzer: 'Bell outline with two terminals',
  switch: 'Two contacts with a movable arm',
  wire: 'Straight unbroken line',
} as const;

const settings = {
  cells: { '1': 'One cell', '2': 'Two cells', '3': 'Three cells' },
  voltage: { '3': '1.5 V each', '6': '3 V each' },
  loads: {
    '1': 'One output',
    '2': 'Two identical outputs',
    '3': 'Three identical outputs',
  },
  gate: { closed: 'Closed · complete', open: 'Open · break' },
};
export const predictions = {
  higher: 'Stronger output',
  lower: 'Weaker output',
  same: 'Same output',
  off: 'All outputs stop',
} as const;
export type Prediction = keyof typeof predictions;
const circuitKeys = ['cells', 'voltage', 'loads', 'gate'] as const;
const labels = {
  cells: 'Cell count',
  voltage: 'Voltage per cell',
  loads: 'Number of identical outputs',
  gate: 'Switch position',
} as const;
type Variable = keyof typeof labels;

/** A scaled integer supply per equal model load. No measured brightness, dB or RPM. */
export function outputIndex(s: Setup): number {
  if (s.gate !== 'closed') return 0;
  const c = Number(s.cells),
    v = Number(s.voltage),
    n = Number(s.loads);
  return (c * v) / n;
}
export function reference(level: Pick<Level, 'goal'>): Setup {
  return {
    cells: level.goal.cells,
    voltage: level.goal.voltage,
    loads: level.goal.loads,
    gate: level.goal.gate,
  };
}
export function relation(level: Pick<Level, 'goal'>, s: Setup): Prediction {
  const a = outputIndex(reference(level));
  const b = outputIndex(s);
  return b === 0 ? 'off' : b > a ? 'higher' : b < a ? 'lower' : 'same';
}
export function observation(level: Level, s: Setup): string {
  const kind = level.goal.output as Output;
  const result = relation(level, s);
  if (result === 'off') return 'Open switch: every output is off.';
  const state =
    kind === 'lamp'
      ? { higher: 'Brighter', lower: 'Dimmer', same: 'Same brightness' }
      : kind === 'buzzer'
        ? { higher: 'Louder', lower: 'Quieter', same: 'Same loudness' }
        : { higher: 'Faster', lower: 'Slower', same: 'Same speed' };
  return result === 'same'
    ? state[result] + ' as reference (equal model output).'
    : state[result] + ' than reference (model output).';
}
function config(
  cells: number,
  volts2: number,
  loads: number,
  gate = 'closed',
): Setup {
  return {
    cells: String(cells),
    voltage: String(volts2),
    loads: String(loads),
    gate,
  };
}
const symbolPair = (
  id: string,
  stage: Stage,
  name: string,
  first: Component,
  second: Component,
): Level => ({
  id,
  stage,
  skill: 'schematics',
  name,
  mode: 'symbols',
  goal: { first, second },
  story:
    'The workshop has two labelled physical parts. Prepare the matching blueprint tiles to repair the signal board.',
  task: 'Match both component symbols to their physical parts.',
  start: {
    a: first === 'cell' ? 'switch' : 'cell',
    b: second === 'wire' ? 'motor' : 'wire',
  },
  solution: { a: first, b: second },
  hints: [
    'The picture and the blueprint represent the same component.',
    'Match the shape of the symbol, not the colour of the part.',
    `${components[first]}: ${symbols[first].toLowerCase()}. ${components[second]}: ${symbols[second].toLowerCase()}.`,
  ],
  success:
    'Both blueprint tiles match the real parts. The diagram can be read without colour or decoration.',
  support:
    'A symbol is a shared drawing convention, not a photograph. Inspect each component name and the shape of its tile.',
});
function compare(
  id: string,
  stage: Stage,
  name: string,
  kind: Output,
  base: Setup,
  variable: Variable,
  target: string,
  start: Setup,
): Level {
  const result = { ...base, [variable]: target };
  const goal = { ...base, output: kind, variable, target };
  const task =
    variable === 'gate'
      ? 'Open the test switch, keep the other parts unchanged, and predict what happens to every output.'
      : `Change only the ${labels[variable].toLowerCase()} to ${settings[variable][target as never]}, and predict the test output.`;
  const predicted = relation({ goal }, result);
  return {
    id,
    stage,
    skill: 'investigation',
    name,
    mode: 'compare',
    goal,
    story:
      'Leave the reference circuit untouched. Test one change on the second series circuit so the comparison is fair.',
    task,
    start: { ...start, predict: 'same' },
    solution: { ...result, predict: predicted },
    hints: [
      'Read the reference settings. Both paths use identical virtual output units.',
      'Change only the named variable; an open switch breaks the whole loop.',
      `${task} Choose ${predictions[predicted].toLowerCase()}.`,
    ],
    success:
      'Evidence recorded. One changed variable lets us compare the outputs fairly.',
    support:
      'A fair comparison is a pair of circuits with exactly one deliberate difference. Trace the loop and check the reference settings before testing.',
  };
}
function match(
  id: string,
  stage: Stage,
  name: string,
  base: Setup,
  kind: Output,
): Level {
  return {
    id,
    stage,
    skill: 'investigation',
    name,
    mode: 'match',
    goal: { ...base, output: kind },
    story:
      'Two signal boards must give the same model output per component. The new board is allowed to use a different supply and load count.',
    task: 'Build a different closed series circuit with equal model output per identical component. Predict the relation before testing.',
    start: { ...config(1, 3, 3, 'open'), predict: 'higher' },
    solution: { ...config(2, 3, 2), predict: 'same' },
    hints: [
      'Keep the circuit complete. The output depends on the supply and identical load count.',
      'A stronger supply can be shared by more identical outputs. Try two cells and two outputs.',
      'Two 1.5 V cells with two identical outputs match one 1.5 V cell with one output in this ideal model. Predict the same output.',
    ],
    success:
      'The new configuration has equal model output per identical component. More than one design can work.',
    support:
      'Match the share of the model supply per identical load, not simply the total number of cells. Compare the result without claiming exact real-world brightness or speed.',
  };
}
export const auroraSwitchworks: GameDefinition = {
  id: 'aurora-switchworks',
  title: 'Aurora Switchworks: Signal the City',
  genre: 'Circuit blueprint and controlled experiments',
  setting:
    'A miniature alpine observatory with twin brass-and-glass electrical workbenches under the aurora.',
  role: 'Signal engineer',
  guide: { name: 'TOMY', description: 'your friendly orange workshop robot' },
  intro: [
    'Welcome to the signal workshop. Match physical parts to their blueprint shapes.',
    'Use the two series benches to predict how the cell supply, number of outputs or switch affects the signal.',
    'These are virtual, idealised comparisons. Real electrical components have different ratings and responses. Do not build or modify real circuits from this game.',
  ],
  invitation:
    'The city signals are waiting. Read the diagram, build a fair test, then press the test switch.',
  mission:
    'Complete the signal workshop by interpreting symbols and comparing series circuits.',
  testLabel: 'Test the signal',
  skills: [
    {
      id: 'schematics',
      label: 'Build the blueprint',
      objective:
        'Match conventional schematic symbols to physical cells, lamps, motors, buzzers, switches and wires.',
      mechanic: 'Fit two blueprint tiles to labelled workshop parts.',
      evidence: 'Correct pairings in original multi-part tasks.',
    },
    {
      id: 'investigation',
      label: 'Compare signal strength',
      objective:
        'Investigate how changing cell number, cell voltage, identical series load count or switch position affects model outputs.',
      mechanic:
        'Manipulate a proposed series circuit beside a fixed reference and predict the observed direction of change.',
      evidence:
        'Chooses controlled changes and correct predictions; compares equivalent model configurations.',
    },
  ],
  levels: [
    symbolPair('as-cell-wire', 2, 'Workshop blueprint', 'cell', 'wire'),
    compare(
      'as-switch',
      3,
      'Break the loop',
      'lamp',
      config(1, 3, 1),
      'gate',
      'open',
      config(1, 3, 1),
    ),
    symbolPair('as-lamp-switch', 4, 'Glass and contacts', 'lamp', 'switch'),
    compare(
      'as-cells',
      4,
      'Lift the beacon',
      'lamp',
      config(1, 3, 1),
      'cells',
      '2',
      config(1, 3, 1),
    ),
    compare(
      'as-voltage',
      5,
      'Alarm comparison',
      'buzzer',
      config(1, 6, 1),
      'voltage',
      '3',
      config(1, 6, 1),
    ),
    symbolPair(
      'as-motor-buzzer',
      5,
      'Motion and sound tiles',
      'motor',
      'buzzer',
    ),
    compare(
      'as-loads',
      6,
      'Twin rotor trial',
      'motor',
      config(2, 3, 1),
      'loads',
      '2',
      config(2, 3, 1),
    ),
    match('as-match', 7, 'Equal signals', config(1, 3, 1), 'lamp'),
  ],
  reviews: [
    symbolPair('as-symbol-review', 4, 'Blueprint exchange', 'buzzer', 'cell'),
    compare(
      'as-review',
      4,
      'Keep the comparison fair',
      'lamp',
      config(2, 3, 2),
      'loads',
      '1',
      config(1, 6, 2),
    ),
  ],
  bonus: compare(
    'as-bonus',
    8,
    'Wind machine trial',
    'motor',
    config(1, 3, 2),
    'voltage',
    '6',
    config(1, 3, 2),
  ),
  design: match(
    'as-design',
    8,
    'Independent signal workshop',
    config(1, 3, 1),
    'buzzer',
  ),
  misconceptions: {
    tileA:
      'The first tile does not match its physical component. Compare its symbol shape and the part name.',
    tileB:
      'The second tile does not match its physical component. Recheck its symbol shape and the part name.',
    changed:
      'The test settings do not isolate the requested variable. Match the reference on all other controls and make the requested change.',
    open: 'An open switch breaks this single series loop. Close the switch for a working equal-output comparison.',
    identical:
      'This is the reference configuration itself. Make a different working board with the same model output per component.',
    unequal:
      'The output per identical load is not the same. Compare supply and number of identical loads together.',
    prediction:
      'The circuit settings fit the task, but the predicted change does not match this model. Read the comparison observation and try a different prediction.',
  },
  badges: {
    finish: 'Signal Keeper',
    bounceBack: 'Switchback Engineer',
    secure: 'Circuit Investigator',
  },
  collectible: 'signal stamp',
  recap: [
    'Circuit symbols are standard drawings of components and connecting wires.',
    'A series circuit has one complete path. Opening a switch stops every output.',
    'In our ideal model, increasing the supply with other parts unchanged strengthens the output; adding identical series loads at fixed supply weakens each output. Real components have ratings and different responses.',
  ],
  sceneNotes:
    'Physical component and schematic tile shapes, then paired single-loop circuit diagrams. Closed connections and open switch gaps are explicit, not merely coloured. Equal idealised loads share supply; qualitative comparison only. Decorative aurora/glow is not a charge model. No real construction advice or exact real-world electrical output claims.',
  controls: (l) =>
    l.mode === 'symbols'
      ? [
          choice('a', 'First blueprint tile', symbols),
          choice('b', 'Second blueprint tile', symbols),
        ]
      : [
          choice('cells', labels.cells, settings.cells),
          choice('voltage', labels.voltage, settings.voltage),
          choice('loads', labels.loads, settings.loads),
          choice('gate', labels.gate, settings.gate),
          choice('predict', 'Predict test result', predictions),
        ],
  evaluate: (l, s) => {
    if (l.mode === 'symbols')
      return s.a !== l.goal.first
        ? no('tileA')
        : s.b !== l.goal.second
          ? no('tileB')
          : yes;
    const a = reference(l);
    if (
      !circuitKeys.every((key) => Object.hasOwn(settings[key], String(s[key])))
    )
      return no('changed');
    if (l.mode === 'compare') {
      const expected = { ...a, [String(l.goal.variable)]: l.goal.target };
      if (circuitKeys.some((k) => s[k] !== expected[k])) return no('changed');
    } else {
      if (s.gate !== 'closed') return no('open');
      if (circuitKeys.every((k) => s[k] === a[k])) return no('identical');
      if (relation(l, s) !== 'same') return no('unequal');
    }
    return s.predict !== relation(l, s) ? no('prediction') : yes;
  },
  describe: (l, s, tested = false) => {
    if (l.mode === 'symbols')
      return `First component: ${components[l.goal.first as Component]}. Proposed tile: ${symbols[s.a as Component]}. Second component: ${components[l.goal.second as Component]}. Proposed tile: ${symbols[s.b as Component]}.${tested ? ` ${s.a === l.goal.first ? 'First matches.' : 'First does not match.'} ${s.b === l.goal.second ? 'Second matches.' : 'Second does not match.'}` : ''}`;
    const a = reference(l),
      display = (n: Setup) =>
        `${n.cells} ${n.cells === '1' ? 'cell' : 'cells'}, ${Number(n.voltage) / 2} V per cell, ${n.loads} ${l.goal.output}${n.loads === '1' ? '' : 's'}, switch ${n.gate}.`;
    return `Reference: ${display(a)} Test: ${display(s)} Prediction: ${predictions[s.predict as Prediction]}.${tested ? ` Observation: ${observation(l, s)}` : ' Test to reveal the comparison.'}`;
  },
  compareEndings: {
    buttonLabel: 'Try another equal signal',
    prompt:
      'Build another different working arrangement with equal output per identical load.',
    reflection:
      'How can a greater supply and more identical series components produce the same model output per component?',
    isDifferent: (a, b) => circuitKeys.some((k) => a[k] !== b[k]),
    describeEnding: (_l, s) =>
      `${s.cells} ${s.cells === '1' ? 'cell' : 'cells'}, ${Number(s.voltage) / 2} V each, ${s.loads} ${s.loads === '1' ? 'output' : 'identical outputs'}.`,
  },
  tone: (l, s) =>
    l.goal.output === 'buzzer' && s.gate === 'closed'
      ? { frequency: 440, volume: Math.min(0.28, outputIndex(s) / 70) }
      : null,
};
