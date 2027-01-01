import { mid } from './words';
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

const add = levelsFor('add-hundreds', 'add');
const subtract = levelsFor('subtract-hundreds', 'subtract');
const missing = levelsFor('inverse-change', 'missing');
const parcels = levelsFor('add-hundreds', 'parcels');
const designParcels = levelsFor('add-hundreds', 'design-parcels');

/** Total grams of the finale parcel counts: 120 g, 200 g and 320 g parcels. */
export function parcelTotal(s: Setup) {
  return (
    Number(s.small ?? 0) * 120 +
    Number(s.medium ?? 0) * 200 +
    Number(s.large ?? 0) * 320
  );
}

const digitsOf = (n: number) => ({
  hundreds: Math.floor(n / 100) % 10,
  tens: Math.floor(n / 10) % 10,
  ones: n % 10,
});

const built = (s: Setup) =>
  Number(s.hundreds ?? 0) * 100 +
  Number(s.tens ?? 0) * 10 +
  Number(s.ones ?? 0);

const isReversed = (s: Setup, answer: number) => {
  const d = digitsOf(answer);
  return (
    Number(s.hundreds) === d.ones &&
    Number(s.tens) === d.tens &&
    Number(s.ones) === d.hundreds &&
    built(s) !== answer
  );
};

/** The words on the option that the learner chose. */
const chosenLabel = (level: Level, setup: Setup, key: string): string => {
  const control = parcelPostOffice
    .controls(level, setup)
    .find((item) => item.key === key);
  const option =
    control?.kind === 'choice' &&
    control.options.find((item) => item.value === setup[key]);
  return option ? mid(option.label) : 'not chosen';
};

