import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export const HABITATS = {
  desert: 'Dry desert',
  pond: 'Deep pond',
  woodland: 'Shady woodland',
} as const;

export const STEMS = {
  thin: 'Thin, dry stem',
  thick: 'Thick stem that holds water',
  long: 'Long, bendy stalk',
} as const;
export const LEAVES = {
  flat: 'Broad, flat leaf',
  spines: 'Small, thin spines',
  air: 'Broad leaf with air spaces beneath',
} as const;
export const ROOTS = {
  wide: 'Wide roots near the surface',
  mud: 'Roots anchored in mud',
} as const;

type LevelText = Pick<
  Level,
  'id' | 'stage' | 'name' | 'story' | 'task' | 'hints' | 'success' | 'support'
>;
type Habitat = keyof typeof HABITATS;

const suited = {
  desert: { stem: 'thick', leaf: 'spines', roots: 'wide' },
  pond: { stem: 'long', leaf: 'air', roots: 'mud' },
} as const;

const build = (
  text: LevelText,
  habitat: keyof typeof suited,
  start: Setup,
): Level => {
  const { stem, leaf, roots } = suited[habitat];
  return {
    ...text,
    skill: 'build',
    mode: 'build',
    goal: { habitat },
    start,
    solution: 'roots' in start ? { stem, leaf, roots } : { stem, leaf },
  };
};
const explain = (text: LevelText, answer: Setup, start: Setup): Level => ({
  ...text,
  skill: 'explain',
  mode: 'explain',
  goal: answer,
  start,
  solution: answer,
});
const predict = (
  text: LevelText,
  habitat: Habitat,
  clue: string,
  clues: readonly string[],
  start: Setup,
): Level => ({
  ...text,
  skill: 'predict',
  mode: 'predict',
  goal: {
    habitat,
    clue,
    ...Object.fromEntries(clues.map((item, i) => [`option${i + 1}`, item])),
  },
  start,
  solution: { habitat, clue, strength: 'suggests' },
});

export const FEATURES = {
  thick: 'A thick stem',
  spines: 'Small, thin spines',
  air: 'Air spaces under the leaf',
} as const;
const benefits = {
  store: 'stores water',
  float: 'helps the leaf float',
  save: 'loses less water',
};
/** "Thin spines" and "air spaces" are more than one, so the verb changes. */
const benefitsOfMany = {
  store: 'store water',
  float: 'help the leaf float',
  save: 'lose less water',
};
const conditions = {
  dry: 'when rain is rare',
  light: 'so it can reach light at the surface',
  dark: 'when there is no light',
};

const clueLabels: Readonly<Record<string, string>> = {
  'air-spaces': 'Air spaces beneath a broad leaf',
  'green-colour': 'It is green',
  'water-stem': 'A thick stem that holds water',
  'long-stalk': 'A long stalk that reaches the surface',
  'water-leaves': 'Thick leaves that store water',
  'in-a-pot': 'It is in a pot today',
  'has-roots': 'It has roots',
};

