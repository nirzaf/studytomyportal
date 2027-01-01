import { controlsFor, items, levelsFor, pickOptions } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';

/** Grade 5 Science, Unit 4: mixing and separating materials. */

export const OBJECTS: Readonly<Record<string, string>> = {
  paperclip: 'Steel paperclip',
  nail: 'Iron nail',
  copper: 'Copper wire',
  foil: 'Aluminium foil',
  dowel: 'Wooden dowel',
  plastic: 'Plastic block',
};
const MAGNETIC = new Set(['paperclip', 'nail']);
const METAL = new Set(['paperclip', 'nail', 'copper', 'foil']);

const TRAY_TOOLS: Readonly<Record<string, string>> = {
  magnet: 'Pass a magnet over it',
  sieve: 'Shake it through a sieve',
  filter: 'Pour it through filter paper',
};

/** Model grain sizes in millimetres. They are teaching values, not measurements. */
export const GRAIN_MM: Readonly<Record<string, number>> = {
  flour: 0.1,
  seeds: 4,
  pasta: 9,
  raisins: 7,
};
export const GRAIN_NAMES: Readonly<Record<string, string>> = {
  flour: 'flour',
  seeds: 'seeds',
  pasta: 'dried pasta',
  raisins: 'raisins',
};

/** What stays in a sieve with holes of this size. */
export function sieveKeeps(holeMm: number, grains: readonly string[]) {
  return grains.filter((grain) => GRAIN_MM[grain] > holeMm);
}

const KITS: Readonly<Record<string, string>> = {
  paper: 'Funnel with filter paper',
  funnel: 'Funnel with no paper',
  sieve: 'Kitchen sieve',
  dish: 'Warm evaporating dish',
};
export const SOLUBLE = new Set(['salt', 'sugar']);
export const SOLID_NAMES: Readonly<Record<string, string>> = {
  sand: 'sand',
  chalk: 'chalk',
  salt: 'salt',
  sugar: 'sugar',
  iron: 'iron filings',
};

/** Workbook temperature results: seconds for the sugar to dissolve. */
export const TEMPERATURE_RESULTS: readonly (readonly [number, number])[] = [
  [20, 130],
  [30, 110],
  [40, 94],
  [50, 50],
];
/** Textbook sugar-type results, from a different investigation. */
export const SUGAR_RESULTS: Readonly<Record<string, number>> = {
  powder: 18,
  crystals: 50,
  grains: 32,
};

export const TOOLS: Readonly<Record<string, string>> = {
  magnet: 'Use a magnet',
  sieve: 'Shake through a sieve',
  water: 'Add water and stir',
  filter: 'Filter through paper',
  evaporate: 'Warm in an evaporating dish',
};

export const LAYERS: Readonly<Record<string, string>> = {
  cotton: 'Cotton wool',
  fine: 'Fine sand',
  coarse: 'Coarse sand',
  gravel: 'Gravel',
};

export interface Separated {
  readonly piles: readonly (readonly string[])[];
  readonly left: readonly string[];
  readonly wet: boolean;
  readonly idle: string | null;
  readonly blocked: boolean;
  /** A step that cannot work because the grains are too alike in size. */
  readonly similar: boolean;
}
export const stepsOf = (setup: Setup) =>
  ['s1', 's2', 's3', 's4']
    .filter((key) => key in setup)
    .map((key) => String(setup[key]));

