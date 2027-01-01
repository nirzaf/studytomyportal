import { levelsFor } from './level';
import { no, range, yes, type Control, type GameDefinition } from './types';

const doubles = levelsFor('doubles', 'doubles');
const arrays = levelsFor('arrays', 'arrays');
const turn = levelsFor('turn', 'turn');

export const arrayOrchard: GameDefinition = {
  id: 'array-orchard',
  title: 'The Array Orchard',
  genre: 'Orchard planting puzzle',
  setting: 'A green orchard with rows of apple trees and a mirror pond.',
  role: 'Orchard planter',
  guide: { name: 'Wren', description: 'an orchard robin who counts in rows' },
  intro: [
    'Tweet! I am Wren the robin. I count apple trees from my branch.',
    'Trees in neat rows are easy to count. Doubles and arrays help us.',
    'Plant rows of trees, mirror doubles in the pond and turn arrays around.',
  ],
  mission: 'Plant the orchard so every row can be counted quickly.',
  testLabel: 'Count the trees',
  skills: [
    {
      id: 'doubles',
      label: 'Doubles and halves',
      objective: 'Know doubles and halves within 20 and use near doubles.',
      mechanic: 'Mirror a group of trees in the pond and set the total.',
      evidence: 'Makes two equal groups and states the double or half.',
    },
    {
      id: 'arrays',
      label: 'Arrays and the 2, 5 and 10 tables',
      objective: 'Use arrays and repeated addition for the 2, 5 and 10 tables.',
      mechanic: 'Plant trees in rows and columns, then set the total.',
      evidence: 'Builds the array and counts it in equal groups.',
    },
    {
      id: 'turn',
      label: 'Turn arrays around',
      objective:
        'Show that multiplication can be done in any order, like 3 × 5 = 5 × 3.',
      mechanic: 'Rotate an array and build the turned multiplication.',
      evidence: 'Turns rows into columns while the total stays the same.',
    },
  ],
  levels: [
    doubles(
      {
        id: 'ao-mirror-seven',
        stage: 2,
        name: 'Mirror seven trees',
        story:
          'I am Wren. Seven trees stand by the pond. Their mirror picture makes a double!',
        task: 'Set the mirror trees to match 7. Then set the total of double 7.',
        hints: [
          'A double means two lots of the same number.',
          '7 + 7 is the same as double 7.',
          'Mirror 7 trees. The total is 14.',
        ],
        success: 'Tweet! Double 7 is 14.',
        support: 'Hold up 7 fingers, then 7 more. Count them all.',
      },
      { given: 7, mirror: 7, total: 14, kind: 'double' },
      { mirror: 0, total: 0 },
      { mirror: 7, total: 14 },
    ),
    arrays(
      {
        id: 'ao-three-rows-five',
        stage: 3,
        name: 'Three rows of five',
        story: 'Let us plant 3 rows with 5 trees in each row.',
        task: 'Set the rows and the trees in each row. Then set the total.',
        hints: [
          'Count in fives: 5, 10, 15.',
          '3 lots of 5 is 5 + 5 + 5.',
          '3 rows of 5 makes 15 trees.',
        ],
        success: '3 × 5 = 15. Counting in fives is fast!',
        support: 'Add one row at a time: 5, then 10, then 15.',
      },
      { rows: 3, perRow: 5, total: 15 },
      { rows: 0, perRow: 0, total: 0 },
      { rows: 3, perRow: 5, total: 15 },
    ),
    turn(
      {
        id: 'ao-turn-three-five',
        stage: 4,
        name: 'Turn the orchard around',
        story:
          'Our 3 rows of 5 look lovely. What happens if we turn the whole orchard?',
        task: 'Build the turned array: 5 rows of 3. Then set the total.',
        hints: [
          'Turning swaps rows and columns.',
          '3 rows of 5 becomes 5 rows of 3.',
          'The total stays 15. No trees were added or taken away.',
        ],
        success: '3 × 5 = 5 × 3 = 15. Turning changes nothing!',
        support:
          'Imagine turning a tray of cakes. The cakes are still all there.',
      },
      { rows: 5, perRow: 3, total: 15, fromRows: 3, fromPer: 5 },
      { rows: 3, perRow: 5, total: 0 },
      { rows: 5, perRow: 3, total: 15 },
    ),
    doubles(
      {
        id: 'ao-near-double',
        stage: 4,
        name: 'Nearly a double',
        story:
          'One side of the pond has 8 trees. The other side has 9. They are nearly a double!',
        task: 'Set the mirror to double 8. Then set the total of 8 + 9.',
        hints: [
          'Double 8 is 16.',
          '8 + 9 is one more than double 8.',
          'Mirror 8, and the total is 17.',
        ],
        success: 'Near doubles help! 8 + 9 = 17.',
        support: 'Find the double you know, then add the extra one.',
      },
      { given: 8, mirror: 8, total: 17, kind: 'near' },
      { mirror: 0, total: 0 },
      { mirror: 8, total: 17 },
    ),
    arrays(
      {
        id: 'ao-four-rows-five',
        stage: 4,
        name: 'Counting in fives',
        story: 'A new patch needs 4 rows with 5 trees in each row.',
        task: 'Set the rows and the trees in each row. Then set the total.',
        hints: [
          'Count in fives four times: 5, 10, 15, 20.',
          '4 lots of 5 is 5 + 5 + 5 + 5.',
          '4 rows of 5 makes 20 trees.',
        ],
        success: '4 × 5 = 20. The five times table grows!',
        support: 'Use your fingers to count the rows as you say 5, 10, 15, 20.',
      },
      { rows: 4, perRow: 5, total: 20 },
      { rows: 0, perRow: 0, total: 0 },
      { rows: 4, perRow: 5, total: 20 },
    ),
    turn(
      {
        id: 'ao-missing-rows',
        stage: 5,
        name: 'The missing rows mystery',
        story:
          'Some rows of 5 make 30 trees. Turning may help you find how many rows.',
        task: 'Build the turned array for 30 trees, with 5 rows. Then set the total.',
        hints: [
          'Count in fives to 30: 5, 10, 15, 20, 25, 30. That is 6 rows of 5.',
          'Turn it: 6 rows of 5 becomes 5 rows of 6.',
          'Set 5 rows, 6 in each row, total 30.',
        ],
        success: '6 × 5 = 5 × 6 = 30. Mystery solved!',
        support: 'First find the rows you know, then swap rows and columns.',
      },
      { rows: 5, perRow: 6, total: 30, fromRows: 6, fromPer: 5 },
      { rows: 6, perRow: 5, total: 0 },
      { rows: 5, perRow: 6, total: 30 },
    ),
    arrays(
      {
        id: 'ao-ten-rows-two',
        stage: 6,
        name: 'Pairs along the path',
        story: 'Along the path we need 10 rows with 2 trees in each row.',
        task: 'Set the rows and the trees in each row. Then set the total.',
        hints: [
          'Count in twos, or think of 10 lots of 2.',
          '2, 4, 6, 8, 10, 12, 14, 16, 18, 20.',
          '10 rows of 2 makes 20 trees.',
        ],
        success: '10 × 2 = 20. Pairs are easy to count!',
        support: 'Each row is a pair. Count the pairs in twos.',
      },
      { rows: 10, perRow: 2, total: 20 },
      { rows: 0, perRow: 0, total: 0 },
      { rows: 10, perRow: 2, total: 20 },
    ),
    doubles(
      {
        id: 'ao-half-eighteen',
        stage: 7,
        name: 'Half the harvest',
        story:
          'We picked 18 apples. Half go in my basket and half go in yours.',
        task: 'Set the mirror basket to half of 18. Then set the total in both baskets.',
        hints: [
          'Half means two equal parts.',
          'Double 9 is 18, so half of 18 is 9.',
          'Mirror basket 9, total 18.',
        ],
        success: 'Half of 18 is 9. A fair share for the final harvest!',
        support: 'Ask: what number doubled makes 18? That number is the half.',
      },
      { given: 18, mirror: 9, total: 18, kind: 'half' },
      { mirror: 0, total: 0 },
      { mirror: 9, total: 18 },
    ),
  ],
  reviews: [
    doubles(
      {
        id: 'ao-doubles-review',
        stage: 4,
        name: 'Mirror nine trees',
        story: 'Nine trees stand by the pond today.',
        task: 'Set the mirror trees to match 9. Then set the total of double 9.',
        hints: [
          'A double is two lots of the same number.',
          '9 + 9 is double 9.',
          'Mirror 9 trees. The total is 18.',
        ],
        success: 'Double 9 is 18. Tweet!',
        support: 'Double 10 is 20. Double 9 is 2 less than that.',
      },
      { given: 9, mirror: 9, total: 18, kind: 'double' },
      { mirror: 0, total: 0 },
      { mirror: 9, total: 18 },
    ),
    arrays(
      {
        id: 'ao-arrays-review',
        stage: 4,
        name: 'Eight rows of two',
        story: 'A small patch needs 8 rows with 2 trees in each row.',
        task: 'Set the rows and the trees in each row. Then set the total.',
        hints: [
          'Count in twos eight times.',
          '2, 4, 6, 8, 10, 12, 14, 16.',
          '8 rows of 2 makes 16 trees.',
        ],
        success: '8 × 2 = 16.',
        support: 'Count the pairs: each row adds 2 more.',
      },
      { rows: 8, perRow: 2, total: 16 },
      { rows: 0, perRow: 0, total: 0 },
      { rows: 8, perRow: 2, total: 16 },
    ),
    turn(
      {
        id: 'ao-turn-review',
        stage: 4,
        name: 'Turn two rows of seven',
        story: 'We planted 2 rows of 7. Let us turn the patch around.',
        task: 'Build the turned array: 7 rows of 2. Then set the total.',
        hints: [
          'Turning swaps rows and columns.',
          '2 rows of 7 becomes 7 rows of 2.',
          'The total stays 14.',
        ],
        success: '2 × 7 = 7 × 2 = 14.',
        support:
          'No trees move away when you turn an array. Only the view changes.',
      },
      { rows: 7, perRow: 2, total: 14, fromRows: 2, fromPer: 7 },
      { rows: 2, perRow: 7, total: 0 },
      { rows: 7, perRow: 2, total: 14 },
    ),
  ],
  bonus: doubles(
    {
      id: 'ao-bonus-near',
      stage: 8,
      name: 'Nine and eight apples',
      story: 'One basket has 9 apples and one has 8. Use a near double!',
      task: 'Set the mirror to double 9. Then set the total of 9 + 8.',
      hints: [
        'Double 9 is 18.',
        '9 + 8 is one less than double 9.',
        'Mirror 9, and the total is 17.',
      ],
      success: '9 + 8 = 17. Near doubles for the win!',
      support: 'Start from the double you know, then adjust by one.',
    },
    { given: 9, mirror: 9, total: 17, kind: 'near' },
    { mirror: 0, total: 0 },
    { mirror: 9, total: 17 },
  ),
  misconceptions: {
    'mirror-unequal':
      'The two sides are not equal yet. Doubles and halves both need two equal lots.',
    'half-take-two':
      'Half does not mean take away 2. Half means split into two equal parts.',
    'added-instead':
      'You added the rows and columns. Multiplication means lots of: count each row.',
    'not-turned':
      'That is the array before turning. Swap the rows and the trees in each row.',
    'rows-columns':
      'The rows and columns are swapped. Check how many rows, and how many in each row.',
    'array-size':
      'That array is not the one in the story. Check how many rows, and how many trees in each row.',
    'count-miscount':
      'The total is not right yet. Count in equal groups, one row at a time.',
    'total-mismatch':
      'Your groups are right, but the total does not match them yet.',
  },
  badges: {
    finish: 'Orchard Helper',
    bounceBack: 'Brave Robin',
    secure: 'Array Expert',
  },
  collectible: 'red apple',
  recap: [
    'A double is two equal lots, and a half is one of two equal parts.',
    'Arrays show multiplication: 3 rows of 5 is 3 × 5 = 15.',
    'Turning an array swaps rows and columns, but the total stays the same.',
  ],
  sceneNotes:
    'An orchard grid of apple trees reflecting rows and trees per row, a mirror pond for doubles and halves, and a turn arrow for rotated arrays.',
  controls: (level) => {
    const all: Record<string, Control> = {
      mirror: range(
        'mirror',
        level.goal.kind === 'half' ? 'Apples in each basket' : 'Mirror trees',
        0,
        level.goal.kind === 'half' ? Number(level.goal.given) : 20,
        1,
        '',
      ),
      rows: range('rows', 'Rows', 0, 10, 1, ''),
      perRow: range('perRow', 'Trees in each row', 0, 10, 1, ''),
      total: range('total', 'Total', 0, 40, 1, ''),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const goal = level.goal;
    if (level.mode === 'doubles') {
      if (Number(setup.mirror) !== goal.mirror) {
        if (
          goal.kind === 'half' &&
          Number(setup.mirror) === Number(goal.given) - 2
        )
          return no('half-take-two');
        return no('mirror-unequal');
      }
      if (Number(setup.total) === goal.total) return yes;
      if (Math.abs(Number(setup.total) - Number(goal.total)) === 1)
        return no('count-miscount');
      return no('total-mismatch');
    }
    const rows = Number(setup.rows);
    const perRow = Number(setup.perRow);
    const total = Number(setup.total);
    if (rows === goal.rows && perRow === goal.perRow && total === goal.total)
      return yes;
    if (
      level.mode === 'turn' &&
      rows === goal.fromRows &&
      perRow === goal.fromPer
    )
      return no('not-turned');
    if (rows === goal.perRow && perRow === goal.rows) return no('rows-columns');
    if (rows === goal.rows && perRow === goal.perRow) {
      if (total === rows + perRow) return no('added-instead');
      if (Math.abs(total - Number(goal.total)) === 1)
        return no('count-miscount');
      return no('total-mismatch');
    }
    if (total === rows + perRow && rows > 0 && perRow > 0)
      return no('added-instead');
    return no('array-size');
  },
  describe: (level, setup) => {
    if (level.goal.kind === 'half') {
      const yours = Math.min(Number(level.goal.given), Number(setup.mirror));
      return `There are ${level.goal.given} apples to share. Wren’s basket has ${Number(level.goal.given) - yours} and your basket has ${yours}. Your total is ${setup.total}.`;
    }
    if (level.mode === 'doubles')
      return `By the mirror pond there are ${level.goal.given} trees. Your mirror shows ${setup.mirror} and your total is ${setup.total}.`;
    return `The orchard has ${setup.rows} rows with ${setup.perRow} trees in each row. Your total is ${setup.total} trees.`;
  },
};
