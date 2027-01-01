import { mid } from './words';
import { levelsFor } from './level';
import { choice, no, range, yes, type GameDefinition } from './types';

const ACTIVITIES: Readonly<Record<string, string>> = {
  run: 'Run and play outside',
  dance: 'Dance and skip',
  sit: 'Sit and watch a screen',
  lie: 'Lie in bed all day',
};
export const ACTIVITY_SHORT: Readonly<Record<string, string>> = {
  run: 'Running',
  dance: 'Dancing',
  sit: 'Sitting',
  lie: 'Lying down',
};
const INDOORS: Readonly<Record<string, string>> = {
  dance: 'Dance and skip in the kitchen',
  sit: ACTIVITIES.sit,
  lie: ACTIVITIES.lie,
};
const RESTS: Readonly<Record<string, string>> = {
  sleep: 'Rest, then sleep well tonight',
  none: 'No rest at all',
  allnight: 'Stay up all night',
  sitday: 'Sit still all day tomorrow',
};
export const REST_SHORT: Readonly<Record<string, string>> = {
  sleep: 'Rest and sleep',
  none: 'No rest',
  allnight: 'Up all night',
  sitday: 'Sit all day',
};
const WASH_STEPS: Readonly<Record<string, string>> = {
  wetsoap: 'Wet hands and add soap',
  rub: 'Rub palms, backs and between fingers',
  rinsedry: 'Rinse, then dry hands',
  rinseonly: 'Rinse with water only',
  clothes: 'Wipe hands on clothes',
};
export const STEP_SHORT: Readonly<Record<string, string>> = {
  wetsoap: 'Wet + soap',
  rub: 'Rub all over',
  rinsedry: 'Rinse + dry',
  rinseonly: 'Water only',
  clothes: 'Wipe on clothes',
};
const WASH_CHOICES: Readonly<Record<string, string>> = {
  wash: 'Wash with soap',
  rinse: 'Rinse with water only',
  skip: 'Do not wash',
};
export const WASH_SHORT: Readonly<Record<string, string>> = {
  wash: 'Wash with soap',
  rinse: 'Water only',
  skip: 'No wash',
};
export const MOMENTS: Readonly<Record<string, string>> = {
  eating: 'Before eating',
  toilet: 'After the toilet',
  outside: 'After playing outside',
  cough: 'After coughing or sneezing',
  animals: 'After touching animals',
  cooking: 'Before helping to cook',
};
const BRUSH: Readonly<Record<string, string>> = {
  twice: 'Brush morning and night',
  once: 'Brush once a week',
  never: 'Never brush',
  sweets: 'Eat sweets instead',
};
const PASTE: Readonly<Record<string, string>> = {
  pea: 'A pea-sized amount of toothpaste',
  huge: 'Toothpaste all over the brush',
  none: 'No toothpaste',
  soap: 'Soap on the brush',
};
const BRUSH_HELP: Readonly<Record<string, string>> = {
  adult: 'Ask a grown-up to help check',
  alone: 'Never let a grown-up check',
  share: 'Share a toothbrush with a friend',
  skip: 'Skip brushing when busy',
};
export const TEETH_SHORT: Readonly<Record<string, string>> = {
  twice: 'Brush twice a day',
  once: 'Brush once a week',
  never: 'Never brush',
  sweets: 'Sweets instead',
  pea: 'Pea-sized paste',
  huge: 'Paste everywhere',
  none: 'No paste',
  soap: 'Soap',
  adult: 'Grown-up checks',
  alone: 'No checking',
  share: 'Share toothbrush',
  skip: 'Skip brushing',
};
const MEDICINE_ACTIONS: Readonly<Record<string, string>> = {
  adult: 'Ask a trusted adult',
  myself: 'Take it myself',
  share: 'Share it with a friend',
  taste: 'Taste it to check',
};
const MEDICINE_WHO: Readonly<Record<string, string>> = {
  trusted: 'A trusted adult gives it',
  friend: 'A friend gives it',
  nobody: 'Nobody needs to know',
  sweetshop: 'Treat it like sweets',
};
const STORAGE: Readonly<Record<string, string>> = {
  locked: 'Locked cabinet, up high',
  sweetjar: 'In the sweet jar',
  floor: 'On the floor',
  pocket: 'In my pocket',
};
export const SAFE_SHORT: Readonly<Record<string, string>> = {
  adult: 'Ask a trusted adult',
  myself: 'Take it myself',
  share: 'Share it',
  taste: 'Taste it',
  trusted: 'Trusted adult',
  friend: 'A friend',
  nobody: 'Nobody knows',
  sweetshop: 'Like sweets',
  locked: 'Locked up high',
  sweetjar: 'Sweet jar',
  floor: 'On the floor',
  pocket: 'In a pocket',
};
const SUN: Readonly<Record<string, string>> = {
  hat: 'Hat, shade and sun cream',
  none: 'No hat and no shade',
  midday: 'Play in strong sun at midday',
  coat: 'A thick winter coat',
};
const UNKNOWN: Readonly<Record<string, string>> = {
  leave: 'Leave it and tell an adult',
  taste: 'Taste a little bit',
  eat: 'Eat it all',
  share: 'Share it with friends',
};
const TELL: Readonly<Record<string, string>> = {
  adult: 'Tell a trusted adult',
  secret: 'Keep it a secret',
  friend: 'Only tell a friend',
  nobody: 'Tell nobody',
};
export const OUTSIDE_SHORT: Readonly<Record<string, string>> = {
  hat: 'Hat and shade',
  none: 'No sun safety',
  midday: 'Strong midday sun',
  coat: 'Winter coat',
  leave: 'Leave it',
  taste: 'Taste it',
  eat: 'Eat it',
  share: 'Share it',
  adult: 'Tell an adult',
  secret: 'Keep secret',
  friend: 'Tell a friend',
  nobody: 'Tell nobody',
};

