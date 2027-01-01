import { mid } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Setup,
} from './types';

export const FOOD_LABELS: Readonly<Record<string, string>> = {
  apple: 'Apple',
  bread: 'Bread roll',
  egg: 'Boiled egg',
  cheese: 'Cheese',
  rice: 'Rice',
  carrot: 'Carrot sticks',
  lentils: 'Lentil soup',
  yoghurt: 'Yoghurt',
  banana: 'Banana',
  cucumber: 'Cucumber',
  spread: 'Olive oil spread',
  pasta: 'Pasta',
  sweet: 'Jelly sweets',
  oil: 'Olive oil',
  fish: 'Fish',
  beans: 'Beans',
  potato: 'Potato',
};
/** Foods whose name is a plural: “Carrot sticks are”. */
const PLURAL_FOODS = new Set(['carrot', 'sweet', 'beans']);
export const GROUP_LABELS: Readonly<Record<string, string>> = {
  fruitveg: 'Fruit and vegetables',
  starchy: 'Starchy foods',
  protein: 'Protein foods',
  dairy: 'Dairy or alternatives',
  oils: 'Oils and spreads',
  treat: 'Sometimes food',
};
export const GROUP_SHORT: Readonly<Record<string, string>> = {
  fruitveg: 'Fruit & veg',
  starchy: 'Starchy',
  protein: 'Protein',
  dairy: 'Dairy',
  oils: 'Oils',
  treat: 'Sometimes',
};
const MEALS: Readonly<Record<string, string>> = {
  rainbow: 'A mix from different food groups',
  single: 'Just one favourite food',
  sweets: 'Sweets and crisps only',
  skip: 'No meal at all',
};
export const MEAL_SHORT: Readonly<Record<string, string>> = {
  rainbow: 'Mixed meal',
  single: 'One food only',
  sweets: 'Sweets only',
  skip: 'No meal',
};
const NEEDS: Readonly<Record<string, string>> = {
  energy: 'Energy to move and play',
  growth: 'Help the body grow',
  repair: 'Help the body repair itself',
  thirst: 'Replace water the body uses',
};
export const NEED_SHORT: Readonly<Record<string, string>> = {
  energy: 'Energy',
  growth: 'Growing',
  repair: 'Repairing',
  thirst: 'Water for the body',
};
const HELPERS: Readonly<Record<string, string>> = {
  starchy: 'Bread, rice or pasta',
  protein: 'Egg, beans or lentils',
  dairy: 'Milk, cheese or yoghurt',
  water: 'A drink of water',
  sweets: 'A bag of sweets',
};
export const HELPER_SHORT: Readonly<Record<string, string>> = {
  starchy: 'Starchy food',
  protein: 'Protein food',
  dairy: 'Dairy food',
  water: 'Water',
  sweets: 'Sweets',
};
const AMOUNTS: Readonly<Record<string, string>> = {
  tiny: 'Just a tiny taste',
  sensible: 'A sensible amount',
  huge: 'As much as possible',
  none: 'Nothing at all',
};
export const AMOUNT_SHORT: Readonly<Record<string, string>> = {
  tiny: 'Tiny taste',
  sensible: 'Sensible amount',
  huge: 'As much as possible',
  none: 'Nothing',
};

const groups = levelsFor('groups', 'groups');
const balance = levelsFor('balance', 'balance');
const needs = levelsFor('needs', 'needs');

const groupLevel = (
  text: Parameters<typeof groups>[0],
  foods: string,
  solution: Setup,
) => groups(text, { foods }, { a: 'treat', b: 'treat', c: 'treat' }, solution);