/** Runs a plan on a mixture, step by step. */
export function separate(level: Level, setup: Setup): Separated {
  let jar = items(level.goal.mix);
  let wet = level.goal.wet === 'yes';
  let idle: string | null = null;
  let blocked = false;
  let similar = false;
  const piles: string[][] = [];
  const takeOut = (step: string, wanted: (solid: string) => boolean) => {
    const pile = jar.filter(wanted);
    if (pile.length > 0) {
      jar = jar.filter((solid) => !wanted(solid));
      piles.push(pile);
      return;
    }
    // A mixed pile, such as the solids caught on filter paper, can be split too.
    const mixed = piles.findIndex(
      (solids) => solids.some(wanted) && !solids.every(wanted),
    );
    if (mixed < 0) idle ??= step;
    else {
      piles.push(piles[mixed].filter(wanted));
      piles[mixed] = piles[mixed].filter((solid) => !wanted(solid));
    }
  };
  for (const step of stepsOf(setup)) {
    if (step === 'magnet') takeOut(step, (solid) => solid === 'iron');
    else if (step === 'sieve') {
      // The sand and salt grains here are too close in size to sieve apart.
      if (jar.length > 1 && !wet) similar = true;
      idle ??= step;
    } else if (step === 'water') {
      if (wet) idle ??= step;
      wet = true;
    } else if (!wet) {
      idle ??= step;
      blocked = true;
    } else if (step === 'filter') takeOut(step, (solid) => !SOLUBLE.has(solid));
    else wet = false;
  }
  return { piles, left: jar, wet, idle, blocked, similar };
}

/** Which layers a dirty-water model filter has, from the outlet upwards. */
export const layersOf = (setup: Setup) =>
  ['l1', 'l2', 'l3', 'l4'].map((key) => String(setup[key]));

/** Particles reaching the beaker, out of 100, in this simple model. */
export function dirtThrough(setup: Setup): number {
  const layers = layersOf(setup);
  let dirt = 100;
  // Each layer catches more when bigger pieces have already been caught above it.
  const catches: Record<string, number> = {
    gravel: 30,
    coarse: 25,
    fine: 20,
    cotton: 15,
  };
  const ideal = ['cotton', 'fine', 'coarse', 'gravel'];
  layers.forEach((layer, i) => {
    dirt -= layer === ideal[i] ? catches[layer] : catches[layer] / 3;
  });
  return Math.max(0, Math.round(dirt));
}

const magnet = levelsFor('properties', 'magnet');
const sieve = levelsFor('properties', 'sieve');
const plan = levelsFor('properties', 'plan');
const liquid = levelsFor('liquids', 'liquid');
const bottle = levelsFor('liquids', 'bottle');
const fair = levelsFor('investigate', 'fair');
const graph = levelsFor('investigate', 'graph');
const bars = levelsFor('investigate', 'bars');

function judgeLiquid(level: Level, setup: Setup): Verdict {
  const solid = String(level.goal.solid);
  const dissolved = SOLUBLE.has(solid);
  if (dissolved) {
    if (setup.kit === 'sieve') return no('sieve-dissolved');
    if (setup.kit !== 'dish') return no('filter-dissolved');
    if (setup.left !== 'solid') return no('vanished');
    if (setup.water !== 'air') return no('evaporation-collects');
    return yes;
  }
  if (setup.kit === 'funnel') return no('no-paper');
  if (setup.kit === 'sieve') return no('sieve-fine');
  if (setup.kit === 'dish') return no('water-lost');
  if (setup.left !== 'solid') return no('residue');
  if (setup.water !== 'flask') return no('filtrate');
  return yes;
}

