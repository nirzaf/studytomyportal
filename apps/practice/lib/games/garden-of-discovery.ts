import { mid } from './words';
import { controlsFor, levelsFor } from './level';
import { choice, no, range, yes, type GameDefinition } from './types';

/** Grade 1 Science, Unit 4: plants. */

interface Key {
  readonly first: string;
  readonly yes: {
    readonly ask: string;
    readonly yes: string;
    readonly no: string;
  };
  readonly no: {
    readonly ask: string;
    readonly yes: string;
    readonly no: string;
  };
}
/** The two leaf keys from the book, redrawn as data. */
export const KEYS: Readonly<Record<string, Key>> = {
  edges: {
    first: 'Are the edges prickly?',
    yes: { ask: 'Is it dark green and shiny?', yes: 'holly', no: 'nettle' },
    no: { ask: 'Is it yellow and green?', yes: 'croton', no: 'olive' },
  },
  pink: {
    first: 'Are some parts pink?',
    yes: {
      ask: 'Is it bright green round the edge?',
      yes: 'coleus',
      no: 'caladium',
    },
    no: { ask: 'Are there holes in the leaf?', yes: 'monstera', no: 'banana' },
  },
};
export const LEAF_NAMES: Readonly<Record<string, string>> = {
  holly: 'Holly',
  nettle: 'Nettle',
  croton: 'Croton',
  olive: 'Olive',
  coleus: 'Coleus',
  caladium: 'Caladium',
  monstera: 'Monstera',
  banana: 'Banana',
};
/** The answers that lead to a leaf in its key. */
export function pathTo(keyId: string, leaf: string): [string, string] {
  const key = KEYS[keyId];
  for (const first of ['yes', 'no'] as const)
    for (const second of ['yes', 'no'] as const)
      if (key[first][second] === leaf) return [first, second];
  return ['yes', 'yes'];
}
export const keyResult = (keyId: string, a1: string, a2: string) =>
  KEYS[keyId][a1 === 'yes' ? 'yes' : 'no'][a2 === 'yes' ? 'yes' : 'no'];

/** Survey results from the workbook: flowers of each colour. */
export const SURVEY: Readonly<Record<string, number>> = {
  blue: 2,
  orange: 9,
  pink: 6,
  white: 5,
  red: 4,
};
export const SURVEY_COLOURS: Readonly<Record<string, string>> = {
  blue: '#3a7bd5',
  orange: '#f28c28',
  pink: '#f48fb1',
  white: '#f4f1ea',
  red: '#d62828',
};

const ROOT_JOBS: Readonly<Record<string, string>> = {
  hold: 'Hold the plant in the ground',
  water: 'Take in water',
  food: 'Catch light',
  flowers: 'Make flowers',
};

const parts = levelsFor('parts', 'parts');
const roots = levelsFor('parts', 'roots');
const tree = levelsFor('parts', 'tree');
const key = levelsFor('leaves', 'key');
const petals = levelsFor('leaves', 'petals');
const survey = levelsFor('leaves', 'survey');
const seeds = levelsFor('growing', 'seeds');
const needs = levelsFor('growing', 'needs');
const fair = levelsFor('growing', 'fair');
const market = levelsFor('growing', 'market');

