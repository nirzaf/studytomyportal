import { firstDifference, levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

const PARTS: Readonly<Record<string, string>> = {
  roots: 'Roots',
  stem: 'Stem',
  leaves: 'Leaves',
  flower: 'Flower',
};
const JOBS: Readonly<Record<string, string>> = {
  absorb: 'Takes in water and minerals',
  carry: 'Holds the plant up and carries water',
  food: 'Makes food using light',
  seeds: 'Helps the plant to make seeds',
};
const LIGHT: Readonly<Record<string, string>> = {
  dark: 'Dark cupboard',
  bright: 'Bright window',
};
const WARMTH: Readonly<Record<string, string>> = {
  5: '5 °C',
  22: '22 °C',
  45: '45 °C',
};
const NEEDS: Readonly<Record<string, string>> = {
  light: 'Light',
  soilfood: 'Ready-made food from soil',
  dark: 'Darkness',
};
const VARIABLES: Readonly<Record<string, string>> = {
  water: 'water',
  light: 'light',
  warmth: 'warmth',
};

/** A simple growth model, in centimetres after a week. */
export function growth(level: Level, setup: Setup): number {
  const water = Number(setup.water);
  const min = Number(level.goal.min ?? 20);
  const max = Number(level.goal.max ?? 40);
  if (water === 0) return 0;
  let height = setup.warmth === '22' ? 6 : 1;
  if (water < min || water > max) height -= 3;
  if (setup.light === 'dark') height -= 2;
  return Math.max(0, height);
}
export const potA: Setup = { water: 20, light: 'bright', warmth: '22' };

const grow = levelsFor('grow', 'grow');
const fair = levelsFor('grow', 'fair');
const route = levelsFor('route', 'route');
const job = levelsFor('jobs', 'job');

export const sunnyPatch: GameDefinition = {
  id: 'sunny-patch',
  title: 'Digby’s Sunny Patch',
  genre: 'Gardening simulation',
  setting: 'A village garden seen from above and below the ground.',
  role: 'Trainee gardener',
  guide: {
    name: 'Digby',
    description: 'a cheerful mole who knows what happens underground',
  },
  intro: [
    'Good morning! I’m Digby. I see plants from underneath, so I know a secret or two.',
    'The village show is next week, and our garden is looking rather droopy.',
    'Help me grow healthy plants, follow the water and find out which part does which job.',
  ],
  mission: 'Bring the garden back to health in time for the village show.',
  testLabel: 'Test the garden',
  skills: [
    {
      id: 'grow',
      label: 'Give plants what they need',
      objective:
        'Explain how water, light, warmth and soil minerals support healthy growth.',
      mechanic: 'Set water, light and warmth, then fast-forward a week.',
      evidence:
        'Sets healthy conditions and changes one thing at a time in a test.',
    },
    {
      id: 'route',
      label: 'Follow the water',
      objective:
        'Trace water transport from soil through roots and stem to the leaves.',
      mechanic: 'Set the path for a drop of blue-dyed water.',
      evidence: 'The drop reaches the leaves by the real route.',
    },
    {
      id: 'jobs',
      label: 'Match plant parts to jobs',
      objective: 'Identify the functions of roots, stem, leaves and flowers.',
      mechanic: 'Look at a plant in trouble, then find the part and its job.',
      evidence: 'Links what went wrong to the right part and the right job.',
    },
  ],
  levels: [
    grow(
      {
        id: 'sp-tutorial',
        stage: 2,
        name: 'A pot of cress',
        story:
          'Let’s start small. This cress likes 20 to 40 millilitres of water a day.',
        task: 'Set the water, light and warmth so the cress grows tall and green.',
        hints: [
          'Leaves need something from the window to make food.',
          'Very cold and very hot places both slow plants down.',
          'Read the label: 20 to 40 millilitres. Too much can harm roots as well.',
        ],
        success:
          'Look at that! Enough water, light and warmth, and it’s tall and green.',
        support:
          'Think of a warm spring day after some rain. That’s what the cress would like.',
      },
      { min: 20, max: 40 },
      { water: 0, light: 'dark', warmth: '5' },
      { water: 30, light: 'bright', warmth: '22' },
    ),
    route(
      {
        id: 'sp-guided',
        stage: 3,
        name: 'The blue water trail',
        story:
          'I’ve put blue dye in the soil water. Which part will turn blue first?',
        task: 'Put the parts in the order the water reaches them.',
        hints: [
          'The water starts in the soil. Which part is down there with me?',
          'Something has to carry the water up.',
          'The leaves are the last stop on this trip.',
        ],
        success:
          'Blue leaves! The water went from soil to roots, stem and leaves.',
        support:
          'Think of a drink with a straw. The stem is like the straw between the drink and your mouth.',
      },
      { back: 'no' },
      { first: 'leaves', second: 'leaves', third: 'leaves' },
      { first: 'roots', second: 'stem', third: 'leaves' },
    ),
    job(
      {
        id: 'sp-job-1',
        stage: 4,
        name: 'The thirsty tomato',
        story:
          'I’m sorry! I nibbled something underground, and now this tomato is droopy in wet soil.',
        task: 'Find the damaged part, and choose the job it can no longer do.',
        hints: [
          'The soil is wet, but the plant is thirsty.',
          'Which part takes water in from the soil?',
          'Choose the part under the ground and the job it does there.',
        ],
        success:
          'That’s it. Without healthy roots, the plant can’t take in water and minerals.',
        support:
          'Imagine a bath with the tap blocked. There is water in the pipe, but none gets in.',
      },
      { trouble: 'roots' },
      { part: 'flower', job: 'seeds' },
      { part: 'roots', job: 'absorb' },
    ),
    fair(
      {
        id: 'sp-fair-1',
        stage: 4,
        name: 'Does warmth matter?',
        story:
          'I think warmth helps cress. My cousin isn’t sure. Let’s test it fairly.',
        task: 'Pot A is ready. Set pot B so the test is only about warmth.',
        hints: [
          'Keep everything the same except the thing you are testing.',
          'Pot A has 20 millilitres of water and a bright window.',
          'Change only the warmth in pot B.',
        ],
        success:
          'A fair test! Only the warmth was different, so it must have caused the change.',
        support:
          'If two runners race, they start in the same place. Otherwise, how would you know who is faster?',
      },
      { variable: 'warmth' },
      { water: 60, light: 'dark', warmth: '5' },
      { water: 20, light: 'bright', warmth: '5' },
    ),
    route(
      {
        id: 'sp-route-2',
        stage: 4,
        name: 'Back to the soil',
        story:
          'There’s a drop of water in this leaf. Can you trace its journey backwards?',
        task: 'Start at the leaf where the drop is now, and work back to the part that took it in.',
        hints: [
          'The drop is in a leaf now, so that comes first.',
          'Which part brought it up to the leaf?',
          'The last answer is the part that touches the soil.',
        ],
        success:
          'You can follow the path both ways: leaves, stem, roots, and back to the soil.',
        support:
          'It’s like walking home from school. You pass the same places in the opposite order.',
      },
      { back: 'yes' },
      { first: 'roots', second: 'roots', third: 'leaves' },
      { first: 'leaves', second: 'stem', third: 'roots' },
    ),
    job(
      {
        id: 'sp-job-2',
        stage: 5,
        name: 'The pale bean',
        story:
          'Caterpillars have munched this bean plant. It has water, but it has nearly stopped growing.',
        task: 'Find the part it has lost, and the job that part does.',
        hints: [
          'Its roots and stem are fine. What do caterpillars like to eat?',
          'Plants do not get food from the soil. They make it.',
          'Choose the green, flat parts, and the job that uses light.',
        ],
        success:
          'Yes. Leaves make the plant’s food using light. With no leaves, it can’t grow well.',
        support: 'Think of leaves as tiny kitchens. No kitchens, no meals.',
      },
      { trouble: 'leaves' },
      { part: 'roots', job: 'carry' },
      { part: 'leaves', job: 'food' },
    ),
    grow(
      {
        id: 'sp-grow-2',
        stage: 6,
        name: 'The thirsty courgette',
        story:
          'This big courgette needs 50 to 60 millilitres a day. It’s sitting in my hot shed.',
        task: 'Read the label, then set the best water, light and warmth.',
        hints: [
          'This plant needs more water than the cress did.',
          '45 °C is far too hot for it.',
          'A shed is dark. Where would the leaves get light?',
        ],
        success:
          'What a beauty! Different plants need different amounts, and you read the label.',
        support:
          'A big dog drinks more than a kitten. A big, leafy plant needs more water too.',
      },
      { min: 50, max: 60 },
      { water: 20, light: 'dark', warmth: '45' },
      { water: 50, light: 'bright', warmth: '22' },
    ),
    route(
      {
        id: 'sp-final',
        stage: 7,
        name: 'The show plant',
        story:
          'The judges want to know how our sunflower lives. Show them the whole story!',
        task: 'Set the water’s path, then choose what the leaves need as well to make food.',
        hints: [
          'Start underground and work up.',
          'Leaves use water, air and one more thing.',
          'Soil gives water and minerals, but not ready-made food.',
        ],
        success:
          'First prize! Water travels up to the leaves, and they use light to make food.',
        support:
          'Picture making a cake. Water is one ingredient, but the leaf-kitchen needs light to cook.',
      },
      { back: 'no' },
      { first: 'stem', second: 'stem', third: 'stem', extra: 'soilfood' },
      { first: 'roots', second: 'stem', third: 'leaves', extra: 'light' },
    ),
  ],
  reviews: [
    fair(
      {
        id: 'sp-grow-review',
        stage: 4,
        name: 'Does light matter?',
        story: 'Let’s set up one more fair test, this time about light.',
        task: 'Pot A is ready. Set pot B so the test is only about light.',
        hints: [
          'Which thing are we testing this time?',
          'Match the water and warmth to pot A.',
          'Put pot B in the dark and keep the rest the same.',
        ],
        success: 'Only the light changed, so we can trust the result.',
        support: 'Copy pot A exactly. Then change one thing.',
      },
      { variable: 'light' },
      { water: 0, light: 'bright', warmth: '45' },
      { water: 20, light: 'dark', warmth: '22' },
    ),
    route(
      {
        id: 'sp-route-review',
        stage: 4,
        name: 'A celery trail',
        story: 'Let’s follow the water through this celery plant.',
        task: 'Put the parts in the order the water reaches them.',
        hints: [
          'Start with the part in the soil.',
          'The crunchy part you eat carries water upwards.',
          'Finish at the green, leafy top.',
        ],
        success: 'Roots, stem, leaves. You know the way now!',
        support: 'Trace it on the picture with a finger, starting in the soil.',
      },
      { back: 'no' },
      { first: 'stem', second: 'roots', third: 'stem' },
      { first: 'roots', second: 'stem', third: 'leaves' },
    ),
    job(
      {
        id: 'sp-jobs-review',
        stage: 4,
        name: 'The snapped sweet pea',
        story:
          'The wind has bent this sweet pea right over. The leaves are drooping.',
        task: 'Find the damaged part and its job.',
        hints: [
          'The roots are fine, and the leaves are still there.',
          'What joins the roots to the leaves?',
          'That part holds the plant up and does one more job.',
        ],
        success: 'The stem holds the plant up and carries water to the leaves.',
        support: 'Think of a tall ladder with a hosepipe inside.',
      },
      { trouble: 'stem' },
      { part: 'leaves', job: 'absorb' },
      { part: 'stem', job: 'carry' },
    ),
  ],
  bonus: job(
    {
      id: 'sp-bonus',
      stage: 8,
      name: 'Next year’s garden',
      story:
        'This poppy is healthy, but someone picked something off it. There will be no seeds for next year!',
      task: 'Find the missing part and its job.',
      hints: [
        'The plant can still drink and make food.',
        'Which part is colourful and does its job before seeds appear?',
        'Seeds begin in this part.',
      ],
      success:
        'Flowers help a plant to make seeds, so there can be new plants next year.',
      support:
        'Think of an apple tree. First there is blossom, and then there are apples with pips inside.',
    },
    { trouble: 'flower' },
    { part: 'stem', job: 'absorb' },
    { part: 'flower', job: 'seeds' },
  ),
  misconceptions: {
    'too-dry':
      'The soil was too dry, so the plant went limp. Give it at least as much water as the label says.',
    'too-wet':
      'That was too much water. Roots need air as well, and soaking soil can harm them.',
    'too-dark':
      'It grew pale and weak in the dark. Leaves need light to make the plant’s food.',
    'too-cold':
      'It hardly grew. Cold slows a plant down, so find somewhere warmer.',
    'too-hot':
      'It wilted in the heat. Plants need warmth, but this was too much.',
    'changed-none':
      'Both pots are the same, so there is nothing to compare. Change the one thing you are testing.',
    'changed-other':
      'More than one thing is different, or the wrong thing changed, so we could not tell what made the difference. Match pot A, then change only what you are testing.',
    order:
      'The drop could not follow that path. Water enters from the soil, then each part passes it to the next one it touches.',
    'soil-food':
      'Soil gives a plant water and minerals, but not ready-made food. Leaves make the food. What do they need for that?',
    'wrong-part':
      'That part is still working. Look for what is damaged or missing in the picture.',
    'wrong-job':
      'You found the right part! Now think about what that part does for the plant.',
  },
  badges: {
    finish: 'Garden Hero',
    bounceBack: 'Second-sprout Star',
    secure: 'Green Expert',
  },
  collectible: 'sunflower seed',
  recap: [
    'Plants need the right amount of water, light, air and warmth, and minerals from the soil.',
    'Water travels from soil to roots, stem and leaves.',
    'Leaves make the plant’s food using light. Soil does not contain ready-made food for it.',
  ],
  sceneNotes:
    'The garden is cut away so roots can be seen under the ground. The plant grows, pales or wilts to match the growth model. Blue water shows the path that has been set.',
  controls: (level) => {
    if (level.mode === 'job')
      return [choice('part', 'Part', PARTS), choice('job', 'Its job', JOBS)];
    if (level.mode === 'route') {
      const { roots, stem, leaves } = PARTS;
      const stops = { roots, stem, leaves };
      const slots = [
        choice('first', 'First', stops),
        choice('second', 'Second', stops),
        choice('third', 'Third', stops),
      ];
      return 'extra' in level.start
        ? [...slots, choice('extra', 'Leaves also need', NEEDS)]
        : slots;
    }
    return [
      range(
        'water',
        'Water each day',
        0,
        60,
        level.mode === 'fair' ? 20 : 10,
        ' ml',
      ),
      choice('light', 'Light', LIGHT),
      choice('warmth', 'Warmth', WARMTH),
    ];
  },
  evaluate: (level, setup) => {
    if (level.mode === 'job')
      return firstDifference(setup, level.solution, {
        part: 'wrong-part',
        job: 'wrong-job',
      });
    if (level.mode === 'route')
      return firstDifference(setup, level.solution, {
        first: 'order',
        second: 'order',
        third: 'order',
        extra: 'soil-food',
      });
    if (level.mode === 'fair') {
      const changed = Object.keys(potA).filter(
        (key) => setup[key] !== potA[key],
      );
      if (changed.length === 0) return no('changed-none');
      return changed.length === 1 && changed[0] === level.goal.variable
        ? yes
        : no('changed-other');
    }
    if (Number(setup.water) < Number(level.goal.min)) return no('too-dry');
    if (Number(setup.water) > Number(level.goal.max)) return no('too-wet');
    if (setup.light === 'dark') return no('too-dark');
    if (setup.warmth === '5') return no('too-cold');
    return setup.warmth === '45' ? no('too-hot') : yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'job') {
      const trouble = {
        roots:
          'The roots are nibbled away and the plant droops, although the soil is wet.',
        stem: 'The stem is bent over and the leaves droop.',
        leaves:
          'The leaves have been eaten. Only the roots, stem and flower are left.',
        flower: 'The plant is healthy, but its flower is missing.',
      }[String(level.goal.trouble)];
      return `${trouble} You are looking at: ${PARTS[setup.part].toLowerCase()}.`;
    }
    if (level.mode === 'route')
      return `The path you have set: ${[setup.first, setup.second, setup.third].map((part) => PARTS[part].toLowerCase()).join(', then ')}.`;
    const pot = `${setup.water} ml of water a day, ${LIGHT[setup.light].toLowerCase()}, ${WARMTH[setup.warmth]}`;
    return level.mode === 'fair'
      ? `Pot A: 20 ml of water a day, bright window, 22 °C. Pot B: ${pot}. We are testing ${VARIABLES[level.goal.variable]}.`
      : `The label says ${level.goal.min} to ${level.goal.max} ml a day. This pot: ${pot}.`;
  },
};
