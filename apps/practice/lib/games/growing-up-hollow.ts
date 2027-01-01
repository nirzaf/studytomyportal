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

export const BABY_LABELS: Readonly<Record<string, string>> = {
  calf: 'Calf',
  chick: 'Chick',
  lamb: 'Lamb',
  foal: 'Foal',
  duckling: 'Duckling',
  baby: 'Baby human',
  kitten: 'Kitten',
  puppy: 'Puppy',
};
export const ADULT_LABELS: Readonly<Record<string, string>> = {
  cow: 'Cow',
  hen: 'Hen',
  sheep: 'Sheep',
  horse: 'Horse',
  duck: 'Duck',
  human: 'Grown-up human',
  cat: 'Cat',
  dog: 'Dog',
};
const FOODS: Readonly<Record<string, string>> = {
  milk: 'Mother’s milk or the right baby food',
  brought: 'Food brought by a parent',
  grass: 'Grass and hay',
  family: 'Family meals, cut up small',
  sweets: 'Sweets',
  none: 'No food at all',
};
export const FOOD_SHORT: Readonly<Record<string, string>> = {
  milk: 'Baby milk/food',
  brought: 'Food from parent',
  grass: 'Grass and hay',
  family: 'Family meals',
  sweets: 'Sweets',
  none: 'No food',
};
const SHELTERS: Readonly<Record<string, string>> = {
  warm: 'A warm, safe home, nest or burrow',
  cold: 'Outside in the cold and rain',
  road: 'Next to a busy road',
  nowhere: 'Nowhere to sleep',
};
export const SHELTER_SHORT: Readonly<Record<string, string>> = {
  warm: 'Warm and safe',
  cold: 'Cold and wet',
  road: 'By a busy road',
  nowhere: 'Nowhere to sleep',
};
const CARERS: Readonly<Record<string, string>> = {
  parent: 'A parent or trusted carer nearby',
  alone: 'Left alone all day',
  friends: 'Only other babies nearby',
  nobody: 'Nobody to help',
};
export const CARER_SHORT: Readonly<Record<string, string>> = {
  parent: 'Parent or carer',
  alone: 'Left alone',
  friends: 'Only babies',
  nobody: 'Nobody helps',
};
const HUMAN_STAGES: Readonly<Record<string, string>> = {
  baby: 'Baby',
  toddler: 'Toddler',
  child: 'Child',
  teenager: 'Teenager',
  adult: 'Adult',
};
const SHEEP_STAGES: Readonly<Record<string, string>> = {
  newborn: 'Newborn lamb',
  growing: 'Growing lamb',
  young: 'Young sheep',
  adult: 'Adult sheep',
  egg: 'Egg',
};
export const STAGE_SHORT: Readonly<Record<string, string>> = {
  ...HUMAN_STAGES,
  newborn: 'Newborn lamb',
  growing: 'Growing lamb',
  young: 'Young sheep',
  adult: 'Adult',
  egg: 'Egg',
};
const CHANGES: Readonly<Record<string, string>> = {
  taller: 'Grew taller',
  same: 'Stayed exactly the same',
  shorter: 'Grew shorter',
};
const OTHER_CHANGES: Readonly<Record<string, string>> = {
  skills: 'New teeth, words and skills',
  nothing: 'Nothing else changed',
  smaller: 'Everything got smaller',
  wings: 'Grew wings',
};
export const CHANGE_SHORT: Readonly<Record<string, string>> = {
  taller: 'Grew taller',
  same: 'Stayed the same',
  shorter: 'Grew shorter',
  skills: 'Teeth, words, skills',
  nothing: 'Nothing else',
  smaller: 'Got smaller',
  wings: 'Grew wings',
};

const match = levelsFor('match', 'match');
const needs = levelsFor('needs', 'needs');
const change = levelsFor('change', 'change');

const matchLevel = (
  text: Parameters<typeof match>[0],
  babies: string,
  solution: Setup,
) => match(text, { babies }, { a: 'cat', b: 'cat', c: 'cat' }, solution);

