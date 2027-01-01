import { mid } from './words';
import { levelsFor, pickOptions } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export const WATER: Readonly<Record<string, string>> = {
  dry: 'Dry — no water at all',
  damp: 'Damp — moist, not soaking',
  flooded: 'Flooded — under water',
  drops: 'Barely wet — too dry',
};
export const WARMTH: Readonly<Record<string, string>> = {
  cold: 'Cold — 5 °C',
  warm: 'Warm — 20 °C',
  hot: 'Very hot — 40 °C',
};
export const LIGHT: Readonly<Record<string, string>> = {
  bright: 'Bright window',
  dark: 'Dark cupboard',
  shady: 'Shady corner',
};
const THIRD: Readonly<Record<string, string>> = {
  'open-lid': 'Lid open — air can get in',
  sealed: 'Sealed tight — no air can get in',
  wrapped: 'Wrapped in plastic — no air can get in',
  'dark-cupboard': 'Dark cupboard',
  'bright-window': 'Bright window',
  'hot-sill': 'Hot, sunny windowsill',
  'seed-store': 'Food stored inside the seed',
  'soil-food': 'Ready-made food from the soil',
  'leaf-food': 'Food made by leaves already',
  'no-food': 'No food at all',
  'leaves-make': 'Leaves make food using light',
  'can-food': 'Food poured from the watering can',
};
const STAGES: Readonly<Record<string, string>> = {
  root: 'Root grows down',
  shoot: 'Shoot grows up',
  leaves: 'Leaves open',
  flower: 'Flower opens',
};
const UNITS: Readonly<Record<string, string>> = {
  cm: 'Centimetres (cm)',
  ml: 'Millilitres (ml)',
  degrees: 'Degrees Celsius (°C)',
  grams: 'Grams (g)',
};
const TALLER: Readonly<Record<string, string>> = {
  a: 'Tray A is taller',
  b: 'Tray B is taller',
  same: 'Both are the same height',
  neither: 'Neither sprout grew',
};

const pick = (names: Readonly<Record<string, string>>, list: unknown) =>
  pickOptions(names, String(list).split(','));

/** Sprout height in centimetres shown after a grow test. */
export function sproutCm(level: Level, setup: Setup): number {
  if (level.mode !== 'grow') return 0;
  const water = Number(setup.water);
  if (water === 0) return 1;
  if (setup.light !== 'bright') return 9; // pale and leggy: tall but weak
  let height = 8;
  if (
    water < Number(level.goal.waterMin) ||
    water > Number(level.goal.waterMax)
  )
    height -= 4;
  if (setup.third === 'cold' || setup.third === 'hot') height -= 3;
  return Math.max(1, height);
}

const germinate = levelsFor('germinate', 'germinate');
const grow = levelsFor('grow', 'grow');
const fair = levelsFor('measure', 'fair');
const read = levelsFor('measure', 'read');
const sequence = levelsFor('germinate', 'sequence');

