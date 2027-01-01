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

export const OBJECT_LABELS: Readonly<Record<string, string>> = {
  stone: 'Stone',
  sponge: 'Sponge',
  band: 'Rubber band',
  spoon: 'Metal spoon',
  sandpaper: 'Sandpaper',
  pebble: 'Polished pebble',
  ruler: 'Wooden ruler',
  straw: 'Plastic straw',
  jumper: 'Woollen jumper',
  cotton: 'Cotton wool',
  brick: 'Brick',
  hairband: 'Hair band',
  bead: 'Glass bead',
  bark: 'Tree bark',
  cushion: 'Cushion',
};
const PROPERTIES: Readonly<Record<string, string>> = {
  hard: 'Hard',
  soft: 'Soft',
  bendy: 'Bendy',
  stiff: 'Stiff',
  shiny: 'Shiny',
  dull: 'Dull',
  rough: 'Rough',
  smooth: 'Smooth',
  stretchy: 'Stretchy',
};
export const PROPERTY_LABELS = PROPERTIES;
/** Most objects have several properties, so each one names the test to do. */
const OBJECT_TESTS: Readonly<Record<string, keyof typeof TESTS>> = {
  stone: 'press',
  sponge: 'press',
  band: 'pull',
  spoon: 'light',
  sandpaper: 'stroke',
  pebble: 'stroke',
  ruler: 'bend',
  straw: 'bend',
  jumper: 'press',
  cotton: 'press',
  brick: 'press',
  hairband: 'pull',
  bead: 'light',
  bark: 'stroke',
  cushion: 'press',
};
const TESTS = {
  press: { ask: 'press it', words: ['hard', 'soft'] },
  bend: { ask: 'bend it gently', words: ['bendy', 'stiff'] },
  light: { ask: 'shine a light on it', words: ['shiny', 'dull'] },
  stroke: { ask: 'stroke it', words: ['rough', 'smooth'] },
  pull: { ask: 'pull it gently', words: ['stretchy'] },
} as const;
const testOf = (object: string) => TESTS[OBJECT_TESTS[object] ?? 'press'];
const MATERIALS: Readonly<Record<string, string>> = {
  wood: 'Wood',
  wool: 'Wool',
  stone: 'Stone',
  plastic: 'Plastic',
  glass: 'Glass',
  metal: 'Metal',
  spoon: 'Spoon',
  jar: 'Jar',
  key: 'Key',
  chair: 'Chair',
};
export const MATERIAL_SHORT: Readonly<Record<string, string>> = {
  ...MATERIALS,
};
const ORIGINS: Readonly<Record<string, string>> = {
  natural: 'Natural material',
  manufactured: 'Made by people',
};
const SOURCES: Readonly<Record<string, string>> = {
  tree: 'From a tree',
  sheep: 'From a sheep',
  rocks: 'From rocks in the ground',
  factory: 'Made in a factory from natural materials',
  fake: 'Fake, so it is bad',
};
export const SOURCE_SHORT: Readonly<Record<string, string>> = {
  tree: 'From a tree',
  sheep: 'From a sheep',
  rocks: 'From rocks',
  factory: 'Made in a factory',
  fake: 'Fake and bad',
};
const STRIPS: Readonly<Record<string, string>> = {
  card: 'Card strip',
  rubber: 'Rubber strip',
  elastic: 'Elastic strip',
  string: 'String',
  ruler: 'Wooden ruler',
  spoon: 'Metal spoon',
};
export const STRIP_LABELS = STRIPS;
const WEIGHTS: Readonly<Record<string, string>> = {
  same: 'Same weights on both',
  morefirst: 'More weights on the first',
  moresecond: 'More weights on the second',
  none: 'No weights at all',
};
const HEIGHTS: Readonly<Record<string, string>> = {
  same: 'Same height for both',
  higherfirst: 'Higher for the first',
  highersecond: 'Higher for the second',
  touching: 'Touching one, high for the other',
};
const TIMES: Readonly<Record<string, string>> = {
  same: 'Same waiting time',
  longerfirst: 'Wait longer for the first',
  longersecond: 'Wait longer for the second',
  nowait: 'Do not wait at all',
};
export const FAIR_SHORT: Readonly<Record<string, string>> = {
  same: 'The same for both',
  morefirst: 'More on the first',
  moresecond: 'More on the second',
  none: 'No weights',
  higherfirst: 'Higher for the first',
  highersecond: 'Higher for the second',
  touching: 'Different heights',
  longerfirst: 'Wait longer for the first',
  longersecond: 'Wait longer for the second',
  nowait: 'No waiting',
};

