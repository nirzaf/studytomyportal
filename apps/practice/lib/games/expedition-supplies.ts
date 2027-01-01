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
} from './types';

const choose = levelsFor('choose-operation', 'choose');
const twoStep = levelsFor('two-step-problems', 'two-step');
const missing = levelsFor('missing-numbers', 'missing');

export const OPERATIONS: Readonly<Record<string, string>> = {
  add: 'Add (+)',
  subtract: 'Subtract (−)',
  multiply: 'Multiply (×)',
  divide: 'Divide (÷)',
};

export const OP_SYMBOL: Readonly<Record<string, string>> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
};

function apply(op: string, x: number, y: number): number {
  if (op === 'add') return x + y;
  if (op === 'subtract') return x - y;
  if (op === 'multiply') return x * y;
  return y === 0 ? Number.NaN : x / y;
}

function nearMiss(value: number, target: number) {
  if (Math.abs(value - target) === 10) return no('place-value-slip');
  if (Math.abs(value - target) === 1) return no('count-slip');
  return no('result-mismatch');
}

function evaluate(level: Level, setup: Setup) {
  const g = level.goal;
  if (level.mode === 'design-plan' || level.mode === 'plan') {
    const oat = Number(setup.oatPacks);
    const date = Number(setup.datePacks);
    const spend = Number(setup.spend);
    const bars = 4 * oat + 6 * date;
    const cost = 5 * oat + 9 * date;
    if (level.mode === 'design-plan') {
      if (oat === 0 || date === 0) return no('design-no-variety');
      if (bars !== 42) return no('design-wrong-bars');
      if (cost > 57) return no('design-over-budget');
      return spend === cost ? yes : no('design-spend-mismatch');
    }
    if (oat === 0 || date === 0) return no('no-variety');
    if (bars < 30) return no('too-few-bars');
    if (bars > 30) return no('too-many-bars');
    return spend === cost ? yes : no('check-mismatch');
  }
  if (level.mode === 'choose') {
    const result = Number(setup.result);
    if (setup.op !== g.op) {
      return result === apply(String(setup.op), Number(g.x), Number(g.y))
        ? no('wrong-operation')
        : no('operation-mismatch');
    }
    if (result !== Number(g.result)) return nearMiss(result, Number(g.result));
    return Number(setup.check) === Number(g.check) ? yes : no('check-mismatch');
  }
  if (level.mode === 'missing') {
    const value = Number(setup.missing);
    if (setup.op !== g.op) return no('inverse-slip');
    if (value !== Number(g.missing)) {
      if (value === Number(g.slip)) return no('method-slip');
      return nearMiss(value, Number(g.missing));
    }
    return Number(setup.check) === Number(g.check) ? yes : no('check-mismatch');
  }
  // two-step
  const final = Number(setup.final);
  if (final === Number(g.mid) && final !== Number(g.final))
    return no('one-step-only');
  if (setup.op1 !== g.op1 || setup.op2 !== g.op2) {
    if (setup.op1 === g.op2 && setup.op2 === g.op1 && g.op1 !== g.op2)
      return no('step-order');
    return no('wrong-operation');
  }
  if (final !== Number(g.final)) return nearMiss(final, Number(g.final));
  return yes;
}

/** The equation shown in the scene, using the learner's choices. */
export function expeditionEquation(level: Level, setup: Setup): string {
  const g = level.goal;
  const sym = (op: unknown) => OP_SYMBOL[String(op)] ?? '?';
  if (level.mode === 'choose')
    return `${g.x} ${sym(setup.op)} ${g.y} = ${setup.result}`;
  if (level.mode === 'missing') {
    const box = setup.missing;
    if (g.position === 'first')
      return `${box} ${sym(g.equationOp)} ${g.known} = ${g.check}`;
    if (g.position === 'second-subtract')
      return `${g.check} − ${box} = ${g.known}`;
    return `${g.check} ÷ ${box} = ${g.known}`;
  }
  if (level.mode === 'two-step')
    return `Step 1 ${sym(setup.op1)} · Step 2 ${sym(setup.op2)} · Answer ${setup.final}`;
  return `${setup.oatPacks} oat packs + ${setup.datePacks} date packs`;
}