export const sproutStation: GameDefinition = {
  id: 'sprout-station',
  title: 'The Sprout Station',
  genre: 'Greenhouse simulation',
  setting:
    'A greenhouse bench with seed trays, a watering can and a big ruler.',
  role: 'Seed keeper',
  guide: {
    name: 'Sage',
    description: 'a slow, wise snail who watches every sprout',
  },
  intro: [
    'Hello, I’m Sage. I move slowly, so I notice every tiny change as seeds wake up and grow.',
    'Our sprout station grows cress, beans and sunflowers for the village show.',
    'Wake seeds up with the right conditions, help seedlings grow strong, and measure them carefully in centimetres.',
  ],
  mission: 'Grow strong, healthy sprouts ready for the village show.',
  testLabel: 'Wait and watch',
  skills: [
    {
      id: 'germinate',
      label: 'Wake seeds up',
      objective:
        'Describe germination: seeds need water, warmth and air to germinate, and the root grows before the shoot.',
      mechanic:
        'Set the water, warmth and air or place for a seed tray, or put the stages of germination in order.',
      evidence:
        'Chooses damp, warm conditions with air, and orders root before shoot.',
    },
    {
      id: 'grow',
      label: 'Grow healthy seedlings',
      objective:
        'Explain that seedlings need light and the right amount of water to grow healthily, and that leaves make the plant’s food.',
      mechanic:
        'Set light and water for a seedling, then watch whether it grows green and strong or pale and leggy.',
      evidence:
        'Sets bright light and a suitable amount of water for a healthy seedling.',
    },
    {
      id: 'measure',
      label: 'Measure and test fairly',
      objective:
        'Measure sprout height in centimetres and plan a fair test by changing only one thing.',
      mechanic:
        'Set up tray B to change only one thing, or read a ruler and compare sprout heights.',
      evidence:
        'Changes one variable in a test and reads heights in centimetres.',
    },
  ],
  levels: [
    germinate(
      {
        id: 'ss-tutorial',
        stage: 2,
        name: 'Wake up, bean seed',
        story:
          'I’m Sage. This bean seed is asleep in its tray. Seeds need water, warmth and air to germinate — to start growing.',
        task: 'Set the water, warmth and air so the bean seed germinates.',
        hints: [
          'A dry seed stays asleep. A flooded seed cannot breathe.',
          'Seeds wake up best when they are damp and warm.',
          'Choose damp, warm, and a lid open so air can get in.',
        ],
        success:
          'Look — a tiny root! The damp, warm seed with air has germinated.',
        support:
          'Think of spring soil after rain: damp, warming up, with air between the crumbs.',
      },
      {
        seed: 'bean seed',
        thirdLabel: 'Air',
        thirds: 'open-lid,sealed,wrapped',
      },
      { water: 'dry', warmth: 'cold', third: 'sealed' },
      { water: 'damp', warmth: 'warm', third: 'open-lid' },
    ),
    grow(
      {
        id: 'ss-guided',
        stage: 3,
        name: 'Cress in the light',
        story:
          'The cress seeds have germinated. Now the seedlings need to grow. Their label says 20 to 30 millilitres of water a day.',
        task: 'Set the light, water and warmth so the cress seedlings grow green and strong.',
        hints: [
          'Seedling leaves need light to make food.',
          'Read the label: 20 to 30 millilitres of water.',
          'A bright window, 20 millilitres, and warm air will do it.',
        ],
        success:
          'Green and strong! Light, the right amount of water, and warmth did the trick.',
        support:
          'Think of a warm spring day. That is what seedlings would choose.',
      },
      {
        seedling: 'cress seedlings',
        waterMin: 20,
        waterMax: 30,
        thirdKind: 'warmth',
      },
      { light: 'dark', water: 0, third: 'cold' },
      { light: 'bright', water: 20, third: 'warm' },
    ),
    fair(
      {
        id: 'ss-fair-water',
        stage: 4,
        name: 'A fair test for water',
        story:
          'Tray A gets 10 millilitres of water in a bright window, in warm air. Does more water help cress grow taller? Test 30 millilitres in tray B.',
        task: 'Set tray B so the test is only about the amount of water.',
        hints: [
          'Keep everything the same except the thing you are testing.',
          'Tray A is bright and warm with 10 millilitres.',
          'Tray B needs 30 millilitres, bright light and warm air.',
        ],
        success:
          'A fair test! Only the water changed, so any difference in height must be caused by the water.',
        support:
          'If two snails race, they start at the same line. Otherwise the race tells you nothing.',
      },
      { aWater: 10, aLight: 'bright', aWarmth: 'warm', change: 'water' },
      { water: 10, light: 'dark', warmth: 'cold' },
      { water: 30, light: 'bright', warmth: 'warm' },
    ),
    germinate(
      {
        id: 'ss-dark-seeds',
        stage: 4,
        name: 'Seeds in the dark',
        story:
          'Some people think seeds need light to germinate. Let’s test it: put this cress tray in the dark and see.',
        task: 'Set the water and warmth for germination, and put the tray in the dark cupboard to test the idea.',
        hints: [
          'Seeds still need water, warmth and air.',
          'To test the idea, the tray must have no light at all.',
          'Damp, warm, and the dark cupboard. Watch what happens!',
        ],
        success:
          'They germinated in the dark! Seeds do not need light to germinate — but seedlings will need it soon.',
        support: 'Seeds germinate underground in soil, where it is dark.',
      },
      {
        seed: 'cress seeds',
        thirdLabel: 'Place',
        thirds: 'dark-cupboard,bright-window,hot-sill',
      },
      { water: 'flooded', warmth: 'hot', third: 'bright-window' },
      { water: 'damp', warmth: 'warm', third: 'dark-cupboard' },
    ),
    grow(
      {
        id: 'ss-leggy-beans',
        stage: 4,
        name: 'Pale and leggy beans',
        story:
          'These bean seedlings grew in a dark cupboard. They are pale and leggy — tall, thin and weak. Their label says 30 to 40 millilitres of water a day. The greenhouse is warm.',
        task: 'Set the light and water to help them grow green and strong, and choose where their food comes from.',
        hints: [
          'Pale, leggy seedlings are reaching for light they cannot find.',
          'Soil gives water and minerals, but not ready-made food.',
          'Bright light, 30 millilitres, and leaves make the food.',
        ],
        success:
          'Green at last! With light, their leaves can make food and the seedlings grow strong.',
        support:
          'Leaves are like tiny kitchens. They need light to cook the plant’s food.',
      },
      {
        seedling: 'bean seedlings',
        waterMin: 30,
        waterMax: 40,
        thirdKind: 'food',
      },
      { light: 'dark', water: 50, third: 'soil-food' },
      { light: 'bright', water: 30, third: 'leaves-make' },
    ),
    germinate(
      {
        id: 'ss-seed-food',
        stage: 5,
        name: 'Food stored in a seed',
        story:
          'This sunflower seed has no leaves yet. Where does it get food to start growing? Set up its tray and choose the answer.',
        task: 'Set the water and warmth for germination, and choose where the seed’s first food comes from.',
        hints: [
          'The seed is packed with food for its first days.',
          'Soil is not plant food, and there are no leaves yet.',
          'Damp, warm, and food stored inside the seed.',
        ],
        success:
          'Exactly! The seed uses its own stored food until its leaves can make more.',
        support:
          'Think of a packed lunch. The seed carries its first meals with it.',
      },
      {
        seed: 'sunflower seed',
        thirdLabel: 'First food',
        thirds: 'seed-store,soil-food,leaf-food,no-food',
      },
      { water: 'dry', warmth: 'cold', third: 'soil-food' },
      { water: 'damp', warmth: 'warm', third: 'seed-store' },
    ),
    read(
      {
        id: 'ss-measure',
        stage: 6,
        name: 'Measure the sprouts',
        story:
          'Time to measure! The sprout in tray A reaches 8 on the ruler. Read the ruler for tray B, then compare the two sprouts.',
        task: 'Read tray B’s height from the ruler, choose the unit for height, and say which tray is taller.',
        hints: [
          'Follow the top of tray B’s sprout across to the ruler.',
          'Height is measured in centimetres, not millilitres.',
          'Tray B reaches 5 centimetres, so tray A at 8 centimetres is taller.',
        ],
        success:
          'Tray B is 5 centimetres and tray A is 8 centimetres. Careful measuring, scientist!',
        support:
          'Start at zero at the soil, then count up to the top of the sprout.',
      },
      { aHeight: 8, bHeight: 5 },
      { height: 8, unit: 'ml', taller: 'b' },
      { height: 5, unit: 'cm', taller: 'a' },
    ),
    grow(
      {
        id: 'ss-final',
        stage: 7,
        name: 'Sunflower show day',
        story:
          'For the show, grow a healthy sunflower seedling. Its label says 30 to 40 millilitres of water a day. A healthy seedling grows 2 centimetres a week for 6 weeks.',
        task: 'Set the light and water for healthy growth, then work out its height after 6 weeks.',
        hints: [
          'Seedlings need bright light and the right amount of water.',
          'Count in twos for 6 weeks: 2, 4, 6, 8, 10, 12.',
          'Bright window, 30 millilitres, and 12 centimetres tall.',
        ],
        success:
          'A green, strong sunflower seedling, 12 centimetres tall. Ready for the show!',
        support:
          'You know germination, healthy growth and measuring. Put it all together.',
      },
      {
        seedling: 'sunflower seedling',
        waterMin: 30,
        waterMax: 40,
        thirdKind: 'height',
      },
      { light: 'dark', water: 0, third: 20 },
      { light: 'bright', water: 30, third: 12 },
    ),
  ],
  reviews: [
    germinate(
      {
        id: 'ss-germinate-review',
        stage: 4,
        name: 'Pea seeds wake up',
        story:
          'These pea seeds are ready to germinate. Remember what seeds need to wake up.',
        task: 'Set the water, warmth and air so the pea seeds germinate.',
        hints: [
          'Dry seeds stay asleep and flooded seeds cannot breathe.',
          'Damp and warm wakes seeds up.',
          'Damp, warm, and air getting in.',
        ],
        success: 'Tiny roots appear! The pea seeds have germinated.',
        support: 'Damp, warm and airy — like spring soil after rain.',
      },
      {
        seed: 'pea seeds',
        thirdLabel: 'Air',
        thirds: 'open-lid,sealed,wrapped',
      },
      { water: 'drops', warmth: 'hot', third: 'wrapped' },
      { water: 'damp', warmth: 'warm', third: 'open-lid' },
    ),
    grow(
      {
        id: 'ss-grow-review',
        stage: 4,
        name: 'Tomato seedlings',
        story:
          'These tomato seedlings need to grow strong. Their label says 20 to 30 millilitres of water a day.',
        task: 'Set the light, water and warmth for healthy tomato seedlings.',
        hints: [
          'Leaves need light to make food.',
          'Too much water can harm roots, just like too little.',
          'Bright window, 20 millilitres, and warm air.',
        ],
        success: 'Green and sturdy tomato seedlings. Lovely work!',
        support: 'Bright, warm, and just enough water.',
      },
      {
        seedling: 'tomato seedlings',
        waterMin: 20,
        waterMax: 30,
        thirdKind: 'warmth',
      },
      { light: 'shady', water: 50, third: 'hot' },
      { light: 'bright', water: 20, third: 'warm' },
    ),
    fair(
      {
        id: 'ss-measure-review',
        stage: 4,
        name: 'A fair test for light',
        story:
          'Tray A gets 20 millilitres of water in a bright window, in warm air. Do seedlings need light? Test a dark cupboard in tray B.',
        task: 'Set tray B so the test is only about light.',
        hints: [
          'Change only the light this time.',
          'Tray A has 20 millilitres and warm air.',
          'Tray B needs the dark cupboard, 20 millilitres and warm air.',
        ],
        success:
          'Only the light changed, so we can trust the result. The dark seedlings grew pale and leggy.',
        support: 'Copy tray A exactly. Then change one thing.',
      },
      { aWater: 20, aLight: 'bright', aWarmth: 'warm', change: 'light' },
      { water: 0, light: 'bright', warmth: 'cold' },
      { water: 20, light: 'dark', warmth: 'warm' },
    ),
  ],
  bonus: sequence(
    {
      id: 'ss-bonus',
      stage: 8,
      name: 'Root or shoot first?',
      story:
        'A bean seed is germinating under the soil. Show me the order things grow in, starting just after the seed wakes up.',
      task: 'Put the first, second and third stages of germination in order.',
      hints: [
        'The seed needs water first. What grows down to find it?',
        'The root grows before the shoot.',
        'Root down, shoot up, then leaves open in the light.',
      ],
      success:
        'Root first, then shoot, then leaves. The root anchors the seedling and takes in water.',
      support:
        'Think of building a house: foundations first, then walls, then the roof.',
    },
    {},
    { first: 'shoot', second: 'leaves', third: 'flower' },
    { first: 'root', second: 'shoot', third: 'leaves' },
  ),
  misconceptions: {
    'too-dry-seed':
      'The seed stayed asleep. Seeds need water to germinate, so make the tray damp.',
    'flooded-no-air':
      'Under water, the seed cannot get air and may rot. Seeds need damp conditions, not flooding.',
    'too-cold':
      'It is too cold, so growth is very slow. Seeds and seedlings germinate and grow best when warm.',
    'too-hot':
      'That is far too hot and can harm the seed or seedling. Warm is good; very hot is not.',
    'no-air':
      'No air can get in, and seeds need air to germinate. Open the lid.',
    'seeds-need-light':
      'Seeds can germinate in light too, but they do not need it. To test the idea, this tray must go in the dark cupboard.',
    'wrong-place':
      'That place is too hot for the seeds. The dark cupboard is the place for this test.',
    'soil-is-food':
      'Soil gives a plant water and minerals, but not ready-made food. Leaves make the food using light, and a seed starts with food stored inside it.',
    'wrong-food':
      'That is not where the food comes from. Think about the seed’s stored food, or leaves making food in the light.',
    'pale-leggy':
      'In the dark or deep shade, seedlings grow pale and leggy — tall, thin and weak. Leaves need bright light to make food.',
    'too-dry':
      'The soil was too dry, so the seedling went limp. Give it at least as much water as the label says.',
    'too-wet':
      'More water is not always better. Soaking soil harms roots, which need air as well as water.',
    'changed-none':
      'Both trays are the same, so there is nothing to compare. Change the one thing you are testing.',
    'unfair-test':
      'More than one thing is different, so we could not tell what caused any change. Match tray A, then change only what you are testing.',
    'wrong-amount':
      'You changed the right thing, but not to the setting in our test plan. Read the plan for tray B again.',
    'wrong-measure':
      'Read the ruler again from zero at the soil to the top of the sprout in tray B.',
    'wrong-unit':
      'Height is measured in centimetres. Millilitres measure water, and grams measure mass.',
    'wrong-compare':
      'Compare the two heights in centimetres. The bigger number is the taller sprout.',
    'wrong-height':
      'Count the growth again: 2 centimetres each week for 6 weeks. Count in twos.',
    'shoot-before-root':
      'The shoot does not grow first. The root grows down first, to anchor the seedling and take in water.',
    'wrong-order':
      'That order cannot happen. The root grows first, then the shoot, and the leaves open last.',
  },
  badges: {
    finish: 'Sprout Star',
    bounceBack: 'Second-sowing Star',
    secure: 'Seed Expert',
  },
  collectible: 'sunflower seed packet',
  recap: [
    'Seeds need water, warmth and air to germinate. Most seeds, like our beans, do not need light to germinate, and the root grows before the shoot.',
    'Seedlings need bright light and the right amount of water. In the dark they grow pale and leggy, and too much water harms roots.',
    'Measure height in centimetres. In a fair test, change only one thing.',
  ],
  sceneNotes:
    'A greenhouse bench holds seed trays with a watering can and a centimetre ruler. Sprouts appear after testing, pale and leggy in the dark or green in bright light, with heights matching the setup.',
  controls: (level) => {
    if (level.mode === 'germinate')
      return [
        choice('water', 'Water', WATER),
        choice('warmth', 'Warmth', WARMTH),
        choice(
          'third',
          String(level.goal.thirdLabel),
          pick(THIRD, level.goal.thirds),
        ),
      ];
    if (level.mode === 'sequence')
      return [
        choice('first', 'First', STAGES),
        choice('second', 'Second', STAGES),
        choice('third', 'Third', STAGES),
      ];
    if (level.mode === 'fair')
      return [
        range('water', 'Water each day', 0, 50, 10, ' ml'),
        choice('light', 'Light', LIGHT),
        choice('warmth', 'Warmth', WARMTH),
      ];
    if (level.mode === 'read')
      return [
        range('height', 'Tray B height', 0, 12, 1, ' cm'),
        choice('unit', 'Unit for height', UNITS),
        choice('taller', 'Which is taller?', TALLER),
      ];
    const third =
      level.goal.thirdKind === 'height'
        ? range('third', 'Height after 6 weeks', 0, 20, 2, ' cm')
        : level.goal.thirdKind === 'food'
          ? choice(
              'third',
              'Where food comes from',
              pick(THIRD, 'leaves-make,soil-food,can-food,no-food'),
            )
          : choice('third', 'Warmth', WARMTH);
    return [
      choice('light', 'Light', LIGHT),
      range('water', 'Water each day', 0, 50, 10, ' ml'),
      third,
    ];
  },
  evaluate: (level, setup) => {
    const solution = level.solution;
    if (level.mode === 'germinate') {
      if (setup.water !== solution.water)
        return no(
          setup.water === 'flooded' ? 'flooded-no-air' : 'too-dry-seed',
        );
      if (setup.warmth !== solution.warmth)
        return no(setup.warmth === 'hot' ? 'too-hot' : 'too-cold');
      if (setup.third !== solution.third) {
        if (setup.third === 'sealed' || setup.third === 'wrapped')
          return no('no-air');
        if (setup.third === 'bright-window') return no('seeds-need-light');
        if (setup.third === 'soil-food') return no('soil-is-food');
        if (setup.third === 'hot-sill') return no('wrong-place');
        return no('wrong-food');
      }
      return yes;
    }
    if (level.mode === 'sequence') {
      if (setup.first === 'shoot') return no('shoot-before-root');
      return setup.first === solution.first &&
        setup.second === solution.second &&
        setup.third === solution.third
        ? yes
        : no('wrong-order');
    }
    if (level.mode === 'fair') {
      const a: Setup = {
        water: Number(level.goal.aWater),
        light: String(level.goal.aLight),
        warmth: String(level.goal.aWarmth),
      };
      const changed = Object.keys(a).filter((key) => setup[key] !== a[key]);
      if (changed.length === 0) return no('changed-none');
      if (changed.length === 1 && changed[0] === level.goal.change)
        return setup[String(level.goal.change)] ===
          solution[String(level.goal.change)]
          ? yes
          : no('wrong-amount');
      return no('unfair-test');
    }
    if (level.mode === 'read') {
      if (setup.height !== solution.height) return no('wrong-measure');
      if (setup.unit !== solution.unit) return no('wrong-unit');
      return setup.taller === solution.taller ? yes : no('wrong-compare');
    }
    // grow
    if (setup.light !== solution.light) return no('pale-leggy');
    if (Number(setup.water) < Number(level.goal.waterMin)) return no('too-dry');
    if (Number(setup.water) > Number(level.goal.waterMax)) return no('too-wet');
    if (setup.third !== solution.third) {
      if (level.goal.thirdKind === 'height') return no('wrong-height');
      if (level.goal.thirdKind === 'food')
        return no(setup.third === 'soil-food' ? 'soil-is-food' : 'wrong-food');
      return no(setup.third === 'hot' ? 'too-hot' : 'too-cold');
    }
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'germinate')
      return `The ${String(level.goal.seed)} tray is ${mid(WATER[String(setup.water)] ?? 'set')}, ${mid(WARMTH[String(setup.warmth)] ?? 'set')}, ${setup.third === 'open-lid' ? 'with its ' : ''}${mid(THIRD[String(setup.third)] ?? 'with the third setting chosen')}.`;
    if (level.mode === 'sequence')
      return `The order you set is: ${[setup.first, setup.second, setup.third].map((s) => mid(STAGES[String(s)] ?? 'a stage')).join(', then ')}.`;
    if (level.mode === 'fair')
      return `Tray A has ${level.goal.aWater} millilitres of water, ${mid(LIGHT[String(level.goal.aLight)] ?? 'light')}, ${mid(WARMTH[String(level.goal.aWarmth)] ?? 'warmth')}. Tray B has ${setup.water} millilitres, ${mid(LIGHT[String(setup.light)] ?? 'light')}, ${mid(WARMTH[String(setup.warmth)] ?? 'warmth')}.`;
    if (level.mode === 'read')
      return `Tray A’s sprout reaches ${level.goal.aHeight} on the ruler and tray B’s sprout reaches ${level.goal.bHeight}. You read tray B as ${setup.height} ${mid(UNITS[String(setup.unit)] ?? 'units')} and chose: ${mid(TALLER[String(setup.taller)] ?? 'a comparison')}.`;
    const third =
      level.goal.thirdKind === 'height'
        ? `a predicted height of ${setup.third} centimetres`
        : level.goal.thirdKind === 'food'
          ? `food from: ${mid(THIRD[String(setup.third)] ?? 'a source')}`
          : mid(WARMTH[String(setup.third)] ?? 'warmth');
    return `The ${String(level.goal.seedling)} are in: ${mid(LIGHT[String(setup.light)] ?? 'light')} with ${setup.water} millilitres of water a day and ${third}.`;
  },
};