const describeSkill = levelsFor('describe', 'describe');
const origin = levelsFor('origin', 'origin');
const test = levelsFor('test', 'test');

const describeLevel = (
  text: Parameters<typeof describeSkill>[0],
  objects: string,
  solution: Setup,
) =>
  describeSkill(
    text,
    { objects },
    { a: 'dull', b: 'dull', c: 'dull' },
    solution,
  );

export const textureTrail: GameDefinition = {
  id: 'texture-trail',
  title: 'The Texture Trail',
  genre: 'Materials testing trail',
  setting: 'A forest trail with sorting hoops and a little test bench.',
  role: 'Trail tester',
  guide: {
    name: 'Skye',
    description: 'a curious squirrel who tests everything she finds',
  },
  intro: [
    'Hello! I’m Skye. I collect things along the forest trail and test what they are like.',
    'Materials can be hard or soft, bendy or stiff, shiny or dull, rough or smooth, and stretchy.',
    'Help me describe materials, find where they come from, and run fair tests on the bench.',
  ],
  mission: 'Explore the trail and test materials like a scientist.',
  testLabel: 'Test it',
  skills: [
    {
      id: 'describe',
      label: 'Describe properties',
      objective:
        'Describe materials as hard, soft, bendy, stiff, shiny, dull, rough, smooth or stretchy.',
      mechanic: 'Put each trail object in the hoop for its property.',
      evidence: 'Matches objects to the right property words.',
    },
    {
      id: 'origin',
      label: 'Natural or made by people',
      objective:
        'Say whether a material is natural or manufactured, and name the material an object is made from.',
      mechanic: 'Name the material, its origin and where it comes from.',
      evidence: 'Distinguishes wood and wool from plastic, glass and metal.',
    },
    {
      id: 'test',
      label: 'Test fairly',
      objective:
        'Group and test materials by a property, changing only one thing in a fair test.',
      mechanic: 'Set up bend, stretch and absorb tests on the bench.',
      evidence: 'Keeps weights, water, height and time the same for both.',
    },
  ],
  levels: [
    describeLevel(
      {
        id: 'tt-first-finds',
        stage: 2,
        name: 'First finds on the trail',
        story:
          'Look what I found: a stone, a sponge and a rubber band. Feel each one in your mind.',
        task: 'Do the test named for each object. Choose the word that the test shows.',
        hints: [
          'A stone does not squash. It is hard.',
          'A sponge squashes easily. It is soft.',
          'A rubber band pulls longer. It is stretchy.',
        ],
        success: 'Hard stone, soft sponge, stretchy band. Great describing!',
        support: 'Ask: can I squash it, bend it, or stretch it?',
      },
      'stone,sponge,band',
      { a: 'hard', b: 'soft', c: 'stretchy' },
    ),
    origin(
      {
        id: 'tt-wooden-spoon',
        stage: 3,
        name: 'The wooden spoon',
        story:
          'This spoon is for stirring soup. Spoon is the object — but what material is it made from?',
        task: 'Name the material, say if it is natural or made by people, and how we get it.',
        hints: [
          'The material is wood, not spoon.',
          'Wood is a natural material.',
          'Wood comes from trees.',
        ],
        success:
          'Yes! A spoon is an object made from wood, a natural material from trees.',
        support:
          'Objects are things. Materials are what objects are made from.',
      },
      { object: 'Wooden spoon' },
      { material: 'spoon', origin: 'manufactured', source: 'fake' },
      { material: 'wood', origin: 'natural', source: 'tree' },
    ),
    test(
      {
        id: 'tt-bend-bench',
        stage: 4,
        name: 'The bendy bench test',
        story:
          'Which bends more: a card strip or a rubber strip? Let’s test them fairly on the bench.',
        task: 'Choose the two strips to test, and how to hang the weights.',
        hints: [
          'Test the card strip and the rubber strip.',
          'A fair test changes only the strip material.',
          'Hang the same weights on both strips.',
        ],
        success:
          'A fair bend test! Same weights, so the bendier strip really is bendier.',
        support:
          'If one strip had more weights, we could not tell which material bends more.',
      },
      { kind: 'compare', pair: 'card,rubber' },
      { first: 'ruler', second: 'spoon', weights: 'morefirst' },
      { first: 'card', second: 'rubber', weights: 'same' },
    ),
    describeLevel(
      {
        id: 'tt-shiny-rough-smooth',
        stage: 4,
        name: 'Shiny, rough and smooth',
        story:
          'Three more finds: a metal spoon, sandpaper and a polished pebble from the stream.',
        task: 'Do the test named for each object. Choose the word that the test shows.',
        hints: [
          'The spoon reflects light. It is shiny.',
          'Sandpaper feels scratchy. It is rough.',
          'The polished pebble feels smooth.',
        ],
        success:
          'Shiny spoon, rough sandpaper, smooth pebble. Your fingers know!',
        support:
          'Shiny things reflect light. Rough and smooth are about how surfaces feel.',
      },
      'spoon,sandpaper,pebble',
      { a: 'shiny', b: 'rough', c: 'smooth' },
    ),
    origin(
      {
        id: 'tt-glass-jar',
        stage: 4,
        name: 'The glass jar puzzle',
        story:
          'This jar holds my acorns. Glass is made by people, using sand — a natural material.',
        task: 'Name the material, say if it is natural or made by people, and how we get it.',
        hints: [
          'The material is glass. Jar is the object.',
          'People manufacture glass, so it is made by people.',
          'It is made in a factory from natural materials like sand.',
        ],
        success:
          'Exactly! Glass is manufactured, even though it starts from natural sand.',
        support:
          'Made by people does not mean fake or bad. Glass jars are very useful!',
      },
      { object: 'Glass jar' },
      { material: 'jar', origin: 'natural', source: 'rocks' },
      { material: 'glass', origin: 'manufactured', source: 'factory' },
    ),
    test(
      {
        id: 'tt-absorb-test',
        stage: 5,
        name: 'The great absorb test',
        story:
          'Which soaks up water better: paper towel or cloth? Each piece gets 10 millilitres of water.',
        task: 'Set the water for each piece, the dropper height and the waiting time.',
        hints: [
          'Give each piece the same water: 10 millilitres.',
          'Drop the water from the same height.',
          'Wait the same time before looking.',
        ],
        success:
          'A fair absorb test! Only the material was different, so we can trust the result.',
        support:
          'Change one thing — the material. Keep everything else the same.',
      },
      { kind: 'absorb' },
      { water: 20, height: 'higherfirst', time: 'nowait' },
      { water: 10, height: 'same', time: 'same' },
    ),
    describeLevel(
      {
        id: 'tt-stiff-bendy-soft',
        stage: 6,
        name: 'Stiff, bendy and soft',
        story:
          'On the bench: a wooden ruler, a plastic straw and my woollen jumper.',
        task: 'Do the test named for each object. Choose the word that the test shows.',
        hints: [
          'The ruler does not bend easily. It is stiff.',
          'The straw bends without breaking. It is bendy.',
          'The jumper feels soft and warm.',
        ],
        success:
          'Stiff ruler, bendy straw, soft jumper. You are a property expert!',
        support: 'Bendy and stiff are opposites. Try bending in your mind.',
      },
      'ruler,straw,jumper',
      { a: 'stiff', b: 'bendy', c: 'soft' },
    ),
    origin(
      {
        id: 'tt-metal-key',
        stage: 7,
        name: 'The metal key mystery',
        story:
          'This key opens my acorn store. Metal comes from rocks in the ground, but people must make it into metal first.',
        task: 'Name the material, say if it is natural or made by people, and how we get it.',
        hints: [
          'The material is metal. Key is the object.',
          'People manufacture metal, so it is made by people.',
          'It is made in a factory from natural materials in rocks.',
        ],
        success:
          'Mystery solved! Metal is manufactured from natural materials, and it makes a strong key.',
        support:
          'Glass and metal start in nature, but people change them into new materials.',
      },
      { object: 'Metal key' },
      { material: 'key', origin: 'natural', source: 'tree' },
      { material: 'metal', origin: 'manufactured', source: 'factory' },
    ),
  ],
  reviews: [
    describeLevel(
      {
        id: 'tt-describe-review',
        stage: 4,
        name: 'Cotton wool, brick and band',
        story: 'Sort these into hoops: cotton wool, a brick and a hair band.',
        task: 'Do the test named for each object. Choose the word that the test shows.',
        hints: [
          'Cotton wool is soft and fluffy.',
          'A brick is hard.',
          'A hair band stretches.',
        ],
        success: 'Soft, hard and stretchy — all in the right hoops!',
        support: 'Squash, knock, stretch: test each one in your mind.',
      },
      'cotton,brick,hairband',
      { a: 'soft', b: 'hard', c: 'stretchy' },
    ),
    origin(
      {
        id: 'tt-origin-review',
        stage: 4,
        name: 'Where wool comes from',
        story:
          'My jumper keeps me warm. It is made from wool. Where does wool come from?',
        task: 'Name the material, say if it is natural or made by people, and how we get it.',
        hints: [
          'The material is wool.',
          'Wool is a natural material.',
          'Wool comes from sheep.',
        ],
        success: 'Yes! Wool is a natural material from sheep.',
        support: 'People knit the jumper, but the wool itself is natural.',
      },
      { object: 'Woollen jumper' },
      { material: 'chair', origin: 'manufactured', source: 'factory' },
      { material: 'wool', origin: 'natural', source: 'sheep' },
    ),
    test(
      {
        id: 'tt-test-review',
        stage: 4,
        name: 'The stretchy string test',
        story:
          'Which stretches more: an elastic strip or string? Set up the bench fairly.',
        task: 'Choose the two things to test, and how to hang the weights.',
        hints: [
          'Test the elastic strip and the string.',
          'Hang the same weights on both.',
          'Only the material should be different.',
        ],
        success:
          'A fair stretch test! Same weights on both, so we can compare.',
        support: 'Fair means same weights, different material.',
      },
      { kind: 'compare', pair: 'elastic,string' },
      { first: 'card', second: 'ruler', weights: 'moresecond' },
      { first: 'elastic', second: 'string', weights: 'same' },
    ),
  ],
  bonus: describeLevel(
    {
      id: 'tt-bonus',
      stage: 8,
      name: 'The shiny glass bead',
      story:
        'Last finds: a glass bead, tree bark and a cushion. Careful — shiny does not always mean metal!',
      task: 'Do the test named for each object. Choose the word that the test shows.',
      hints: [
        'The glass bead reflects light. It is shiny, but it is not metal.',
        'Bark feels rough, even though it is natural.',
        'A cushion is soft to sit on.',
      ],
      success:
        'Shiny glass, rough bark, soft cushion. Natural is not always soft, and shiny is not always metal!',
      support:
        'Describe what you see and feel, not what you guess the material is.',
    },
    'bead,bark,cushion',
    { a: 'shiny', b: 'rough', c: 'soft' },
  ),
  misconceptions: {
    'property-word':
      'That property word does not match. Think about squashing, bending, stretching, shining, or how the surface feels.',
    'other-test':
      'That word belongs to a different test. An object can have many properties, so choose the word this test shows: press for hard or soft, bend for bendy or stiff, stroke for rough or smooth, light for shiny or dull, and pull for stretchy.',
    'shiny-not-metal':
      'Shiny does not mean metal. Glass can be shiny too, because shiny means it reflects light.',
    'natural-not-soft':
      'Natural materials are not always soft. Stone and bark are natural and hard or rough.',
    'material-not-object':
      'That is the object’s name, not its material. A chair is an object made from a material like wood or plastic.',
    'made-from-natural':
      'Glass and metal are made by people, even though they start from natural materials like sand and rocks.',
    'changed-by-people':
      'It does start in the ground, as rock or sand. But people must change it before it is glass or metal, so choose the answer that includes that step.',
    'natural-material':
      'This material comes from nature, like wood from trees or wool from sheep. It is natural.',
    'where-from':
      'Think about where this material comes from: a tree, a sheep, rocks, or a factory.',
    'manufactured-not-bad':
      'Made by people does not mean fake or bad. Plastic, glass and metal are useful manufactured materials.',
    'fair-test':
      'That test is not fair. Change only the material, and keep weights, height and time the same.',
    'same-water':
      'Each piece needs the same water for a fair test: 10 millilitres each.',
    'wrong-pair':
      'Choose the two materials named in the test, so we compare the right things.',
  },
  badges: {
    finish: 'Trail Tester',
    bounceBack: 'Curious Squirrel Star',
    secure: 'Materials Expert',
  },
  collectible: 'acorn',
  recap: [
    'Materials have properties: hard or soft, bendy or stiff, shiny or dull, rough or smooth, stretchy.',
    'Wood, wool and stone are natural. Plastic, glass and metal are made by people, often from natural materials.',
    'A fair test changes only one thing and keeps everything else the same.',
  ],
  sceneNotes:
    'A forest trail with sorting hoops shows objects and their chosen property words. Origin levels show the object with its material, origin and source cards. Test levels show a bench with two strips and weights, or an absorb test with water drops.',
  controls: (level) => {
    if (level.mode === 'describe') {
      const objects = String(level.goal.objects).split(',');
      return ['a', 'b', 'c'].map((key, i) =>
        choice(
          key,
          `${OBJECT_LABELS[objects[i]] ?? 'Object'}: ${testOf(objects[i]).ask}`,
          PROPERTIES,
        ),
      );
    }
    if (level.mode === 'origin')
      return [
        choice('material', 'Material', MATERIALS),
        choice('origin', 'Origin', ORIGINS),
        choice('source', 'How we get it', SOURCES),
      ];
    if (level.goal.kind === 'absorb')
      return [
        range('water', 'Water on each piece', 0, 20, 5, ' ml'),
        choice('height', 'Dropper height', HEIGHTS),
        choice('time', 'Waiting time', TIMES),
      ];
    return [
      choice('first', 'First to test', STRIPS),
      choice('second', 'Second to test', STRIPS),
      choice('weights', 'Weights', WEIGHTS),
    ];
  },
  evaluate: (level, setup) => {
    if (level.mode === 'describe') {
      const objects = String(level.goal.objects).split(',');
      const keys = ['a', 'b', 'c'];
      for (let i = 0; i < keys.length; i++) {
        if (setup[keys[i]] !== level.solution[keys[i]]) {
          if (setup[keys[i]] === 'dull' && objects[i] === 'bead')
            return no('shiny-not-metal');
          if (
            (objects[i] === 'stone' || objects[i] === 'bark') &&
            setup[keys[i]] === 'soft'
          )
            return no('natural-not-soft');
          const words: readonly string[] = testOf(objects[i]).words;
          return no(
            words.includes(String(setup[keys[i]]))
              ? 'property-word'
              : 'other-test',
          );
        }
      }
      return yes;
    }
    if (level.mode === 'origin') {
      if (['spoon', 'jar', 'key', 'chair'].includes(String(setup.material)))
        return no('material-not-object');
      if (setup.source === 'fake') return no('manufactured-not-bad');
      if (setup.material !== level.solution.material) return no('where-from');
      if (setup.origin !== level.solution.origin)
        return no(
          level.solution.origin === 'manufactured'
            ? 'made-from-natural'
            : 'natural-material',
        );
      if (setup.source !== level.solution.source)
        return no(
          level.solution.source === 'factory' && setup.source === 'rocks'
            ? 'changed-by-people'
            : 'where-from',
        );
      return yes;
    }
    if (level.goal.kind === 'absorb') {
      if (Number(setup.water) !== 10) return no('same-water');
      if (setup.height !== 'same' || setup.time !== 'same')
        return no('fair-test');
      return yes;
    }
    const pair = String(level.goal.pair).split(',');
    const chosen = [String(setup.first), String(setup.second)].sort().join();
    if (chosen !== [...pair].sort().join()) return no('wrong-pair');
    if (setup.weights !== 'same') return no('fair-test');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'describe') {
      const objects = String(level.goal.objects ?? '').split(',');
      return (
        ['a', 'b', 'c']
          .map(
            (key, i) =>
              `The ${mid(OBJECT_LABELS[objects[i]] ?? 'object')} is in the ${mid(PROPERTIES[String(setup[key])] ?? 'property')} hoop`,
          )
          .join('. ') + '.'
      );
    }
    if (level.mode === 'origin')
      return `The ${String(level.goal.object ?? 'object').toLowerCase()} is made from: ${mid(MATERIAL_SHORT[String(setup.material)] ?? 'a material')}. You say it is a ${setup.origin === 'natural' ? 'natural material' : 'material made by people'}. How we get it: ${mid(SOURCE_SHORT[String(setup.source)] ?? 'from somewhere')}.`;
    if (level.goal.kind === 'absorb')
      return `Each piece gets ${setup.water} millilitres of water. Dropper height: ${mid(FAIR_SHORT[String(setup.height)] ?? 'same')}. Waiting time: ${mid(FAIR_SHORT[String(setup.time)] ?? 'same')}.`;
    return `On the bench: ${mid(STRIP_LABELS[String(setup.first)] ?? 'one strip')} and ${mid(STRIP_LABELS[String(setup.second)] ?? 'another strip')}. Weights: ${mid(FAIR_SHORT[String(setup.weights)] ?? 'weights')}.`;
  },
};