export const expeditionSupplies: GameDefinition = {
  id: 'expedition-supplies',
  title: 'Expedition Supplies',
  genre: 'Expedition packing puzzle',
  setting: 'A base camp with tents, crates, water bottles and snack bars.',
  role: 'Supply officer',
  guide: {
    name: 'Noor',
    description:
      'the expedition leader with the orange cap and the big checklist',
  },
  intro: [
    'Hello! I am Noor. Our expedition leaves at sunrise, and the supplies must be exactly right.',
    'Some jobs need adding, some subtracting, some multiplying and some dividing. Choosing well matters.',
    'Pack the crates, solve two-step problems and find the missing numbers on my checklist.',
  ],
  invitation: 'Open the supply checklist',
  mission:
    'Choose the right operation for each job, solve two-step problems and find missing numbers.',
  testLabel: 'Check the supplies',
  skills: [
    {
      id: 'choose-operation',
      label: 'Choose the operation',
      objective:
        'Decide whether a problem needs addition, subtraction, multiplication or division, and solve it.',
      mechanic:
        'Pick the operation, set the result, then complete an inverse check.',
      evidence:
        'Chooses the operation that matches the story and checks the answer.',
    },
    {
      id: 'two-step-problems',
      label: 'Solve two-step problems',
      objective:
        'Solve problems that need two operations, in the right order, including a supply plan within a budget.',
      mechanic:
        'Choose both operations in order and set the final amount, or plan packs to meet two conditions.',
      evidence: 'Completes both steps in order and states the final amount.',
    },
    {
      id: 'missing-numbers',
      label: 'Find missing numbers',
      objective:
        'Find the missing number in equations using all four operations, by using the inverse operation.',
      mechanic:
        'Choose the working-out operation, set the missing number and the equation total.',
      evidence: 'Uses the inverse operation to find the missing number.',
    },
  ],
  levels: [
    choose(
      {
        id: 'es-share-bottles',
        stage: 2,
        name: 'Sharing the water bottles',
        story:
          'I am Noor. We have 24 water bottles to share equally between 4 explorers.',
        task: 'Choose the operation for 24 shared equally between 4. Set how many bottles each explorer gets, then set the check: 4 × each = □.',
        hints: [
          'Sharing equally means division.',
          '24 ÷ 4. Use the 4 table: 4 × 6 = 24.',
          'Divide, each explorer gets 6, and the check is 24.',
        ],
        success: '24 ÷ 4 = 6 bottles each. Fair shares!',
        support: 'Deal the bottles out one at a time to the 4 explorers.',
      },
      {
        x: 24,
        y: 4,
        op: 'divide',
        result: 6,
        check: 24,
        checkLabel: 'Check: 4 × each = □',
      },
      { op: 'add', result: 28, check: '18' },
      { op: 'divide', result: 6, check: '24' },
    ),
    missing(
      {
        id: 'es-missing-bottles',
        stage: 3,
        name: 'Bottles still to pack',
        story:
          'My checklist says □ + 36 = 84 bottles. Some are packed, 36 more are coming, and we need 84 in all.',
        task: 'Choose the working-out operation to find □ in □ + 36 = 84. Set the missing number and the equation total.',
        hints: [
          'Addition is undone by subtraction.',
          'Work out 84 − 36.',
          'The missing number is 48, and the total is 84.',
        ],
        success: '48 + 36 = 84. The checklist balances!',
        support: 'Count up from 36 to 84, or subtract 36 from 84.',
      },
      {
        op: 'subtract',
        missing: 48,
        slip: 54,
        check: 84,
        position: 'first',
        equationOp: 'add',
        known: 36,
      },
      { op: 'add', missing: 40, check: '72' },
      { op: 'subtract', missing: 48, check: '84' },
    ),
    twoStep(
      {
        id: 'es-bars-two-steps',
        stage: 4,
        name: 'Bars for the climb',
        story:
          'We buy 4 packs with 6 snack bars in each pack. On the climb, the team eats 5 bars.',
        task: 'Choose the operation for step 1 (packs of bars) and step 2 (bars eaten). Then set how many bars are left.',
        hints: [
          'First find how many bars we buy: 4 packs of 6.',
          '4 × 6 = 24 bars. Then 5 are eaten.',
          'Multiply, then subtract. 24 − 5 = 19 bars left.',
        ],
        success: '4 × 6 = 24, then 24 − 5 = 19 bars left.',
        support: 'Draw the 4 packs first. Cross out 5 bars afterwards.',
      },
      {
        op1: 'multiply',
        op2: 'subtract',
        mid: 24,
        final: 19,
        x: 4,
        y: 6,
        z: 5,
      },
      { op1: 'add', op2: 'subtract', final: 10 },
      { op1: 'multiply', op2: 'subtract', final: 19 },
    ),
    choose(
      {
        id: 'es-rope-length',
        stage: 4,
        name: 'Rope for every tent',
        story: 'Each of our 8 tents needs 7 metres of rope.',
        task: 'Choose the operation for 8 lots of 7 metres. Set the total metres of rope, then set the check: total ÷ 8 = □.',
        hints: [
          'Equal lots of 7 means multiplication.',
          '8 × 7. Double 4 × 7 = 28 to get 56.',
          'Multiply, the total is 56 metres, and the check is 7.',
        ],
        success: '8 × 7 = 56 metres of rope.',
        support: 'Count in sevens eight times: 7, 14, 21, 28, 35, 42, 49, 56.',
      },
      {
        x: 8,
        y: 7,
        op: 'multiply',
        result: 56,
        check: 7,
        checkLabel: 'Check: total ÷ 8 = □',
      },
      { op: 'add', result: 15, check: '5' },
      { op: 'multiply', result: 56, check: '7' },
    ),
    missing(
      {
        id: 'es-missing-eaten',
        stage: 4,
        name: 'How many were eaten',
        story:
          'We started with 96 bars. After the trek, 58 bars are left. My checklist says 96 − □ = 58.',
        task: 'Choose the working-out operation to find □ in 96 − □ = 58. Set the missing number and the starting total.',
        hints: [
          'The missing part is the difference between 96 and 58.',
          'Work out 96 − 58. Count up from 58 to 96 if it helps.',
          'The missing number is 38, and the starting total is 96.',
        ],
        success: '96 − 38 = 58. Thirty-eight bars were eaten!',
        support: 'A bar model helps: 96 split into 58 left and the part eaten.',
      },
      {
        op: 'subtract',
        missing: 38,
        slip: 42,
        check: 96,
        position: 'second-subtract',
        known: 58,
      },
      { op: 'add', missing: 40, check: '84' },
      { op: 'subtract', missing: 38, check: '96' },
    ),
    choose(
      {
        id: 'es-tent-change',
        stage: 5,
        name: 'Change for the tent',
        story: 'A new tent costs QAR 64. Noor pays with QAR 100.',
        task: 'Choose the operation for the change from QAR 100. Set the change in QAR, then set the check: change + 64 = □.',
        hints: [
          'Change is the difference between 100 and 64.',
          'Count up from 64 to 100: 64 to 70 is 6, then 30 more.',
          'Subtract. The change is QAR 36, and the check is 100.',
        ],
        success: 'QAR 100 − QAR 64 = QAR 36 change.',
        support:
          'Count up from the price to the money paid. The jump is the change.',
      },
      {
        x: 100,
        y: 64,
        op: 'subtract',
        result: 36,
        check: 100,
        checkLabel: 'Check: change + 64 = □',
      },
      { op: 'add', result: 60, check: '88' },
      { op: 'subtract', result: 36, check: '100' },
    ),
    missing(
      {
        id: 'es-missing-teams',
        stage: 6,
        name: 'Teams for the river crossing',
        story:
          '72 explorers split into equal teams. Each team has 9 explorers. My checklist says 72 ÷ □ = 9.',
        task: 'Choose the working-out operation to find □ in 72 ÷ □ = 9. Set the missing number and the starting total.',
        hints: [
          'Think of the 9 table: what times 9 makes 72?',
          '8 × 9 = 72, so 72 ÷ 9 = 8.',
          'Divide to work it out. The missing number is 8 teams, and the total is 72.',
        ],
        success: '72 ÷ 8 = 9 explorers in each of the 8 teams.',
        support:
          'Division and multiplication undo each other. Use the fact you know.',
      },
      {
        op: 'divide',
        missing: 8,
        slip: 63,
        check: 72,
        position: 'second-divide',
        known: 9,
      },
      { op: 'subtract', missing: 63, check: '60' },
      { op: 'divide', missing: 8, check: '72' },
    ),
    {
      id: 'es-final-plan',
      stage: 7,
      skill: 'two-step-problems',
      mode: 'plan',
      name: 'The final supply plan',
      story:
        'For the last day we need exactly 30 snack bars, with at least one pack of each kind, spending at most QAR 42. Oat packs hold 4 bars and cost QAR 5. Date packs hold 6 bars and cost QAR 9.',
      task: 'Plan the packs: exactly 30 bars, at least one oat pack and one date pack, spending at most QAR 42. Set the packs and the exact spend in QAR.',
      hints: [
        'Try different numbers of date packs and count the bars.',
        '1 date pack leaves 24 bars, which is 6 oat packs. 3 date packs leaves 12 bars, which is 3 oat packs.',
        '6 oat and 1 date spends QAR 39. 3 oat and 3 date spends QAR 42. Both work!',
      ],
      success:
        '6 oat packs and 1 date pack: 30 bars for QAR 39. Plan approved!',
      support:
        'Make a table. For each number of date packs, work out the bars left for oat packs.',
      goal: { bars: 30, budget: 42 },
      start: { oatPacks: 2, datePacks: 2, spend: '33' },
      solution: { oatPacks: 6, datePacks: 1, spend: '39' },
    },
  ],
  reviews: [
    choose(
      {
        id: 'es-choose-review',
        stage: 4,
        name: 'Two crates together',
        story: 'One crate holds 47 bottles and another holds 38 bottles.',
        task: 'Choose the operation for 47 and 38 together. Set the total bottles, then set the check: total − 38 = □.',
        hints: [
          'Putting two amounts together means addition.',
          '47 + 38: 47 + 30 = 77, then add 8.',
          'Add. The total is 85 bottles, and the check is 47.',
        ],
        success: '47 + 38 = 85 bottles.',
        support: 'Add the tens first, then the ones: 40 + 30 and 7 + 8.',
      },
      {
        x: 47,
        y: 38,
        op: 'add',
        result: 85,
        check: 47,
        checkLabel: 'Check: total − 38 = □',
      },
      { op: 'subtract', result: 9, check: '35' },
      { op: 'add', result: 85, check: '47' },
    ),
    missing(
      {
        id: 'es-missing-review',
        stage: 4,
        name: 'Packs on the checklist',
        story: 'My checklist says □ × 8 = 56 bars, with 8 bars in each pack.',
        task: 'Choose the working-out operation to find □ in □ × 8 = 56. Set the missing number and the equation total.',
        hints: [
          'Multiplication is undone by division.',
          'Work out 56 ÷ 8 using the 8 table.',
          'The missing number is 7 packs, and the total is 56.',
        ],
        success: '7 × 8 = 56. Seven packs on the checklist.',
        support: 'Count in eights to 56 and count how many eights you said.',
      },
      {
        op: 'divide',
        missing: 7,
        slip: 48,
        check: 56,
        position: 'first',
        equationOp: 'multiply',
        known: 8,
      },
      { op: 'subtract', missing: 48, check: '44' },
      { op: 'divide', missing: 7, check: '56' },
    ),
    twoStep(
      {
        id: 'es-two-step-review',
        stage: 4,
        name: 'Share, then buy more',
        story:
          '48 bottles are shared equally between 6 explorers. Then Noor buys 15 more bottles for the camp.',
        task: 'Choose the operation for step 1 (sharing) and step 2 (buying more). Then set the final number of bottles Noor is counting.',
        hints: [
          'First share: 48 ÷ 6.',
          '48 ÷ 6 = 8. Then add the 15 new bottles.',
          'Divide, then add. 8 + 15 = 23.',
        ],
        success: '48 ÷ 6 = 8, then 8 + 15 = 23.',
        support: 'Do the sharing first. Only then add the new bottles.',
      },
      { op1: 'divide', op2: 'add', mid: 8, final: 23, x: 48, y: 6, z: 15 },
      { op1: 'add', op2: 'add', final: 60 },
      { op1: 'divide', op2: 'add', final: 23 },
    ),
  ],
  bonus: twoStep(
    {
      id: 'es-bonus-river',
      stage: 8,
      name: 'Boats on the river',
      story:
        '45 explorers wait on one bank and 27 on the other. Boats carry 8 explorers each, and every boat is full.',
      task: 'Choose the operation for step 1 (all the explorers) and step 2 (boats of 8). Then set how many boats are needed.',
      hints: [
        'First add the two banks together: 45 + 27.',
        '45 + 27 = 72 explorers. Then share them into boats of 8.',
        'Add, then divide. 72 ÷ 8 = 9 boats.',
      ],
      success: '45 + 27 = 72, then 72 ÷ 8 = 9 boats.',
      support:
        'Find the total number of explorers before you think about boats.',
    },
    { op1: 'add', op2: 'divide', mid: 72, final: 9, x: 45, y: 27, z: 8 },
    { op1: 'subtract', op2: 'divide', final: 2 },
    { op1: 'add', op2: 'divide', final: 9 },
  ),
  badges: {
    finish: 'Supply Officer',
    bounceBack: 'Checklist Checker',
    secure: 'Expedition Planner',
  },
  collectible: 'packed crate',
  recap: [
    'Sharing equally is division, equal lots are multiplication, and change is subtraction.',
    'Two-step problems need both steps, in the right order.',
    'Missing numbers can be found by working backwards with a fact you know.',
  ],
  sceneNotes:
    'A base camp with tents and crates. The board shows the equation or supply plan the learner has set.',
  controls(level) {
    if (level.mode === 'plan' || level.mode === 'design-plan') {
      const max = level.mode === 'plan' ? 8 : 10;
      const spends =
        level.mode === 'plan'
          ? [33, 36, 39, 42, 45, 48]
          : [48, 51, 54, 57, 60, 63];
      return [
        range('oatPacks', 'Oat packs (4 bars, QAR 5)', 0, max, 1, ''),
        range('datePacks', 'Date packs (6 bars, QAR 9)', 0, max, 1, ''),
        choice(
          'spend',
          'Exact spend (QAR)',
          Object.fromEntries(spends.map((v) => [String(v), `QAR ${v}`])),
        ),
      ] as Control[];
    }
    if (level.mode === 'two-step')
      return [
        choice('op1', 'Step 1 operation', OPERATIONS),
        choice('op2', 'Step 2 operation', OPERATIONS),
        range('final', 'Final amount', 0, 72, 1, ''),
      ] as Control[];
    const check = Number(level.goal.check);
    const offsets = check < 20 ? [-2, -1, 0, 1, 2] : [-12, -6, 0, 6, 12];
    const options = offsets
      .map((d) => check + d)
      .filter((v, i, all) => v >= 0 && all.indexOf(v) === i);
    const checkControl = choice(
      'check',
      level.mode === 'choose'
        ? String(level.goal.checkLabel)
        : 'Equation total',
      Object.fromEntries(options.map((v) => [String(v), String(v)])),
    );
    if (level.mode === 'choose')
      return [
        choice('op', 'Operation', OPERATIONS),
        range(
          'result',
          'Result',
          0,
          Math.min(100, Number(level.goal.result) + 24),
          1,
          '',
        ),
        checkControl,
      ] as Control[];
    return [
      choice('op', 'Working-out operation', OPERATIONS),
      range(
        'missing',
        'Missing number □',
        0,
        Math.max(70, Number(level.goal.missing) + 30),
        1,
        '',
      ),
      checkControl,
    ] as Control[];
  },
  evaluate,
  describe(level, setup) {
    if (level.mode === 'plan')
      return `Your plan has ${setup.oatPacks} oat packs and ${setup.datePacks} date packs, spending QAR ${setup.spend}. The team needs exactly 30 bars, at least one pack of each kind, for at most QAR 42.`;
    if (level.mode === 'design-plan')
      return `Your design has ${setup.oatPacks} oat packs and ${setup.datePacks} date packs, spending QAR ${setup.spend}. It should make exactly 42 bars with at least one pack of each kind, for at most QAR 57.`;
    return `At base camp the board shows ${expeditionEquation(level, setup)}. Noor is checking it against the checklist.`;
  },
  misconceptions: {
    'wrong-operation':
      'That operation does not match the story. Ask: am I sharing, making equal lots, finding a difference, or putting amounts together?',
    'operation-mismatch':
      'The operation and the result do not match each other or the story. Choose the operation first, then work it out.',
    'inverse-slip':
      'That operation does not find the missing number. Think about which part is missing: a whole, a part of the whole, or a number of equal groups.',
    'method-slip':
      'That answer comes from a slip in the method. Use the inverse operation carefully, step by step.',
    'one-step-only':
      'That is only the answer to step 1. There is a second step to do.',
    'step-order':
      'The two operations are in the wrong order. Do the first part of the story first.',
    'place-value-slip': 'You are out by exactly 10. Check the tens digit.',
    'count-slip': 'You are out by one. Count again carefully.',
    'result-mismatch':
      'The amount is not right yet. Work it out again, perhaps with a drawing or a known fact.',
    'check-mismatch':
      'The main answer fits, but the check does not. Use the inverse operation to check it.',
    'no-variety': 'The plan needs at least one pack of each kind.',
    'too-few-bars':
      'That plan makes fewer than 30 bars. The team needs exactly 30.',
    'too-many-bars':
      'That plan makes more than 30 bars. The team needs exactly 30.',
  },
  successLine: (level, setup) =>
    level.id === 'es-final-plan' && Number(setup.oatPacks) === 3
      ? '3 oat packs and 3 date packs: 30 bars for QAR 42. A different plan, just as good!'
      : level.success,
  compareEndings: {
    buttonLabel: 'Plan it another way',
    prompt:
      'Predict first: is there another plan with exactly 30 bars, at least one pack of each kind, spending at most QAR 42? Now find a plan with a different number of oat packs from your first ending.',
    reflection:
      'Why do both plans make 30 bars but cost different amounts? Which pack gives more bars for each riyal?',
    sameEnding:
      'That uses the same number of oat packs as your first plan. Try a different mix.',
    isDifferent: (first, second) =>
      Number(first.oatPacks) !== Number(second.oatPacks),
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      `${setup.oatPacks} oat packs and ${setup.datePacks} date packs · QAR ${setup.spend}`,
  },
  design: {
    id: 'expedition-supplies-design',
    name: 'Design the big trek plan',
    stage: 7,
    skill: 'two-step-problems',
    mode: 'design-plan',
    story: 'Can you design a supply plan for the big trek?',
    task: 'Design a plan with exactly 42 bars, at least one oat pack (4 bars, QAR 5) and one date pack (6 bars, QAR 9), spending at most QAR 57. Set the packs and the exact spend.',
    goal: { bars: 42, budget: 57 },
    start: { oatPacks: 3, datePacks: 3, spend: '54' },
    solution: { oatPacks: 9, datePacks: 1, spend: '54' },
    hints: [
      'Try different numbers of date packs and count the bars left.',
      '1 date pack leaves 36 bars, which is 9 oat packs.',
      '9 oat and 1 date spends QAR 54. 6 oat and 3 date spends QAR 57. Both work!',
    ],
    success: 'Exactly 42 bars within budget. A fine design, supply officer!',
    support: 'Make a table of date packs, bars left, and oat packs needed.',
  },
  designMisconceptions: {
    'design-no-variety': 'Your design needs at least one pack of each kind.',
    'design-wrong-bars':
      'Your design does not make exactly 42 bars yet. Count 4 bars per oat pack and 6 per date pack.',
    'design-over-budget':
      'That design makes 42 bars but spends more than QAR 57. Oat packs are cheaper per bar.',
    'design-spend-mismatch':
      'The packs fit, but the spend is wrong. Oat packs cost QAR 5 and date packs cost QAR 9.',
  },
};