export const mixtureMission: GameDefinition = {
  id: 'mixture-mission',
  title: 'Mixture Mission: The Coastal Science Lab',
  genre: 'Laboratory adventure and property puzzles',
  setting:
    'A seaside science lab where the supply shelves have tipped over and mixed everything up.',
  role: 'Junior laboratory investigator',
  guide: {
    name: 'Ari',
    description:
      'a friendly lab technician, helped by Pip, a robot that records evidence',
  },
  intro: [
    'Hello, I’m Ari. The supply shelves tipped over and the jars spilled into each other.',
    'Beads, flour, seeds, sand, iron filings and salt are all mixed up.',
    'We can separate every mixture, but only by using what is different about each material. Ready?',
  ],
  mission:
    'Separate the spilled mixtures by their properties, test the evidence and restore the lab.',
  testLabel: 'Run the test',
  skills: [
    {
      id: 'properties',
      label: 'Separate by properties',
      objective:
        'Use magnetism and particle size to separate solids, and choose a method for a mixture.',
      mechanic:
        'Choose a tool and an object or sieve, run it, and plan a full rescue.',
      evidence:
        'Picks the tool that matches a property, and explains why it works.',
    },
    {
      id: 'liquids',
      label: 'Filter and evaporate',
      objective:
        'Filter an undissolved solid from a liquid, and recover a dissolved solid by evaporation.',
      mechanic:
        'Choose the apparatus, then say what is left behind and where the water goes.',
      evidence:
        'Keeps sand and salt apart from water, and knows dissolved salt is still there.',
    },
    {
      id: 'investigate',
      label: 'Fair tests and graphs',
      objective:
        'Plan a fair test of dissolving, display results and draw a careful conclusion.',
      mechanic:
        'Choose what to change and measure, read the results and choose a graph.',
      evidence:
        'Changes one factor, measures time, and uses only the measured values.',
    },
  ],
  levels: [
    magnet(
      {
        id: 'mm-magnet',
        stage: 2,
        name: 'Magnet Rescue',
        story:
          'This dish has 15 g of sand and 3 g of iron filings mixed together. We need the iron, but not the sand.',
        task: 'Choose a tool that pulls out the iron, then choose the object on the rack that a magnet will also attract.',
        hints: [
          'Look at which pieces could move towards something without touching it.',
          'Iron is magnetic. Not every metal is.',
          'Use the magnet, then pick the steel paperclip.',
        ],
        success:
          'The iron moved to the magnet and the sand stayed still. The steel paperclip is attracted too, but the copper wire is not.',
        support:
          'Picture a fridge magnet. Which things in your kitchen would it stick to?',
      },
      { mix: 'iron,sand', rack: 'paperclip,copper,dowel,plastic' },
      { tool: 'sieve', pick: 'copper' },
      { tool: 'magnet', pick: 'paperclip' },
    ),
    sieve(
      {
        id: 'mm-sieve',
        stage: 3,
        name: 'The Sieve Gate',
        story:
          'Flour and seeds have mixed in a bowl. The holes in a sieve matter more than how hard you shake.',
        task: 'Choose a hole size, say what stays in the sieve, and say why.',
        hints: [
          'Compare one seed with one hole.',
          'Grains smaller than the holes fall through; larger ones stay.',
          'Use the 2 mm holes. The 4 mm seeds stay and the flour falls through, because of size.',
        ],
        success:
          'Right. The flour fits through the holes, and the larger seeds stay in the sieve.',
        support:
          'Think of a colander. Spaghetti stays in it, but the water runs out.',
      },
      { grains: 'flour,seeds', holes: '0.5,2,6' },
      { hole: '6', stays: 'both', why: 'colour' },
      { hole: '2', stays: 'big', why: 'size' },
    ),
    liquid(
      {
        id: 'mm-filter',
        stage: 4,
        name: 'The Cloudy Beaker',
        story:
          'Beaker A has 12 g of sand stirred into 100 ml of water. The sand has not dissolved: you can still see it.',
        task: 'Choose the apparatus, say what is left behind, and say where the water goes.',
        hints: [
          'The sand grains are solid pieces you can see.',
          'Filter paper has holes far too small for sand, but water gets through.',
          'Use the funnel with filter paper. The sand stays on the paper and the water drips into the flask.',
        ],
        success:
          'The sand could not pass through the paper’s tiny holes. It is the residue, and the water in the flask is the filtrate.',
        support:
          'Think of a coffee filter. The grounds stay in the paper and the drink runs through.',
      },
      { solid: 'sand' },
      { kit: 'funnel', left: 'nothing', water: 'air' },
      { kit: 'paper', left: 'solid', water: 'flask' },
    ),
    sieve(
      {
        id: 'mm-sieve-2',
        stage: 4,
        name: 'Pasta in the Flour',
        story:
          'Now dried pasta has fallen into the flour. This shelf has different sieves.',
        task: 'Choose a hole size that separates the pasta from the flour, say what stays, and say why.',
        hints: [
          'The pasta pieces are about 9 mm across.',
          'The holes must be smaller than the pasta but bigger than the flour.',
          'The 2 mm or 6 mm holes both work. The pasta stays, because of its size.',
        ],
        success:
          'Separated! Any holes between the flour size and the pasta size will do the job.',
        support:
          'Line up a pasta piece, a hole and a flour grain from smallest to biggest.',
      },
      { grains: 'flour,pasta', holes: '2,6,12' },
      { hole: '12', stays: 'small', why: 'mass' },
      { hole: '6', stays: 'big', why: 'size' },
    ),
    liquid(
      {
        id: 'mm-salt',
        stage: 4,
        name: 'The Vanishing Salt',
        story:
          'Beaker B has 8 g of salt stirred into 100 ml of water. The salt has dissolved, so the water looks clear.',
        task: 'Choose the apparatus that gets the salt back, say what is left behind, and say where the water goes.',
        hints: [
          'A clear solution can still have something dissolved in it.',
          'Dissolved salt passes through filter paper with the water.',
          'Warm it in the evaporating dish. The water goes into the air and the salt is left.',
        ],
        success:
          'The water evaporated into the air, and 8 g of salt crystals were left in the dish. The salt never disappeared.',
        support:
          'Think of a puddle of sea water drying in the sun. What is left on the ground?',
      },
      { solid: 'salt' },
      { kit: 'paper', left: 'nothing', water: 'flask' },
      { kit: 'dish', left: 'solid', water: 'air' },
    ),
    fair(
      {
        id: 'mm-fair',
        stage: 5,
        name: 'Plan the Fair Test',
        story:
          'The team asks: does sugar dissolve faster in warmer water? A scientist changes one factor at a time.',
        task: 'Choose what to change, what to measure and what to keep the same.',
        hints: [
          'The question is about temperature.',
          'If you change two things, you cannot tell which one made the difference.',
          'Change only the water temperature, measure the time to dissolve, and keep everything else the same.',
        ],
        success:
          'Yes. Temperature is what you change, and the dissolving time is what you measure. Everything else stays the same.',
        support:
          'A race is only fair when the runners start in the same place. What should match for each beaker?',
      },
      { question: 'temperature' },
      { change: 'stirring', measure: 'mass', keep: 'any' },
      { change: 'temperature', measure: 'time', keep: 'same' },
    ),
    graph(
      {
        id: 'mm-graph',
        stage: 6,
        name: 'Time the Dissolving',
        story:
          'Here are the workbook results: 20 °C took 130 s, 30 °C took 110 s, and 50 °C took 50 s. One point is missing from the graph: at 40 °C it took 94 s.',
        task: 'Plot the 40 °C point, choose the conclusion, and choose how to make the results more reliable.',
        hints: [
          'Find 40 °C along the bottom, then read the time from the table.',
          'Look at what happens to the time as the water gets warmer.',
          'Plot 94 s. Hotter water dissolved the sugar faster, and repeating the trials makes the result more reliable.',
        ],
        success:
          'Accurate graph! In these measurements, warmer water was linked to shorter dissolving times. Repeats would make us more confident.',
        support:
          'Put your finger on 40 °C, then move it up until you reach 94 seconds.',
      },
      { at: 40, time: 94 },
      { time: 60, conclusion: 'slower', repeat: 'once' },
      { time: 94, conclusion: 'faster', repeat: 'repeat' },
    ),
    plan(
      {
        id: 'mm-final',
        stage: 7,
        name: 'The Three-Substance Rescue',
        story:
          'The final jar holds 3 g of iron filings, 15 g of sand and 8 g of salt, all mixed and dry.',
        task: 'Plan four steps that get the iron, the sand and the dry salt back into separate boxes.',
        hints: [
          'Which material behaves differently near a magnet?',
          'Which one dissolves in water, and which one does not?',
          'Magnet first. Then add water, filter, and evaporate.',
        ],
        success:
          'All three samples are back: 3 g of iron, 15 g of sand and 8 g of salt. You separated them because you understood their properties.',
        support:
          'Take out one material at a time. After each step, ask what is still in the jar.',
      },
      { mix: 'iron,sand,salt', wet: 'no' },
      { s1: 'sieve', s2: 'evaporate', s3: 'water', s4: 'filter' },
      { s1: 'magnet', s2: 'water', s3: 'filter', s4: 'evaporate' },
    ),
  ],
  reviews: [
    magnet(
      {
        id: 'mm-properties-review',
        stage: 4,
        name: 'Another Magnetic Rack',
        story:
          'A different rack has arrived with another tray of iron filings and sand.',
        task: 'Choose the tool for the iron, then the object that a magnet attracts.',
        hints: [
          'Only some metals are magnetic.',
          'Iron and steel are attracted to magnets. Aluminium is not.',
          'Use the magnet, then pick the iron nail.',
        ],
        success:
          'The magnet lifted the iron filings and would attract the iron nail, but not the aluminium foil.',
        support:
          'Sort the objects into metals and not metals first. Then test only the metals.',
      },
      { mix: 'iron,sand', rack: 'foil,nail,dowel,copper' },
      { tool: 'filter', pick: 'foil' },
      { tool: 'magnet', pick: 'nail' },
    ),
    liquid(
      {
        id: 'mm-liquids-review',
        stage: 4,
        name: 'Chalky Water',
        story:
          'Someone crushed chalk into a beaker of water. The water is milky, and bits of chalk float around.',
        task: 'Choose the apparatus, say what is left behind, and say where the water goes.',
        hints: [
          'Chalk does not dissolve in water.',
          'You want to keep the water as well as the chalk.',
          'Use the funnel with filter paper: chalk stays on the paper and water drips into the flask.',
        ],
        success:
          'The chalk is the residue on the paper, and the clear water is the filtrate.',
        support: 'Does chalk act more like sand or more like salt in water?',
      },
      { solid: 'chalk' },
      { kit: 'dish', left: 'nothing', water: 'air' },
      { kit: 'paper', left: 'solid', water: 'flask' },
    ),
    bars(
      {
        id: 'mm-investigate-review',
        stage: 4,
        name: 'Which Sugar Wins?',
        story:
          'A different investigation timed three kinds of sugar: powder 18 s, crystals 50 s and grains 32 s.',
        task: 'Choose a graph for these results, the sugar that dissolved fastest, and how to make the results more reliable.',
        hints: [
          'The types of sugar are names, not numbers on a scale.',
          'The fastest sugar took the fewest seconds.',
          'Use a bar chart. Powder was fastest. Repeat the trials.',
        ],
        success:
          'A bar chart suits separate categories. Powder dissolved fastest in these measurements.',
        support:
          'A line joins numbers that can go in between. Is there a sugar halfway between powder and grains?',
      },
      { set: 'sugar' },
      { chart: 'line', fastest: 'crystals', repeat: 'once' },
      { chart: 'bar', fastest: 'powder', repeat: 'repeat' },
    ),
  ],
  bonus: bottle(
    {
      id: 'mm-bonus',
      stage: 8,
      name: 'Clear Is Not Safe',
      story:
        'The science club wants a model bottle filter to take visible dirt out of muddy water. DO NOT DRINK the water from any model filter.',
      task: 'Choose the four layers from the outlet upwards, then decide whether the clearer water is safe to drink.',
      hints: [
        'The outlet at the bottom needs something to catch the very smallest bits.',
        'Big stones go at the top to catch the leaves and lumps first.',
        'Cotton wool, fine sand, coarse sand, gravel. And no: never drink it.',
      ],
      success:
        'The layers caught particles of different sizes. The water looks clearer, but we have not proved it is safe to drink.',
      support:
        'Imagine the dirty water arriving at the top. What should it meet first, and what should it meet last?',
    },
    { pour: 'muddy' },
    { l1: 'gravel', l2: 'coarse', l3: 'fine', l4: 'cotton', drink: 'yes' },
    { l1: 'cotton', l2: 'fine', l3: 'coarse', l4: 'gravel', drink: 'no' },
  ),
  misconceptions: {
    'all-metals':
      'That metal was not pulled towards the magnet. Not all metals are magnetic: compare it with the steel or iron object.',
    'not-metal':
      'That object is not made of a magnetic metal, so a magnet will not pull it. Which object is made of iron or steel?',
    'similar-sizes':
      'These grains are too similar in size for the sieve to separate them. What different property could help?',
    'needs-liquid':
      'A filter or an evaporating dish needs a liquid mixture. Look at what is in the dish first.',
    'holes-too-big':
      'Everything fell through. The holes are too large to hold back the bigger pieces.',
    'sieve-predict':
      'Check your prediction. Pieces bigger than the holes stay in the sieve; smaller ones fall through.',
    'not-size':
      'A sieve does not notice colour or weight. It works because of the size of the pieces compared with its holes.',
    'no-paper':
      'There is nothing in the funnel to trap the solid bits. Fit filter paper first.',
    'sieve-fine':
      'The solid bits are smaller than the sieve’s holes, so they slipped through with the water.',
    'water-lost':
      'The solid is left, but all the water went into the air. Filtering would keep the water as well.',
    residue:
      'Look at the filter paper. The undissolved grains were too big for its tiny holes, so they stayed there.',
    filtrate:
      'The water passed through the paper into the flask below. Nothing was heated, so it did not evaporate.',
    'filter-dissolved':
      'No salt was caught. The salt is dissolved, so it went through the filter with the water.',
    'sieve-dissolved':
      'A sieve separates undissolved grains of different sizes. Here the salt is dissolved.',
    vanished:
      'The salt has not vanished. It is spread through the water in pieces too small to see, and it is left behind when the water evaporates.',
    'evaporation-collects':
      'In an evaporating dish the water turns into vapour and goes into the air. Only the salt stays in the dish.',
    'wrong-factor':
      'That does not answer our question. The question is about water temperature, so that is what should change.',
    'two-changed':
      'Two things changed, so we cannot tell which one made the difference. Keep everything except the temperature the same.',
    'wrong-measure':
      'To find out how fast the sugar dissolves, measure the time until no sugar can be seen.',
    misplot:
      'That point does not match the table. Find 40 °C, then read the time that was measured.',
    'reversed-trend':
      'Look again at the results. As the water got warmer, the time got shorter, not longer.',
    'invented-value':
      'There is no measured result at 45 °C. An estimate is not a measured fact, so the conclusion must use the results we have.',
    'one-run':
      'One run can be unlucky. Repeating the trials makes us more confident in the result.',
    'line-for-categories':
      'Types of sugar are separate categories, so a bar chart suits them. A line graph is for numbers like temperature.',
    'slowest-fastest':
      'The fastest sugar took the fewest seconds. Which bar is the shortest?',
    together:
      'Two materials ended up in the same box. What property could you use to separate them?',
    'still-wet':
      'The salt is still dissolved in the water. How could you take the water away and leave the salt?',
    'no-effect':
      'One of your steps did nothing to this mixture. Swap it for a step that matches what is in the jar.',
    'no-cotton':
      'With nothing at the outlet, the finest bits run straight out. Put cotton wool at the bottom.',
    'big-at-bottom':
      'The large stones should be at the top, where they catch leaves and lumps before the sand.',
    'sand-order':
      'Put the fine sand below the coarse sand, so the smallest bits are caught last.',
    'safe-to-drink':
      'Looking clear does not prove water is safe. Tiny germs and dissolved substances may still be in it. DO NOT DRINK it.',
  },
  badges: {
    finish: 'Lab Restorer',
    bounceBack: 'Careful Scientist',
    secure: 'Mixture Expert',
  },
  collectible: 'evidence note',
  recap: [
    'A magnet separates a magnetic material, such as iron, from things that are not magnetic.',
    'A sieve separates grains of different sizes: pieces bigger than the holes stay behind.',
    'Filter paper traps undissolved solids, like sand. Dissolved salt goes through with the water.',
    'Evaporation leaves a dissolved solid behind, while the water goes into the air.',
    'A fair test changes one factor and measures one outcome. Repeats make results more reliable.',
  ],
  sceneNotes:
    'Each station shows the apparatus and the materials, drawn as original art. After a test, the scene shows what moved, what stayed and where the water went. Results use only the workbook and textbook values, and every water-filter scene says DO NOT DRINK.',
  controls: (level) => {
    const { mode, goal } = level;
    if (mode === 'magnet')
      return controlsFor(level, {
        tool: choice('tool', 'Tool for the tray', TRAY_TOOLS),
        pick: choice(
          'pick',
          'A magnet will also attract the',
          pickOptions(OBJECTS, items(goal.rack)),
        ),
      });
    if (mode === 'sieve') {
      const [small, big] = items(goal.grains);
      return controlsFor(level, {
        hole: choice(
          'hole',
          'Sieve holes',
          Object.fromEntries(items(goal.holes).map((h) => [h, `${h} mm`])),
        ),
        stays: choice('stays', 'What stays in the sieve?', {
          big: `The ${GRAIN_NAMES[big]}`,
          small: `The ${GRAIN_NAMES[small]}`,
          both: 'Both',
          none: 'Nothing',
        }),
        why: choice('why', 'Why does it work?', {
          size: 'Their sizes are different',
          colour: 'Their colours are different',
          mass: 'One is heavier',
        }),
      });
    }
    if (mode === 'liquid')
      return controlsFor(level, {
        kit: choice('kit', 'Apparatus', KITS),
        left: choice('left', 'Left behind in the paper or dish', {
          solid: `The ${SOLID_NAMES[String(goal.solid)]}`,
          nothing: 'Nothing',
        }),
        water: choice('water', 'Where does the water go?', {
          flask: 'Into the flask below',
          air: 'Into the air as vapour',
          dish: 'It stays in the dish',
        }),
      });
    if (mode === 'fair')
      return controlsFor(level, {
        change: choice('change', 'Change', {
          temperature: 'Only the water temperature',
          both: 'The temperature and the amount of water',
          stirring: 'Only the stirring',
        }),
        measure: choice('measure', 'Measure', {
          time: 'Time until no sugar can be seen',
          mass: 'Mass of the beaker',
          colour: 'Colour of the water',
        }),
        keep: choice('keep', 'Everything else', {
          same: 'Same sugar, amount of water and beaker',
          any: 'Whatever is to hand',
        }),
      });
    const repeat = choice('repeat', 'More reliable results', {
      repeat: 'Repeat each trial',
      once: 'One run is enough',
    });
    if (mode === 'graph')
      return controlsFor(level, {
        time: range('time', `Time at ${goal.at} °C`, 40, 140, 2, ' s'),
        conclusion: choice('conclusion', 'Conclusion', {
          faster: 'Warmer water: shorter dissolving time',
          slower: 'Warmer water: longer dissolving time',
          exact: 'At 45 °C it would take exactly 72 s',
        }),
        repeat,
      });
    if (mode === 'bars')
      return controlsFor(level, {
        chart: choice('chart', 'Graph', {
          bar: 'Bar chart',
          line: 'Line graph',
        }),
        fastest: choice('fastest', 'Dissolved fastest', {
          powder: 'Powder',
          crystals: 'Crystals',
          grains: 'Grains',
        }),
        repeat,
      });
    if (mode === 'bottle') {
      const layer = (key: string, label: string) => choice(key, label, LAYERS);
      return controlsFor(level, {
        l1: layer('l1', 'Layer 1, at the outlet'),
        l2: layer('l2', 'Layer 2'),
        l3: layer('l3', 'Layer 3'),
        l4: layer('l4', 'Layer 4, at the top'),
        drink: choice('drink', 'Is the clearer water safe to drink?', {
          no: 'No, do not drink it',
          yes: 'Yes, it looks clean',
        }),
      });
    }
    return controlsFor(level, {
      s1: choice('s1', 'Step 1', TOOLS),
      s2: choice('s2', 'Step 2', TOOLS),
      s3: choice('s3', 'Step 3', TOOLS),
      s4: choice('s4', 'Step 4', TOOLS),
    });
  },
  evaluate: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'magnet') {
      if (setup.tool === 'sieve') return no('similar-sizes');
      if (setup.tool === 'filter') return no('needs-liquid');
      const pick = String(setup.pick);
      if (MAGNETIC.has(pick)) return yes;
      return no(METAL.has(pick) ? 'all-metals' : 'not-metal');
    }
    if (mode === 'sieve') {
      const grains = items(goal.grains);
      const keeps = sieveKeeps(Number(setup.hole), grains);
      if (keeps.length === 0) return no('holes-too-big');
      if (setup.stays !== 'big') return no('sieve-predict');
      if (setup.why !== 'size') return no('not-size');
      return yes;
    }
    if (mode === 'liquid') return judgeLiquid(level, setup);
    if (mode === 'fair') {
      if (setup.change === 'stirring') return no('wrong-factor');
      if (setup.change === 'both' || setup.keep !== 'same')
        return no('two-changed');
      if (setup.measure !== 'time') return no('wrong-measure');
      return yes;
    }
    if (mode === 'graph') {
      if (setup.conclusion === 'exact') return no('invented-value');
      if (Number(setup.time) !== Number(goal.time)) return no('misplot');
      if (setup.conclusion !== 'faster') return no('reversed-trend');
      if (setup.repeat !== 'repeat') return no('one-run');
      return yes;
    }
    if (mode === 'bars') {
      if (setup.chart !== 'bar') return no('line-for-categories');
      if (setup.fastest !== 'powder') return no('slowest-fastest');
      if (setup.repeat !== 'repeat') return no('one-run');
      return yes;
    }
    if (mode === 'bottle') {
      const [l1, l2, l3, l4] = layersOf(setup);
      if (l1 !== 'cotton') return no('no-cotton');
      if (l4 !== 'gravel') return no('big-at-bottom');
      if (l2 !== 'fine' || l3 !== 'coarse') return no('sand-order');
      if (setup.drink !== 'no') return no('safe-to-drink');
      return yes;
    }
    const { piles, left, wet, idle, blocked, similar } = separate(level, setup);
    if (blocked) return no('needs-liquid');
    if (similar) return no('similar-sizes');
    if (piles.some((pile) => pile.length > 1) || (!wet && left.length > 1))
      return no('together');
    if (idle)
      return no(
        idle === 'filter' && left.includes('salt')
          ? 'filter-dissolved'
          : 'no-effect',
      );
    if (wet) return no('still-wet');
    return yes;
  },
  describe: (level, setup) => {
    const { mode, goal } = level;
    if (mode === 'magnet')
      return `A tray of iron filings and sand. Tool: ${TRAY_TOOLS[String(setup.tool)].toLowerCase()}. On the rack: ${items(
        goal.rack,
      )
        .map((o) => OBJECTS[o].toLowerCase())
        .join(
          ', ',
        )}. Your choice: the ${OBJECTS[String(setup.pick)].toLowerCase()}.`;
    if (mode === 'sieve') {
      const grains = items(goal.grains);
      return `A mixture of ${grains
        .map((g) => `${GRAIN_NAMES[g]} (about ${GRAIN_MM[g]} mm)`)
        .join(' and ')}, over a sieve with ${setup.hole} mm holes.`;
    }
    if (mode === 'liquid')
      return `A beaker of water with ${SOLID_NAMES[String(goal.solid)]} ${SOLUBLE.has(String(goal.solid)) ? 'dissolved in it' : 'that has not dissolved'}. Apparatus: ${KITS[String(setup.kit)].toLowerCase()}.`;
    if (mode === 'fair')
      return `Two beakers of sugar and water for a test of whether warmer water dissolves sugar faster. You plan to change ${String(setup.change)} and measure ${String(setup.measure)}.`;
    if (mode === 'graph')
      return `A line graph of time to dissolve against water temperature: ${TEMPERATURE_RESULTS.filter(
        ([t]) => t !== goal.at,
      )
        .map(([t, s]) => `${t} °C, ${s} s`)
        .join('; ')}. Your point at ${goal.at} °C: ${setup.time} s.`;
    if (mode === 'bars')
      return `Sugar-type results: ${Object.entries(SUGAR_RESULTS)
        .map(([type, s]) => `${type} ${s} s`)
        .join(
          ', ',
        )}. Shown as a ${setup.chart === 'bar' ? 'bar chart' : 'line graph'}.`;
    if (mode === 'bottle')
      return `A model bottle filter, from the outlet up: ${layersOf(setup)
        .map((l) => LAYERS[l].toLowerCase())
        .join(', ')}. DO NOT DRINK the water.`;
    return `In the jar: ${items(goal.mix)
      .map((solid) => SOLID_NAMES[solid])
      .join(', ')}, all dry. Your plan: ${stepsOf(setup)
      .map((step) => TOOLS[step].toLowerCase())
      .join('; then ')}.`;
  },
};
