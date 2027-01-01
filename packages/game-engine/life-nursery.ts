import {
  controlsFor,
  firstDifference,
  items,
  levelsFor,
  pickOptions,
} from './level';
import { choice, no, type GameDefinition } from './types';

export const STAGES: Readonly<Record<string, string>> = {
  egg: 'Egg',
  larva: 'Larva (caterpillar)',
  grub: 'Larva (grub)',
  pupa: 'Pupa',
  nymph: 'Nymph',
  adult: 'Adult',
  spawn: 'Frogspawn',
  tadpole: 'Tadpole',
  froglet: 'Froglet',
  baby: 'Infancy',
  child: 'Childhood',
  teen: 'Adolescence',
  grown: 'Adulthood',
};
export const YOUNG: Readonly<Record<string, string>> = {
  tadpole: 'tadpole',
  lamb: 'lamb',
  chick: 'chick',
};
const PLACES: Readonly<Record<string, string>> = {
  pond: 'In pond water',
  field: 'In a field with its mother',
  nest: 'In a warm nest',
};
const BREATHING: Readonly<Record<string, string>> = {
  gills: 'Gills',
  lungs: 'Lungs',
};
const FEEDING: Readonly<Record<string, string>> = {
  milk: 'Mother’s milk',
  weed: 'Tiny pond plants',
  insects: 'Insects brought by its parents',
};
const MEALS: Readonly<Record<string, string>> = {
  protein: 'Beans, for protein',
  carbohydrate: 'Pasta, for carbohydrate',
  fibre: 'Vegetables, for vitamins and fibre',
};
const NEEDS: Readonly<Record<string, string>> = {
  repair: 'Growing and repairing the body',
  energy: 'Energy to run about',
  gut: 'Staying healthy and digesting food well',
};

const cycle = levelsFor('cycles', 'cycle');
const compare = levelsFor('cycles', 'compare');
const care = levelsFor('young', 'care');
const human = levelsFor('humans', 'cycle');
const meal = levelsFor('humans', 'meal');

