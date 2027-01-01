import { mid } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
} from './types';

const ZERO: Readonly<Record<string, string>> = {
  edge: '0 at the edge',
  one: '1 at the edge',
  gap: '0 past the edge',
};
const LONGER: Readonly<Record<string, string>> = {
  ribbon: 'The 2 m ribbon',
  rope: 'The 90 cm rope',
  same: 'They are the same',
};
const LABELS: Readonly<Record<string, string>> = {
  '2 kg': '2 kg',
  '200 g': '200 g',
  '4 kg': '4 kg',
  '500 g': '500 g',
  '5 kg': '5 kg',
};
const HEAVIER: Readonly<Record<string, string>> = {
  bigbox: 'The big empty box',
  brick: 'The small brick',
  same: 'They weigh the same',
};
const MINUTES: Readonly<Record<string, string>> = {
  '0': "O'clock — long hand on 12",
  '15': 'Quarter past — long hand on 3',
  '30': 'Half past — long hand on 6',
  '45': 'Quarter to — long hand on 9',
};
const EVENTS: Readonly<Record<string, string>> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  bedtime: 'Bedtime',
};
const JUG: Readonly<Record<string, string>> = {
  '3 litres': '3 litres',
  '3 metres': '3 metres',
  '30 litres': '30 litres',
};

/**
 * How far round the short hand has turned, in degrees. “Quarter to five” names
 * the hour that is coming, so its short hand is still between 4 and 5.
 */
export const shortHandAngle = (hour: number, minute: number) =>
  (((hour % 12) + (minute === 45 ? minute / 60 - 1 : minute / 60)) * 30 + 360) %
  360;

function shortHandPlace(hour: number, minute: number) {
  if (!minute) return `The short hand points at ${hour}.`;
  const from = minute === 45 ? ((hour + 10) % 12) + 1 : hour;
  return `The short hand is between ${from} and ${(from % 12) + 1}.`;
}

const length = levelsFor('length', 'length');
const compare = levelsFor('length', 'compare');
const mass = levelsFor('mass', 'mass');
const time = levelsFor('time', 'time');
const order = levelsFor('time', 'order');
const capacity = levelsFor('mass', 'capacity');

