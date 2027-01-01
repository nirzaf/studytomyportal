import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
} from './types';

const share = levelsFor('share', 'share');
const group = levelsFor('group', 'group');
const statement = levelsFor('statement', 'statement');

export const picnicSharing: GameDefinition = {
  id: 'picnic-sharing',
  title: 'The Picnic Sharing Blanket',
  genre: 'Picnic sharing puzzle',
  setting: 'A checked picnic blanket with plates, berries and bread rolls.',
  role: 'Picnic helper',
  guide: { name: 'Mabel', description: 'a field mouse who shares fairly' },
  intro: [
    'Hello! I am Mabel the field mouse. It is picnic time!',
    'Sharing must be fair. Every plate gets the same number.',
    'Help me share berries, pack rolls into bags and write division stories.',
  ],
  mission: 'Make every share fair before the picnic begins.',
  testLabel: 'Check the shares',
  skills: [
    {
      id: 'share',
      label: 'Share equally',
      objective:
        'Share amounts equally between 2, 5 and 10, linking halves and quarters.',
      mechanic: 'Deal berries onto plates and set how many each plate gets.',
      evidence: 'Sets equal shares that use up the whole amount.',
    },
    {
      id: 'group',
      label: 'Make equal groups',
      objective:
        'Group amounts in 2s, 5s and 10s and say how many groups there are.',
      mechanic: 'Pack rolls into bags of a set size and count the bags.',
      evidence: 'Sets the group size and number of groups correctly.',
    },
    {
      id: 'statement',
      label: 'Division statements',
      objective:
        'Write division statements and use multiplication to check them.',
      mechanic: 'Choose the statement, then build its matching multiplication.',
      evidence: 'Picks the division and builds groups × per-group = total.',
    },
  ],
  levels: [
    share(
      {
        id: 'ps-share-twelve',
        stage: 2,
        name: 'Berries for two friends',
        story: 'I am Mabel. We have 12 berries to share between 2 plates.',
        task: 'Set the plates and the berries on each plate. Then set the total shared.',
        hints: [
          'Sharing between 2 is halving.',
          'Half of 12 is 6.',
          '2 plates, 6 berries each, total 12.',
        ],
        success: 'Fair shares! 12 shared between 2 is 6 each.',
        support:
          'Deal one berry to each plate, again and again, until none are left.',
      },
      { total: 12, plates: 2, perPlate: 6, trap: 10 },
      { plates: 0, perPlate: 0, shared: 0 },
      { plates: 2, perPlate: 6, shared: 12 },
    ),
    group(
      {
        id: 'ps-bags-of-five',
        stage: 3,
        name: 'Rolls in bags of five',
        story: 'We have 20 bread rolls. Each bag holds 5 rolls.',
        task: 'Set the rolls in each bag and the number of bags. Then set the total packed.',
        hints: [
          'Count in fives: 5, 10, 15, 20.',
          'That is 4 groups of 5.',
          '5 in each bag, 4 bags, total 20.',
        ],
        success: '20 rolls make 4 bags of 5. Neat packing!',
        support: 'Make one bag of 5, then another, until the rolls run out.',
      },
      { total: 20, bagSize: 5, bags: 4, trap: 25 },
      { bagSize: 0, bags: 0, packed: 0 },
      { bagSize: 5, bags: 4, packed: 20 },
    ),
    statement(
      {
        id: 'ps-statement-fifteen',
        stage: 4,
        name: 'Write the sharing story',
        story: '15 berries shared between 5 plates gives 3 berries each.',
        task: 'Choose the division statement. Then build its matching multiplication.',
        hints: [
          'Division starts with the whole amount: 15.',
          '15 shared between 5 is 3 each, so 15 ÷ 5 = 3.',
          'Check it: 5 groups of 3 makes 15.',
        ],
        success: '15 ÷ 5 = 3, and 5 × 3 = 15 checks it!',
        support:
          'Multiplication undoes division. Groups times each-group makes the total.',
      },
      {
        total: 15,
        groups: 5,
        perGroup: 3,
        answer: '15 ÷ 5 = 3',
        options: '15 ÷ 5 = 3|5 ÷ 15 = 3|15 ÷ 3 = 5|15 + 5 = 20',
      },
      { statement: '15 + 5 = 20', groups: 0, perGroup: 0 },
      { statement: '15 ÷ 5 = 3', groups: 5, perGroup: 3 },
    ),
    share(
      {
        id: 'ps-share-twenty-five',
        stage: 4,
        name: 'Five hungry friends',
        story: 'Now 20 berries must be shared between 5 plates.',
        task: 'Set the plates and the berries on each plate. Then set the total shared.',
        hints: [
          'Count in fives to 20: 5, 10, 15, 20.',
          'Four rounds of dealing use all 20 berries.',
          '5 plates, 4 berries each, total 20.',
        ],
        success: '20 shared between 5 is 4 each. Everyone is happy!',
        support: 'Deal one to each plate. Each full round uses 5 berries.',
      },
      { total: 20, plates: 5, perPlate: 4, trap: 15 },
      { plates: 0, perPlate: 0, shared: 0 },
      { plates: 5, perPlate: 4, shared: 20 },
    ),
    group(
      {
        id: 'ps-bags-of-ten',
        stage: 4,
        name: 'Big bags of ten',
        story: 'We baked 30 rolls. The big bags hold 10 rolls each.',
        task: 'Set the rolls in each bag and the number of bags. Then set the total packed.',
        hints: [
          'Count in tens: 10, 20, 30.',
          'That is 3 groups of 10.',
          '10 in each bag, 3 bags, total 30.',
        ],
        success: '30 rolls make 3 bags of 10!',
        support: 'Each bag takes a whole ten. How many tens are in 30?',
      },
      { total: 30, bagSize: 10, bags: 3, trap: 40 },
      { bagSize: 0, bags: 0, packed: 0 },
      { bagSize: 10, bags: 3, packed: 30 },
    ),
    statement(
      {
        id: 'ps-choose-divide',
        stage: 5,
        name: 'Multiply or divide',
        story:
          '24 grapes are shared equally between 4 friends. How many grapes each?',
        task: 'Choose the statement that solves it. Then build its matching multiplication.',
        hints: [
          'Sharing equally means divide.',
          '24 ÷ 4 asks: how many in each of 4 groups?',
          '24 ÷ 4 = 6. Check: 4 groups of 6 makes 24.',
        ],
        success: '24 ÷ 4 = 6 grapes each. Sharing means dividing!',
        support:
          'If you know the total and share it out, divide. If you build groups up, multiply.',
      },
      {
        total: 24,
        groups: 4,
        perGroup: 6,
        answer: '24 ÷ 4 = 6',
        options: '24 ÷ 4 = 6|24 × 4 = 96|4 ÷ 24 = 6|24 − 4 = 20',
      },
      { statement: '24 × 4 = 96', groups: 0, perGroup: 0 },
      { statement: '24 ÷ 4 = 6', groups: 4, perGroup: 6 },
    ),
    group(
      {
        id: 'ps-bags-of-two',
        stage: 6,
        name: 'Pairs of rolls',
        story: 'For the little mice, 18 rolls go into bags of 2.',
        task: 'Set the rolls in each bag and the number of bags. Then set the total packed.',
        hints: [
          'Count in twos to 18.',
          '2, 4, 6, 8, 10, 12, 14, 16, 18 — that is 9 groups.',
          '2 in each bag, 9 bags, total 18.',
        ],
        success: '18 rolls make 9 bags of 2!',
        support: 'Each bag is a pair. Count the pairs in twos.',
      },
      { total: 18, bagSize: 2, bags: 9, trap: 20 },
      { bagSize: 0, bags: 0, packed: 0 },
      { bagSize: 2, bags: 9, packed: 18 },
    ),
    share(
      {
        id: 'ps-quarter-blanket',
        stage: 7,
        name: 'A quarter for each corner',
        story:
          'The blanket has 4 corners. 20 berries are shared equally between them.',
        task: 'Set the plates and the berries on each plate. Then set the total shared.',
        hints: [
          'Sharing between 4 gives quarters.',
          'A quarter of 20 is 5, because 4 lots of 5 make 20.',
          '4 plates, 5 berries each, total 20.',
        ],
        success: 'A quarter of 20 is 5. The picnic can begin!',
        support: 'Half of 20 is 10. Half again is 5. That is a quarter.',
      },
      { total: 20, plates: 4, perPlate: 5, trap: 16 },
      { plates: 0, perPlate: 0, shared: 0 },
      { plates: 4, perPlate: 5, shared: 20 },
    ),
  ],
  reviews: [
    share(
      {
        id: 'ps-share-review',
        stage: 4,
        name: 'Fifteen berries, five plates',
        story: 'Let us share 15 berries between 5 plates.',
        task: 'Set the plates and the berries on each plate. Then set the total shared.',
        hints: [
          'Each round of dealing uses 5 berries.',
          'Three rounds use 15 berries.',
          '5 plates, 3 berries each, total 15.',
        ],
        success: '15 shared between 5 is 3 each.',
        support: 'Deal one to each plate until the berries run out.',
      },
      { total: 15, plates: 5, perPlate: 3, trap: 10 },
      { plates: 0, perPlate: 0, shared: 0 },
      { plates: 5, perPlate: 3, shared: 15 },
    ),
    group(
      {
        id: 'ps-group-review',
        stage: 4,
        name: 'More bags of five',
        story: 'We have 35 rolls and bags that hold 5 each.',
        task: 'Set the rolls in each bag and the number of bags. Then set the total packed.',
        hints: [
          'Count in fives to 35.',
          '5, 10, 15, 20, 25, 30, 35 — that is 7 groups.',
          '5 in each bag, 7 bags, total 35.',
        ],
        success: '35 rolls make 7 bags of 5!',
        support: 'Keep counting in fives and count your fingers for the bags.',
      },
      { total: 35, bagSize: 5, bags: 7, trap: 40 },
      { bagSize: 0, bags: 0, packed: 0 },
      { bagSize: 5, bags: 7, packed: 35 },
    ),
    statement(
      {
        id: 'ps-statement-review',
        stage: 4,
        name: 'Thirty shared by ten',
        story: '30 berries shared between 10 plates gives 3 berries each.',
        task: 'Choose the division statement. Then build its matching multiplication.',
        hints: [
          'Start with the whole amount: 30.',
          '30 ÷ 10 = 3.',
          'Check it: 10 groups of 3 makes 30.',
        ],
        success: '30 ÷ 10 = 3, checked by 10 × 3 = 30!',
        support: 'The total comes first in a division statement.',
      },
      {
        total: 30,
        groups: 10,
        perGroup: 3,
        answer: '30 ÷ 10 = 3',
        options: '30 ÷ 10 = 3|10 ÷ 30 = 3|30 ÷ 3 = 10|30 + 10 = 40',
      },
      { statement: '30 + 10 = 40', groups: 0, perGroup: 0 },
      { statement: '30 ÷ 10 = 3', groups: 10, perGroup: 3 },
    ),
  ],
  bonus: share(
    {
      id: 'ps-bonus-ten-plates',
      stage: 8,
      name: 'Ten plates at the party',
      story:
        'The whole meadow is invited! 40 berries are shared between 10 plates.',
      task: 'Set the plates and the berries on each plate. Then set the total shared.',
      hints: [
        'Count in tens: each round uses 10 berries.',
        'Four rounds use 40 berries.',
        '10 plates, 4 berries each, total 40.',
      ],
      success: '40 shared between 10 is 4 each. What a party!',
      support:
        'More plates means fewer berries each. Sharing between 10 makes small shares.',
    },
    { total: 40, plates: 10, perPlate: 4, trap: 30 },
    { plates: 0, perPlate: 0, shared: 0 },
    { plates: 10, perPlate: 4, shared: 40 },
  ),
  misconceptions: {
    'unequal-shares':
      'Those shares are not equal, or some berries are left over. Fair sharing uses them all equally.',
    'share-group-swap':
      'Sharing and grouping are swapped. Check: do you know the plates, or the size of each group?',
    'bigger-divisor':
      'More plates means fewer berries each, not more. A bigger share-out makes smaller shares.',
    'added-instead':
      'You added instead of dividing. Sharing out means splitting into equal groups.',
    'wrong-operation':
      'That operation does not match the story. Sharing equally means divide.',
    'statement-order':
      'The numbers are in the wrong order. Division starts with the whole amount being shared.',
    'different-question':
      'That fact is true, but it answers a different question. Divide by the number in the story.',
    'total-mismatch':
      'Your groups are right, but the total does not match them yet.',
  },
  badges: {
    finish: 'Picnic Helper',
    bounceBack: 'Fair Sharer',
    secure: 'Sharing Expert',
  },
  collectible: 'strawberry',
  recap: [
    'Sharing equally means every plate gets the same number.',
    'Grouping asks how many groups of a set size you can make.',
    'Division and multiplication check each other: 15 ÷ 5 = 3 and 5 × 3 = 15.',
  ],
  sceneNotes:
    'A checked picnic blanket with plates of berries for sharing, bags of rolls for grouping, and a statement card with the matching multiplication groups.',
  controls: (level) => {
    const options: Record<string, string> = {};
    for (const option of String(level.goal.options ?? '').split('|'))
      if (option) options[option] = option;
    const all: Record<string, Control> = {
      plates: range('plates', 'Plates', 0, 10, 1, ''),
      perPlate: range('perPlate', 'Berries on each plate', 0, 15, 1, ''),
      shared: range('shared', 'Total shared', 0, 50, 1, ''),
      bagSize: range('bagSize', 'Rolls in each bag', 0, 10, 1, ''),
      bags: range('bags', 'Number of bags', 0, 15, 1, ''),
      packed: range('packed', 'Total packed', 0, 50, 1, ''),
      statement: choice('statement', 'Statement', options),
      groups: range('groups', 'Groups', 0, 10, 1, ''),
      perGroup: range('perGroup', 'In each group', 0, 15, 1, ''),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const goal = level.goal;
    if (level.mode === 'share') {
      const plates = Number(setup.plates);
      const perPlate = Number(setup.perPlate);
      if (
        plates === goal.plates &&
        perPlate === goal.perPlate &&
        Number(setup.shared) === goal.total
      )
        return yes;
      if (perPlate === goal.trap) return no('bigger-divisor');
      if (plates === goal.perPlate && perPlate === goal.plates)
        return no('share-group-swap');
      if (plates === goal.plates && perPlate === goal.perPlate)
        return no('total-mismatch');
      if (Number(setup.shared) === Number(goal.total) + Number(goal.plates))
        return no('added-instead');
      return no('unequal-shares');
    }
    if (level.mode === 'group') {
      const bagSize = Number(setup.bagSize);
      const bags = Number(setup.bags);
      if (
        bagSize === goal.bagSize &&
        bags === goal.bags &&
        Number(setup.packed) === goal.total
      )
        return yes;
      if (bagSize === goal.bags && bags === goal.bagSize)
        return no('share-group-swap');
      if (bagSize === goal.bagSize && bags === goal.bags)
        return no('total-mismatch');
      if (Number(setup.packed) === goal.trap) return no('added-instead');
      return no('unequal-shares');
    }
    if (setup.statement !== goal.answer) {
      const chosen = String(setup.statement);
      if (chosen.includes('+')) return no('added-instead');
      if (!chosen.includes('÷')) return no('wrong-operation');
      // Such as 5 ÷ 15 = 3, or a true fact that answers a different question.
      return no(
        chosen.startsWith(`${level.goal.total} `)
          ? 'different-question'
          : 'statement-order',
      );
    }
    if (
      Number(setup.groups) === goal.groups &&
      Number(setup.perGroup) === goal.perGroup
    )
      return yes;
    if (
      Number(setup.groups) === goal.perGroup &&
      Number(setup.perGroup) === goal.groups
    )
      return no('share-group-swap');
    return no('unequal-shares');
  },
  describe: (level, setup) => {
    if (level.mode === 'share')
      return `There are ${level.goal.total} berries to share. Your blanket has ${setup.plates} plates with ${setup.perPlate} berries on each, sharing ${setup.shared} in total.`;
    if (level.mode === 'group')
      return `There are ${level.goal.total} rolls to pack. You have ${setup.bags} bags with ${setup.bagSize} rolls in each, packing ${setup.packed} in total.`;
    return `Your statement is ${setup.statement}. Your checking groups are ${setup.groups} groups of ${setup.perGroup}.`;
  },
};