export const growingUpHollow: GameDefinition = {
  id: 'growing-up-hollow',
  title: 'The Growing-Up Hollow',
  genre: 'Animal-family matching game',
  setting: 'A hollow tree with nests, burrows and a height chart on the trunk.',
  role: 'Hollow helper',
  guide: {
    name: 'Uma',
    description: 'a wise owl who watches babies grow in the hollow tree',
  },
  intro: [
    'Hoo-hoo! I’m Uma. From my branch I watch babies being born, hatching and growing up.',
    'Babies are called offspring. They usually look a bit like their parents, but they are not tiny adults.',
    'Help me match babies to parents, pack care kits, and measure how much everyone has grown.',
  ],
  mission: 'Care for the babies of the hollow as they grow and change.',
  testLabel: 'Check the hollow',
  skills: [
    {
      id: 'match',
      label: 'Match babies to parents',
      objective:
        'Match offspring to their adult parents and notice that babies resemble their parents but may look different at first.',
      mechanic: 'Send each baby to the right nest, burrow or home.',
      evidence:
        'Matches calf, chick, lamb, foal, duckling and baby human to adults.',
    },
    {
      id: 'needs',
      label: 'Care for offspring',
      objective:
        'Explain that babies need food, warmth, safety and care, and that their needs change as they grow.',
      mechanic: 'Pack a care kit with food, shelter and a carer.',
      evidence: 'Chooses the right food, a warm safe place and a carer.',
    },
    {
      id: 'change',
      label: 'Order and measure growth',
      objective:
        'Order growth stages, measure height in centimetres, and say what changes and what stays the same.',
      mechanic: 'Order stage cards and set a marker on the height chart.',
      evidence: 'Orders stages and measures growth accurately in centimetres.',
    },
  ],
  levels: [
    matchLevel(
      {
        id: 'gu-first-families',
        stage: 2,
        name: 'First families in the hollow',
        story:
          'Three babies are calling for their parents: a calf, a chick and a lamb.',
        task: 'Choose the adult each baby will grow up to be like.',
        hints: [
          'A calf grows up to be a cow.',
          'A chick hatches from an egg laid by a hen.',
          'A lamb is a baby sheep.',
        ],
        success:
          'Hoo-hoo! Calf to cow, chick to hen, lamb to sheep. Families together again.',
        support:
          'Babies often look a bit like their parents. Look at ears, legs and faces.',
      },
      'calf,chick,lamb',
      { a: 'cow', b: 'hen', c: 'sheep' },
    ),
    needs(
      {
        id: 'gu-rabbit-kit',
        stage: 3,
        name: 'A care kit for baby rabbits',
        story:
          'New baby rabbits are in the burrow. They cannot find food or keep warm by themselves.',
        task: 'Pack their care kit: food, shelter and carer.',
        hints: [
          'Baby rabbits drink their mother’s milk.',
          'A burrow keeps them warm and safe.',
          'Their mother comes back to the burrow to feed them.',
        ],
        success: 'Warm, fed and safe. Baby rabbits need lots of care at first.',
        support:
          'Babies are not tiny adults. They need help with almost everything.',
      },
      {},
      { food: 'none', shelter: 'cold', carer: 'alone' },
      { food: 'milk', shelter: 'warm', carer: 'parent' },
    ),
    change(
      {
        id: 'gu-human-stages',
        stage: 4,
        name: 'From baby to child',
        story:
          'This is Maya growing up. First she was a baby, then a toddler learning to walk.',
        task: 'Put the first three stages in order: first, next, last.',
        hints: [
          'A baby comes before a toddler.',
          'A toddler is learning to walk and talk.',
          'Then comes a child, like you!',
        ],
        success: 'Baby, toddler, child. Maya grew and changed at every stage.',
        support:
          'Think about what each stage can do: crawl, walk, then run and read.',
      },
      { kind: 'human' },
      { first: 'child', second: 'baby', third: 'adult' },
      { first: 'baby', second: 'toddler', third: 'child' },
    ),
    matchLevel(
      {
        id: 'gu-foal-duckling',
        stage: 4,
        name: 'Foal, duckling and baby',
        story:
          'More babies need their families: a foal, a duckling and a baby human.',
        task: 'Choose the adult each baby will grow up to be like.',
        hints: [
          'A foal is a baby horse with long legs.',
          'A duckling is yellow and fluffy, but it grows into a duck.',
          'A baby human grows into a grown-up human.',
        ],
        success:
          'All matched! The duckling looks different now, but it is still a baby duck.',
        support:
          'Not every baby looks just like its parent at first. Feathers and colours can change.',
      },
      'foal,duckling,baby',
      { a: 'horse', b: 'duck', c: 'human' },
    ),
    needs(
      {
        id: 'gu-growing-lamb',
        stage: 4,
        name: 'The growing lamb’s new menu',
        story:
          'This lamb is older now. It still needs care, but its food has changed as it grew.',
        task: 'Pack its care kit: food, shelter and carer.',
        hints: [
          'Older lambs eat grass and hay.',
          'It still needs a warm, safe place to sleep.',
          'The farmer and its mother still keep it safe.',
        ],
        success:
          'Right! Needs change as babies grow. Grass now, not just milk.',
        support: 'Growing up means new foods, new skills and new needs.',
      },
      {},
      { food: 'sweets', shelter: 'road', carer: 'friends' },
      { food: 'grass', shelter: 'warm', carer: 'parent' },
    ),
    change(
      {
        id: 'gu-height-chart',
        stage: 5,
        name: 'Marks on the height chart',
        story:
          'Last year Sam was 105 centimetres tall. The new mark on the chart is at 112 centimetres.',
        task: 'Set the height marker, then choose what changed as Sam grew.',
        hints: [
          'Read the new mark carefully: 112 centimetres.',
          '112 is more than 105, so Sam grew taller.',
          'Growing is not only taller: teeth, words and skills change too.',
        ],
        success:
          '112 centimetres! Sam grew 7 centimetres, and learned new things too.',
        support: 'Count up from 105 to 112 to see the growth: 7 centimetres.',
      },
      { kind: 'measure', before: 105 },
      { height: 105, change: 'same', other: 'nothing' },
      { height: 112, change: 'taller', other: 'skills' },
    ),
    matchLevel(
      {
        id: 'gu-look-alikes',
        stage: 6,
        name: 'Look-alikes and not-quites',
        story:
          'A chick, a calf and a baby human are playing together. Which adults do they resemble?',
        task: 'Choose the adult each baby will grow up to be like.',
        hints: [
          'The chick is fluffy and yellow. The hen has bigger feathers.',
          'The calf already looks a lot like a small cow.',
          'The baby human will grow into a grown-up human.',
        ],
        success:
          'Well spotted! Offspring resemble their parents, even when colours and feathers change.',
        support:
          'Look for the same kind of animal, not exactly the same colours.',
      },
      'chick,calf,baby',
      { a: 'hen', b: 'cow', c: 'human' },
    ),
    needs(
      {
        id: 'gu-toddler-kit',
        stage: 7,
        name: 'A care kit for a toddler',
        story:
          'A toddler is visiting the hollow. Toddlers walk and talk a little, but they still need lots of care.',
        task: 'Pack the care kit: food, shelter and carer.',
        hints: [
          'Toddlers eat family meals, cut up small and safe.',
          'They need a warm, safe home to sleep in.',
          'A parent or trusted carer keeps them safe.',
        ],
        success:
          'A perfect toddler kit: safe food, a warm home and a caring grown-up.',
        support:
          'Bigger babies need different food, but they still need care and safety.',
      },
      {},
      { food: 'grass', shelter: 'nowhere', carer: 'nobody' },
      { food: 'family', shelter: 'warm', carer: 'parent' },
    ),
  ],
  reviews: [
    matchLevel(
      {
        id: 'gu-match-review',
        stage: 4,
        name: 'Lamb, foal and duckling',
        story: 'Three babies are waiting: a lamb, a foal and a duckling.',
        task: 'Choose the adult each baby will grow up to be like.',
        hints: [
          'A lamb grows into a sheep.',
          'A foal grows into a horse.',
          'A duckling grows into a duck.',
        ],
        success: 'All three families found. Hoo-hoo!',
        support: 'Say each baby’s name and think of the adult.',
      },
      'lamb,foal,duckling',
      { a: 'sheep', b: 'horse', c: 'duck' },
    ),
    needs(
      {
        id: 'gu-needs-review',
        stage: 4,
        name: 'Robin chicks in the nest',
        story:
          'New robin chicks are cheeping in the nest. They cannot see, fly or find food yet.',
        task: 'Pack their care kit: food, shelter and carer.',
        hints: [
          'The parent robins bring insects to the chicks.',
          'The nest keeps them warm and safe.',
          'The parents keep coming back to care for them.',
        ],
        success: 'Fed, warm and guarded. The chicks are safe in the nest.',
        support:
          'Robin chicks stay in the nest and need their parents to bring every meal.',
      },
      {},
      { food: 'family', shelter: 'cold', carer: 'alone' },
      { food: 'brought', shelter: 'warm', carer: 'parent' },
    ),
    change(
      {
        id: 'gu-change-review',
        stage: 4,
        name: 'How a lamb grows up',
        story: 'Watch this lamb grow. Sheep do not hatch from eggs!',
        task: 'Put the first three stages in order: first, next, last.',
        hints: [
          'A newborn lamb is tiny and wobbly.',
          'Then it grows bigger and stronger.',
          'Next it is a young sheep.',
        ],
        success: 'Newborn, growing, young sheep. Growing takes time!',
        support: 'Each stage is bigger and can do more.',
      },
      { kind: 'sheep' },
      { first: 'egg', second: 'young', third: 'newborn' },
      { first: 'newborn', second: 'growing', third: 'young' },
    ),
  ],
  bonus: change(
    {
      id: 'gu-bonus',
      stage: 8,
      name: 'Uma’s family album',
      story:
        'My album shows a human life: baby, toddler, child, teenager and adult. Show me the first stage, the middle one and the last.',
      task: 'Choose the first, the middle and the last of the five stages.',
      hints: [
        'Life starts as a baby.',
        'There are five stages. The middle one is number three: child.',
        'An adult is the last stage here.',
      ],
      success: 'Baby, child, adult. A whole life of growing and changing!',
      support: 'Stages go in age order, youngest first.',
    },
    { kind: 'human' },
    { first: 'adult', second: 'teenager', third: 'baby' },
    { first: 'baby', second: 'child', third: 'adult' },
  ),
  misconceptions: {
    'wrong-parent':
      'That baby belongs to a different kind of animal. Look at its body, legs and face.',
    'babies-look-different':
      'A chick and a duckling are both fluffy and yellow, so look closely. A duckling has a wide, flat beak and webbed feet.',
    'babies-need-care':
      'Babies are not tiny adults. They need a parent or trusted carer to feed, warm and protect them.',
    'right-food':
      'That is not the right food for this baby at this age. Needs change as offspring grow.',
    'warm-safe':
      'Babies need a warm, safe place to sleep, away from cold, rain and danger.',
    'stage-order':
      'Those are not the stages we need, in order. Growing up goes from youngest to oldest. Read the task and check each one.',
    'only-taller':
      'Growing means more than getting taller. Teeth, words, skills and strength change too.',
    'measure-carefully':
      'Read the height chart carefully in centimetres, and set the marker on the new mark.',
  },
  badges: {
    finish: 'Hollow Helper',
    bounceBack: 'Wise Owl Star',
    secure: 'Growth Expert',
  },
  collectible: 'feather',
  recap: [
    'Offspring resemble their parents, but some babies look different at first, like chicks and ducklings.',
    'Babies need food, warmth, safety and care, and their needs change as they grow.',
    'Growing up means getting taller and changing in other ways too, like new teeth, words and skills.',
  ],
  sceneNotes:
    'A hollow tree holds nests and burrows. Match levels show babies with the adults chosen for them; care-kit levels show food, shelter and carer cards; change levels show stage cards or a height chart in centimetres with a movable marker.',
  controls: (level) => {
    if (level.mode === 'match') {
      const babies = String(level.goal.babies).split(',');
      return ['a', 'b', 'c'].map((key, i) =>
        choice(
          key,
          `${BABY_LABELS[babies[i]] ?? 'Baby'} grows into`,
          ADULT_LABELS,
        ),
      );
    }
    if (level.mode === 'needs')
      return [
        choice('food', 'Food', FOODS),
        choice('shelter', 'Shelter', SHELTERS),
        choice('carer', 'Carer', CARERS),
      ];
    if (level.goal.kind === 'measure')
      return [
        range('height', 'Height now', 100, 120, 1, ' cm'),
        choice('change', 'Height change', CHANGES),
        choice('other', 'What else changed', OTHER_CHANGES),
      ];
    const stages = level.goal.kind === 'sheep' ? SHEEP_STAGES : HUMAN_STAGES;
    return [
      choice('first', 'First stage', stages),
      choice('second', 'Next stage', stages),
      choice('third', 'Last stage', stages),
    ];
  },
  evaluate: (level, setup) => {
    if (level.mode === 'match') {
      const babies = String(level.goal.babies).split(',');
      const keys = ['a', 'b', 'c'];
      for (let i = 0; i < keys.length; i++) {
        if (setup[keys[i]] !== level.solution[keys[i]]) {
          const chosen = String(setup[keys[i]]);
          return ['chick', 'duckling'].includes(babies[i]) &&
            ['hen', 'duck'].includes(chosen)
            ? no('babies-look-different')
            : no('wrong-parent');
        }
      }
      return yes;
    }
    if (level.mode === 'needs') {
      if (setup.carer !== 'parent' || setup.food === 'none')
        return no('babies-need-care');
      if (setup.food !== level.solution.food) return no('right-food');
      if (setup.shelter !== 'warm') return no('warm-safe');
      return yes;
    }
    if (level.goal.kind === 'measure') {
      if (Number(setup.height) !== Number(level.solution.height))
        return no('measure-carefully');
      if (setup.change !== 'taller' || setup.other !== 'skills')
        return no('only-taller');
      return yes;
    }
    return setup.first === level.solution.first &&
      setup.second === level.solution.second &&
      setup.third === level.solution.third
      ? yes
      : no('stage-order');
  },
  describe: (level, setup) => {
    if (level.mode === 'match') {
      const babies = String(level.goal.babies ?? '').split(',');
      return (
        ['a', 'b', 'c']
          .map(
            (key, i) =>
              `The ${mid(BABY_LABELS[babies[i]] ?? 'baby')} is matched with the ${mid(ADULT_LABELS[String(setup[key])] ?? 'adult')}`,
          )
          .join('. ') + '.'
      );
    }
    if (level.mode === 'needs')
      return `The care kit. Food: ${mid(FOOD_SHORT[String(setup.food)] ?? 'food')}. Shelter: ${mid(SHELTER_SHORT[String(setup.shelter)] ?? 'shelter')}. Care: ${mid(CARER_SHORT[String(setup.carer)] ?? 'a carer')}.`;
    if (level.goal.kind === 'measure')
      return `The height chart marker is at ${setup.height} centimetres, up from ${level.goal.before} centimetres. Sam ${mid(CHANGE_SHORT[String(setup.change)] ?? 'changed')}. Other changes: ${mid(CHANGE_SHORT[String(setup.other)] ?? 'other changes')}.`;
    return `The stage cards show: ${[setup.first, setup.second, setup.third].map((stage) => mid(STAGE_SHORT[String(stage)] ?? 'a stage')).join(', then ')}.`;
  },
};