export const parcelPostOffice: GameDefinition = {
  id: 'parcel-post-office',
  title: 'The Parcel Post Office',
  genre: 'Post office number puzzle',
  setting: 'A busy post office with parcel shelves, scales and a till.',
  role: 'Parcel sorter',
  guide: {
    name: 'Milo',
    description: 'a mole postmaster with round glasses and a blue cap',
  },
  intro: [
    'Hello! I am Milo the mole, postmaster of the Parcel Post Office.',
    'Parcels here weigh hundreds of grams, and stamps cost whole Qatari riyals.',
    'Help me add and take away with three-digit numbers, and check every answer backwards.',
  ],
  mission: 'Sort every parcel and balance the till before the van leaves.',
  invitation: 'Open the post office',
  testLabel: 'Check the scales',
  skills: [
    {
      id: 'add-hundreds',
      label: 'Add three-digit numbers',
      objective:
        'Add three-digit numbers, regrouping ones into tens and tens into hundreds when a column overflows.',
      mechanic: 'Choose the regrouping and build the total digit by digit.',
      evidence:
        'Builds the correct total and names where regrouping was needed.',
    },
    {
      id: 'subtract-hundreds',
      label: 'Subtract three-digit numbers',
      objective:
        'Subtract three-digit numbers, exchanging a ten for ones or a hundred for tens when a column is too small.',
      mechanic: 'Choose the exchange and build the answer digit by digit.',
      evidence:
        'Builds the correct difference and names where exchange was needed.',
    },
    {
      id: 'inverse-change',
      label: 'Use inverse checks and give change',
      objective:
        'Find missing numbers and change from QAR amounts, checking with the inverse operation.',
      mechanic: 'Build the missing amount and choose the add-back check.',
      evidence:
        'Finds the missing amount or change and checks it by adding back.',
    },
  ],
  levels: [
    add(
      {
        id: 'parcel-post-office-l1',
        stage: 2,
        name: 'First parcels to weigh',
        story:
          'I am Milo. One parcel weighs 342 g and another weighs 215 g. No column overflows this time.',
        task: 'Add 342 + 215. Choose the regrouping, then build the total.',
        hints: [
          'Add the ones first: 2 + 5 = 7.',
          'Tens: 4 + 1 = 5. Hundreds: 3 + 2 = 5.',
          'No regrouping. Build 5 hundreds, 5 tens and 7 ones: 557.',
        ],
        success: '557 g in all, and no regrouping needed. Onto the van!',
        support:
          'Line the digits up in columns: hundreds under hundreds, tens under tens, ones under ones.',
      },
      { a: 342, b: 215, answer: 557, regroup: 'none' },
      { regroup: 'ones-ten', hundreds: 0, tens: 0, ones: 0 },
      { regroup: 'none', hundreds: 5, tens: 5, ones: 7 },
    ),
    subtract(
      {
        id: 'parcel-post-office-l2',
        stage: 3,
        name: 'A parcel leaves the shelf',
        story:
          'The shelf holds 542 g of parcels. A 318 g parcel is collected. The ones column is too small!',
        task: 'Work out 542 − 318. Choose the exchange, then build the answer.',
        hints: [
          'Ones: 2 take away 8 will not work. Exchange 1 ten for 10 ones.',
          'Now 12 − 8 = 4 ones. Tens: 3 − 1 = 2. Hundreds: 5 − 3 = 2.',
          'Exchange a ten for ones. Build 224.',
        ],
        success:
          '224 g left. Exchanging one ten gave you 12 ones to work with.',
        support:
          'Swap 1 ten-ribbon for 10 one-stamps. The amount stays the same, the columns get easier.',
      },
      { a: 542, b: 318, answer: 224, exchange: 'ten-ones' },
      { exchange: 'none', hundreds: 0, tens: 0, ones: 0 },
      { exchange: 'ten-ones', hundreds: 2, tens: 2, ones: 4 },
    ),
    add(
      {
        id: 'parcel-post-office-l3',
        stage: 4,
        name: 'Carrying over the counter',
        story:
          'Two heavy parcels: 468 g and 375 g. Both the ones and the tens columns overflow!',
        task: 'Add 468 + 375. Choose the regrouping, then build the total.',
        hints: [
          'Ones: 8 + 5 = 13, so write 3 and carry 1 ten.',
          'Tens: 6 + 7 + 1 carried = 14, so write 4 and carry 1 hundred.',
          'Regroup in both columns. Build 843.',
        ],
        success:
          '843 g! You regrouped ones into a ten and tens into a hundred.',
        support:
          'Whenever a column reaches 10 or more, swap 10 of them for 1 of the next column.',
      },
      { a: 468, b: 375, answer: 843, regroup: 'both' },
      { regroup: 'none', hundreds: 7, tens: 3, ones: 3 },
      { regroup: 'both', hundreds: 8, tens: 4, ones: 3 },
    ),
    missing(
      {
        id: 'parcel-post-office-l4',
        stage: 4,
        name: 'The missing parcel',
        story:
          'Two parcels together weigh 715 g. One weighs 286 g, but the label fell off the other!',
        task: 'Find the missing weight: ? + 286 = 715. Build it, and choose how to check.',
        hints: [
          'The missing part is the whole take away the known part: 715 − 286.',
          '715 − 286 = 429. Check by adding back: 429 + 286 = 715.',
          'Build 429 and choose the add-back check.',
        ],
        success: '429 g, and adding back gives 715. The label is restored!',
        support:
          'Addition and subtraction undo each other. If ? + 286 = 715, then 715 − 286 = ?.',
      },
      { known: 286, total: 715, answer: 429, kind: 'missing' },
      { method: 'subtract-again', hundreds: 0, tens: 0, ones: 0 },
      { method: 'add-back', hundreds: 4, tens: 2, ones: 9 },
    ),
    subtract(
      {
        id: 'parcel-post-office-l5',
        stage: 4,
        name: 'Exchanging at the counter',
        story:
          'A sack holds 814 g. We take out 356 g of letters. Both columns need an exchange!',
        task: 'Work out 814 − 356. Choose the exchange, then build the answer.',
        hints: [
          'Ones: 4 take away 6 will not work. Exchange 1 ten for 10 ones: 14 − 6 = 8.',
          'Tens: now 0 tens take away 5 will not work. Exchange 1 hundred for 10 tens: 10 − 5 = 5.',
          'Exchange in both columns. Build 458.',
        ],
        success: '458 g left, after exchanging in both columns. Tidy work!',
        support:
          'Work column by column from the ones. Each exchange swaps 1 big piece for 10 small ones.',
      },
      { a: 814, b: 356, answer: 458, exchange: 'both' },
      { exchange: 'ten-ones', hundreds: 5, tens: 6, ones: 8 },
      { exchange: 'both', hundreds: 4, tens: 5, ones: 8 },
    ),
    missing(
      {
        id: 'parcel-post-office-l6',
        stage: 5,
        name: 'Change from five hundred',
        story:
          'A customer pays QAR 500 for stamps that cost QAR 237. The till needs the change.',
        task: 'Work out the change from QAR 500 for a QAR 237 parcel. Build it, and choose how to check.',
        hints: [
          'Change is 500 − 237. Count up from 237 to 500 if that helps.',
          '237 + 263 = 500, so the change is QAR 263.',
          'Build 263 and choose the add-back check.',
        ],
        success:
          'QAR 263 change, and 263 + 237 makes 500 again. The till balances!',
        support:
          'Counting up from the price to the amount paid is subtraction in disguise.',
      },
      { known: 237, total: 500, answer: 263, kind: 'change' },
      { method: 'double', hundreds: 3, tens: 7, ones: 3 },
      { method: 'add-back', hundreds: 2, tens: 6, ones: 3 },
    ),
    subtract(
      {
        id: 'parcel-post-office-l7',
        stage: 6,
        name: 'Across the empty tens',
        story:
          'A crate weighs 902 g. We remove 475 g. The tens column is empty — tricky!',
        task: 'Work out 902 − 475. Choose the exchange, then build the answer.',
        hints: [
          'Ones: 2 take away 5 will not work, and there are 0 tens. Exchange a hundred first.',
          '902 becomes 8 hundreds, 9 tens and 12 ones. Then subtract 475 column by column.',
          'Exchange in both columns. Build 427.',
        ],
        success:
          '427 g. You exchanged across the empty tens column. Expert sorting!',
        support:
          'If the tens column is empty, exchange 1 hundred for 10 tens, then 1 ten for 10 ones.',
      },
      { a: 902, b: 475, answer: 427, exchange: 'both' },
      { exchange: 'hundred-tens', hundreds: 5, tens: 7, ones: 3 },
      { exchange: 'both', hundreds: 4, tens: 2, ones: 7 },
    ),
    parcels(
      {
        id: 'parcel-post-office-l8',
        stage: 7,
        name: 'The heavy delivery van',
        story:
          'The van shelf holds exactly 640 g. Predict first: will two large parcels fit, or a mix of smaller ones?',
        task: 'Load parcels totalling exactly 640 g. Small parcels are 120 g, medium 200 g and large 320 g.',
        hints: [
          'Two large parcels make 320 + 320 = 640 g.',
          'Or try one of each: 120 + 200 + 320 = 640 g.',
          'Or two small and two medium: 240 + 400 = 640 g. Any exact load works.',
        ],
        success:
          'Exactly 640 g, loaded with two large parcels. The van can go!',
        support:
          'Add the parcel weights in any order. The shelf only cares about the total.',
      },
      { target: 640 },
      { small: 1, medium: 1, large: 0 },
      { small: 0, medium: 0, large: 2 },
    ),
  ],
  reviews: [
    add(
      {
        id: 'parcel-post-office-r1',
        stage: 4,
        name: 'Parcels for the morning van',
        story:
          'Let us add once more. Parcels of 587 g and 264 g go in the morning van.',
        task: 'Add 587 + 264. Choose the regrouping, then build the total.',
        hints: [
          'Ones: 7 + 4 = 11, so write 1 and carry 1 ten.',
          'Tens: 8 + 6 + 1 carried = 15, so write 5 and carry 1 hundred.',
          'Regroup in both columns. Build 851.',
        ],
        success: '851 g in the morning van, regrouped twice. Well sorted!',
        support:
          'Carry each overflow into the next column before you add that column.',
      },
      { a: 587, b: 264, answer: 851, regroup: 'both' },
      { regroup: 'none', hundreds: 7, tens: 4, ones: 1 },
      { regroup: 'both', hundreds: 8, tens: 5, ones: 1 },
    ),
    subtract(
      {
        id: 'parcel-post-office-r2',
        stage: 4,
        name: 'Stamps off the roll',
        story: 'A roll of stamps is worth QAR 731. QAR 486 of stamps are sold.',
        task: 'Work out 731 − 486. Choose the exchange, then build the answer.',
        hints: [
          'Ones: 1 take away 6 will not work. Exchange 1 ten for 10 ones: 11 − 6 = 5.',
          'Tens: now 2 tens take away 8 will not work. Exchange 1 hundred: 12 − 8 = 4.',
          'Exchange in both columns. Build 245.',
        ],
        success: 'QAR 245 of stamps left on the roll. The till agrees!',
        support:
          'Start at the ones column and exchange whenever the top digit is too small.',
      },
      { a: 731, b: 486, answer: 245, exchange: 'both', unit: 'QAR' },
      { exchange: 'none', hundreds: 3, tens: 5, ones: 5 },
      { exchange: 'both', hundreds: 2, tens: 4, ones: 5 },
    ),
    missing(
      {
        id: 'parcel-post-office-r3',
        stage: 4,
        name: 'Find the hidden weight',
        story:
          'Two sacks together weigh 802 g. One weighs 394 g. The other is hidden behind the counter!',
        task: 'Find the hidden weight: ? + 394 = 802. Build it, and choose how to check.',
        hints: [
          'Hidden weight is 802 − 394.',
          '802 − 394 = 408. Check: 408 + 394 = 802.',
          'Build 408 and choose the add-back check.',
        ],
        success: '408 g, checked by adding back to 802. Found it!',
        support: 'The whole minus the known part gives the missing part.',
      },
      { known: 394, total: 802, answer: 408, kind: 'missing' },
      { method: 'subtract-again', hundreds: 8, tens: 0, ones: 2 },
      { method: 'add-back', hundreds: 4, tens: 0, ones: 8 },
    ),
  ],
  bonus: subtract(
    {
      id: 'parcel-post-office-bonus',
      stage: 8,
      name: 'The thousand-gram sack',
      story: 'A full sack weighs 1000 g. We take out a 468 g parcel of books.',
      task: 'Work out 1000 − 468. Choose the exchange, then build the answer.',
      hints: [
        'Count up from 468 to 1000, or exchange step by step.',
        '468 + 532 = 1000, so 1000 − 468 = 532.',
        'Exchange in both columns. Build 532.',
      ],
      success:
        '532 g left in the sack. A thousand is ten hundreds in disguise!',
      support: '1000 can be exchanged into 9 hundreds, 9 tens and 10 ones.',
    },
    { a: 1000, b: 468, answer: 532, exchange: 'both' },
    { exchange: 'none', hundreds: 6, tens: 4, ones: 8 },
    { exchange: 'both', hundreds: 5, tens: 3, ones: 2 },
  ),
  design: designParcels(
    {
      id: 'parcel-post-office-design',
      stage: 7,
      name: 'Design a delivery pair',
      story:
        'Can you design your own delivery? Two parcels must total exactly 700 g, and they must be very different sizes.',
      task: 'Choose two parcel weights totalling exactly 700 g, with one parcel at least 200 g heavier than the other.',
      hints: [
        'Pick the lighter parcel first, then work out what the heavier one must be.',
        'If one parcel is 200 g, the other must be 500 g. That is 300 g heavier.',
        'Try 200 g and 500 g, or design your own pair.',
      ],
      success: 'A delivery pair of your own design, totalling 700 g. Splendid!',
      support:
        'The two weights must add to 700, so choosing one decides the other.',
    },
    { target: 700 },
    { first: 340, second: 360 },
    { first: 200, second: 500 },
  ),
  designMisconceptions: {
    'design-total':
      'Your two parcels must total exactly 700 g. Add them up and adjust one.',
    'design-similar':
      'That totals 700 g, but the parcels are too similar. Make one at least 200 g heavier.',
  },
  misconceptions: {
    'forgot-carry':
      'You added each column but forgot to carry the overflow into the next column.',
    'regroup-choice':
      'The total is right. Now check the regrouping. Which columns made 10 or more? If none did, choose no regrouping.',
    'add-miscount':
      'That total is not right yet. Add column by column, ones first, carrying overflows.',
    'digit-swap':
      'The digits swapped places! The first digit is the hundreds and the last is the ones.',
    'swap-subtract':
      'You took the smaller digit from the bigger one in each column. Exchange instead, so you can subtract properly.',
    'exchange-choice':
      'The answer is right. Now check the exchange. Which top digits were too small to take away from? If none were, choose no exchange.',
    'subtract-miscount':
      'That answer is not right yet. Subtract column by column, ones first, exchanging when needed.',
    'missing-whole':
      'That is a number from the question, not the missing part. Take the known part away from the whole.',
    'inverse-check':
      'The amount is right, but how do you check it? Add it back to the known part to remake the whole.',
    'missing-miscount':
      'That amount does not add back to the whole. Work out whole take away known part again.',
    'parcel-total':
      'That load does not total 640 g yet. Add the parcel weights and swap a parcel.',
  },
  badges: {
    finish: 'Van Loader',
    bounceBack: 'Brave Sorter',
    secure: 'Postmaster',
  },
  collectible: 'golden stamp',
  recap: [
    'Add column by column, regrouping 10 ones as a ten and 10 tens as a hundred.',
    'Subtract column by column, exchanging a ten or a hundred when a column is too small.',
    'Check missing numbers and change by adding back to remake the whole.',
  ],
  sceneNotes:
    'A post office counter with weighed parcels, column boards for adding and subtracting, a till for QAR change, and shelves of 120 g, 200 g and 320 g parcels.',
  controls: (level) => {
    const all: Record<string, Control> = {
      regroup: choice('regroup', 'Regrouping needed', {
        none: 'No regrouping',
        'ones-ten': 'Ones into a ten',
        'tens-hundred': 'Tens into a hundred',
        both: 'Both columns',
      }),
      exchange: choice('exchange', 'Exchange needed', {
        none: 'No exchange',
        'ten-ones': 'A ten for ones',
        'hundred-tens': 'A hundred for tens',
        both: 'Both columns',
      }),
      method: choice('method', 'How will you check?', {
        'add-back': 'Add back to remake the whole',
        'subtract-again': 'Subtract the whole again',
        double: 'Double the amount',
      }),
      hundreds: range('hundreds', 'Hundreds digit', 0, 9, 1, ''),
      tens: range('tens', 'Tens digit', 0, 9, 1, ''),
      ones: range('ones', 'Ones digit', 0, 9, 1, ''),
      small: range('small', 'Small parcels (120 g)', 0, 4, 1, ''),
      medium: range('medium', 'Medium parcels (200 g)', 0, 4, 1, ''),
      large: range('large', 'Large parcels (320 g)', 0, 4, 1, ''),
      first: range('first', 'First parcel', 100, 600, 20, 'g'),
      second: range('second', 'Second parcel', 100, 600, 20, 'g'),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const g = level.goal;
    if (level.mode === 'design-parcels') {
      const total = Number(setup.first) + Number(setup.second);
      if (total !== 700) return no('design-total');
      return Math.abs(Number(setup.first) - Number(setup.second)) >= 200
        ? yes
        : no('design-similar');
    }
    if (level.mode === 'parcels') {
      return parcelTotal(setup) === Number(g.target) ? yes : no('parcel-total');
    }
    const answer = Number(g.answer);
    const value = built(setup);
    if (level.mode === 'add') {
      if (value === answer)
        return setup.regroup === g.regroup ? yes : no('regroup-choice');
      if (isReversed(setup, answer)) return no('digit-swap');
      const a = digitsOf(Number(g.a));
      const b = digitsOf(Number(g.b));
      const noCarry =
        ((a.hundreds + b.hundreds) % 10) * 100 +
        ((a.tens + b.tens) % 10) * 10 +
        ((a.ones + b.ones) % 10);
      return no(value === noCarry ? 'forgot-carry' : 'add-miscount');
    }
    if (level.mode === 'subtract') {
      if (value === answer)
        return setup.exchange === g.exchange ? yes : no('exchange-choice');
      if (isReversed(setup, answer)) return no('digit-swap');
      const a = digitsOf(Number(g.a));
      const b = digitsOf(Number(g.b));
      const swapped =
        Math.abs(a.hundreds - b.hundreds) * 100 +
        Math.abs(a.tens - b.tens) * 10 +
        Math.abs(a.ones - b.ones);
      return no(value === swapped ? 'swap-subtract' : 'subtract-miscount');
    }
    if (value === answer)
      return setup.method === 'add-back' ? yes : no('inverse-check');
    if (value === Number(g.total) || value === Number(g.known))
      return no('missing-whole');
    if (isReversed(setup, answer)) return no('digit-swap');
    return no('missing-miscount');
  },
  describe: (level, setup) => {
    const g = level.goal;
    if (level.mode === 'add')
      return `Two parcels weigh ${g.a} g and ${g.b} g. You chose: ${chosenLabel(level, setup, 'regroup')}. You built the total ${built(setup)}.`;
    if (level.mode === 'subtract')
      return `The counter starts with ${g.a} and ${g.b} is taken away. You chose: ${chosenLabel(level, setup, 'exchange')}. You built the answer ${built(setup)}.`;
    if (level.mode === 'missing')
      return g.kind === 'change'
        ? `A parcel costs QAR ${g.known} and the customer pays QAR ${g.total}. You built change of QAR ${built(setup)} and chose this check: ${chosenLabel(level, setup, 'method')}.`
        : `Two parcels total ${g.total} g and one weighs ${g.known} g. You built a missing weight of ${built(setup)} g and chose this check: ${chosenLabel(level, setup, 'method')}.`;
    if (level.mode === 'design-parcels')
      return `Your own delivery pair weighs ${setup.first} g and ${setup.second} g, totalling ${Number(setup.first) + Number(setup.second)} g.`;
    return `The van shelf holds ${setup.small} small, ${setup.medium} medium and ${setup.large} large parcels, totalling ${parcelTotal(setup)} g.`;
  },
  successLine: (level, setup) =>
    level.id === 'parcel-post-office-l8' && Number(setup.large) < 2
      ? 'Exactly 640 g, loaded with a mix of smaller parcels. The van can go!'
      : level.success,
  compareEndings: {
    buttonLabel: 'Load 640 g another way',
    prompt:
      'Predict first: can smaller parcels total the same 640 g as two large ones? Now load exactly 640 g the other way — two large parcels if you mixed, or a mix if you used two large.',
    reflection:
      'Why can different parcel combinations total the same 640 g? What stays the same?',
    isDifferent: (first, second) =>
      Number(first.large) >= 2 !== Number(second.large) >= 2,
    initialSetup: () => ({ small: 0, medium: 0, large: 0 }),
    describeEnding: (_level, setup) =>
      `${setup.large} large, ${setup.medium} medium, ${setup.small} small parcels (640 g)`,
  },
};