export const greenhouseRescue: GameDefinition = {
  id: 'greenhouse-rescue',
  title: 'Greenhouse Rescue',
  genre: 'Design and simulation',
  setting:
    'A glasshouse with a desert room, a pond room and a woodland room. All the plant labels have blown away.',
  role: 'Junior plant scientist',
  guide: {
    name: 'Sprig',
    description: 'a friendly robot gardener with a watering-can arm',
  },
  intro: [
    'Beep! I’m Sprig, the greenhouse robot. A gust of wind has blown away every plant label.',
    'If a plant goes into the wrong room, it may not survive. We need to look at features, not guess.',
    'Build plants, test them and use evidence to put everything back.',
  ],
  mission:
    'Save the greenhouse by matching plant features to the habitats they suit.',
  testLabel: 'Test the plant',
  skills: [
    {
      id: 'build',
      label: 'Match features to a habitat',
      objective:
        'Explain how a desert cactus and a giant waterlily are suited to their different habitats.',
      mechanic: 'Choose parts for a model plant, then test it in a habitat.',
      evidence: 'Every part chosen suits the habitat on the first test.',
    },
    {
      id: 'explain',
      label: 'Explain how a feature helps',
      objective:
        'Explain how a desert cactus and a giant waterlily are suited to their different habitats.',
      mechanic: 'Join a feature, its benefit and a condition into one reason.',
      evidence: 'Builds a complete reason with no mismatched part.',
    },
    {
      id: 'predict',
      label: 'Use a clue to predict',
      objective:
        'Use a plant feature to predict which habitat a plant might grow in.',
      mechanic: 'Pick a room, a useful clue and how sure to be.',
      evidence: 'Uses a feature as evidence and does not claim proof.',
    },
  ],
  levels: [
    build(
      {
        id: 'gr-tutorial',
        stage: 2,
        name: 'The desert room',
        story:
          'This room goes a long time without rain. We’ll make a model plant to see which features help.',
        task: 'Choose a stem and leaves for a plant in the dry desert.',
        hints: [
          'In a desert, a plant needs to make the most of its water.',
          'Look for a stem that can hold water.',
          'Spines lose less water than broad leaves.',
        ],
        success:
          'It’s thriving! The thick stem holds water, and the spines lose very little.',
        support:
          'Pack for a long walk in the heat. You’d carry a full water bottle, and so does this stem.',
      },
      'desert',
      { stem: 'thin', leaf: 'flat' },
    ),
    build(
      {
        id: 'gr-guided',
        stage: 3,
        name: 'The pond room',
        story:
          'There’s lots of water here, but the light is up at the surface. How can a leaf get there?',
        task: 'Choose a stem and leaves for a plant rooted at the bottom of the deep pond.',
        hints: [
          'The roots are at the bottom, but the leaf needs light at the top.',
          'A long stalk can reach up through the water.',
          'Trapped air helps a leaf float.',
        ],
        success:
          'It floats! Trapped air holds up the leaf, and the long stalk joins it to the roots.',
        support:
          'Think of armbands in a swimming pool. The air inside them helps you float.',
      },
      'pond',
      { stem: 'thick', leaf: 'spines' },
    ),
    explain(
      {
        id: 'gr-explain-1',
        stage: 4,
        name: 'The cactus label',
        story:
          'I’m writing a new label for the desert cactus. It needs a proper reason.',
        task: 'Complete the reason: choose what the thick stem does and when that helps.',
        hints: [
          'Start with the feature on the label: a thick stem.',
          'The thick stem holds something the plant needs.',
          'Stored water is useful in long dry spells.',
        ],
        success:
          '“A thick stem stores water when rain is rare.” That tells us how the feature helps.',
        support:
          'Try it as a sentence: “It has…, which…, and that helps when…”. Does every part belong together?',
      },
      { feature: 'thick', benefit: 'store', condition: 'dry' },
      { feature: 'air', benefit: 'float', condition: 'dark' },
    ),
    predict(
      {
        id: 'gr-predict-1',
        stage: 4,
        name: 'Mystery plant A',
        story:
          'Here’s a plant in a pot. It has a broad leaf with air spaces beneath it. It’s green, too.',
        task: 'Predict its habitat. Choose the most useful clue and decide how sure you can be.',
        hints: [
          'Which clue tells you about living in a certain place?',
          'Lots of plants are green, so that clue does not help much.',
          'One feature can support a prediction, but it cannot prove it.',
        ],
        success:
          'Good thinking. The air spaces suggest a pond, and you didn’t claim to have proof.',
        support:
          'Detectives use clues. A muddy boot suggests someone walked in mud, but it does not prove where.',
      },
      'pond',
      'air-spaces',
      ['green-colour', 'air-spaces', 'in-a-pot'],
      { habitat: 'desert', clue: 'in-a-pot', strength: 'proves' },
    ),
    build(
      {
        id: 'gr-build-1',
        stage: 5,
        name: 'A short shower',
        story:
          'It rains in the desert room for just a few minutes. This time you choose the roots as well.',
        task: 'Choose a stem, leaves and roots for a desert plant that can catch a short shower.',
        hints: [
          'A short shower only wets the top of the soil.',
          'Roots that spread wide near the surface can take in that water.',
          'Then the plant needs somewhere to store it.',
        ],
        success:
          'Every drop counts! Wide roots collect the rain, the stem stores it and the spines lose little.',
        support:
          'Follow one raindrop: into the soil, into the roots, up to the stem. Is there a part for each job?',
      },
      'desert',
      { stem: 'long', leaf: 'air', roots: 'mud' },
    ),
    explain(
      {
        id: 'gr-explain-2',
        stage: 5,
        name: 'The waterlily label',
        story:
          'Next is the giant waterlily. Its leaf is broad and sits on top of the water.',
        task: 'Build the reason: choose the feature, what it does and why that helps.',
        hints: [
          'Look underneath the leaf.',
          'Trapped air helps something stay on top of the water.',
          'At the surface, the leaf can get light.',
        ],
        success:
          '“Air spaces help the leaf float so it can reach light at the surface.” A strong reason!',
        support:
          'Ask “so what?” twice. It has air spaces. So what? It floats. So what? It gets light.',
      },
      { feature: 'air', benefit: 'float', condition: 'light' },
      { feature: 'thick', benefit: 'save', condition: 'dry' },
    ),
    predict(
      {
        id: 'gr-predict-2',
        stage: 6,
        name: 'Mystery plant B',
        story:
          'This plant has roots, a thick stem that holds water, and it’s in a pot today. Where might it grow wild?',
        task: 'Predict its habitat. Choose the most useful clue and decide how sure you can be.',
        hints: [
          'Being in a pot tells you where it is now, not where it grows wild.',
          'Most plants have roots. Which clue is more special?',
          'Stored water suggests a dry place. It does not prove it.',
        ],
        success:
          'That’s real evidence. A stem that holds water suggests a dry habitat.',
        support:
          'Ask of each clue: “Would this feature help more in one room than in the others?”',
      },
      'desert',
      'water-stem',
      ['in-a-pot', 'has-roots', 'water-stem'],
      { habitat: 'woodland', clue: 'has-roots', strength: 'proves' },
    ),
    build(
      {
        id: 'gr-build-2',
        stage: 7,
        name: 'The final display',
        story:
          'Visitors arrive in five minutes! The pond is deep and muddy. Build the whole plant this time.',
        task: 'Choose a stem, leaves and roots for a plant in the deep pond.',
        hints: [
          'Think about where the light is and where the mud is.',
          'The plant needs a stalk that reaches the surface and a leaf that floats.',
          'Roots anchored in mud hold it in place.',
        ],
        success:
          'What a display! It is anchored in the mud and floating in the light.',
        support:
          'Draw the pond from the side. Start at the mud and work upwards, one part at a time.',
      },
      'pond',
      { stem: 'thin', leaf: 'flat', roots: 'wide' },
    ),
  ],
  reviews: [
    build(
      {
        id: 'gr-build-review',
        stage: 6,
        name: 'Desert repairs',
        story:
          'One desert plant is still wilting. Let’s give its model a fresh start.',
        task: 'Choose a stem, leaves and roots for a plant in the dry desert.',
        hints: [
          'Think: catch water, keep water, lose less water.',
          'Wide roots catch it and a thick stem keeps it.',
          'Spines lose less water than broad leaves.',
        ],
        success: 'Saved! It can catch water, store it and lose very little.',
        support:
          'Compare it with a leaky bucket. You need a way to fill it, and fewer leaks.',
      },
      'desert',
      { stem: 'thin', leaf: 'air', roots: 'mud' },
    ),
    explain(
      {
        id: 'gr-explain-review',
        stage: 6,
        name: 'The spines label',
        story: 'One more label to write. This one is about the cactus spines.',
        task: 'Build a reason that begins with the small, thin spines.',
        hints: [
          'Spines are much smaller than broad leaves.',
          'A smaller surface loses less water.',
          'Losing less water helps when rain is rare.',
        ],
        success:
          '“Small, thin spines lose less water when rain is rare.” Label complete!',
        support:
          'Spread out a wet towel and scrunch up another. The spread-out one dries faster.',
      },
      { feature: 'spines', benefit: 'save', condition: 'dry' },
      { feature: 'air', benefit: 'store', condition: 'dark' },
    ),
    predict(
      {
        id: 'gr-predict-review',
        stage: 6,
        name: 'Mystery plant C',
        story:
          'This one is green, it has roots and its long stalk reaches the surface.',
        task: 'Predict its habitat. Choose the most useful clue and decide how sure you can be.',
        hints: [
          'Which clue is about a certain kind of place?',
          'The surface of what?',
          'A long stalk suggests deep water. One clue is not proof.',
        ],
        success: 'Yes. A stalk that reaches the surface suggests deep water.',
        support: 'Cover each clue in turn. Which one would you miss the most?',
      },
      'pond',
      'long-stalk',
      ['long-stalk', 'has-roots', 'green-colour'],
      { habitat: 'woodland', clue: 'green-colour', strength: 'proves' },
    ),
  ],
  bonus: predict(
    {
      id: 'gr-bonus',
      stage: 8,
      name: 'The rocky ledge',
      story:
        'A new plant has arrived! It’s not a cactus, but it has thick leaves that store water.',
      task: 'Predict its habitat. Choose the most useful clue and decide how sure you can be.',
      hints: [
        'Different plants can have different ways of storing water.',
        'When would stored water be useful?',
        'Its leaves suggest a dry habitat.',
      ],
      success:
        'Clever! It isn’t a cactus, but storing water still suggests a dry habitat.',
      support:
        'Think about the job, not the plant’s name. Which room makes that job useful?',
    },
    'desert',
    'water-leaves',
    ['green-colour', 'in-a-pot', 'water-leaves'],
    { habitat: 'pond', clue: 'in-a-pot', strength: 'proves' },
  ),
  misconceptions: {
    'runs-dry':
      'The plant ran out of water between showers. Which stem could hold some for later?',
    'loses-water':
      'Broad leaves lose a lot of water in this heat. Which leaf type loses less?',
    'misses-rain':
      'The shower only wet the top of the soil. Which roots would reach it?',
    'too-short':
      'The leaf is stuck under the water. Which stem could reach the surface?',
    'leaf-sinks':
      'The leaf did not stay up. What could be trapped beneath it to help?',
    'drifts-away':
      'The plant drifted off. Which roots would hold it in the mud?',
    'wrong-feature':
      'That reason starts with a different feature. Read the label again.',
    'mismatched-benefit':
      'That feature does a different job. Look at what it is like, then what it could do.',
    'mismatched-condition':
      'The feature and its job match. Now think about when that job matters most.',
    'weak-clue':
      'That clue is true of many plants, or it only tells you where the plant is today. Find one that helps in a certain habitat.',
    'wrong-habitat':
      'You picked a useful clue. Now ask where that feature would help the most.',
    overclaimed:
      'Your prediction fits the clue. But one feature can only suggest a habitat. It is not proof.',
  },
  badges: {
    finish: 'Greenhouse Hero',
    bounceBack: 'Second Shoots',
    secure: 'Plant Scientist',
  },
  collectible: 'seed',
  recap: [
    'A habitat is where a living thing lives. Conditions such as water and light can differ.',
    'An adaptation is a feature that helps a living thing survive in its habitat. A plant does not choose it.',
    'A feature can suggest a habitat, but one clue does not prove it.',
  ],
  sceneNotes:
    'A cross-section of the chosen habitat with a model plant built from its parts. On a test, desert sun or pond water acts on the plant: it stands tall when suited, and droops or sinks when a part does not fit.',
  controls(level) {
    if (level.mode === 'build')
      return [
        choice('stem', 'Stem', STEMS),
        choice('leaf', 'Leaves', LEAVES),
        ...('roots' in level.start ? [choice('roots', 'Roots', ROOTS)] : []),
      ];
    if (level.mode === 'explain')
      return [
        choice('feature', 'Feature', FEATURES),
        choice('benefit', 'What it does', benefits),
        choice('condition', 'Why it helps', conditions),
      ];
    return [
      choice('habitat', 'My prediction', HABITATS),
      choice(
        'clue',
        'My best clue',
        Object.fromEntries(
          Object.keys(level.goal)
            .filter((key) => key.startsWith('option'))
            .map((key) => {
              const id = String(level.goal[key]);
              return [id, clueLabels[id]];
            }),
        ),
      ),
      choice('strength', 'How sure can I be?', {
        suggests: 'The clue suggests this',
        proves: 'The clue proves this',
      }),
    ];
  },
  evaluate(level, setup) {
    const { goal } = level;
    if (level.mode === 'build') {
      const desert = goal.habitat === 'desert';
      const { stem, leaf, roots } = desert ? suited.desert : suited.pond;
      if (setup.stem !== stem) return no(desert ? 'runs-dry' : 'too-short');
      if (setup.leaf !== leaf) return no(desert ? 'loses-water' : 'leaf-sinks');
      if ('roots' in setup && setup.roots !== roots)
        return no(desert ? 'misses-rain' : 'drifts-away');
      return yes;
    }
    if (level.mode === 'explain') {
      if (setup.feature !== goal.feature) return no('wrong-feature');
      if (setup.benefit !== goal.benefit) return no('mismatched-benefit');
      return setup.condition === goal.condition
        ? yes
        : no('mismatched-condition');
    }
    if (setup.clue !== goal.clue) return no('weak-clue');
    if (setup.habitat !== goal.habitat) return no('wrong-habitat');
    return setup.strength === 'suggests' ? yes : no('overclaimed');
  },
  describe(level, setup) {
    const name = (labels: Readonly<Record<string, string>>, value: unknown) =>
      (labels[String(value)] ?? '').toLowerCase();
    if (level.mode === 'build')
      return `A model plant in the ${name(HABITATS, level.goal.habitat)} with these parts: ${name(STEMS, setup.stem)}; ${name(LEAVES, setup.leaf)}${'roots' in setup ? `; ${name(ROOTS, setup.roots)}` : ''}.`;
    if (level.mode === 'explain')
      return `A plant label that reads: ${name(FEATURES, setup.feature)} ${name(setup.feature === 'thick' ? benefits : benefitsOfMany, setup.benefit)} ${name(conditions, setup.condition)}.`;
    return `A mystery plant with these clues: ${Object.keys(level.goal)
      .filter((key) => key.startsWith('option'))
      .map((key) => name(clueLabels, level.goal[key]))
      .join('; ')}.`;
  },
};
