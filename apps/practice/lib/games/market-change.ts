import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
} from './types';

const add = levelsFor('add', 'add');
const subtract = levelsFor('subtract', 'subtract');
const inverse = levelsFor('inverse', 'inverse');

export const marketChange: GameDefinition = {
  id: 'market-change',
  title: 'Sami’s Market Stall',
  genre: 'Market money puzzle',
  setting: 'A colourful market stall with QAR notes, coins and a balance.',
  role: 'Stall helper',
  guide: { name: 'Sami', description: 'a market cat who loves exact change' },
  intro: [
    'Miaow! I am Sami. Welcome to my market stall.',
    'We use Qatari riyals here. Big notes are worth 10 QAR and coins are worth 1 QAR.',
    'Help me add prices, give the right change and solve missing-number puzzles.',
  ],
  mission: 'Keep every customer smiling with the right totals and change.',
  testLabel: 'Check the money',
  skills: [
    {
      id: 'add',
      label: 'Add within 100',
      objective:
        'Add two-digit numbers by partitioning and bridging through ten.',
      mechanic:
        'Bridge to the next ten, then build the total with notes and coins.',
      evidence: 'Chooses the bridge step and builds the correct total.',
    },
    {
      id: 'subtract',
      label: 'Subtract and give change',
      objective: 'Subtract within 100 and find change from QAR 20 and QAR 50.',
      mechanic:
        'Choose how to find change, then build it with notes and coins.',
      evidence: 'Counts up from the price and builds the correct change.',
    },
    {
      id: 'inverse',
      label: 'Find missing numbers',
      objective:
        'Use the inverse of addition and subtraction to find a missing number.',
      mechanic: 'Balance the equation by building the missing number.',
      evidence: 'Builds the missing number that makes the equation true.',
    },
  ],
  levels: [
    add(
      {
        id: 'mc-dates-and-honey',
        stage: 2,
        name: 'Dates and honey',
        story: 'I am Sami. Dates cost 23 QAR and honey costs 14 QAR.',
        task: 'Build the total cost with 10 QAR notes and 1 QAR coins.',
        hints: [
          'Add the tens first: 20 + 10 = 30.',
          'Then add the ones: 3 + 4 = 7.',
          'The total is 37 QAR: 3 notes and 7 coins.',
        ],
        success: 'Purrfect! 23 + 14 = 37 QAR.',
        support: 'Split each price into tens and ones, then add each part.',
      },
      { a: 23, b: 14, total: 37, bridge: -1, forgot: -1 },
      { tens: 0, ones: 0 },
      { tens: 3, ones: 7 },
    ),
    subtract(
      {
        id: 'mc-change-from-20',
        stage: 3,
        name: 'Change from twenty',
        story: 'A scarf costs 13 QAR. The customer pays with 20 QAR.',
        task: 'Choose how to find the change. Then build the change.',
        hints: [
          'Count up from 13 to 20.',
          '13 to 20 is 7 more.',
          'The change is 7 QAR: 0 notes and 7 coins.',
        ],
        success: 'Yes! Change from 20 QAR for 13 QAR is 7 QAR.',
        support: 'Put 13 on a number line and hop up to 20. Count the hops.',
      },
      { price: 13, paid: 20, total: 7, digitwise: -1 },
      { method: 'add-together', tens: 0, ones: 0 },
      { method: 'count-up', tens: 0, ones: 7 },
    ),
    inverse(
      {
        id: 'mc-missing-box',
        stage: 4,
        name: 'The missing price tag',
        story:
          'A price tag fell off! Something plus 26 QAR makes 58 QAR in all.',
        task: 'Find the missing number. Build it with notes and coins.',
        hints: [
          'Use the inverse: 58 take away 26.',
          '58 − 26 = 32.',
          'Build 32: 3 notes and 2 coins.',
        ],
        success: 'Found it! 32 + 26 = 58.',
        support:
          'If a box plus 26 makes 58, take 26 away from 58 to find the box.',
      },
      { total: 32, wrongWay: 84, equation: '□ + 26 = 58' },
      { missing: 0, tens: 0, ones: 0 },
      { missing: 32, tens: 3, ones: 2 },
    ),
    add(
      {
        id: 'mc-bridge-the-ten',
        stage: 4,
        name: 'Bridge over the ten',
        story:
          'A toy boat costs 28 QAR and a kite costs 15 QAR. Let us bridge!',
        task: 'Choose how many to add to 28 to reach 30. Then build the total.',
        hints: [
          '28 needs 2 more to reach the next ten, 30.',
          'Take 2 from 15, leaving 13. Then 30 + 13 = 43.',
          'Bridge with 2. Build 43: 4 notes and 3 coins.',
        ],
        success: 'Lovely bridging! 28 + 15 = 43 QAR.',
        support:
          'Hop to the next ten first. It makes the rest of the jump easy.',
      },
      { a: 28, b: 15, total: 43, bridge: 2, forgot: 33 },
      { bridge: '5', tens: 0, ones: 0 },
      { bridge: '2', tens: 4, ones: 3 },
    ),
    subtract(
      {
        id: 'mc-change-from-50',
        stage: 4,
        name: 'A fifty-riyal note',
        story: 'A rug costs 34 QAR. The customer pays with 50 QAR.',
        task: 'Choose how to find the change. Then build the change.',
        hints: [
          'Count up from 34 to 50.',
          '34 to 40 is 6, then 40 to 50 is 10 more. That is 16.',
          'Build 16 QAR: 1 note and 6 coins.',
        ],
        success: 'Exactly right! The change is 16 QAR.',
        support: 'Count up to the next ten first, then count up in tens.',
      },
      { price: 34, paid: 50, total: 16, digitwise: -1 },
      { method: 'add-together', tens: 0, ones: 0 },
      { method: 'count-up', tens: 1, ones: 6 },
    ),
    inverse(
      {
        id: 'mc-spent-unknown',
        stage: 5,
        name: 'How much was spent',
        story: 'I had 84 QAR. After buying spices, 37 QAR is left.',
        task: 'Find how much was spent. Build that missing number.',
        hints: [
          '84 take away the missing amount leaves 37.',
          'Use the inverse: 84 − 37.',
          '84 − 37 = 47. Build 4 notes and 7 coins.',
        ],
        success: 'Clever cat work! 84 − 47 = 37, so 47 QAR was spent.',
        support: 'The spent part and the left part join to make the start: 84.',
      },
      { total: 47, wrongWay: 121, equation: '84 − □ = 37' },
      { missing: 0, tens: 0, ones: 0 },
      { missing: 47, tens: 4, ones: 7 },
    ),
    subtract(
      {
        id: 'mc-price-difference',
        stage: 6,
        name: 'Which stall is cheaper',
        story: 'My neighbour sells a lamp for 72 QAR. I sell it for 38 QAR.',
        task: 'Choose how to find the difference. Then build the difference.',
        hints: [
          'Count up from 38 to 72.',
          '38 to 40 is 2, 40 to 70 is 30, 70 to 72 is 2. Total 34.',
          'Build 34: 3 notes and 4 coins.',
        ],
        success: 'My lamp is 34 QAR cheaper. Well worked out!',
        support:
          'Difference means the gap between two numbers. Count up across the gap.',
      },
      { price: 38, paid: 72, total: 34, digitwise: 46, compare: 'lamps' },
      { method: 'add-together', tens: 0, ones: 0 },
      { method: 'count-up', tens: 3, ones: 4 },
    ),
    add(
      {
        id: 'mc-big-market-day',
        stage: 7,
        name: 'The big market day',
        story: 'A basket of gifts costs 46 QAR and flowers cost 37 QAR.',
        task: 'Choose how many to add to 46 to reach 50. Then build the total.',
        hints: [
          '46 needs 4 more to reach 50.',
          'Take 4 from 37, leaving 33. Then 50 + 33 = 83.',
          'Bridge with 4. Build 83: 8 notes and 3 coins.',
        ],
        success: 'What a day! 46 + 37 = 83 QAR. The stall is sold out!',
        support:
          'Bridge to the next ten, then add what is left of the second number.',
      },
      { a: 46, b: 37, total: 83, bridge: 4, forgot: 73 },
      { bridge: '7', tens: 0, ones: 0 },
      { bridge: '4', tens: 8, ones: 3 },
    ),
  ],
  reviews: [
    add(
      {
        id: 'mc-add-review',
        stage: 4,
        name: 'More bridging practice',
        story: 'Bread costs 35 QAR and cheese costs 26 QAR.',
        task: 'Choose how many to add to 35 to reach 40. Then build the total.',
        hints: [
          '35 needs 5 more to reach 40.',
          'Take 5 from 26, leaving 21. Then 40 + 21 = 61.',
          'Bridge with 5. Build 61: 6 notes and 1 coin.',
        ],
        success: '35 + 26 = 61 QAR. Tasty work!',
        support: 'Hop to the next ten first, then add the rest.',
      },
      { a: 35, b: 26, total: 61, bridge: 5, forgot: 51 },
      { bridge: '8', tens: 0, ones: 0 },
      { bridge: '5', tens: 6, ones: 1 },
    ),
    subtract(
      {
        id: 'mc-subtract-review',
        stage: 4,
        name: 'Change for a book',
        story: 'A book costs 9 QAR. The customer pays with 20 QAR.',
        task: 'Choose how to find the change. Then build the change.',
        hints: [
          'Count up from 9 to 20.',
          '9 to 10 is 1, then 10 to 20 is 10 more. That is 11.',
          'Build 11 QAR: 1 note and 1 coin.',
        ],
        success: 'The change is 11 QAR. Happy reading!',
        support: 'Count up from the price to the money paid.',
      },
      { price: 9, paid: 20, total: 11, digitwise: -1 },
      { method: 'add-together', tens: 0, ones: 0 },
      { method: 'count-up', tens: 1, ones: 1 },
    ),
    inverse(
      {
        id: 'mc-inverse-review',
        stage: 4,
        name: 'Before the sale',
        story: 'After selling 19 QAR of nuts, 44 QAR is in the tin.',
        task: 'Find how much was in the tin at first. Build that number.',
        hints: [
          'Something take away 19 leaves 44.',
          'Use the inverse: add 44 and 19.',
          '44 + 19 = 63. Build 6 notes and 3 coins.',
        ],
        success: 'There was 63 QAR at first. 63 − 19 = 44.',
        support: 'To undo taking away, add the parts back together.',
      },
      { total: 63, wrongWay: 25, equation: '□ − 19 = 44' },
      { missing: 0, tens: 0, ones: 0 },
      { missing: 63, tens: 6, ones: 3 },
    ),
  ],
  bonus: add(
    {
      id: 'mc-bonus-banquet',
      stage: 8,
      name: 'The banquet order',
      story: 'A banquet order is 57 QAR of rice and 28 QAR of fruit.',
      task: 'Choose how many to add to 57 to reach 60. Then build the total.',
      hints: [
        '57 needs 3 more to reach 60.',
        'Take 3 from 28, leaving 25. Then 60 + 25 = 85.',
        'Bridge with 3. Build 85: 8 notes and 5 coins.',
      ],
      success: 'A feast! 57 + 28 = 85 QAR.',
      support: 'Bridge to the next ten, then finish the jump.',
    },
    { a: 57, b: 28, total: 85, bridge: 3, forgot: 75 },
    { bridge: '8', tens: 0, ones: 0 },
    { bridge: '3', tens: 8, ones: 5 },
  ),
  misconceptions: {
    'bridge-wrong':
      'That hop does not land on the next ten. How many more does the first number need?',
    'forgot-bridged-ten':
      'You bridged to the next ten but forgot to count that ten in the total.',
    'tens-as-ones':
      'Careful: each note is worth 10 QAR, not 1. Count the notes in tens.',
    'too-small':
      'That total is too small. Add the tens, then the ones, and check again.',
    'too-big': 'That total is too big. Check each part of the sum again.',
    'missing-small':
      'Your missing number is too small. Try it in the number sentence: do both sides match?',
    'missing-big':
      'Your missing number is too big. Try it in the number sentence: do both sides match?',
    'change-added':
      'Change is not price plus paid. Count up from the price to the money paid.',
    'digitwise-subtract':
      'You swapped the digits to subtract. Instead, count up from the smaller number to the bigger one.',
    'inverse-wrong-way':
      'That uses the wrong inverse. Think about which operation undoes the one in the equation.',
    'build-mismatch':
      'Your missing number is right, but the notes and coins do not build it yet.',
  },
  badges: {
    finish: 'Stall Star',
    bounceBack: 'Change Champion',
    secure: 'Market Master',
  },
  collectible: 'golden coin',
  recap: [
    'Bridge to the next ten to add, like 28 + 2 = 30, then add the rest.',
    'Find change by counting up from the price to the money paid.',
    'Missing numbers can be found with the inverse operation.',
  ],
  sceneNotes:
    'A market stall with an awning, price tags in QAR, trays of 10 QAR notes and 1 QAR coins, and a balance for missing-number equations.',
  controls: (level) => {
    const bridgeOptions: Record<string, string> = {};
    const correct = Number(level.goal.bridge);
    for (const value of [correct, correct + 3, 10 - correct, correct + 5])
      if (value > 0 && value < 10)
        bridgeOptions[String(value)] = `Add ${value} first`;
    const all: Record<string, Control> = {
      bridge: choice('bridge', 'Bridge to the next ten', bridgeOptions),
      method: choice('method', 'How to find it', {
        'count-up': 'Count up from the smaller number',
        'add-together': 'Add the two numbers together',
        'swap-digits': 'Swap digits and subtract',
      }),
      missing: range(
        'missing',
        'Missing number',
        0,
        Number(level.goal.total ?? 50) + 30,
        1,
        '',
      ),
      tens: range('tens', '10 QAR notes', 0, 9, 1, ''),
      ones: range('ones', '1 QAR coins', 0, 19, 1, ''),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const goal = level.goal;
    const built = Number(setup.tens) * 10 + Number(setup.ones);
    if (level.mode === 'add') {
      if ('bridge' in setup && Number(setup.bridge) !== goal.bridge)
        return no('bridge-wrong');
      if (built === goal.total) return yes;
      if (built === goal.forgot) return no('forgot-bridged-ten');
      if (Number(setup.tens) + Number(setup.ones) === goal.total)
        return no('tens-as-ones');
      return no(built < Number(goal.total) ? 'too-small' : 'too-big');
    }
    if (level.mode === 'subtract') {
      if (setup.method === 'add-together') return no('change-added');
      if (setup.method === 'swap-digits') return no('digitwise-subtract');
      if (built === goal.total) return yes;
      if (built === goal.digitwise) return no('digitwise-subtract');
      if (Number(setup.tens) + Number(setup.ones) === goal.total)
        return no('tens-as-ones');
      return no(built < Number(goal.total) ? 'too-small' : 'too-big');
    }
    if (Number(setup.missing) === goal.wrongWay) return no('inverse-wrong-way');
    if (Number(setup.missing) !== goal.total)
      return no(
        Number(setup.missing) < Number(goal.total)
          ? 'missing-small'
          : 'missing-big',
      );
    return built === goal.total ? yes : no('build-mismatch');
  },
  feedback: (level, _setup, key) =>
    key === 'change-added' && level.goal.compare
      ? 'Adding gives the cost of both lamps. To find the difference, count up from the lower price to the higher price.'
      : marketChange.misconceptions[key],
  describe: (level, setup) => {
    const built = `${setup.tens} notes of 10 QAR and ${setup.ones} coins of 1 QAR`;
    if (level.mode === 'add')
      return `The prices are ${level.goal.a} QAR and ${level.goal.b} QAR. Your tray holds ${built}.`;
    if (level.mode === 'subtract')
      return `${level.goal.compare ? `One lamp costs ${level.goal.price} QAR and the other costs ${level.goal.paid} QAR. Your tray` : `The price is ${level.goal.price} QAR and ${level.goal.paid} QAR was paid. Your change tray`} holds ${built}.`;
    return `The equation is ${level.goal.equation}. Your missing number is ${setup.missing}, built with ${built}.`;
  },
};