const move = levelsFor('move', 'move');
const clean = levelsFor('clean', 'clean');
const safe = levelsFor('safe', 'safe');

export const healthyHabits: GameDefinition = {
  id: 'healthy-habits',
  title: 'Hana’s Healthy Habits',
  genre: 'Healthy-routine planning game',
  setting:
    'A cosy hedgehog home with a garden path and a sink full of bubbles.',
  role: 'Healthy-habits helper',
  guide: {
    name: 'Hana',
    description: 'a kind hedgehog who loves garden games and bubble soap',
  },
  intro: [
    'Hello! I’m Hana. I may be small and spiky, but I love to run, dance and play.',
    'To stay well, our bodies need to move, rest and sleep. We also need clean hands and teeth.',
    'Help me plan active days, wash away tiny germs, and make safe choices about medicines and the sun.',
  ],
  mission: 'Help Hana build healthy, safe habits for every day.',
  testLabel: 'Check Hana’s plan',
  skills: [
    {
      id: 'move',
      label: 'Move, rest and sleep',
      objective:
        'Explain that exercise makes the heart beat faster and breathing quicker, and that bodies also need rest and sleep.',
      mechanic: 'Set an activity, active minutes and rest for the day.',
      evidence: 'Chooses active play for everyone, with rest and sleep too.',
    },
    {
      id: 'clean',
      label: 'Wash hands and brush teeth',
      objective:
        'Order handwashing steps, choose when to wash, and describe brushing teeth twice a day.',
      mechanic: 'Order wash steps, sort wash moments and set a teeth routine.',
      evidence: 'Uses soap, washes at key moments and brushes twice a day.',
    },
    {
      id: 'safe',
      label: 'Stay safe with medicines and sun',
      objective:
        'Explain that medicines are only given by a trusted adult, unknown things must not be tasted, and skin needs sun safety.',
      mechanic:
        'Sort safe and unsafe choices at the medicine cabinet and outside.',
      evidence: 'Asks a trusted adult and chooses hat, shade and sun cream.',
    },
  ],
  levels: [
    move(
      {
        id: 'hh-garden-run',
        stage: 2,
        name: 'A run around the garden',
        story:
          'Let’s start my day. I want at least 30 active minutes in the garden, and rest tonight.',
        task: 'Choose my activity, set the active minutes, and choose my rest.',
        hints: [
          'Running and dancing make my heart beat faster.',
          'Set 30 minutes or more of active play.',
          'Bodies need rest and sleep after playing.',
        ],
        success:
          'Puff, puff! My heart is beating faster and my muscles feel warm. Time to rest later.',
        support:
          'Exercise is for everyone, not just sporty people. Dancing counts too!',
      },
      { minMinutes: 30 },
      { activity: 'sit', minutes: 0, rest: 'none' },
      { activity: 'run', minutes: 30, rest: 'sleep' },
    ),
    clean(
      {
        id: 'hh-bubble-sink',
        stage: 3,
        name: 'Bubbles at the sink',
        story:
          'I have been digging in the soil. Tiny germs can be on my hands, even if they look clean.',
        task: 'Put the handwashing steps in order: first, next, last.',
        hints: [
          'Start by wetting hands and adding soap.',
          'Rub palms, backs and between fingers.',
          'Rinse the soap away, then dry.',
        ],
        success:
          'Squeaky clean! Soap, rubbing, rinsing and drying wash the germs away.',
        support: 'Sing a short song while you rub, so you do not rush.',
      },
      { kind: 'order' },
      { first: 'rinseonly', second: 'clothes', third: 'wetsoap' },
      { first: 'wetsoap', second: 'rub', third: 'rinsedry' },
    ),
    safe(
      {
        id: 'hh-medicine-cabinet',
        stage: 4,
        name: 'The locked medicine cabinet',
        story:
          'I feel poorly. There is medicine in the cabinet, but it is not for me to take by myself.',
        task: 'Choose what to do, who gives medicine, and where it is stored.',
        hints: [
          'Medicine is not like sweets.',
          'Only a trusted adult should give medicine.',
          'Medicines are stored locked away, up high.',
        ],
        success:
          'Safe choice! A trusted adult gives the right medicine, and the rest stays locked away.',
        support:
          'If you find medicine, do not touch or taste it. Tell a trusted adult.',
      },
      { kind: 'medicine' },
      { action: 'taste', who: 'sweetshop', storage: 'sweetjar' },
      { action: 'adult', who: 'trusted', storage: 'locked' },
    ),
    move(
      {
        id: 'hh-heartbeat-hop',
        stage: 4,
        name: 'Heartbeats after hopping',
        story:
          'Feel my heart after hopping: thump, thump, thump! Exercise makes it beat faster and my breathing quicker. I need at least 15 active minutes.',
        task: 'Choose an activity that gets my heart beating faster, set minutes, and choose rest.',
        hints: [
          'Sitting still does not make the heart beat faster.',
          'Running or dancing both work.',
          'After exercise, rest helps the body recover.',
        ],
        success:
          'Thump, thump! Faster heartbeat, quicker breathing, warm muscles. That is exercise.',
        support:
          'Put a hand on your chest before and after jumping. Feel the change.',
      },
      { minMinutes: 15 },
      { activity: 'lie', minutes: 0, rest: 'allnight' },
      { activity: 'dance', minutes: 30, rest: 'sleep' },
    ),
    clean(
      {
        id: 'hh-when-to-wash',
        stage: 4,
        name: 'When should Hana wash?',
        story:
          'Germs can spread from hands to food and faces. Three moments are coming up in my day.',
        task: 'For each moment, choose what I should do with my hands.',
        hints: [
          'Wash before eating, so germs do not reach food.',
          'Always wash after the toilet.',
          'Soil and animals can leave germs on hands too.',
        ],
        success: 'Clean hands at every key moment. Soap and water, every time.',
        support: 'Water alone is not enough. Soap helps lift germs off hands.',
      },
      { kind: 'when', moments: 'eating,toilet,outside' },
      { a: 'skip', b: 'rinse', c: 'skip' },
      { a: 'wash', b: 'wash', c: 'wash' },
    ),
    safe(
      {
        id: 'hh-sunny-berries',
        stage: 5,
        name: 'Sunshine and strange berries',
        story:
          'It is a sunny day in the garden. I found some berries I do not know. They might not be safe to eat.',
        task: 'Choose sun safety, what to do with the berries, and who to tell.',
        hints: [
          'A hat, shade and sun cream protect skin.',
          'Never taste things you do not know.',
          'Tell a trusted adult about the berries.',
        ],
        success:
          'Safe in the sun, and the unknown berries were left alone. Well done!',
        support:
          'Pretty berries are not always safe berries. Ask an adult first.',
      },
      { kind: 'outside' },
      { sun: 'none', unknown: 'taste', tell: 'secret' },
      { sun: 'hat', unknown: 'leave', tell: 'adult' },
    ),
    move(
      {
        id: 'hh-active-day',
        stage: 6,
        name: 'An active day, a sleepy night',
        story:
          'Children need lots of active play each day — about 60 minutes or more, spread across the day. Then sleep helps bodies grow and mend.',
        task: 'Plan my day: activity, at least 60 active minutes, and rest.',
        hints: [
          'Active minutes can add up across the day.',
          'Set 60 minutes or more.',
          'Sleep is part of staying healthy, not a waste of time.',
        ],
        success:
          'Active all day and sleepy at night. That balance keeps me well.',
        support: 'Walking, dancing, cycling and playing all count as moving.',
      },
      { minMinutes: 60 },
      { activity: 'sit', minutes: 15, rest: 'sitday' },
      { activity: 'run', minutes: 60, rest: 'sleep' },
    ),
    clean(
      {
        id: 'hh-tooth-time',
        stage: 7,
        name: 'Tooth time at bedtime',
        story:
          'Last job today: teeth! Brushing helps stop holes in teeth. A grown-up can help check I reach every tooth.',
        task: 'Choose how often to brush, how much toothpaste, and who checks.',
        hints: [
          'Brush in the morning and at night.',
          'A pea-sized amount of toothpaste is enough.',
          'Toothbrushes are not for sharing.',
        ],
        success: 'Clean teeth, morning and night. My smile is ready for bed!',
        support: 'Brush in small circles, front, back and on top of teeth.',
      },
      { kind: 'teeth' },
      { brush: 'never', paste: 'none', help: 'share' },
      { brush: 'twice', paste: 'pea', help: 'adult' },
    ),
  ],
  reviews: [
    move(
      {
        id: 'hh-move-review',
        stage: 4,
        name: 'Dancing in the kitchen',
        story:
          'Rainy day? We can still move! I need at least 30 active minutes indoors today.',
        task: 'Choose my activity, active minutes and rest.',
        hints: [
          'Dancing is exercise too.',
          'Set 30 minutes or more.',
          'Rest and sleep tonight.',
        ],
        success: 'Moving indoors counts! My heart is beating faster.',
        support: 'Exercise does not need a sports field.',
      },
      { minMinutes: 30, indoors: 1 },
      { activity: 'lie', minutes: 0, rest: 'none' },
      { activity: 'dance', minutes: 45, rest: 'sleep' },
    ),
    clean(
      {
        id: 'hh-clean-review',
        stage: 4,
        name: 'Coughs, pets and cooking',
        story:
          'More wash moments: after coughing, after touching animals, and before helping to cook.',
        task: 'For each moment, choose what I should do with my hands.',
        hints: [
          'Coughs can leave germs on hands.',
          'Animals can carry germs on their fur.',
          'Clean hands before cooking keep food safe.',
        ],
        success: 'Soap and water at every moment. Germs washed away!',
        support: 'If in doubt, wash with soap.',
      },
      { kind: 'when', moments: 'cough,animals,cooking' },
      { a: 'rinse', b: 'skip', c: 'rinse' },
      { a: 'wash', b: 'wash', c: 'wash' },
    ),
    safe(
      {
        id: 'hh-safe-review',
        stage: 4,
        name: 'A friend’s medicine',
        story:
          'My friend has medicine for a cough. It was given for my friend, not for me.',
        task: 'Choose what to do, who gives medicine, and where it belongs.',
        hints: [
          'Never share medicine, even to help.',
          'Medicine for one person may harm another.',
          'Ask a trusted adult if you feel poorly.',
        ],
        success:
          'Right. Sharing medicine does not help — it can be dangerous. Adults decide.',
        support: 'Each person’s medicine is only for that person.',
      },
      { kind: 'medicine' },
      { action: 'share', who: 'friend', storage: 'pocket' },
      { action: 'adult', who: 'trusted', storage: 'locked' },
    ),
  ],
  bonus: clean(
    {
      id: 'hh-bonus',
      stage: 8,
      name: 'Bubbles before baking',
      story:
        'We are baking berry muffins. First, hands! Put the washing steps in order.',
      task: 'Put the handwashing steps in order: first, next, last.',
      hints: [
        'Wet hands and add soap first.',
        'Rub everywhere, including between fingers.',
        'Rinse and dry at the end.',
      ],
      success: 'Clean hands, ready to bake. No germs in the muffins!',
      support: 'Clean hands keep food safe to eat.',
    },
    { kind: 'order' },
    { first: 'clothes', second: 'rinseonly', third: 'rub' },
    { first: 'wetsoap', second: 'rub', third: 'rinsedry' },
  ),
  misconceptions: {
    'moving-for-everyone':
      'Exercise is for everyone, not just sporty people. Running, dancing and active play all make the heart beat faster.',
    'too-little-move':
      'That is not enough active time for this plan. Set more active minutes.',
    'rest-matters':
      'Bodies need rest and sleep to grow, mend and get energy back. Choose rest and a good night’s sleep.',
    'rinse-only':
      'Rinsing with water alone is not enough. Soap helps lift tiny germs off hands.',
    'step-order':
      'The steps are in the wrong order. Wet and soap, rub everywhere, then rinse and dry.',
    'wipe-on-clothes':
      'Clothes can carry germs, so wiping hands on them does not finish the job. Choose a step that cleans hands properly.',
    'skip-wash':
      'Hands need washing at this moment, or germs can spread to food and faces.',
    'teeth-care':
      'Brush morning and night with a pea-sized amount of toothpaste, and let a grown-up help check.',
    'medicine-not-sweets':
      'Medicine is not like sweets. Never taste it, take it yourself, or treat it as a treat.',
    'medicine-storage':
      'A small child could reach medicine there. Where can a grown-up lock it away?',
    'never-share-medicine':
      'Sharing medicine or unknown food does not help. It can harm someone it was not given for.',
    'ask-adult':
      'Ask a trusted adult. Medicines and unknown things are grown-up decisions.',
    'sun-safe': 'Skin needs protection in the sun: a hat, shade and sun cream.',
    'unknown-taste':
      'Never taste unknown berries or things you find. Leave them and tell a trusted adult.',
  },
  badges: {
    finish: 'Healthy Habit Hero',
    bounceBack: 'Bubble Star',
    secure: 'Wellness Expert',
  },
  collectible: 'soap bubble',
  recap: [
    'Exercise makes the heart beat faster and breathing quicker. Bodies also need rest and sleep.',
    'Wash hands with soap at key moments, and brush teeth morning and night.',
    'Medicines are only given by a trusted adult. Never taste unknown things, and protect skin in the sun.',
  ],
  sceneNotes:
    'Hana’s home and garden path change with the plan: active play on the path, a sink with soap bubbles for handwashing steps and moments, a teeth routine card, and a locked medicine cabinet or sunny garden for safe choices.',
  controls: (level) => {
    if (level.mode === 'move')
      return [
        choice(
          'activity',
          'Activity',
          level.goal.indoors ? INDOORS : ACTIVITIES,
        ),
        range('minutes', 'Active minutes', 0, 90, 15, ' min'),
        choice('rest', 'Rest', RESTS),
      ];
    if (level.mode === 'clean') {
      if (level.goal.kind === 'order')
        return [
          choice('first', 'First step', WASH_STEPS),
          choice('second', 'Next step', WASH_STEPS),
          choice('third', 'Last step', WASH_STEPS),
        ];
      if (level.goal.kind === 'when') {
        const moments = String(level.goal.moments).split(',');
        return ['a', 'b', 'c'].map((key, i) =>
          choice(key, MOMENTS[moments[i]] ?? 'Moment', WASH_CHOICES),
        );
      }
      return [
        choice('brush', 'Brushing', BRUSH),
        choice('paste', 'Toothpaste', PASTE),
        choice('help', 'Checking', BRUSH_HELP),
      ];
    }
    if (level.goal.kind === 'outside')
      return [
        choice('sun', 'In the sun', SUN),
        choice('unknown', 'Unknown berries', UNKNOWN),
        choice('tell', 'Who to tell', TELL),
      ];
    return [
      choice('action', 'What to do', MEDICINE_ACTIONS),
      choice('who', 'Who gives medicine', MEDICINE_WHO),
      choice('storage', 'Where medicine is stored', STORAGE),
    ];
  },
  evaluate: (level, setup) => {
    if (level.mode === 'move') {
      if (setup.activity === 'sit' || setup.activity === 'lie')
        return no('moving-for-everyone');
      if (Number(setup.minutes) < Number(level.goal.minMinutes))
        return no('too-little-move');
      if (setup.rest !== 'sleep') return no('rest-matters');
      return yes;
    }
    if (level.mode === 'clean') {
      if (level.goal.kind === 'order') {
        const steps = [setup.first, setup.second, setup.third];
        if (steps.includes('rinseonly')) return no('rinse-only');
        if (steps.includes('clothes')) return no('wipe-on-clothes');
        return steps.join() === 'wetsoap,rub,rinsedry' ? yes : no('step-order');
      }
      if (level.goal.kind === 'when') {
        const picks = [setup.a, setup.b, setup.c];
        if (picks.includes('rinse')) return no('rinse-only');
        return picks.every((pick) => pick === 'wash') ? yes : no('skip-wash');
      }
      return setup.brush === 'twice' &&
        setup.paste === 'pea' &&
        setup.help === 'adult'
        ? yes
        : no('teeth-care');
    }
    if (level.goal.kind === 'outside') {
      if (setup.unknown === 'taste' || setup.unknown === 'eat')
        return no('unknown-taste');
      if (setup.unknown === 'share') return no('never-share-medicine');
      if (setup.sun !== 'hat') return no('sun-safe');
      if (setup.tell !== 'adult') return no('ask-adult');
      return yes;
    }
    if (setup.action === 'share' || setup.who === 'friend')
      return no('never-share-medicine');
    if (
      setup.action === 'taste' ||
      setup.action === 'myself' ||
      setup.who === 'sweetshop' ||
      setup.storage === 'sweetjar'
    )
      return no('medicine-not-sweets');
    if (setup.action !== 'adult' || setup.who !== 'trusted')
      return no('ask-adult');
    if (setup.storage !== 'locked') return no('medicine-storage');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'move')
      return `Hana is ${mid(ACTIVITY_SHORT[String(setup.activity)] ?? 'moving')} for ${setup.minutes} minutes. Then: ${mid(REST_SHORT[String(setup.rest)] ?? 'rest')}.`;
    if (level.mode === 'clean') {
      if (level.goal.kind === 'order')
        return `At the sink, the steps are: ${[setup.first, setup.second, setup.third].map((step) => mid(STEP_SHORT[String(step)] ?? 'a step')).join(', then ')}.`;
      if (level.goal.kind === 'when') {
        const moments = String(level.goal.moments ?? '').split(',');
        return (
          ['a', 'b', 'c']
            .map(
              (key, i) =>
                `${MOMENTS[moments[i]] ?? 'A moment'}: ${mid(WASH_SHORT[String(setup[key])] ?? 'wash')}`,
            )
            .join('. ') + '.'
        );
      }
      return `Teeth routine: ${mid(TEETH_SHORT[String(setup.brush)] ?? 'brush')}, ${mid(TEETH_SHORT[String(setup.paste)] ?? 'paste')}, ${mid(TEETH_SHORT[String(setup.help)] ?? 'check')}.`;
    }
    if (level.goal.kind === 'outside')
      return `Hana’s choices outside. In the sun: ${mid(OUTSIDE_SHORT[String(setup.sun)] ?? 'sun safety')}. With the berries: ${mid(OUTSIDE_SHORT[String(setup.unknown)] ?? 'leave it')}. And then: ${mid(OUTSIDE_SHORT[String(setup.tell)] ?? 'tell an adult')}.`;
    return `At the medicine cabinet. Hana’s choice: ${mid(SAFE_SHORT[String(setup.action)] ?? 'ask an adult')}. Medicine is given by: ${mid(SAFE_SHORT[String(setup.who)] ?? 'a trusted adult')}. It is stored: ${mid(SAFE_SHORT[String(setup.storage)] ?? 'locked away')}.`;
  },
};