export const rainbowLunchbox: GameDefinition = {
  id: 'rainbow-lunchbox',
  title: 'The Rainbow Lunchbox',
  genre: 'Food-group packing puzzle',
  setting: 'A sunny picnic meadow with a big compartment lunchbox.',
  role: 'Picnic helper',
  guide: {
    name: 'Bea',
    description: 'a busy bee who packs picnics for the whole meadow',
  },
  intro: [
    'Hello! I’m Bea. I fly from flower to flower all day, so I need lots of energy.',
    'Today we are packing lunchboxes for a meadow picnic. Every box needs a mix of foods, and a bottle of water too.',
    'Help me sort foods into their groups and build meals that help everyone grow, move and feel well.',
  ],
  mission: 'Pack balanced lunchboxes for the meadow picnic.',
  testLabel: 'Check the lunchbox',
  skills: [
    {
      id: 'groups',
      label: 'Sort foods into groups',
      objective:
        'Sort foods into fruit and vegetables, starchy foods, protein foods, dairy or alternatives, and oils and spreads.',
      mechanic: 'Put each food in the lunchbox compartment for its group.',
      evidence: 'Places each food in its correct food group.',
    },
    {
      id: 'balance',
      label: 'Build a balanced meal',
      objective:
        'Build a balanced meal or day of meals with variety and enough water.',
      mechanic:
        'Choose a meal, set fruit and vegetable portions, and fill the water bottle.',
      evidence: 'Chooses variety, sensible portions and water to drink.',
    },
    {
      id: 'needs',
      label: 'Know why we eat and drink',
      objective:
        'Explain that food gives energy and helps the body grow and repair, and that the body needs water.',
      mechanic:
        'Match a body need to the food or drink that helps, in a sensible amount.',
      evidence: 'Links energy, growth, repair and thirst to the right help.',
    },
  ],
  levels: [
    groupLevel(
      {
        id: 'rl-sorting-basket',
        stage: 2,
        name: 'Sorting the picnic basket',
        story:
          'Let’s start with three foods from my basket: an apple, a bread roll and a boiled egg.',
        task: 'Choose the food group for each food.',
        hints: [
          'An apple grows on a tree. Which group is it in?',
          'Bread is made from wheat. Starchy foods give us energy.',
          'Eggs help our bodies grow. They are protein foods.',
        ],
        success: 'Buzzing! Apple, bread and egg are each in the right group.',
        support:
          'Think of five boxes: fruit and vegetables, starchy foods, protein foods, dairy foods, and oils and spreads.',
      },
      'apple,bread,egg',
      { a: 'fruitveg', b: 'starchy', c: 'protein' },
    ),
    balance(
      {
        id: 'rl-filling-bottle',
        stage: 3,
        name: 'Filling Bea’s bottle',
        story:
          'Flying makes me thirsty! For lunch I need a mixed meal, 2 or 3 portions of fruit and vegetables, and a bottle with at least 400 millilitres of water.',
        task: 'Choose my meal, set the portions, and fill the bottle.',
        hints: [
          'One food on its own is not a balanced meal.',
          'Count the fruit and vegetable portions: 2 or 3 is right here.',
          'Fill the bottle to 400 or 500 millilitres of water.',
        ],
        success: 'Lovely! A mixed meal and plenty of water. I am ready to fly.',
        support:
          'A balanced lunch has foods from different groups, like a rainbow of colours.',
      },
      { vegMin: 2, vegMax: 3, waterMin: 400 },
      { meal: 'sweets', veg: 0, water: 0 },
      { meal: 'rainbow', veg: 2, water: 500 },
    ),
    needs(
      {
        id: 'rl-flower-race',
        stage: 4,
        name: 'Fuel for the flower race',
        story:
          'The flower race is after lunch. My wings need energy to move and play all afternoon.',
        task: 'Choose what my body needs, the food that helps most, and a sensible amount.',
        hints: [
          'Moving and playing uses energy.',
          'Starchy foods like bread and rice are good for energy.',
          'A sensible meal portion is enough. More is not always better.',
        ],
        success:
          'Yes! Starchy food gives me energy for the race, in a sensible amount.',
        support:
          'Think of starchy food as fuel in a tank. Fill the tank, but do not spill it everywhere.',
      },
      {},
      { need: 'thirst', helper: 'sweets', amount: 'huge' },
      { need: 'energy', helper: 'starchy', amount: 'sensible' },
    ),
    groupLevel(
      {
        id: 'rl-market-mixup',
        stage: 4,
        name: 'Market stall mix-up',
        story:
          'Oh no, the market labels fell off! We bought cheese, rice and carrot sticks.',
        task: 'Choose the food group for each food.',
        hints: [
          'Cheese is made from milk.',
          'Rice is a starchy food, like bread and pasta.',
          'Carrots are vegetables.',
        ],
        success: 'Labels fixed! Cheese, rice and carrots are sorted.',
        support: 'Ask where each food comes from: a plant, an animal, or milk?',
      },
      'cheese,rice,carrot',
      { a: 'dairy', b: 'starchy', c: 'fruitveg' },
    ),
    balance(
      {
        id: 'rl-whole-day',
        stage: 4,
        name: 'A whole day of meals',
        story:
          'Balance is about the whole day, not just one meal. Today I need mixed meals, at least 5 portions of fruit and vegetables across the day, and at least 400 millilitres of water in my bottle to start.',
        task: 'Plan my day: meal mix, fruit and vegetable portions, and water.',
        hints: [
          'Different foods at different meals give variety.',
          'Across a whole day, we aim for at least 5 portions.',
          'Water is the best drink for thirst.',
        ],
        success: 'A whole rainbow day! Variety, portions and water all sorted.',
        support: 'Breakfast, lunch and tea together make the day’s balance.',
      },
      { vegMin: 5, vegMax: 5, waterMin: 400 },
      { meal: 'single', veg: 1, water: 100 },
      { meal: 'rainbow', veg: 5, water: 500 },
    ),
    needs(
      {
        id: 'rl-grazed-knee',
        stage: 5,
        name: 'Helping a grazed knee',
        story:
          'Pip the mouse grazed a knee. A grown-up cleaned it. Now Pip’s body is busy repairing the skin.',
        task: 'Choose what the body needs, the food group we link with growth and repair, and a sensible amount.',
        hints: [
          'The body is mending itself. That is repair.',
          'Protein foods help the body grow and repair.',
          'Egg, beans and lentils are all protein foods.',
        ],
        success:
          'That’s right. Protein foods help the body repair, as part of balanced meals.',
        support: 'Think of protein foods as building bricks for the body.',
      },
      {},
      { need: 'energy', helper: 'dairy', amount: 'tiny' },
      { need: 'repair', helper: 'protein', amount: 'sensible' },
    ),
    groupLevel(
      {
        id: 'rl-vegetarian-swap',
        stage: 6,
        name: 'The vegetarian lunch swap',
        story:
          'My friend does not eat meat. Her lunch is lentil soup, yoghurt and a banana. She still gets protein!',
        task: 'Choose the food group for each food.',
        hints: [
          'Lentils are protein foods, even though they come from plants.',
          'Yoghurt is made from milk.',
          'A banana is a fruit.',
        ],
        success:
          'Brilliant! Plants can give protein too, so vegetarian lunches can be balanced.',
        support:
          'Beans, lentils, eggs and nuts can all be protein foods without meat.',
      },
      'lentils,yoghurt,banana',
      { a: 'protein', b: 'dairy', c: 'fruitveg' },
    ),
    balance(
      {
        id: 'rl-rainbow-picnic',
        stage: 7,
        name: 'Rainbow picnic for everyone',
        story:
          'Picnic day! Everyone needs a mixed meal with 2 or 3 portions of fruit and vegetables at lunch, and at least 400 millilitres of water each.',
        task: 'Pack the picnic: meal mix, portions and water.',
        hints: [
          'A mix from different groups makes a balanced meal.',
          'Sweets are sometimes foods, not the main meal.',
          'Do not forget the water bottles!',
        ],
        success:
          'A rainbow picnic for everyone. Balanced, tasty and full of variety!',
        support: 'Check three things: variety, portions and water.',
      },
      { vegMin: 2, vegMax: 3, waterMin: 400 },
      { meal: 'skip', veg: 5, water: 0 },
      { meal: 'rainbow', veg: 3, water: 400 },
    ),
  ],
  reviews: [
    groupLevel(
      {
        id: 'rl-groups-review',
        stage: 4,
        name: 'Cucumber, spread and pasta',
        story:
          'Three more foods to sort: cucumber, olive oil spread and pasta.',
        task: 'Choose the food group for each food.',
        hints: [
          'Cucumber is a vegetable.',
          'The spread is made from olive oil. We use only a little.',
          'Pasta is a starchy food.',
        ],
        success:
          'Sorted! You remembered that spreads made from oils go with oils.',
        support: 'Oils and spreads are used in small amounts.',
      },
      'cucumber,spread,pasta',
      { a: 'fruitveg', b: 'oils', c: 'starchy' },
    ),
    balance(
      {
        id: 'rl-balance-review',
        stage: 4,
        name: 'Water for the walk home',
        story:
          'For the walk home we need a mixed snack meal, 2 or 3 portions of fruit and vegetables, and at least 400 millilitres of water.',
        task: 'Choose the meal, portions and water.',
        hints: [
          'Walking uses energy, and bodies need water.',
          '2 or 3 portions is right for this meal.',
          'Fill the bottle well.',
        ],
        success: 'Ready for the walk, with food and water sorted.',
        support: 'Variety, portions and water: check all three.',
      },
      { vegMin: 2, vegMax: 3, waterMin: 400 },
      { meal: 'single', veg: 0, water: 200 },
      { meal: 'rainbow', veg: 2, water: 400 },
    ),
    needs(
      {
        id: 'rl-needs-review',
        stage: 4,
        name: 'Why we drink each day',
        story:
          'It is a warm day and we have been playing. Our bodies have been using water.',
        task: 'Choose what the body needs, the drink that helps, and a sensible amount.',
        hints: [
          'Playing and sweating uses up water in the body.',
          'Water replaces the water we use.',
          'Drink a sensible amount, not nothing at all.',
        ],
        success: 'Yes! We drink water to replace the water our bodies use.',
        support: 'Thirst is the body’s way of asking for water.',
      },
      {},
      { need: 'growth', helper: 'starchy', amount: 'none' },
      { need: 'thirst', helper: 'water', amount: 'sensible' },
    ),
  ],
  bonus: groupLevel(
    {
      id: 'rl-bonus',
      stage: 8,
      name: 'The tiny spoon of oil',
      story:
        'Last box: jelly sweets, olive oil and fish. Careful — one of these is a sometimes food!',
      task: 'Choose the food group for each food.',
      hints: [
        'Sweets are high in sugar. They are sometimes foods.',
        'Olive oil is used in small amounts.',
        'Fish is a protein food.',
      ],
      success:
        'Perfect sorting! Sweets are sometimes foods, and oil is used just a little at a time.',
      support: 'Foods high in sugar, salt or fat sit outside the main groups.',
    },
    'sweet,oil,fish',
    { a: 'treat', b: 'oils', c: 'protein' },
  ),
  misconceptions: {
    'sweets-energy':
      'Sweets are sometimes foods, high in sugar. They are not a main food group, and starchy foods are better for lasting energy.',
    'group-swap':
      'That food is in the wrong group. Think about where it comes from and what it does for the body.',
    'oils-small':
      'Oils and spreads are their own group, and we use only small amounts of them.',
    'no-meal':
      'With no meal, the body misses the energy and goodness it needs. Choose a mix from different food groups.',
    'one-food-enough':
      'One food on its own is not balanced, even a healthy one. Bodies need a mix from different groups.',
    'missing-variety':
      'There are not enough fruit and vegetable portions here. Add more variety.',
    'bigger-better':
      'Bigger is not always better. A sensible portion is enough for this meal.',
    'save-for-later':
      'Fruit and vegetables are good for you, but this one meal asks for 2 or 3 portions. Save the rest for your other meals today.',
    'water-optional':
      'Water is not optional. Bodies need water every day, so fill the bottle well.',
    'too-little':
      'That is too little to help the body. Choose a sensible amount.',
    'wrong-need':
      'Think again about what the body is doing here: moving, growing, repairing, or using water.',
    'wrong-helper':
      'That food or drink does not match this body need. Which group helps with this job?',
  },
  badges: {
    finish: 'Picnic Packer',
    bounceBack: 'Busy Bee Star',
    secure: 'Rainbow Expert',
  },
  collectible: 'picnic sticker',
  recap: [
    'Foods fit into groups: fruit and vegetables, starchy foods, protein foods, dairy or alternatives, and oils and spreads.',
    'A balanced day has variety from different groups, sensible portions and plenty of water.',
    'Food gives energy and helps the body grow and repair. Sweets are sometimes foods.',
  ],
  sceneNotes:
    'A compartment lunchbox shows the foods to sort and the group chosen for each. Balanced-meal levels show a plate with fruit and vegetable portions and a water bottle that fills. Need levels show Bea with cards for the need, helper and amount.',
  controls: (level) => {
    if (level.mode === 'groups') {
      const foods = String(level.goal.foods).split(',');
      return ['a', 'b', 'c'].map((key, i) =>
        choice(key, `${FOOD_LABELS[foods[i]] ?? 'Food'} group`, GROUP_LABELS),
      );
    }
    if (level.mode === 'balance')
      return [
        choice('meal', 'Meal', MEALS),
        range('veg', 'Fruit and vegetable portions', 0, 5, 1, ''),
        range('water', 'Water in the bottle', 0, 500, 100, ' ml'),
      ];
    return [
      choice('need', 'What the body needs', NEEDS),
      choice('helper', 'Food or drink that helps', HELPERS),
      choice('amount', 'Amount', AMOUNTS),
    ];
  },
  evaluate: (level, setup) => {
    if (level.mode === 'groups') {
      for (const key of ['a', 'b', 'c']) {
        if (setup[key] !== level.solution[key]) {
          if (level.solution[key] === 'treat') return no('sweets-energy');
          if (level.solution[key] === 'oils') return no('oils-small');
          return no('group-swap');
        }
      }
      return yes;
    }
    if (level.mode === 'balance') {
      if (setup.meal === 'sweets') return no('sweets-energy');
      if (setup.meal === 'skip') return no('no-meal');
      if (setup.meal !== 'rainbow') return no('one-food-enough');
      if (Number(setup.veg) > Number(level.goal.vegMax))
        return no('save-for-later');
      if (Number(setup.veg) < Number(level.goal.vegMin))
        return no('missing-variety');
      if (Number(setup.water) < Number(level.goal.waterMin))
        return no('water-optional');
      return yes;
    }
    if (setup.helper === 'sweets') return no('sweets-energy');
    if (setup.amount === 'huge') return no('bigger-better');
    if (setup.amount === 'none' || setup.amount === 'tiny')
      return no('too-little');
    if (setup.need !== level.solution.need) return no('wrong-need');
    if (setup.helper !== level.solution.helper) return no('wrong-helper');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'groups') {
      const foods = String(level.goal.foods ?? '').split(',');
      const parts = ['a', 'b', 'c'].map(
        (key, i) =>
          `${FOOD_LABELS[foods[i]] ?? 'a food'} ${PLURAL_FOODS.has(foods[i]) ? 'are' : 'is'} in the ${mid(GROUP_LABELS[String(setup[key])] ?? 'unknown')} group`,
      );
      return `The lunchbox has three compartments. ${parts.join('; ')}.`;
    }
    if (level.mode === 'balance')
      return `The plate holds ${mid(MEAL_SHORT[String(setup.meal)] ?? 'a meal')} with ${setup.veg} fruit and vegetable portions. The bottle holds ${setup.water} millilitres of water.`;
    return `Bea is thinking about: ${mid(NEED_SHORT[String(setup.need)] ?? 'a body need')}. Helped by: ${mid(HELPER_SHORT[String(setup.helper)] ?? 'food')}. Amount: ${mid(AMOUNT_SHORT[String(setup.amount)] ?? 'some')}.`;
  },
};
