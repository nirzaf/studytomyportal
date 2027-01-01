import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Setup,
} from './types';

const AMPM: Readonly<Record<string, string>> = {
  am: 'in the morning (am)',
  pm: 'in the afternoon or evening (pm)',
};

const MINUTES: Readonly<Record<string, string>> = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => {
    const minute = i * 5;
    return [String(minute), `${minute} minutes past the hour`];
  }),
);

/** "3:25 pm" style label for a clock setup. */
export function clockLabel(setup: Setup): string {
  const hour = Number(setup.hour) || 12;
  const minute = String(Number(setup.minute) || 0).padStart(2, '0');
  return `${hour}:${minute} ${setup.ampm === 'pm' ? 'pm' : 'am'}`;
}

/** Whether a rectangular pen is wide, tall or square. */
export function penShape(setup: Setup): string {
  const length = Number(setup.length) || 0;
  const width = Number(setup.width) || 0;
  if (length === width) return 'square';
  return length > width ? 'wide' : 'tall';
}

const perimeter = levelsFor('perimeter', 'fence');
const lshape = levelsFor('perimeter', 'lshape');
const time = levelsFor('time', 'clock');
const convert = levelsFor('convert', 'convert');

export const festivalGrounds: GameDefinition = {
  id: 'festival-grounds',
  title: 'Festival Grounds',
  genre: 'Festival measuring workshop',
  setting: 'Felix’s festival field, with pens, stalls, clocks and bunting.',
  role: 'Festival grounds helper',
  guide: {
    name: 'Felix',
    description: 'a cheerful fox festival keeper who measures everything twice',
  },
  intro: [
    'Hello, helper! I am Felix. The festival opens soon, and everything must be measured first.',
    'We fence pens by their perimeter, open gates by the clock, and weigh and pour in metric units.',
    'Help me measure the grounds so every stall is ready on time.',
  ],
  invitation: 'Open the festival gates',
  mission:
    'Measure Felix’s festival grounds: fences, times and metric amounts.',
  testLabel: 'Check the measuring',
  skills: [
    {
      id: 'perimeter',
      label: 'Perimeter of rectilinear shapes',
      objective:
        'Measure the perimeter of rectangles and L-shaped rectilinear shapes in metres.',
      mechanic:
        'Build a fenced pen side by side and add up every side of the fence.',
      evidence:
        'Sets side lengths that give the asked perimeter and states it.',
    },
    {
      id: 'time',
      label: 'Time to five minutes',
      objective:
        'Tell the time to five minutes, use am and pm, and work out finishing times from durations.',
      mechanic: 'Set the festival clock hands and choose morning or afternoon.',
      evidence: 'Sets the correct hour, five-minute step and am or pm.',
    },
    {
      id: 'convert',
      label: 'Convert metric units',
      objective:
        'Convert between millimetres and centimetres, centimetres and metres, grams and kilograms, and millilitres and litres.',
      mechanic:
        'Build an amount from big units and small units, then state it in the small unit.',
      evidence: 'Chooses the right big and small parts and converts the total.',
    },
  ],
  levels: [
    perimeter(
      {
        id: 'festival-grounds-first-pen',
        stage: 2,
        name: 'Fencing the flower pen',
        story:
          'Felix says, “The flower pen must be 8 metres long, and we have 24 metres of fence.”',
        task: 'Make the pen 8 metres long. Choose the width so the fence goes all the way round, then state the perimeter.',
        hints: [
          'The perimeter is the distance all the way round the pen.',
          'Two long sides use 8 + 8 = 16 metres, leaving 8 metres for the two short sides.',
          'A width of 4 metres works: 8 + 4 + 8 + 4 = 24 metres.',
        ],
        success: '“Twenty-four metres of fence, exactly,” says Felix.',
        support:
          'Walk round the pen in your head and add every side: length, width, length, width.',
      },
      { length: 8, perimeter: 24 },
      { length: 8, width: 6, perimeter: 24 },
      { length: 8, width: 4, perimeter: 24 },
    ),
    time(
      {
        id: 'festival-grounds-gates',
        stage: 3,
        name: 'Gates at twenty-five past',
        story:
          '“The gates open at twenty-five past three in the afternoon,” says Felix.',
        task: 'Set the festival clock to twenty-five past three in the afternoon.',
        hints: [
          'The short hand points just past the 3.',
          'Each number on the clock is five minutes. Twenty-five minutes is the 5.',
          'Set 3:25, and choose pm for the afternoon.',
        ],
        success: '“Gates open at 3:25 pm,” calls Felix. “Right on time.”',
        support:
          'Count round the clock in fives: 5, 10, 15, 20, 25 minutes past the hour.',
      },
      { hour: 3, minute: '25', ampm: 'pm' },
      { hour: 3, minute: '5', ampm: 'am' },
      { hour: 3, minute: '25', ampm: 'pm' },
    ),
    convert(
      {
        id: 'festival-grounds-bunting-ribbon',
        stage: 4,
        name: 'Ribbon for the bunting',
        story:
          'Felix measures a ribbon for the bunting. “It is 3 metres and 50 centimetres long.”',
        task: 'Build the ribbon from metres and centimetres, then state its length in centimetres.',
        hints: [
          'One metre is 100 centimetres.',
          'Three metres is 300 centimetres. Now add the extra 50 centimetres.',
          'The ribbon is 300 + 50 = 350 centimetres long.',
        ],
        success:
          '“350 centimetres of ribbon,” says Felix. “Plenty of bunting.”',
        support:
          'Turn the metres into centimetres first, then add the spare centimetres.',
      },
      {
        big: 3,
        small: '50',
        total: 350,
        bigUnit: 'metres',
        smallUnit: 'centimetres',
        perBig: 100,
        smallOptions: '0,25,50,75',
        totalMax: 600,
        totalStep: 10,
      },
      { big: 3, small: '50', total: 80 },
      { big: 3, small: '50', total: 350 },
    ),
    time(
      {
        id: 'festival-grounds-puppet-show',
        stage: 4,
        name: 'The puppet show ends',
        story:
          '“The puppet show starts at 2:10 pm and lasts 45 minutes,” says Felix.',
        task: 'Set the clock to the time the puppet show ends.',
        hints: [
          'Start at ten past two and count on in fives.',
          'Ten minutes past, plus 45 minutes, is 55 minutes past two.',
          'The show ends at 2:55 pm.',
        ],
        success: '“Curtain down at 2:55 pm,” says Felix. “What a show!”',
        support:
          'Count on from the starting minutes in jumps of five until you have added the whole duration.',
      },
      { hour: 2, minute: '55', ampm: 'pm' },
      { hour: 2, minute: '10', ampm: 'pm' },
      { hour: 2, minute: '55', ampm: 'pm' },
    ),
    lshape(
      {
        id: 'festival-grounds-l-stall',
        stage: 4,
        name: 'The L-shaped stall',
        story:
          'The cake stall is L-shaped. Felix says, “Across the whole stall is 9 metres, and from front to back is 6 metres.”',
        task: 'Set the whole width and depth of the L-shaped stall, then state the perimeter of its fence.',
        hints: [
          'The fence follows every edge of the L, including the notch.',
          'The notch edges match the missing pieces, so the total is like a 9 by 6 rectangle.',
          'The perimeter is 9 + 6 + 9 + 6 = 30 metres.',
        ],
        success:
          '“Thirty metres round the L,” says Felix. “The notch does not change it.”',
        support:
          'Slide the notch edges outwards in your head. They make the sides of a full rectangle.',
      },
      { width: 9, height: 6, perimeter: 30 },
      { width: 9, height: 6, perimeter: 15 },
      { width: 9, height: 6, perimeter: 30 },
    ),
    convert(
      {
        id: 'festival-grounds-bake-sacks',
        stage: 5,
        name: 'Sacks for the bake stall',
        story:
          'Felix heaves a sack of flour. “Two kilograms and 500 grams for the bake stall.”',
        task: 'Build the flour from kilograms and grams, then state its mass in grams.',
        hints: [
          'One kilogram is 1000 grams.',
          'Two kilograms is 2000 grams. Now add the extra 500 grams.',
          'The flour is 2000 + 500 = 2500 grams.',
        ],
        success: '“2500 grams of flour,” puffs Felix. “Cakes for everyone.”',
        support:
          'Kilograms turn into thousands of grams. Half a kilogram is 500 grams.',
      },
      {
        big: 2,
        small: '500',
        total: 2500,
        bigUnit: 'kilograms',
        smallUnit: 'grams',
        perBig: 1000,
        smallOptions: '0,250,500,750',
        totalMax: 5000,
        totalStep: 100,
      },
      { big: 2, small: '500', total: 700 },
      { big: 2, small: '500', total: 2500 },
    ),
    time(
      {
        id: 'festival-grounds-midday',
        stage: 6,
        name: 'Across midday',
        story:
          '“The parade sets off at 11:40 in the morning and takes 35 minutes,” says Felix.',
        task: 'Set the clock to the time the parade arrives.',
        hints: [
          'From 11:40, twenty minutes takes you to 12:00 midday.',
          'There are fifteen minutes still to add after midday.',
          'The parade arrives at 12:15 pm, in the afternoon.',
        ],
        success:
          '“Quarter past twelve, pm!” cheers Felix. “The parade crossed midday.”',
        support:
          'Count to the next hour first, then add what is left. After midday, am becomes pm.',
      },
      { hour: 12, minute: '15', ampm: 'pm' },
      { hour: 11, minute: '40', ampm: 'am' },
      { hour: 12, minute: '15', ampm: 'pm' },
    ),
    perimeter(
      {
        id: 'festival-grounds-two-pens',
        stage: 7,
        name: 'Two pens, one fence',
        story:
          'For the final pen, Felix has 24 metres of fence. “Any shape you like,” he says, “as long as the fence fits exactly.”',
        task: 'Build a rectangular pen that uses exactly 24 metres of fence, then state the perimeter.',
        hints: [
          'The length and width together make half the perimeter.',
          'Half of 24 is 12, so length and width must add up to 12 metres.',
          'A pen 9 metres by 3 metres works. So does a square 6 metres by 6 metres.',
        ],
        success:
          '“Twenty-four metres, used to the last centimetre,” says Felix.',
        support:
          'Opposite sides of a rectangle are equal, so the perimeter is twice the length plus width.',
      },
      { perimeter: 24, free: 1 },
      { length: 8, width: 8, perimeter: 24 },
      { length: 9, width: 3, perimeter: 24 },
    ),
  ],
  reviews: [
    perimeter(
      {
        id: 'festival-grounds-herb-review',
        stage: 4,
        name: 'The herb garden fence',
        story:
          '“The herb garden must be 7 metres long, with 22 metres of fence,” says Felix.',
        task: 'Make the garden 7 metres long. Choose the width so the fence fits, then state the perimeter.',
        hints: [
          'Two long sides use 7 + 7 = 14 metres.',
          'That leaves 8 metres for the two short sides.',
          'A width of 4 metres works: 7 + 4 + 7 + 4 = 22 metres.',
        ],
        success: '“Twenty-two metres round the herbs,” says Felix.',
        support:
          'Add length, width, length and width to walk all the way round.',
      },
      { length: 7, perimeter: 22 },
      { length: 7, width: 7, perimeter: 22 },
      { length: 7, width: 4, perimeter: 22 },
    ),
    time(
      {
        id: 'festival-grounds-rehearsal-review',
        stage: 4,
        name: 'Morning rehearsal',
        story:
          '“Rehearsal is at five past nine in the morning,” says Felix. “Do not be late!”',
        task: 'Set the festival clock to five past nine in the morning.',
        hints: [
          'The short hand points just past the 9.',
          'Five minutes past is the first number, the 1.',
          'Set 9:05, and choose am for the morning.',
        ],
        success: '“9:05 am,” says Felix. “The band is ready.”',
        support:
          'Five past the hour is written :05, with a zero before the five.',
      },
      { hour: 9, minute: '5', ampm: 'am' },
      { hour: 9, minute: '25', ampm: 'pm' },
      { hour: 9, minute: '5', ampm: 'am' },
    ),
    convert(
      {
        id: 'festival-grounds-badge-review',
        stage: 4,
        name: 'A badge ribbon in millimetres',
        story:
          'Felix cuts a badge ribbon. “Four centimetres and five millimetres,” he says.',
        task: 'Build the ribbon from centimetres and millimetres, then state its length in millimetres.',
        hints: [
          'One centimetre is 10 millimetres.',
          'Four centimetres is 40 millimetres. Now add the extra 5.',
          'The ribbon is 40 + 5 = 45 millimetres long.',
        ],
        success: '“45 millimetres,” says Felix. “A perfect badge ribbon.”',
        support:
          'Centimetres turn into tens of millimetres. Count 10, 20, 30, 40.',
      },
      {
        big: 4,
        small: '5',
        total: 45,
        bigUnit: 'centimetres',
        smallUnit: 'millimetres',
        perBig: 10,
        smallOptions: '0,2,5,8',
        totalMax: 69,
        totalStep: 1,
      },
      { big: 4, small: '5', total: 9 },
      { big: 4, small: '5', total: 45 },
    ),
  ],
  bonus: convert(
    {
      id: 'festival-grounds-bonus',
      stage: 8,
      name: 'Juice for the thirsty queue',
      story:
        'Felix fills a jug for the queue. “One litre and 750 millilitres of juice,” he says.',
      task: 'Build the juice from litres and millilitres, then state its volume in millilitres.',
      hints: [
        'One litre is 1000 millilitres.',
        'Add the extra 750 millilitres to the 1000.',
        'The jug holds 1000 + 750 = 1750 millilitres.',
      ],
      success: '“1750 millilitres,” says Felix. “Enough for the whole queue.”',
      support: 'Three quarters of a litre is 750 millilitres.',
    },
    {
      big: 1,
      small: '750',
      total: 1750,
      bigUnit: 'litres',
      smallUnit: 'millilitres',
      perBig: 1000,
      smallOptions: '0,250,500,750',
      totalMax: 3000,
      totalStep: 50,
    },
    { big: 1, small: '750', total: 850 },
    { big: 1, small: '750', total: 1750 },
  ),
  design: {
    id: 'festival-grounds-design',
    stage: 7,
    skill: 'perimeter',
    mode: 'design',
    name: 'Design your own pen',
    story:
      '“Design a pen of your own,” says Felix. “Twenty metres of fence, and not a square.”',
    task: 'Build a rectangular pen with a perimeter of exactly 20 metres, with length and width different, then state the perimeter.',
    goal: { perimeter: 20 },
    start: { length: 5, width: 5, perimeter: 20 },
    solution: { length: 7, width: 3, perimeter: 20 },
    hints: [
      'Length and width together make half of 20 metres.',
      'Half of 20 is 10, so pick two different numbers that add to 10.',
      'A pen 7 metres by 3 metres has a perimeter of 20 metres.',
    ],
    success: '“Your own pen, exactly twenty metres round,” says Felix.',
    support: 'Pairs that add to 10 include 7 and 3, and 6 and 4.',
  },
  designMisconceptions: {
    'design-perimeter':
      '“Walk round your pen,” says Felix. “Add length, width, length and width to find its perimeter.”',
    'design-size':
      '“That perimeter is not twenty metres,” says Felix. “Adjust a side so the fence is exactly 20 metres.”',
    'design-square':
      '“That is a square,” says Felix. “For your own design, make the length and width different.”',
  },
  misconceptions: {
    'fixed-side':
      '“That side has a fixed length,” says Felix. “Keep the long side as the plan says and change the width.”',
    'half-perimeter':
      '“You only walked halfway round,” says Felix. “The perimeter adds all four sides, not just two.”',
    'area-not-perimeter':
      '“That is the area inside,” says Felix. “The perimeter is the fence round the edge, so add the sides.”',
    'perimeter-count':
      '“Count the fence again,” says Felix. “Add length, width, length and width.”',
    'wrong-size':
      '“Your fence fits your pen,” says Felix, “but the pen is the wrong size. The perimeter must match the plan.”',
    'shape-width':
      '“Measure across the whole stall,” says Felix. “The notch is part of the width.”',
    'shape-height':
      '“Measure from front to back across the whole stall,” says Felix.',
    'clock-hour':
      '“Check the short hand,” says Felix. “It tells you the hour.”',
    'hands-swapped':
      '“The hands are swapped,” says Felix. “The long hand counts minutes in fives round the clock.”',
    'clock-minute':
      '“Count the minutes in fives,” says Felix. “Each number on the clock is five minutes.”',
    'am-pm':
      '“Is that morning or afternoon?” asks Felix. “Am is before midday and pm is after midday.”',
    'convert-big':
      '“Count the big units again,” says Felix. “Build exactly the amount in the plan.”',
    'convert-small':
      '“Check the spare small units,” says Felix. “They are the part left over after the big units.”',
    'wrong-multiplier':
      '“Careful with the conversion,” says Felix. “Check how many small units make one big unit: 10, 100 or 1000.”',
    'convert-total':
      '“Turn the big units into small units first,” says Felix, “then add the spare small units.”',
  },
  badges: {
    finish: 'Festival Measurer',
    bounceBack: 'Measure-Twice Star',
    secure: 'Grounds Keeper',
  },
  collectible: 'festival rosette',
  recap: [
    'Perimeter is the distance all the way round. For a rectangle, add length, width, length and width.',
    'Clock numbers count minutes in fives. Am is before midday and pm is after midday.',
    'One metre is 100 centimetres, one kilogram is 1000 grams, and one litre is 1000 millilitres.',
  ],
  sceneNotes:
    'A fenced pen is drawn from above with its side lengths. The festival clock shows hour and minute hands, and amounts are built from big and small metric units.',
  controls: (level) => {
    const goal = level.goal;
    const smallOptions = String(goal.smallOptions ?? '0,25,50,75')
      .split(',')
      .map((value) => [value, `${value} ${goal.smallUnit ?? ''}`]);
    const all: Record<string, Control> = {
      length: range('length', 'Pen length', 3, 10, 1, 'm'),
      width:
        level.mode === 'lshape'
          ? range('width', 'Whole width of the stall', 5, 11, 1, 'm')
          : range('width', 'Pen width', 3, 10, 1, 'm'),
      height: range('height', 'Whole depth of the stall', 5, 11, 1, 'm'),
      perimeter:
        level.mode === 'lshape'
          ? range('perimeter', 'Perimeter of the fence', 12, 60, 1, 'm')
          : range('perimeter', 'Perimeter of the fence', 8, 48, 1, 'm'),
      hour: range('hour', 'Hour (short hand)', 1, 12),
      minute: choice('minute', 'Minutes (long hand)', MINUTES),
      ampm: choice('ampm', 'Morning or afternoon', AMPM),
      big: range('big', `Whole ${goal.bigUnit ?? 'units'}`, 0, 9),
      small: choice(
        'small',
        `Extra ${goal.smallUnit ?? 'units'}`,
        Object.fromEntries(smallOptions),
      ),
      total: range(
        'total',
        `Total in ${goal.smallUnit ?? 'small units'}`,
        0,
        Number(goal.totalMax ?? 600),
        Number(goal.totalStep ?? 10),
        '',
      ),
    };
    // Keep the big-unit range snug so guessing stays unlikely.
    if (goal.bigUnit === 'litres') all.big = range('big', 'Whole litres', 0, 3);
    if (goal.bigUnit === 'kilograms')
      all.big = range('big', 'Whole kilograms', 0, 5);
    if (goal.bigUnit === 'metres') all.big = range('big', 'Whole metres', 0, 6);
    if (goal.bigUnit === 'centimetres')
      all.big = range('big', 'Whole centimetres', 0, 6);
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const goal = level.goal;
    if (level.mode === 'design') {
      const length = Number(setup.length);
      const width = Number(setup.width);
      if (Number(setup.perimeter) !== 2 * (length + width))
        return no('design-perimeter');
      if (Number(setup.perimeter) !== Number(goal.perimeter))
        return no('design-size');
      if (length === width) return no('design-square');
      return yes;
    }
    if (level.mode === 'clock') {
      if (setup.hour !== goal.hour) return no('clock-hour');
      if (setup.minute !== goal.minute)
        return no(
          goal.hour !== 12 && Number(setup.minute) === Number(goal.hour) * 5
            ? 'hands-swapped'
            : 'clock-minute',
        );
      if (setup.ampm !== goal.ampm) return no('am-pm');
      return yes;
    }
    if (level.mode === 'convert') {
      if (setup.big !== goal.big) return no('convert-big');
      if (setup.small !== goal.small) return no('convert-small');
      if (setup.total !== goal.total) {
        const big = Number(setup.big);
        const small = Number(setup.small);
        const perBig = Number(goal.perBig);
        const wrongMultiplier =
          Number(setup.total) === big + small ||
          (perBig >= 100 &&
            Number(setup.total) === big * (perBig / 10) + small);
        return no(wrongMultiplier ? 'wrong-multiplier' : 'convert-total');
      }
      return yes;
    }
    if (level.mode === 'lshape') {
      if (setup.width !== goal.width) return no('shape-width');
      if (setup.height !== goal.height) return no('shape-height');
      const width = Number(setup.width);
      const height = Number(setup.height);
      const perimeter = Number(setup.perimeter);
      if (perimeter === width + height) return no('half-perimeter');
      if (perimeter === width * height) return no('area-not-perimeter');
      if (perimeter !== 2 * (width + height)) return no('perimeter-count');
      return yes;
    }
    // fence
    const length = Number(setup.length);
    const width = Number(setup.width);
    const perimeter = Number(setup.perimeter);
    if (!goal.free && setup.length !== goal.length) return no('fixed-side');
    if (perimeter === length + width) return no('half-perimeter');
    if (perimeter === length * width) return no('area-not-perimeter');
    if (perimeter !== 2 * (length + width)) return no('perimeter-count');
    if (perimeter !== Number(goal.perimeter)) return no('wrong-size');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'clock')
      return `The festival clock shows ${clockLabel(setup)}. ${Number(setup.minute) ? `The short hand is between ${setup.hour} and ${(Number(setup.hour) % 12) + 1}` : `The short hand points at ${setup.hour}`} and the long hand shows ${setup.minute} minutes past the hour.`;
    if (level.mode === 'convert')
      return `You have built ${setup.big} ${Number(setup.big) === 1 ? String(level.goal.bigUnit).slice(0, -1) : level.goal.bigUnit} and ${setup.small} ${level.goal.smallUnit}. You say the total is ${setup.total} ${level.goal.smallUnit}.`;
    if (level.mode === 'lshape')
      return `The L-shaped stall is ${setup.width} metres across and ${setup.height} metres from front to back. You say its fence perimeter is ${setup.perimeter} metres.`;
    return `The rectangular pen is ${setup.length} metres long and ${setup.width} metres wide. You say its fence perimeter is ${setup.perimeter} metres.`;
  },
  successLine: (level, setup) =>
    level.mode === 'fence' && level.goal.free
      ? `“A ${penShape(setup)} pen, ${setup.length} metres by ${setup.width} metres,” says Felix. “Twenty-four metres of fence, exactly.”`
      : level.success,
  compareEndings: {
    buttonLabel: 'Build the other pen',
    prompt:
      'Predict first: can the same 24 metres of fence make a pen with a different shape? Then build a pen whose shape is different from your first one.',
    reflection:
      'Why can a wide pen, a tall pen and a square pen all use exactly the same length of fence?',
    sameEnding:
      'That pen has the same shape as your first one. Predict a different shape, then try again.',
    isDifferent: (first, second) => penShape(first) !== penShape(second),
    initialSetup: (_first, level) => ({ ...level.start }),
    describeEnding: (_level, setup) =>
      `${penShape(setup)[0].toUpperCase()}${penShape(setup).slice(1)} pen: ${setup.length} m by ${setup.width} m`,
  },
};
