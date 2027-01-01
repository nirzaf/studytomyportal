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

const facts = levelsFor('honey-facts', 'frames');
const division = levelsFor('honey-division', 'jars');
const scaling = levelsFor('honey-scaling', 'recipe');

/** Labels for the two group controls (a = groups, b = in each group). */
export function honeyLabels(level: Level): readonly [string, string, string] {
  if (level.mode === 'frames')
    return ['Honey frames', 'Cells in each frame', 'Total cells'];
  if (level.mode === 'jars')
    return level.goal.kind === 'grouping'
      ? ['Groups of cells', 'Cells in each group', 'Check total (cells)']
      : ['Honey jars', 'Spoonfuls in each jar', 'Check total (spoonfuls)'];
  return level.goal.kind === 'missing'
    ? ['Trays needed', 'Spoonfuls on each tray', 'Total spoonfuls']
    : ['Times as much (scale)', 'Spoonfuls in one part', 'Total spoonfuls'];
}

function evaluate(level: Level, setup: Setup) {
  const g = level.goal;
  if (level.mode === 'design-frames') {
    const a1 = Number(setup.framesA);
    const b1 = Number(setup.perA);
    const a2 = Number(setup.framesB);
    const b2 = Number(setup.perB);
    if (a1 === a2 && b1 === b2) return no('design-same-shape');
    if (a1 * b1 !== a2 * b2) return no('design-unequal-totals');
    return a1 * b1 === 24 ? yes : no('design-wrong-total');
  }
  const a = Number(setup.a);
  const b = Number(setup.b);
  const total = Number(setup.total);
  const ga = Number(g.a);
  const gb = Number(g.b);
  const gt = Number(g.total);
  if (a === ga && b === gb && total === gt) return yes;
  // The finale also accepts a second, different grouping of the same total.
  if (
    g.altA !== undefined &&
    a === Number(g.altA) &&
    b === Number(g.altB) &&
    total === gt
  )
    return yes;
  if (a === gb && b === ga && ga !== gb) return no('swapped-groups');
  if (a === ga && b === gb) {
    if (total === a + b) return no('added-instead');
    if (Math.abs(total - gt) === gb) return no('neighbour-fact');
    return no('total-mismatch');
  }
  if (a * b === gt && total === gt) return no('different-grouping');
  if (a === ga || b === gb) return no('group-size');
  return no('count-groups');
}