export const gardenOfDiscovery: GameDefinition = {
  id: 'garden-of-discovery',
  title: 'The Garden of Discovery',
  genre: 'Calm garden exploration and building',
  setting:
    'A community garden that is getting ready to open for visitors. Its field notebook has empty pages.',
  role: 'Garden scientist',
  guide: {
    name: 'Pip',
    description: 'a little seed-shaped robot, who works with Sam the gardener',
  },
  intro: [
    'Hello, garden scientist! I’m Pip.',
    'Some plants are tiny and some are enormous. Let’s look closely and try things out.',
    'Then we can make a garden guide and open the garden!',
  ],
  mission: 'Find out how plants live, grow seeds and open the garden.',
  testLabel: 'Check it',
  skills: [
    {
      id: 'parts',
      label: 'Plant parts',
      objective:
        'Name roots, stem, leaves and trunk, and say what each part does.',
      mechanic:
        'Build a plant, test its roots in the wind and measure a tree trunk.',
      evidence: 'Puts each part in the right place and says its job.',
    },
    {
      id: 'leaves',
      label: 'Leaves and flowers',
      objective:
        'Follow a leaf key, count and compare petals, and read a flower chart.',
      mechanic:
        'Answer the key’s questions, count petals and draw a missing bar.',
      evidence: 'Follows the clues to the right leaf and counts carefully.',
    },
    {
      id: 'growing',
      label: 'Growing plants',
      objective:
        'Explain what seeds and plants need to grow, and plan a fair test.',
      mechanic: 'Plant seeds, help a wilting plant and set up two seed dishes.',
      evidence:
        'Gives a plant water and light, and changes only one thing in a test.',
    },
  ],
  levels: [
    parts(
      {
        id: 'gd-parts',
        stage: 2,
        name: 'Plant Clinic',
        story:
          'Sam has a plant in pieces. Every part has a job. Let’s build it.',
        task: 'Put the roots in the right place, and choose the jobs of the leaves and the stem.',
        hints: [
          'This plant’s roots grow down into the soil.',
          'Leaves catch the light. The stem holds the plant up.',
          'Roots under the soil. Leaves catch light to make food. The stem holds the plant up.',
        ],
        success:
          'Your plant stands up! The roots are in the soil, the stem holds it up and the leaves catch light to make food.',
        support:
          'Think of a tree. What do you see under the ground, in the middle and at the top?',
      },
      { plant: 'flower' },
      { roots: 'top', leaves: 'water', stem: 'food' },
      { roots: 'under', leaves: 'light', stem: 'hold' },
    ),
    key(
      {
        id: 'gd-key',
        stage: 3,
        name: 'Leaf Detectives',
        story:
          'Here is leaf A. It is yellow and green with smooth edges. Let’s follow the clues, not guess the name.',
        task: 'Answer the two questions in the key, then choose the leaf’s name.',
        hints: [
          'Feel the edges with your eyes: are they smooth or prickly?',
          'The edges are smooth, so take the No path. Then look at the colours.',
          'No, then Yes. It is a croton.',
        ],
        success:
          'You followed the clues! Smooth edges, yellow and green: it is a croton.',
        support:
          'Answer one question at a time, and point to the path you take.',
      },
      { key: 'edges', leaf: 'croton' },
      { a1: 'yes', a2: 'no', name: 'nettle' },
      { a1: 'no', a2: 'yes', name: 'croton' },
    ),
    roots(
      {
        id: 'gd-roots',
        stage: 4,
        name: 'Roots at Work',
        story:
          'A windy day! Our plant stays steady, and it is drinking from the wet soil.',
        task: 'Choose two different jobs that roots do.',
        hints: [
          'Why does the plant not blow away?',
          'Where does the water go into the plant?',
          'Roots hold the plant in the ground and take in water.',
        ],
        success: 'Yes! Roots keep the plant steady and take in water.',
        support: 'Pull gently on a weed. Why is it hard to pull out?',
      },
      { weather: 'windy' },
      { job1: 'flowers', job2: 'flowers' },
      { job1: 'hold', job2: 'water' },
    ),
    petals(
      {
        id: 'gd-petals',
        stage: 4,
        name: 'Petal Meadow',
        story:
          'The cherry tree is in flower. Let’s count the petals on one flower.',
        task: 'Count the petals, then choose the flower that looks most like it.',
        hints: [
          'Touch each petal once as you count.',
          'Look at the number and shape of the petals, not only the colour.',
          'It has 5 petals. The yellow flower with 5 petals is most like it.',
        ],
        success:
          'Five petals! The yellow flower also has five round petals, so it is the most similar.',
        support: 'Count on your fingers: one finger for each petal.',
      },
      { petals: 5 },
      { count: 3, similar: 'daisy' },
      { count: 5, similar: 'five' },
    ),
    seeds(
      {
        id: 'gd-seeds',
        stage: 4,
        name: 'Seed Nursery',
        story:
          'We cut open an apple. Inside are small brown seeds. A seed can grow into a new plant.',
        task: 'Choose the seed, what a seed needs to start growing, and which part grows first.',
        hints: [
          'The seeds are the small brown parts in the middle.',
          'Seeds in a dry packet do not start growing.',
          'The seed needs water and warmth, and the root grows first.',
        ],
        success:
          'Your seed is growing! With water and warmth, the root grows first, then the shoot and leaves.',
        support: 'What happens to dry beans after they soak in water?',
      },
      { fruit: 'apple' },
      { part: 'flesh', start: 'nothing', first: 'flower' },
      { part: 'seed', start: 'water', first: 'root' },
    ),
    tree(
      {
        id: 'gd-tree',
        stage: 5,
        name: 'Tree Trail',
        story:
          'A log has fallen on the trail. Let’s find out how wide the trunk was.',
        task: 'Choose a tool, then read how many centimetres wide the trunk is.',
        hints: [
          'Use a tool that measures length.',
          'Start at 0 on one side and read the number at the other side.',
          'Use the tape measure. It reads 28 cm.',
        ],
        success:
          'The trunk is 28 cm wide. A tree’s trunk grows wider as it gets older.',
        support: 'Put your finger on 0 and slide it across the log to the end.',
      },
      { width: 28 },
      { tool: 'scales', width: 20 },
      { tool: 'tape', width: 28 },
    ),
    survey(
      {
        id: 'gd-survey',
        stage: 6,
        name: 'Garden Survey',
        story:
          'We counted flowers: 2 blue, 9 orange, 5 white and 4 red. We also counted 6 pink flowers, but the pink bar is missing.',
        task: 'Draw the pink bar, then find how many flowers there are altogether.',
        hints: [
          'The pink bar should go up to 6.',
          'Add all the colours: 2, 9, 6, 5 and 4.',
          'Pink is 6. Altogether there are 26 flowers.',
        ],
        success: 'The chart is finished. 2 + 9 + 6 + 5 + 4 = 26 flowers.',
        support:
          'Count the bars in order, adding as you go: 2, 11, 17, 22, 26.',
      },
      { missing: 'pink' },
      { pink: 0, total: 20 },
      { pink: 6, total: 26 },
    ),
    fair(
      {
        id: 'gd-fair',
        stage: 7,
        name: 'Seed Detectives',
        story:
          'Do seeds need water to start growing? We have two dishes of seeds. Let’s make it a fair test.',
        task: 'Choose what to change, what to keep the same, and what to look for.',
        hints: [
          'Our question is about water.',
          'Everything else must be the same in both dishes.',
          'Change only the water. Use the same seeds and dishes. Count the seeds that sprout.',
        ],
        success:
          'A fair test! Only the water is different, so we will know if water helps seeds grow.',
        support:
          'If two things are different, how can we tell which one helped?',
      },
      { question: 'water' },
      { change: 'both', same: 'different', look: 'colour' },
      { change: 'water', same: 'same', look: 'sprout' },
    ),
  ],
  reviews: [
    parts(
      {
        id: 'gd-parts-review',
        stage: 4,
        name: 'Rose Clinic',
        story: 'Sam has a rose in pieces now. It has prickles on its stem.',
        task: 'Put the roots in the right place, and choose the jobs of the leaves and the stem.',
        hints: [
          'This rose has its roots in the soil.',
          'Leaves are where the plant catches light.',
          'Roots under the soil. Leaves catch light. The stem holds it up.',
        ],
        success:
          'The rose stands tall. Its prickles help to stop animals eating it.',
        support: 'Start at the bottom: what goes in the soil?',
      },
      { plant: 'rose' },
      { roots: 'leaves', leaves: 'hold', stem: 'water' },
      { roots: 'under', leaves: 'light', stem: 'hold' },
    ),
    key(
      {
        id: 'gd-leaves-review',
        stage: 4,
        name: 'The Pink Leaf Key',
        story: 'A new key! This leaf has no pink on it, and it has big holes.',
        task: 'Answer the two questions in the key, then choose the leaf’s name.',
        hints: [
          'Is there any pink? No.',
          'Now look for holes in the leaf.',
          'No, then Yes. It is a monstera.',
        ],
        success: 'No pink and holes in the leaf: it is a monstera.',
        support: 'Follow the arrows one question at a time.',
      },
      { key: 'pink', leaf: 'monstera' },
      { a1: 'yes', a2: 'no', name: 'banana' },
      { a1: 'no', a2: 'yes', name: 'monstera' },
    ),
    needs(
      {
        id: 'gd-growing-review',
        stage: 4,
        name: 'Healthy Greenhouse',
        story:
          'This plant is drooping. Its soil is dry. Another plant is leaning towards the window.',
        task: 'Choose what the drooping plant needs and which way the other shoot grows.',
        hints: [
          'Feel the soil. Is it wet or dry?',
          'Look for the light that reaches the shoot.',
          'It needs water. The shoot grows towards the window.',
        ],
        success:
          'Watered! Plants need water, air and light. The shoot grows towards the light.',
        support: 'What do you do when a plant’s soil is dry?',
      },
      { plant: 'drooping' },
      { missing: 'light', grows: 'away' },
      { missing: 'water', grows: 'light' },
    ),
  ],
  bonus: market(
    {
      id: 'gd-bonus',
      stage: 8,
      name: 'Farm-to-Table Market',
      story: 'Farmers grow plants for food. Let’s take the crops to market.',
      task: 'Choose what is made from wheat and from olives, and which part of a carrot we eat.',
      hints: [
        'Bread is made from flour.',
        'Olives are squeezed to make oil.',
        'Wheat makes flour, olives make oil, and we eat the carrot’s root.',
      ],
      success:
        'Market open! Wheat gives flour, olives give oil, and a carrot is a root.',
      support: 'Think of the food on your table. Where did it grow?',
    },
    { stall: 'market' },
    { wheat: 'oil', olives: 'flour', carrot: 'leaf' },
    { wheat: 'flour', olives: 'oil', carrot: 'root' },
  ),
  misconceptions: {
    'roots-place': 'This plant takes in water through its roots in the soil.',
    'leaf-job': 'Leaves catch light so the plant can make its food.',
    'stem-job': 'The stem holds the plant up, like a strong pole.',
    'first-clue': 'Look at the leaf again for the first question.',
    'second-clue': 'Good first answer. Now look again for the second question.',
    'guess-name':
      'Follow your answers along the key to find the name. Do not guess.',
    'same-job': 'Choose two different jobs.',
    'not-root-job':
      'Roots do not do that job. Why does the plant stay steady, and how does it drink?',
    'count-again': 'Count each petal once. Touch them one by one.',
    'colour-only':
      'Compare the number and shape of the petals, not just the colour.',
    'not-seed': 'The seed is the small, hard part in the middle of the fruit.',
    'seed-needs':
      'Seeds need water and warmth to start growing. Dry seeds wait.',
    'first-part': 'A root grows out of the seed first, to find water.',
    'wrong-tool': 'That tool does not measure length. Use the tape measure.',
    misread: 'Read the number at the other edge of the log, starting from 0.',
    'bar-height':
      'The pink bar should be as tall as the number of pink flowers we counted.',
    total: 'Add all five colours again, one at a time.',
    'two-changed':
      'Change only one thing: the water. Keep everything else the same.',
    'not-fair': 'Use the same seeds and the same dishes, so the test is fair.',
    'look-for': 'Look for the seeds that start to grow, and count them.',
    'wrong-need': 'Look at the soil. It is dry, so the plant needs water.',
    'light-way': 'The shoot grows towards the light from the window.',
    'food-source': 'Think again about which food comes from each crop.',
    'carrot-part':
      'The orange part of a carrot grows under the ground. It is a root.',
  },
  badges: {
    finish: 'Garden Opener',
    bounceBack: 'Patient Gardener',
    secure: 'Garden Scientist',
  },
  collectible: 'seed',
  recap: [
    'Roots hold a plant in the ground and take in water. The stem holds it up. Leaves catch light.',
    'A key helps us name a leaf by looking at clues like edges and colour.',
    'These seeds need water, air and a suitable temperature to sprout. Green plants also need light to make food.',
  ],
  sceneNotes:
    'Pictures are original drawings of a garden. Plants, leaves and flowers are drawn with clear features to look at, and every task can be done with buttons.',
  controls: (level) => {
    const { mode, goal } = level;
    if (mode === 'parts')
      return controlsFor(level, {
        roots: choice('roots', 'Roots go', {
          under: 'Under the soil',
          top: 'On top of the soil',
          leaves: 'Among the leaves',
        }),
        leaves: choice('leaves', 'Leaves', {
          light: 'Catch light to make food',
          water: 'Drink from the soil',
          hold: 'Hold the plant up',
        }),
        stem: choice('stem', 'The stem', {
          hold: 'Holds the plant up',
          food: 'Is the plant’s food',
          water: 'Grows under the soil',
        }),
      });
    if (mode === 'key') {
      const k = KEYS[String(goal.key)];
      const names = [k.yes.yes, k.yes.no, k.no.yes, k.no.no];
      return controlsFor(level, {
        a1: choice('a1', k.first, { yes: 'Yes', no: 'No' }),
        a2: choice('a2', 'Second question', { yes: 'Yes', no: 'No' }),
        name: choice(
          'name',
          'The leaf is',
          Object.fromEntries(names.map((n) => [n, LEAF_NAMES[n]])),
        ),
      });
    }
    if (mode === 'roots')
      return controlsFor(level, {
        job1: choice('job1', 'First job', ROOT_JOBS),
        job2: choice('job2', 'Second job', ROOT_JOBS),
      });
    if (mode === 'petals')
      return controlsFor(level, {
        count: range('count', 'Petals', 1, 10, 1),
        similar: choice('similar', 'Most like it', {
          daisy: 'White daisy, many petals',
          daffodil: 'Daffodil, 6 parts',
          five: 'Yellow flower, 5 petals',
        }),
      });
    if (mode === 'seeds')
      return controlsFor(level, {
        part: choice('part', 'The seed is', {
          seed: 'The small brown part',
          flesh: 'The juicy part',
          skin: 'The red skin',
        }),
        start: choice('start', 'To start growing it needs', {
          water: 'Water and warmth',
          nothing: 'Nothing at all',
          dark: 'Only darkness',
        }),
        first: choice('first', 'Grows first', {
          root: 'A root',
          flower: 'A flower',
          fruit: 'A fruit',
        }),
      });
    if (mode === 'tree')
      return controlsFor(level, {
        tool: choice('tool', 'Tool', {
          tape: 'Tape measure',
          scales: 'Scales',
          thermometer: 'Thermometer',
        }),
        width: range('width', 'Width of the trunk', 20, 36, 1, ' cm'),
      });
    if (mode === 'survey')
      return controlsFor(level, {
        pink: range('pink', 'Pink bar', 0, 10, 1),
        total: range('total', 'Flowers altogether', 20, 30, 1),
      });
    if (mode === 'fair')
      return controlsFor(level, {
        change: choice('change', 'Change', {
          water: 'Only the water',
          both: 'The water and the seeds',
          nothing: 'Nothing',
        }),
        same: choice('same', 'Keep', {
          same: 'The same seeds and dishes',
          different: 'Different seeds and dishes',
        }),
        look: choice('look', 'Look for', {
          sprout: 'Seeds that sprout',
          colour: 'The colour of the dish',
          smell: 'A smell',
        }),
      });
    if (mode === 'needs')
      return controlsFor(level, {
        missing: choice('missing', 'The drooping plant needs', {
          water: 'Water',
          light: 'More light',
          air: 'More air',
        }),
        grows: choice('grows', 'The shoot grows', {
          light: 'Towards the light',
          away: 'Away from the light',
          down: 'Straight down',
        }),
      });
    return controlsFor(level, {
      wheat: choice('wheat', 'Wheat makes', {
        flour: 'Flour',
        oil: 'Oil',
        juice: 'Juice',
      }),
      olives: choice('olives', 'Olives make', {
        oil: 'Oil',
        flour: 'Flour',
        juice: 'Juice',
      }),
      carrot: choice('carrot', 'We eat a carrot’s', {
        root: 'Root',
        leaf: 'Leaf',
        flower: 'Flower',
      }),
    });
  },
  evaluate: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'parts') {
      if (setup.roots !== 'under') return no('roots-place');
      if (setup.leaves !== 'light') return no('leaf-job');
      if (setup.stem !== 'hold') return no('stem-job');
      return yes;
    }
    if (mode === 'key') {
      const [a1, a2] = pathTo(String(goal.key), String(goal.leaf));
      if (setup.a1 !== a1) return no('first-clue');
      if (setup.a2 !== a2) return no('second-clue');
      if (setup.name !== goal.leaf) return no('guess-name');
      return yes;
    }
    if (mode === 'roots') {
      const jobs = new Set([String(setup.job1), String(setup.job2)]);
      if (jobs.size < 2) return no('same-job');
      if (!jobs.has('hold') || !jobs.has('water')) return no('not-root-job');
      return yes;
    }
    if (mode === 'petals') {
      if (Number(setup.count) !== Number(goal.petals)) return no('count-again');
      if (setup.similar !== 'five') return no('colour-only');
      return yes;
    }
    if (mode === 'seeds') {
      if (setup.part !== 'seed') return no('not-seed');
      if (setup.start !== 'water') return no('seed-needs');
      if (setup.first !== 'root') return no('first-part');
      return yes;
    }
    if (mode === 'tree') {
      if (setup.tool !== 'tape') return no('wrong-tool');
      if (Number(setup.width) !== Number(goal.width)) return no('misread');
      return yes;
    }
    if (mode === 'survey') {
      if (Number(setup.pink) !== SURVEY.pink) return no('bar-height');
      const total = Object.values(SURVEY).reduce((a, b) => a + b, 0);
      if (Number(setup.total) !== total) return no('total');
      return yes;
    }
    if (mode === 'fair') {
      if (setup.change !== 'water') return no('two-changed');
      if (setup.same !== 'same') return no('not-fair');
      if (setup.look !== 'sprout') return no('look-for');
      return yes;
    }
    if (mode === 'needs') {
      if (setup.missing !== 'water') return no('wrong-need');
      if (setup.grows !== 'light') return no('light-way');
      return yes;
    }
    if (setup.wheat !== 'flour' || setup.olives !== 'oil')
      return no('food-source');
    if (setup.carrot !== 'root') return no('carrot-part');
    return yes;
  },
  describe: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'parts')
      return `A ${goal.plant === 'rose' ? 'rose' : 'flower'} in a pot. The roots are ${setup.roots === 'under' ? 'under the soil' : setup.roots === 'top' ? 'on top of the soil' : 'among the leaves'}.`;
    if (mode === 'key') {
      const k = KEYS[String(goal.key)];
      const path = setup.a1 === 'yes' ? k.yes : k.no;
      return `A leaf to identify. Question 1: ${k.first} You said ${setup.a1}. Question 2: ${path.ask} You said ${setup.a2}. That path leads to ${LEAF_NAMES[keyResult(String(goal.key), String(setup.a1), String(setup.a2))]}.`;
    }
    if (mode === 'roots')
      return `A plant on a windy day, growing in wet soil. You chose: ${mid(ROOT_JOBS[String(setup.job1)])}, and ${mid(ROOT_JOBS[String(setup.job2)])}.`;
    if (mode === 'petals')
      return `A pink cherry flower with ${goal.petals} petals. You counted ${setup.count}.`;
    if (mode === 'seeds')
      return 'An apple cut in half, with small brown seeds in the middle, next to a pot of soil.';
    if (mode === 'tree')
      return setup.tool === 'tape'
        ? `A fallen log with a tape measure across it. The tape reads ${goal.width} cm at the far edge. You read ${setup.width} cm.`
        : `The cut end of a fallen log. You chose ${setup.tool === 'scales' ? 'scales, which measure mass' : 'a thermometer, which measures temperature'}. You say the trunk is ${setup.width} cm wide.`;
    if (mode === 'survey')
      return `A bar chart of flower colours: blue 2, orange 9, white 5, red 4. Your pink bar: ${setup.pink}. Your total: ${setup.total}.`;
    if (mode === 'fair')
      return 'Two dishes of seeds on a windowsill, for a test of whether seeds need water.';
    if (mode === 'needs')
      return `One plant has dry soil. The window is on the right. You predict the second shoot will grow ${setup.grows === 'light' ? 'towards the window' : setup.grows === 'away' ? 'away from the window' : 'straight down'}.`;
    return 'A market stall with wheat, olives and carrots.';
  },
};