export const lifeNursery: GameDefinition = {
  id: 'life-nursery',
  title: 'The Life Cycle Nursery',
  genre: 'Nurture simulation and puzzle',
  setting:
    'A nature nursery with a butterfly house, a pond, a field and a nest box.',
  role: 'Nursery helper',
  guide: {
    name: 'Morph',
    description: 'a wise old newt who remembers being tiny',
  },
  intro: [
    'Welcome! I’m Morph the newt. I looked very different when I was young.',
    'This nursery helps young animals grow. Some change a little, and some change completely.',
    'Set up each life cycle, care for the newcomers and find out how people grow too.',
  ],
  mission: 'Help every young animal in the nursery grow up.',
  testLabel: 'Watch them grow',
  skills: [
    {
      id: 'cycles',
      label: 'Order life cycles',
      objective:
        'Compare the life cycles of amphibians and insects, with complete and incomplete metamorphosis.',
      mechanic:
        'Put stages on the growing track, then watch the animal change.',
      evidence: 'Every stage is in place, with a pupa only where one belongs.',
    },
    {
      id: 'young',
      label: 'Care for young animals',
      objective: 'Compare the young of mammals, birds and amphibians.',
      mechanic: 'Choose a home, a way of breathing and food for a newborn.',
      evidence: 'All three choices suit the animal.',
    },
    {
      id: 'humans',
      label: 'Understand human growth',
      objective:
        'Describe stages of human growth and links to healthy living and nutrition.',
      mechanic:
        'Order the stages of life, and match foods to what the body needs.',
      evidence: 'Matches stages and foods to the way people grow.',
    },
  ],
  levels: [
    cycle(
      {
        id: 'ln-tutorial',
        stage: 2,
        name: 'The butterfly house',
        story:
          'A butterfly changes completely as it grows. This is called complete metamorphosis.',
        task: 'Put the butterfly’s four stages in order.',
        hints: [
          'The mother lays something tiny on a leaf.',
          'A hungry caterpillar hatches from the egg.',
          'The caterpillar becomes a pupa before it has wings.',
        ],
        success: 'It’s flying! Egg, larva, pupa, adult.',
        support:
          'Think of the pupa as a changing room. It goes in one way and comes out another.',
      },
      { animal: 'butterfly', stages: 'adult,egg,larva,pupa' },
      { s1: 'adult', s2: 'larva', s3: 'larva', s4: 'egg' },
      { s1: 'egg', s2: 'larva', s3: 'pupa', s4: 'adult' },
    ),
    care(
      {
        id: 'ln-guided',
        stage: 3,
        name: 'The wriggly newcomer',
        story: 'A tadpole has just hatched. It isn’t like a grown-up frog yet!',
        task: 'Choose where the tadpole lives, how it breathes and what it eats.',
        hints: [
          'It has a tail for swimming.',
          'Fish and tadpoles breathe under water in a similar way.',
          'It nibbles tiny plants in the pond.',
        ],
        success:
          'Happy tadpole! It breathes with gills now. Later, it will grow legs and lungs.',
        support:
          'Imagine you lived under water all day. How would you get oxygen? What would be there to eat?',
      },
      { young: 'tadpole' },
      { place: 'field', breathing: 'lungs', feeding: 'milk' },
      { place: 'pond', breathing: 'gills', feeding: 'weed' },
    ),
    cycle(
      {
        id: 'ln-cycle-2',
        stage: 4,
        name: 'The dragonfly pool',
        story:
          'A dragonfly grows up in a different way. One of these stages does not belong to it.',
        task: 'Put the dragonfly’s three stages in order.',
        hints: [
          'It starts as an egg too.',
          'A dragonfly has only three stages, so something is left out.',
          'A dragonfly has a nymph, not a pupa.',
        ],
        success:
          'Zoom! Egg, nymph, adult. With no pupa, it’s incomplete metamorphosis.',
        support:
          'A nymph grows bit by bit, like you outgrowing your shoes. It needs no changing room.',
      },
      { animal: 'dragonfly', stages: 'pupa,adult,nymph,egg' },
      { s1: 'pupa', s2: 'pupa', s3: 'nymph' },
      { s1: 'egg', s2: 'nymph', s3: 'adult' },
    ),
    care(
      {
        id: 'ln-care-2',
        stage: 4,
        name: 'The wobbly lamb',
        story:
          'Baa! A lamb was born this morning. It already looks like a small sheep.',
        task: 'Choose where the lamb lives, how it breathes and what it drinks or eats.',
        hints: [
          'A sheep is a mammal.',
          'Mammals breathe air from the moment they are born.',
          'What do all young mammals feed on first?',
        ],
        success:
          'It’s feeding! Mammals usually give birth to live young and feed them on milk.',
        support:
          'Lambs, kittens and human babies are all mammals. What do they have in common?',
      },
      { young: 'lamb' },
      { place: 'nest', breathing: 'gills', feeding: 'insects' },
      { place: 'field', breathing: 'lungs', feeding: 'milk' },
    ),
    human(
      {
        id: 'ln-human-1',
        stage: 4,
        name: 'The family album',
        story: 'People grow too! These photos have fallen out of an album.',
        task: 'Put four stages of human life in order, starting with the youngest.',
        hints: [
          'Babies grow very quickly in the first stage.',
          'You are probably in the second stage now.',
          'Adolescence is the time between childhood and adulthood.',
        ],
        success:
          'The album is complete: infancy, childhood, adolescence, adulthood.',
        support:
          'Think of people you know: a baby, a pupil at your school, a teenager and a grown-up.',
      },
      { animal: 'human', stages: 'teen,grown,baby,child' },
      { s1: 'grown', s2: 'teen', s3: 'baby', s4: 'child' },
      { s1: 'baby', s2: 'child', s3: 'teen', s4: 'grown' },
    ),
    care(
      {
        id: 'ln-care-3',
        stage: 5,
        name: 'The hungry chick',
        story:
          'Cheep! A blue tit chick has hatched. It has no feathers and can’t fly yet.',
        task: 'Choose where the chick lives, how it breathes and what it eats.',
        hints: [
          'It hatched from an egg with a shell, on dry land.',
          'Birds do not make milk.',
          'Its parents fly back and forth with food in their beaks.',
        ],
        success:
          'Cheep, cheep! It’s warm and well fed, and it breathes with lungs like you.',
        support:
          'Compare it with the lamb. Which things are the same? Which are different?',
      },
      { young: 'chick' },
      { place: 'pond', breathing: 'gills', feeding: 'milk' },
      { place: 'nest', breathing: 'lungs', feeding: 'insects' },
    ),
    meal(
      {
        id: 'ln-meal',
        stage: 6,
        name: 'Food for growing',
        story:
          'Growing takes a lot of work. Different foods help the body in different ways.',
        task: 'Match a food to each thing the body needs.',
        hints: [
          'Beans have plenty of protein.',
          'Runners often eat pasta before a race.',
          'Protein helps the body to grow and repair itself.',
        ],
        success: 'A balanced plate! Each kind of food helps in its own way.',
        support:
          'Think of building a house. You need bricks, fuel for the builders and someone to keep it tidy.',
      },
      {},
      { repair: 'fibre', energy: 'protein', gut: 'carbohydrate' },
      { repair: 'protein', energy: 'carbohydrate', gut: 'fibre' },
    ),
    compare(
      {
        id: 'ln-final',
        stage: 7,
        name: 'Beetle or locust?',
        story:
          'Two last eggs, and I’ve mixed up the labels! One is a beetle and one is a locust.',
        task: 'Beetles change completely, but locusts grow bit by bit. Choose a middle for each life cycle, and the clue that tells them apart.',
        hints: [
          'Complete metamorphosis has four stages, so there are two in the middle.',
          'A nymph looks like a small adult without wings.',
          'Only one of these two life cycles has a pupa.',
        ],
        success:
          'Everyone in the nursery has grown up. You really know your life cycles!',
        support:
          'Remember the butterfly and the dragonfly. Which one is each insect most like?',
      },
      {},
      { beetle: 'nymph', locust: 'larva-pupa', clue: 'egg' },
      { beetle: 'larva-pupa', locust: 'nymph', clue: 'pupa' },
    ),
  ],
  reviews: [
    cycle(
      {
        id: 'ln-cycles-review',
        stage: 4,
        name: 'The ladybird leaf',
        story: 'A ladybird is a kind of beetle. Let’s set up its track.',
        task: 'Put the ladybird’s four stages in order.',
        hints: [
          'It changes completely, like a butterfly.',
          'A small grub hatches from the egg.',
          'The pupa comes just before the adult.',
        ],
        success: 'There it goes! Egg, larva, pupa, adult.',
        support:
          'Use the butterfly to help you. The stages follow the same pattern.',
      },
      { animal: 'ladybird', stages: 'pupa,grub,adult,egg' },
      { s1: 'pupa', s2: 'adult', s3: 'egg', s4: 'grub' },
      { s1: 'egg', s2: 'grub', s3: 'pupa', s4: 'adult' },
    ),
    care(
      {
        id: 'ln-young-review',
        stage: 4,
        name: 'Another tadpole',
        story: 'One more tadpole has arrived. Can you settle it in?',
        task: 'Choose where this tadpole lives, how it breathes and what it eats.',
        hints: [
          'It cannot live on land yet.',
          'It breathes under water.',
          'It is not a mammal, so it does not drink milk.',
        ],
        success: 'All settled. Young amphibians start their lives in water.',
        support:
          'Think of the tadpole and its pond as a pair. Everything it needs is in there.',
      },
      { young: 'tadpole' },
      { place: 'nest', breathing: 'lungs', feeding: 'insects' },
      { place: 'pond', breathing: 'gills', feeding: 'weed' },
    ),
    meal(
      {
        id: 'ln-humans-review',
        stage: 4,
        name: 'Lunch for the team',
        story: 'The nursery helpers need lunch. Let’s match the foods again.',
        task: 'Match a food to each thing the body needs.',
        hints: [
          'Which food gives plenty of energy?',
          'Which food has plenty of protein?',
          'Vegetables help the body to digest food well.',
        ],
        success: 'Good match. A mix of foods keeps a growing body healthy.',
        support: 'Say it as a sentence: “I eat… to help my body with…”.',
      },
      {},
      { repair: 'carbohydrate', energy: 'fibre', gut: 'protein' },
      { repair: 'protein', energy: 'carbohydrate', gut: 'fibre' },
    ),
  ],
  bonus: cycle(
    {
      id: 'ln-bonus',
      stage: 8,
      name: 'Frog on a log',
      story:
        'A bonus from my own family tree. Well, almost! Frogs are amphibians, like me.',
      task: 'Put the frog’s four stages in order.',
      hints: [
        'Frogs lay soft, jelly-like eggs in water.',
        'A tadpole grows legs before it leaves the water.',
        'A froglet looks like a tiny frog, often with a bit of tail.',
      ],
      success: 'Ribbit! Frogspawn, tadpole, froglet, adult.',
      support:
        'Follow the tail. First there is none, then a long one, then a short one, then none again.',
    },
    { animal: 'frog', stages: 'froglet,adult,spawn,tadpole' },
    { s1: 'froglet', s2: 'spawn', s3: 'adult', s4: 'tadpole' },
    { s1: 'spawn', s2: 'tadpole', s3: 'froglet', s4: 'adult' },
  ),
  misconceptions: {
    start:
      'This track starts in the wrong place. Which stage is the very youngest?',
    'no-pupa':
      'A dragonfly never becomes a pupa. Its nymph grows bit by bit until it is an adult.',
    order:
      'The start is right, but a later stage is out of place. What must happen before the next change?',
    place:
      'That home does not suit this animal. Think about where its parents would have it.',
    breathing:
      'It cannot breathe like that. Does it get oxygen from water or from the air?',
    feeding:
      'It cannot eat that yet. Is this animal a mammal, a bird or an amphibian?',
    complete:
      'Beetles change completely, so there must be a stage where the body is rebuilt.',
    incomplete:
      'A locust grows bit by bit. Its young already look like small adults without wings.',
    'weak-clue':
      'Both insects have that stage, so it cannot tell them apart. Which stage belongs to only one of them?',
    food: 'That food is good for you, but it is not the best match for this need. Which food builds, and which gives energy?',
  },
  badges: {
    finish: 'Nursery Hero',
    bounceBack: 'Grow-again Badge',
    secure: 'Life Cycle Expert',
  },
  collectible: 'little leaf',
  recap: [
    'Butterflies and beetles have four stages: egg, larva, pupa and adult.',
    'Dragonflies and locusts have three stages: egg, nymph and adult. They have no pupa.',
    'People grow through infancy, childhood, adolescence and adulthood, and need a balanced diet.',
  ],
  sceneNotes:
    'Stages stand on a growing track joined by arrows. Young animals are shown in the home that has been chosen. Plates show the food for each need.',
  controls: (level) => {
    if (level.mode === 'cycle')
      return ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4']
        .slice(0, Object.keys(level.start).length)
        .map((label, i) =>
          choice(
            `s${i + 1}`,
            label,
            pickOptions(STAGES, items(level.goal.stages)),
          ),
        );
    const middle = { 'larva-pupa': 'Larva, then pupa', nymph: 'Nymph' };
    return controlsFor(level, {
      place: choice('place', 'Home', PLACES),
      breathing: choice('breathing', 'Breathes with', BREATHING),
      feeding: choice('feeding', 'Food', FEEDING),
      repair: choice('repair', NEEDS.repair, MEALS),
      energy: choice('energy', NEEDS.energy, MEALS),
      gut: choice('gut', NEEDS.gut, MEALS),
      beetle: choice('beetle', 'Beetle, between egg and adult', middle),
      locust: choice('locust', 'Locust, between egg and adult', middle),
      clue: choice('clue', 'Clue that tells them apart', {
        egg: 'It has an egg',
        adult: 'It has an adult',
        pupa: 'It has a pupa',
      }),
    });
  },
  evaluate: (level, setup) => {
    if (level.mode === 'cycle') {
      if (setup.s1 !== level.solution.s1) return no('start');
      if (
        level.goal.animal === 'dragonfly' &&
        Object.values(setup).includes('pupa')
      )
        return no('no-pupa');
      return firstDifference(setup, level.solution, 'order');
    }
    if (level.mode === 'meal')
      return firstDifference(setup, level.solution, 'food');
    return firstDifference(
      setup,
      level.solution,
      level.mode === 'care'
        ? { place: 'place', breathing: 'breathing', feeding: 'feeding' }
        : { beetle: 'complete', locust: 'incomplete', clue: 'weak-clue' },
    );
  },
  describe: (level, setup) => {
    if (level.mode === 'cycle')
      return `The ${level.goal.animal} track: ${Object.values(setup)
        .map((stage) => STAGES[stage].toLowerCase())
        .join(' → ')}.`;
    if (level.mode === 'care')
      return `A young ${YOUNG[level.goal.young]}. Home: ${PLACES[setup.place].toLowerCase()}. Breathes with ${BREATHING[setup.breathing].toLowerCase()}. Food: ${FEEDING[setup.feeding].toLowerCase()}.`;
    if (level.mode === 'meal')
      return `Your plates: ${Object.entries(setup)
        .map(
          ([need, food]) =>
            `${NEEDS[need].toLowerCase()}, ${MEALS[food].toLowerCase()}`,
        )
        .join('; ')}.`;
    const middle = (value: unknown) =>
      value === 'nymph' ? 'nymph' : 'larva → pupa';
    return `Beetle: egg → ${middle(setup.beetle)} → adult. Locust: egg → ${middle(setup.locust)} → adult.`;
  },
};