export const honeycombWorks: GameDefinition = {
  id: 'honeycomb-works',
  title: 'The Honeycomb Works',
  genre: 'Honey workshop puzzle',
  setting: 'A sunny honey workshop with hexagonal frames, jars and cake trays.',
  role: 'Honey maker',
  guide: {
    name: 'Mira',
    description: 'the beekeeper in the straw hat who counts in equal groups',
  },
  intro: [
    'Hello! I am Mira. My bees fill honeycomb frames, cell by cell.',
    'Frames, jars and trays all come in equal groups. Equal groups are multiplication and division.',
    'Build the groups, share the honey fairly and scale up my cake recipe.',
  ],
  invitation: 'Open the honey workshop',
  mission:
    'Fill the frames and jars using the 3, 4 and 8 times tables and their division facts.',
  testLabel: 'Seal the honey',
  skills: [
    {
      id: 'honey-facts',
      label: 'Use the 3, 4 and 8 tables',
      objective:
        'Recall and use multiplication facts for the 3, 4 and 8 tables with frames and groups.',
      mechanic: 'Build honey frames with equal cells and set the total.',
      evidence: 'Builds the asked-for frames and states the correct total.',
    },
    {
      id: 'honey-division',
      label: 'Divide by sharing and grouping',
      objective:
        'Use division as sharing equally and as grouping, as the inverse of multiplication.',
      mechanic:
        'Share spoonfuls into jars or group cells, then check with multiplication.',
      evidence: 'Shares or groups correctly and checks with the inverse fact.',
    },
    {
      id: 'honey-scaling',
      label: 'Scale up and find missing factors',
      objective:
        'Scale a recipe by 3, 4 or 8 and find a missing factor using known facts.',
      mechanic:
        'Set the scale and the amount in one part, then the scaled total.',
      evidence: 'Scales an amount correctly or finds the missing factor.',
    },
  ],
  levels: [
    facts(
      {
        id: 'hw-three-frames',
        stage: 2,
        name: 'Three frames of four',
        story:
          'I am Mira. The bees have filled 3 frames, with 4 cells in each frame.',
        task: 'Set 3 honey frames with 4 cells in each frame. Then set the total number of cells.',
        hints: [
          'Count in fours: 4, 8, 12.',
          '3 lots of 4 is 4 + 4 + 4.',
          '3 frames of 4 makes 12 cells.',
        ],
        success: '3 × 4 = 12. The first frames are sealed!',
        support: 'Point to each frame as you count 4, 8, 12.',
      },
      { a: 3, b: 4, total: 12 },
      { a: 2, b: 4, total: '8' },
      { a: 3, b: 4, total: '12' },
    ),
    division(
      {
        id: 'hw-share-jars',
        stage: 3,
        name: 'Sharing into jars',
        story: 'We have 24 spoonfuls of honey to share equally into 4 jars.',
        task: 'Set 4 jars and the spoonfuls in each jar. Then set the check total.',
        hints: [
          'Sharing equally is division: 24 ÷ 4.',
          'Use the 4 table: 4 × 6 = 24.',
          'Each jar gets 6 spoonfuls. The check total is 24.',
        ],
        success: '24 ÷ 4 = 6, because 4 × 6 = 24.',
        support:
          'Deal the spoonfuls out one at a time to the 4 jars, like cards.',
      },
      { a: 4, b: 6, total: 24, kind: 'sharing' },
      { a: 4, b: 4, total: '18' },
      { a: 4, b: 6, total: '24' },
    ),
    scaling(
      {
        id: 'hw-cake-three-times',
        stage: 4,
        name: 'A cake three times as big',
        story:
          'One small honey cake uses 4 spoonfuls. Today we need a cake 3 times as big.',
        task: 'Set the scale to 3 times as much, with 4 spoonfuls in one part. Then set the total.',
        hints: [
          'Three times as much means 3 lots of 4.',
          '4 + 4 + 4, or 3 × 4.',
          'The big cake needs 12 spoonfuls.',
        ],
        success: '3 × 4 = 12 spoonfuls for the big cake.',
        support: 'Draw one part of 4 spoonfuls, then copy it twice more.',
      },
      { a: 3, b: 4, total: 12 },
      { a: 2, b: 4, total: '8' },
      { a: 3, b: 4, total: '12' },
    ),
    facts(
      {
        id: 'hw-four-frames-eight',
        stage: 4,
        name: 'Frames of eight cells',
        story:
          'These frames are bigger. Each one holds 8 cells, and we need 4 frames.',
        task: 'Set 4 honey frames with 8 cells in each frame. Then set the total number of cells.',
        hints: [
          'Count in eights: 8, 16, 24, 32.',
          '4 lots of 8 is 4 × 8. Double 16 is 32.',
          '4 frames of 8 makes 32 cells.',
        ],
        success: '4 × 8 = 32. The 8 table at work!',
        support: '8 is double 4. Work out 4 × 4 = 16, then double it.',
      },
      { a: 4, b: 8, total: 32 },
      { a: 4, b: 4, total: '24' },
      { a: 4, b: 8, total: '32' },
    ),
    division(
      {
        id: 'hw-grouping-cells',
        stage: 4,
        name: 'Grouping the cells',
        story:
          'We have 32 cells. Each group for a gift box must have exactly 8 cells.',
        task: 'Set how many groups of 8 cells we can make. Then set the check total.',
        hints: [
          'Grouping is division too: 32 ÷ 8.',
          'Count in eights to 32: 8, 16, 24, 32. That is 4 groups.',
          'Make 4 groups of 8. The check total is 32.',
        ],
        success: '32 ÷ 8 = 4 groups, because 4 × 8 = 32.',
        support:
          'Circle 8 cells at a time until none are left. Count the circles.',
      },
      { a: 4, b: 8, total: 32, kind: 'grouping' },
      { a: 3, b: 8, total: '24' },
      { a: 4, b: 8, total: '32' },
    ),
    scaling(
      {
        id: 'hw-missing-trays',
        stage: 5,
        name: 'The missing trays',
        story:
          'Each tray of honey cakes needs 8 spoonfuls. We have 48 spoonfuls to use up exactly.',
        task: 'Find the missing number: □ × 8 = 48. Set the trays needed, 8 spoonfuls on each tray, and the total.',
        hints: [
          'Use the 8 table: count in eights to 48.',
          '8, 16, 24, 32, 40, 48. That is 6 lots of 8.',
          '6 trays are needed, because 6 × 8 = 48.',
        ],
        success: 'The missing factor is 6. 6 × 8 = 48.',
        support:
          'Division undoes multiplication: 48 ÷ 8 tells you the missing factor.',
      },
      { a: 6, b: 8, total: 48, kind: 'missing' },
      { a: 5, b: 8, total: '40' },
      { a: 6, b: 8, total: '48' },
    ),
    division(
      {
        id: 'hw-eight-jars',
        stage: 6,
        name: 'Eight jars to fill',
        story:
          'The market stall ordered 8 jars. We have 48 spoonfuls to share equally between them.',
        task: 'Set 8 jars and the spoonfuls in each jar. Then set the check total.',
        hints: [
          'This is 48 ÷ 8. Think of the 8 table.',
          'What times 8 makes 48? 6 × 8 = 48.',
          'Each jar gets 6 spoonfuls. The check total is 48.',
        ],
        success: '48 ÷ 8 = 6. Every jar is equally full.',
        support: 'If you know 6 × 8 = 48, you already know 48 ÷ 8.',
      },
      { a: 8, b: 6, total: 48, kind: 'sharing' },
      { a: 8, b: 8, total: '64' },
      { a: 8, b: 6, total: '48' },
    ),
    facts(
      {
        id: 'hw-market-order',
        stage: 7,
        name: 'The market order',
        story:
          'The market wants exactly 24 cells of honey. Mira smiles: there is more than one way to pack them.',
        task: 'Pack exactly 24 cells, either as 3 frames of 8 cells or as 4 frames of 6 cells. Set the frames, the cells in each frame and the total.',
        hints: [
          'Both ways use a fact you know: 3 × 8 or 4 × 6.',
          'Count in eights three times, or in sixes four times.',
          '3 frames of 8 is 24, and 4 frames of 6 is also 24.',
        ],
        success: '3 frames of 8 makes 24 cells for the market.',
        support:
          'The same total can be grouped in different ways. 24 has several factor pairs.',
      },
      { a: 3, b: 8, total: 24, altA: 4, altB: 6 },
      { a: 3, b: 4, total: '16' },
      { a: 3, b: 8, total: '24' },
    ),
  ],
  reviews: [
    facts(
      {
        id: 'hw-facts-review',
        stage: 4,
        name: 'Six frames of three',
        story: 'A small order: 6 frames, with 3 cells in each frame.',
        task: 'Set 6 honey frames with 3 cells in each frame. Then set the total number of cells.',
        hints: [
          'Count in threes: 3, 6, 9, 12, 15, 18.',
          '6 lots of 3 is 6 × 3.',
          '6 frames of 3 makes 18 cells.',
        ],
        success: '6 × 3 = 18.',
        support: 'Double 3 × 3 = 9 to get 6 × 3.',
      },
      { a: 6, b: 3, total: 18 },
      { a: 6, b: 4, total: '24' },
      { a: 6, b: 3, total: '18' },
    ),
    division(
      {
        id: 'hw-division-review',
        stage: 4,
        name: 'Three jars for neighbours',
        story:
          'We have 27 spoonfuls to share equally into 3 jars for our neighbours.',
        task: 'Set 3 jars and the spoonfuls in each jar. Then set the check total.',
        hints: [
          'This is 27 ÷ 3. Think of the 3 table.',
          '3 × 9 = 27.',
          'Each jar gets 9 spoonfuls. The check total is 27.',
        ],
        success: '27 ÷ 3 = 9, because 3 × 9 = 27.',
        support: 'Count in threes to 27 and count how many threes you said.',
      },
      { a: 3, b: 9, total: 27, kind: 'sharing' },
      { a: 3, b: 3, total: '18' },
      { a: 3, b: 9, total: '27' },
    ),
    scaling(
      {
        id: 'hw-scaling-review',
        stage: 4,
        name: 'Four times the recipe',
        story:
          'One part of the recipe uses 7 spoonfuls. We need 4 times as much.',
        task: 'Set the scale to 4 times as much, with 7 spoonfuls in one part. Then set the total.',
        hints: [
          'Four times as much is 4 lots of 7.',
          'Double 7 is 14. Double again for 4 lots.',
          '4 × 7 = 28 spoonfuls.',
        ],
        success: '4 × 7 = 28 spoonfuls.',
        support: 'Scaling by 4 is doubling, then doubling again.',
      },
      { a: 4, b: 7, total: 28 },
      { a: 2, b: 7, total: '21' },
      { a: 4, b: 7, total: '28' },
    ),
  ],
  bonus: scaling(
    {
      id: 'hw-bonus-feast',
      stage: 8,
      name: 'The festival feast',
      story:
        'For the festival we need 9 times as much honey as one part of 8 spoonfuls.',
      task: 'Set the scale to 9 times as much, with 8 spoonfuls in one part. Then set the total.',
      hints: [
        '9 lots of 8 is one lot less than 10 lots of 8.',
        '10 × 8 = 80. Take away one lot of 8.',
        '9 × 8 = 72 spoonfuls.',
      ],
      success: '9 × 8 = 72. The festival feast is ready!',
      support: 'Use a fact you know: 10 × 8, then subtract 8.',
    },
    { a: 9, b: 8, total: 72 },
    { a: 8, b: 8, total: '64' },
    { a: 9, b: 8, total: '72' },
  ),
  badges: {
    finish: 'Honey Maker',
    bounceBack: 'Careful Counter',
    secure: 'Frame Master',
  },
  collectible: 'sealed honey jar',
  recap: [
    'The 3, 4 and 8 tables count equal groups quickly.',
    'Division shares or groups, and multiplication checks it: 48 ÷ 8 = 6 because 6 × 8 = 48.',
    'Scaling means lots of the same part, and a missing factor can be found with division.',
  ],
  sceneNotes:
    'Hexagonal honeycomb frames, glass jars with spoonful dots, and recipe bowls. The picture shows the groups the learner has set.',
  controls(level) {
    if (level.mode === 'design-frames')
      return [
        range('framesA', 'Frames in set A', 1, 9, 1, ''),
        range('perA', 'Cells in each A frame', 2, 9, 1, ''),
        range('framesB', 'Frames in set B', 1, 9, 1, ''),
        range('perB', 'Cells in each B frame', 2, 9, 1, ''),
      ];
    const [aLabel, bLabel, totalLabel] = honeyLabels(level);
    const ga = Number(level.goal.a);
    const gb = Number(level.goal.b);
    const gt = Number(level.goal.total);
    const options = [
      ga + gb,
      gt - gb,
      gt,
      gt + gb,
      gt + 2 * gb,
      Number(level.start.total),
    ]
      .filter((v, i, all) => v > 0 && all.indexOf(v) === i)
      .sort((x, y) => x - y);
    return [
      range('a', aLabel, 1, 12, 1, ''),
      range('b', bLabel, 1, 12, 1, ''),
      choice(
        'total',
        totalLabel,
        Object.fromEntries(options.map((v) => [String(v), String(v)])),
      ),
    ] as Control[];
  },
  evaluate,
  describe(level, setup) {
    if (level.mode === 'design-frames')
      return `Set A has ${setup.framesA} frames of ${setup.perA} cells. Set B has ${setup.framesB} frames of ${setup.perB} cells. Both sets should make 24 cells in different ways.`;
    const [aLabel, bLabel] = honeyLabels(level);
    return `${aLabel}: ${setup.a}. ${bLabel}: ${setup.b}. Your total is ${setup.total}. The workshop needs a total of ${level.goal.total}.`;
  },
  misconceptions: {
    'swapped-groups':
      'You swapped the two numbers. The total can match, but check which number is the groups and which is in each group.',
    'added-instead':
      'You added the two numbers. Multiplication means lots of: count each equal group.',
    'neighbour-fact':
      'That is the neighbouring fact in the table, one group too many or too few. Count the groups again.',
    'total-mismatch':
      'Your groups are right, but the total does not match them yet. Count in equal groups.',
    'different-grouping':
      'That grouping makes the right total, but it is not the grouping Mira asked for. Check the size of each group.',
    'group-size':
      'One number is right. Check the other: how many groups, and how many in each group?',
    'count-groups':
      'The groups do not make the needed total yet. Build equal groups and count them in lots.',
  },
  successLine: (level, setup) =>
    level.id === 'hw-market-order' && Number(setup.a) === 4
      ? '4 frames of 6 also makes 24 cells. A different grouping, the same honey!'
      : level.success,
  compareEndings: {
    buttonLabel: 'Pack it the other way',
    prompt:
      'Predict first: can 24 cells be packed with a different number of frames? Now pack exactly 24 cells the other way, with a different number of frames from your first ending.',
    reflection:
      'Why do 3 frames of 8 and 4 frames of 6 hold the same honey? What other factor pairs make 24?',
    sameEnding:
      'That is the same packing as your first ending. Try a different number of frames.',
    isDifferent: (first, second) => Number(first.a) !== Number(second.a),
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) => `${setup.a} frames of ${setup.b} cells`,
  },
  design: {
    id: 'honeycomb-works-design',
    name: 'Two ways to pack 24',
    stage: 7,
    skill: 'honey-facts',
    mode: 'design-frames',
    story: 'Can you design two different packings that both hold 24 cells?',
    task: 'Design set A and set B so each makes exactly 24 cells, but the two sets use different frame sizes.',
    goal: { total: 24 },
    start: { framesA: 3, perA: 4, framesB: 4, perB: 4 },
    solution: { framesA: 3, perA: 8, framesB: 4, perB: 6 },
    hints: [
      'Think of factor pairs of 24.',
      '3 × 8 = 24 and 4 × 6 = 24.',
      'Try 3 frames of 8 and 4 frames of 6.',
    ],
    success: 'Two different packings, both holding 24 cells. Lovely design!',
    support: 'List the factor pairs of 24: 3 × 8, 4 × 6, 6 × 4 and 8 × 3.',
  },
  designMisconceptions: {
    'design-same-shape':
      'Both sets are identical. Change one set so the frames are a different size.',
    'design-unequal-totals':
      'The two sets do not hold the same number of cells yet. Make each set multiply to the same total.',
    'design-wrong-total':
      'Both sets match each other, but neither makes 24 cells. Aim for 24 in each set.',
  },
};