export const workshopMeasures: GameDefinition = {
  id: 'workshop-measures',
  title: 'The Measure Workshop',
  genre: 'Measuring workshop',
  setting:
    'Bruno’s cosy workshop, with a ruler, balance scales and a big wall clock.',
  role: 'Workshop helper',
  guide: {
    name: 'Bruno',
    description: 'a cheerful beaver builder who measures twice and cuts once',
  },
  intro: [
    'Hello! I am Bruno the beaver. I build bridges, boats and very good shelves.',
    'Good builders measure carefully. We start the ruler at zero and read the marks.',
    'Help me measure planks, weigh parcels and set the workshop clock.',
  ],
  mission: 'Measure everything in the workshop so Bruno can build.',
  testLabel: 'Check the measure',
  skills: [
    {
      id: 'length',
      label: 'Measure length',
      objective:
        'Measure in centimetres and metres, starting the ruler at zero, and compare lengths.',
      mechanic:
        'Line up a ruler with a plank and read the mark at the far end.',
      evidence: 'Puts zero at the edge and reads the length in the right unit.',
    },
    {
      id: 'mass',
      label: 'Weigh and pour',
      objective:
        'Compare mass in kilograms and grams with a balance, and measure capacity in litres.',
      mechanic: 'Load balance pans with weights until they balance.',
      evidence:
        'Balances the pans and chooses kilograms, grams or litres sensibly.',
    },
    {
      id: 'time',
      label: 'Tell the time',
      objective:
        "Read o'clock, half past, quarter past and quarter to on a clock, and order events.",
      mechanic: 'Move the short hour hand and the long minute hand.',
      evidence: 'Sets both hands correctly and puts the day in order.',
    },
  ],
  levels: [
    length(
      {
        id: 'y2me-plank',
        stage: 2,
        name: 'A plank for the bridge',
        story:
          'Bruno says, “This plank will mend the bridge. First, how long is it?”',
        task: 'Line the ruler up with the plank and read the mark at the far end, in centimetres.',
        hints: [
          'The ruler must start at the very edge of the plank.',
          'Start at 0, not at 1.',
          'The far end of the plank reaches the 6 mark, so it is 6 cm long.',
        ],
        success: '“6 centimetres!” says Bruno. “Zero at the edge, every time.”',
        support:
          'Put your finger on 0. Slide along the plank to the far end and read that number.',
      },
      { lengthCm: 6, object: 'plank' },
      { zeroAt: 'one', read: 7 },
      { zeroAt: 'edge', read: 6 },
    ),
    mass(
      {
        id: 'y2me-parcel',
        stage: 3,
        name: 'Weighing the parcel',
        story:
          'Bruno must post a parcel of nails. “Let us weigh it on the balance.”',
        task: 'Put 1 kg weights on the other pan until the balance is level, then choose the label.',
        hints: [
          'Add weights one at a time and watch the pans.',
          'The pans balance when both sides weigh the same.',
          'Two 1 kg weights balance the parcel, so it weighs 2 kg.',
        ],
        success: '“Level pans!” says Bruno. “The parcel weighs 2 kilograms.”',
        support: 'A balance is like a see-saw. The heavier side goes down.',
      },
      { massKg: 2, weightLabel: '1 kg weights' },
      { weights: 4, label: '200 g' },
      { weights: 2, label: '2 kg' },
    ),
    time(
      {
        id: 'y2me-half-past',
        stage: 4,
        name: 'Half past three tea',
        story:
          'Bruno always stops for tea at half past three. “Set the clock, please!”',
        task: 'Set the clock hands to show half past three.',
        hints: [
          'The short hand tells us the hour. At half past, it is halfway between 3 and 4.',
          'Half past means the long hand points down at 6.',
          'Choose hour 3, with the long hand on 6: half past three.',
        ],
        success: '“Half past three,” says Bruno. “Time for tea and a biscuit.”',
        support:
          'The long hand goes all the way round in one hour. Halfway round is half past.',
      },
      { ask: 'half past three' },
      { hour: 6, minute: '30' },
      { hour: 3, minute: '30' },
    ),
    length(
      {
        id: 'y2me-pencil',
        stage: 4,
        name: 'Bruno’s best pencil',
        story:
          'Bruno guesses his pencil is about 10 cm long. “Now measure it properly to check.”',
        task: 'Measure the pencil in centimetres. Start the ruler at zero.',
        hints: [
          'Bruno’s guess was close, but guesses are not measures.',
          'Put 0 at the end of the pencil, not 1.',
          'The tip reaches the 9 mark, so the pencil is 9 cm long.',
        ],
        success:
          '“9 centimetres,” says Bruno. “A good guess, and now a real measure.”',
        support:
          'Estimate first, then measure. Estimating is guessing with your eyes open.',
      },
      { lengthCm: 9, object: 'pencil' },
      { zeroAt: 'gap', read: 10 },
      { zeroAt: 'edge', read: 9 },
    ),
    mass(
      {
        id: 'y2me-big-box',
        stage: 4,
        name: 'Big box, small brick',
        story:
          'Bruno laughs. “This huge box is empty. This little brick is solid. Which is heavier?”',
        task: 'Choose the heavier thing, then balance the brick with 1 kg weights.',
        hints: [
          'Big things are not always heavy.',
          'The empty box is mostly air. The brick is solid all through.',
          'The brick is heavier, and four 1 kg weights balance it.',
        ],
        success:
          '“The little brick wins!” says Bruno. “Heavier is not always bigger.”',
        support:
          'Think of a big balloon and a small stone. The stone is heavier.',
      },
      { massKg: 4, weightLabel: '1 kg weights' },
      { heavier: 'bigbox', weights: 1 },
      { heavier: 'brick', weights: 4 },
    ),
    compare(
      {
        id: 'y2me-ribbon-rope',
        stage: 5,
        name: 'Ribbon or rope?',
        story:
          'Bruno has a 2 m ribbon and a 90 cm rope. “90 is a bigger number,” he says. “But is the rope longer?”',
        task: 'Choose the longer one. Then show how many centimetres are in 2 metres.',
        hints: [
          'Centimetres and metres are different units. Compare them fairly.',
          'One metre is 100 centimetres.',
          '2 metres is 200 centimetres, which is longer than 90 centimetres.',
        ],
        success:
          '“The ribbon is longer!” says Bruno. “2 metres beats 90 centimetres.”',
        support: 'A metre stick is as long as 100 centimetre cubes in a row.',
      },
      { ask: 'compare' },
      { longer: 'rope', centimetres: 50 },
      { longer: 'ribbon', centimetres: 200 },
    ),
    mass(
      {
        id: 'y2me-flour',
        stage: 6,
        name: 'Flour for the picnic',
        story:
          'Bruno is baking for a picnic. This bag of flour is lighter than a kilogram.',
        task: 'Balance the flour with 100 g weights, then choose the label.',
        hints: [
          'Grams are for lighter things. Kilograms are for heavier things.',
          'Count the 100 g weights: 100, 200, 300…',
          'Five 100 g weights balance the flour, so it weighs 500 g.',
        ],
        success:
          '“500 grams of flour,” says Bruno. “Just right for the picnic pies.”',
        support: 'A big bag of sugar is 1 kg. Half of that bag would be 500 g.',
      },
      { massKg: 5, weightLabel: '100 g weights' },
      { weights: 2, label: '5 kg' },
      { weights: 5, label: '500 g' },
    ),
    time(
      {
        id: 'y2me-quarter-to',
        stage: 7,
        name: 'Quarter to five, home time',
        story:
          'The workshop shuts at quarter to five. “Set the clock so we do not miss home time.”',
        task: 'Set the clock hands to show quarter to five.',
        hints: [
          'Quarter to five is before five o’clock, not after it.',
          'The long hand points at 9 for quarter to.',
          'Choose hour 5, with the long hand on 9. The short hand is nearly at 5.',
        ],
        success: '“Quarter to five,” says Bruno. “Tools away. Home time soon!”',
        support:
          'Quarter to means a quarter of an hour is left before the next hour.',
      },
      { ask: 'quarter to five' },
      { hour: 5, minute: '15' },
      { hour: 5, minute: '45' },
    ),
  ],
  reviews: [
    length(
      {
        id: 'y2me-length-review',
        stage: 4,
        name: 'A ribbon for the kite',
        story: 'Bruno needs to measure this kite ribbon before he ties it on.',
        task: 'Measure the ribbon in centimetres. Start the ruler at zero.',
        hints: [
          'Put 0 at the very start of the ribbon.',
          'Follow the ribbon to its far end.',
          'The far end reaches the 12 mark, so it is 12 cm long.',
        ],
        success:
          '“12 centimetres,” says Bruno. “The kite will fly beautifully.”',
        support: 'If you start at 1, your answer will be one too big.',
      },
      { lengthCm: 12, object: 'ribbon' },
      { zeroAt: 'one', read: 13 },
      { zeroAt: 'edge', read: 12 },
    ),
    mass(
      {
        id: 'y2me-mass-review',
        stage: 4,
        name: 'The heavy toolbox',
        story:
          'Bruno’s toolbox is very heavy. “Help me weigh it before I lift it.”',
        task: 'Put 1 kg weights on the other pan until the balance is level, then choose the label.',
        hints: [
          'Add 1 kg weights one at a time.',
          'Watch for the pans to sit level.',
          'Five 1 kg weights balance the toolbox, so it weighs 5 kg.',
        ],
        success: '“5 kilograms!” puffs Bruno. “No wonder my arms ache.”',
        support: 'Level pans mean both sides weigh the same.',
      },
      { massKg: 5, weightLabel: '1 kg weights' },
      { weights: 3, label: '500 g' },
      { weights: 5, label: '5 kg' },
    ),
    order(
      {
        id: 'y2me-time-review',
        stage: 4,
        name: 'Bruno’s busy day',
        story:
          'Bruno mixes up his day. “Breakfast, lunch and bedtime — which comes first?”',
        task: 'Put breakfast, lunch and bedtime in the order they happen in a day.',
        hints: [
          'Think about the start of your day.',
          'Lunch is in the middle of the day.',
          'Breakfast first, then lunch, then bedtime last.',
        ],
        success:
          '“Breakfast, lunch, bedtime,” says Bruno. “That is my day sorted.”',
        support: 'Picture the sun: morning, middle of the day, then night.',
      },
      { ask: 'order' },
      { first: 'bedtime', second: 'breakfast', third: 'lunch' },
      { first: 'breakfast', second: 'lunch', third: 'bedtime' },
    ),
  ],
  bonus: capacity(
    {
      id: 'y2me-bonus',
      stage: 8,
      name: 'Water for the seedlings',
      story:
        'Bruno’s seedlings are thirsty. “Fill the jug with 3 litres of water, please.”',
      task: 'Fill the jug to 3 litres, then choose the label for how much water it holds.',
      hints: [
        'Litres measure how much liquid a jug holds.',
        'Fill up to the 3 mark on the jug.',
        'The jug holds 3 litres of water. Metres measure length.',
      ],
      success: '“3 litres!” says Bruno. “The seedlings say thank you.”',
      support: 'A big bottle of milk holds about 2 litres.',
    },
    { litres: 3 },
    { fill: 1, label: '3 metres' },
    { fill: 3, label: '3 litres' },
  ),
  misconceptions: {
    'start-at-one':
      '“Start at zero!” says Bruno. “If you start at 1, every measure comes out wrong.”',
    'extra-centimetre':
      '“That is one centimetre too many,” says Bruno. “You counted from 1 instead of 0.”',
    'read-mark':
      '“Read the mark at the far end again,” says Bruno. “That number is the length.”',
    'bigger-number':
      '“90 is a bigger number, but centimetres are tiny,” says Bruno. “Change metres into centimetres first.”',
    'convert-metres':
      '“One metre is 100 centimetres,” says Bruno. “So count 100, then 200.”',
    'too-heavy':
      '“That side crashed down,” says Bruno. “Too many weights. Take some off.”',
    'too-light':
      '“That side is still up in the air,” says Bruno. “Add more weights to balance it.”',
    'grams-kilograms':
      '“Grams or kilograms?” asks Bruno. “Grams are for light things and kilograms for heavy things.”',
    'wrong-label':
      '“That label does not match the balance,” says Bruno. “Count the weights again.”',
    'big-is-heavy':
      '“Big is not always heavy!” laughs Bruno. “The empty box is mostly air.”',
    'hands-swapped':
      '“The hands are swapped,” says Bruno. “The short hand shows the hour and the long hand shows the minutes.”',
    'minute-hand':
      '“Look at the long hand,” says Bruno. “It points to 12, 3, 6 or 9 for o’clock, quarter past, half past and quarter to.”',
    'hour-hand':
      '“Look at the short hand,” says Bruno. “It creeps towards the next hour number.”',
    'event-order':
      '“Think about your day,” says Bruno. “Morning first, then the middle of the day, then night.”',
    'jug-unit':
      '“Metres measure how long things are,” says Bruno. “We measure how much water a jug holds in litres.”',
    'jug-amount':
      '“Thirty litres is ten times as much,” says Bruno. “Read the water level again.”',
    'jug-fill':
      '“Check the marks on the jug,” says Bruno. “Fill it right up to the 3 litre mark.”',
  },
  badges: {
    finish: 'Workshop Finisher',
    bounceBack: 'Measure-Again Star',
    secure: 'Master Measurer',
  },
  collectible: 'brass ruler',
  recap: [
    'Start the ruler at zero and read the mark at the far end. 100 cm make 1 m.',
    'Level balance pans weigh the same. Grams are for light things, kilograms for heavy things, and litres for liquids.',
    "The short hand shows the hour. The long hand shows o'clock, quarter past, half past and quarter to.",
  ],
  sceneNotes:
    'A ruler slides along a plank or pencil, balance pans tip after testing, and a wall clock shows the hands the learner has set.',
  controls: (level) => {
    const all: Record<string, Control> = {
      zeroAt: choice('zeroAt', 'Where the ruler starts', ZERO),
      read: range('read', 'Mark at the far end', 3, 15, 1, ' cm'),
      longer: choice('longer', 'Which is longer?', LONGER),
      centimetres: range(
        'centimetres',
        '2 metres in centimetres',
        0,
        250,
        50,
        ' cm',
      ),
      weights: range(
        'weights',
        String(level.goal.weightLabel ?? 'Weights'),
        0,
        8,
      ),
      label: choice(
        'label',
        'Choose the label',
        level.mode === 'capacity' ? JUG : LABELS,
      ),
      heavier: choice('heavier', 'Which is heavier?', HEAVIER),
      hour: range('hour', 'Hour in the clock time', 1, 12),
      minute: choice('minute', 'Long hand', MINUTES),
      first: choice('first', 'First', EVENTS),
      second: choice('second', 'Next', EVENTS),
      third: choice('third', 'Last', EVENTS),
      fill: range('fill', 'Water in the jug', 0, 5, 1, ' litres'),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const want = level.solution;
    if (level.mode === 'length') {
      if (setup.zeroAt !== want.zeroAt) return no('start-at-one');
      if (setup.read !== want.read)
        return no(
          Number(setup.read) === Number(want.read) + 1
            ? 'extra-centimetre'
            : 'read-mark',
        );
      return yes;
    }
    if (level.mode === 'compare') {
      if (setup.longer !== want.longer) return no('bigger-number');
      if (setup.centimetres !== want.centimetres) return no('convert-metres');
      return yes;
    }
    if (level.mode === 'mass') {
      if ('heavier' in want && setup.heavier !== want.heavier)
        return no('big-is-heavy');
      if (setup.weights !== want.weights)
        return no(
          Number(setup.weights) > Number(want.weights)
            ? 'too-heavy'
            : 'too-light',
        );
      if ('label' in want && setup.label !== want.label) {
        const unit = (value: unknown) =>
          String(value).endsWith(' kg') ? 'kg' : 'g';
        return no(
          unit(setup.label) !== unit(want.label)
            ? 'grams-kilograms'
            : 'wrong-label',
        );
      }
      return yes;
    }
    if (level.mode === 'capacity') {
      if (setup.fill !== want.fill) return no('jug-fill');
      if (setup.label !== want.label)
        return no(setup.label === '30 litres' ? 'jug-amount' : 'jug-unit');
      return yes;
    }
    if (level.mode === 'order') {
      return setup.first === want.first &&
        setup.second === want.second &&
        setup.third === want.third
        ? yes
        : no('event-order');
    }
    const minute = Number(setup.minute);
    const swappedAt = minute === 0 ? 12 : minute / 5;
    if (
      (setup.hour !== want.hour || setup.minute !== want.minute) &&
      Number(setup.hour) === swappedAt &&
      Number(want.hour) !== swappedAt
    )
      return no('hands-swapped');
    if (setup.minute !== want.minute) return no('minute-hand');
    if (setup.hour !== want.hour) return no('hour-hand');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'length')
      return `The ${level.goal.object} lies along a ruler. The ruler starts with ${mid(ZERO[String(setup.zeroAt)] ?? 'a mark')}, and you read ${setup.read} cm at the far end.`;
    if (level.mode === 'compare')
      return `A 2 m ribbon and a 90 cm rope lie on the bench. You say the longer one is: ${mid(LONGER[String(setup.longer)] ?? 'not chosen')}. You say 2 metres is ${setup.centimetres} cm.`;
    if (level.mode === 'mass') {
      const heavier =
        'heavier' in setup
          ? ` You say the heavier thing is: ${mid(HEAVIER[String(setup.heavier)] ?? 'not chosen')}.`
          : '';
      const label = 'label' in setup ? ` Your label says ${setup.label}.` : '';
      return `The balance holds the load on one pan and ${setup.weights} × ${level.goal.weightLabel} on the other.${heavier}${label}`;
    }
    if (level.mode === 'capacity')
      return `The jug holds ${setup.fill} litres of water. Your label says ${setup.label}.`;
    if (level.mode === 'order')
      return `You put the day in this order: ${mid(EVENTS[String(setup.first)] ?? '?')}, then ${mid(EVENTS[String(setup.second)] ?? '?')}, then ${mid(EVENTS[String(setup.third)] ?? '?')}.`;
    return `The workshop clock shows hour ${setup.hour} with the long hand set to ${mid(MINUTES[String(setup.minute)] ?? 'a mark')}. ${shortHandPlace(Number(setup.hour), Number(setup.minute))}`;
  },
};
