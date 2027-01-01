import { controlsFor, items, levelsFor, pickOptions } from './level';
import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

const TOOLS: Readonly<Record<string, string>> = {
  magnet: 'Use a magnet',
  sieve: 'Use a sieve',
  water: 'Add water and stir',
  filter: 'Use filter paper',
  evaporate: 'Warm it so the water evaporates',
};
export const SOLIDS: Readonly<Record<string, string>> = {
  iron: 'iron filings',
  pebbles: 'pebbles',
  sand: 'sand',
  salt: 'salt',
};

export interface Separated {
  /** What each step took out, in order. */
  readonly piles: readonly (readonly string[])[];
  readonly left: readonly string[];
  readonly wet: boolean;
  /** The first step that did nothing, if any. */
  readonly idle: string | null;
  readonly blocked: boolean;
}
export const stepsOf = (setup: Setup) =>
  ['s1', 's2', 's3', 's4']
    .filter((key) => key in setup)
    .map((key) => String(setup[key]));

/** Runs the chosen steps on the mixture. */
export function separate(level: Level, setup: Setup): Separated {
  let jar = items(level.goal.mix);
  let wet = level.goal.wet === 'yes';
  let idle: string | null = null;
  let blocked = false;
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
    else if (step === 'sieve') takeOut(step, (solid) => solid === 'pebbles');
    else if (step === 'water') {
      if (wet) idle ??= step;
      wet = true;
    } else if (!wet) {
      idle ??= step;
      blocked = true;
    } else if (step === 'filter') takeOut(step, (solid) => solid !== 'salt');
    else {
      wet = false;
    }
  }
  return { piles, left: jar, wet, idle, blocked };
}

/** Seconds for sugar to dissolve in this model. */
export function dissolveTime(setup: Setup): number {
  const base = 130 - Number(setup.heat) * 1.5;
  return (
    Math.round(
      (base *
        (setup.stir === 'stir' ? 0.5 : 1) *
        (setup.grains === 'fine' ? 0.5 : 1)) /
        5,
    ) * 5
  );
}

const dissolve = levelsFor('dissolving', 'dissolve');
const mass = levelsFor('mass', 'mass');
const split = levelsFor('separating', 'separate');

export const salvageLab: GameDefinition = {
  id: 'salvage-lab',
  title: 'Marlow’s Salvage Lab',
  genre: 'Laboratory puzzle and simulation',
  setting:
    'A beach hut full of jars, sieves and treasure washed up by the tide.',
  role: 'Salvage scientist',
  guide: {
    name: 'Marlow',
    description: 'a tidy crab who can’t stand things being mixed up',
  },
  intro: [
    'Snip, snap! I’m Marlow. Last night’s storm mixed up everything in my lab.',
    'There’s iron in the sand, salt in the water and sugar in lumps.',
    'Every mixture can be sorted if you know what each part is like. Shall we?',
  ],
  mission: 'Separate every mixture and save the salvage lab.',
  testLabel: 'Run the experiment',
  skills: [
    {
      id: 'dissolving',
      label: 'Speed up dissolving',
      objective:
        'Define soluble, solute, solvent and solution, and test factors affecting dissolving rate.',
      mechanic: 'Set the heat, stirring and grain size, then time the sugar.',
      evidence: 'The sugar dissolves before the time limit on the first try.',
    },
    {
      id: 'mass',
      label: 'Track what has dissolved',
      objective:
        'Explain that a dissolved solute is still there, so its mass is still there too.',
      mechanic: 'Predict the reading on a balance after a solid dissolves.',
      evidence:
        'Adds the masses and says that the solute is still in the water.',
    },
    {
      id: 'separating',
      label: 'Choose ways to separate',
      objective:
        'Select sieving, magnetism, filtration and evaporation to separate mixtures.',
      mechanic: 'Plan the steps, then run them on a real mixture.',
      evidence: 'Every material ends up in its own pile, with no wasted steps.',
    },
  ],
  levels: [
    dissolve(
      {
        id: 'sv-tutorial',
        stage: 2,
        name: 'Sugar before the tide',
        story:
          'I need sugar water for the bees, and the tide is coming in. We’ve only got 15 seconds!',
        task: 'Set the water, stirring and sugar so it all dissolves in 15 seconds or less.',
        hints: [
          'Warm water dissolves sugar faster than cold water.',
          'Stirring moves fresh water past the sugar.',
          'Try 50 °C, stirring and fine grains.',
        ],
        success:
          'All dissolved! The sugar is the solute, the water is the solvent and together they make a solution.',
        support:
          'Think of making a warm drink. What do you do to help the sugar disappear?',
      },
      { limit: 15, top: 50 },
      { heat: 10, stir: 'still', grains: 'lumps' },
      { heat: 50, stir: 'stir', grains: 'fine' },
    ),
    split(
      {
        id: 'sv-guided',
        stage: 3,
        name: 'The sandy bucket',
        story:
          'This dry bucket has iron filings, pebbles and sand in it. Let’s take out two and leave the sand.',
        task: 'Choose two steps so the iron, pebbles and sand end up in separate piles.',
        hints: [
          'One of these materials is magnetic.',
          'The pebbles are much bigger than the grains of sand.',
          'Use a magnet and a sieve, in either order.',
        ],
        success:
          'Three neat piles! You used what was different about each material.',
        support:
          'Ask of each thing: “Is it magnetic? Is it bigger than the rest?”',
      },
      { mix: 'iron,pebbles,sand', wet: 'no' },
      { s1: 'filter', s2: 'evaporate' },
      { s1: 'magnet', s2: 'sieve' },
    ),
    mass(
      {
        id: 'sv-mass-1',
        stage: 4,
        name: 'The vanishing salt',
        story:
          'I stirred 10 grams of salt into 100 grams of water, and it vanished! What will the balance say?',
        task: 'Predict the balance reading for the solution, and say where the salt is.',
        hints: [
          'You cannot see the salt, but you could taste it in the sea.',
          'Nothing was taken away from the jar.',
          'Add the two masses: 100 g and 10 g.',
        ],
        success:
          'Exactly 110 grams. The salt is still there, in pieces too tiny to see.',
        support: 'If you hide a coin in your pocket, it still weighs the same.',
      },
      { water: 100, solid: 10, name: 'salt' },
      { reading: 90, where: 'gone' },
      { reading: 110, where: 'mixed' },
    ),
    dissolve(
      {
        id: 'sv-dissolve-2',
        stage: 4,
        name: 'The broken heater',
        story:
          'My heater is broken, so the water can’t go above 20 °C. We’ve got 25 seconds.',
        task: 'Dissolve all the sugar in 25 seconds or less.',
        hints: [
          'Heat is not the only thing that helps.',
          'More surface touching the water means faster dissolving.',
          'Use fine grains, and stir as well.',
        ],
        success:
          'Clever! Stirring and small grains made up for the cooler water.',
        support:
          'Compare one ice lolly with crushed ice. Which has more parts touching the air?',
      },
      { limit: 25, top: 20 },
      { heat: 10, stir: 'still', grains: 'lumps' },
      { heat: 20, stir: 'stir', grains: 'fine' },
    ),
    split(
      {
        id: 'sv-separate-2',
        stage: 4,
        name: 'Sandy sea water',
        story:
          'Here’s a jar of sea water. There’s sand floating about and salt dissolved in it.',
        task: 'Choose two steps to collect the sand, and then the dry salt.',
        hints: [
          'Sand does not dissolve, so its grains can be trapped.',
          'Dissolved salt goes straight through filter paper.',
          'Filter first. Then make the water evaporate.',
        ],
        success:
          'Clean sand and sparkling salt! Filtering caught one, and evaporating left the other behind.',
        support:
          'Think of peas in soup. A strainer catches peas, but the salty taste goes through.',
      },
      { mix: 'sand,salt', wet: 'yes' },
      { s1: 'evaporate', s2: 'filter' },
      { s1: 'filter', s2: 'evaporate' },
    ),
    mass(
      {
        id: 'sv-mass-2',
        stage: 5,
        name: 'How much water?',
        story:
          'This jar of sugar solution should balance a 150-gram weight. I’ve already put in 30 grams of sugar.',
        task: 'Set the mass of water so the solution is 150 g, and say where the sugar goes.',
        hints: [
          'The sugar and the water add up to the total.',
          'You know the total and one part. How can you find the other part?',
          'Take 30 g away from 150 g.',
        ],
        success:
          'Balanced! 120 grams of water and 30 grams of sugar make 150 grams.',
        support:
          'Picture a bar 150 long. The sugar covers 30. How long is the rest?',
      },
      { total: 150, solid: 30, name: 'sugar' },
      { reading: 150, where: 'gone' },
      { reading: 120, where: 'mixed' },
    ),
    dissolve(
      {
        id: 'sv-dissolve-3',
        stage: 6,
        name: 'The quiet lab',
        story:
          'Shh! The baby seals are asleep, so we can’t stir. We’ve got 30 seconds.',
        task: 'Without stirring, dissolve all the sugar in 30 seconds or less.',
        hints: [
          'Leave the spoon still. What else can you change?',
          'Small grains have more surface touching the water.',
          'Use fine grains and the warmest water you can, up to 50 °C.',
        ],
        success:
          'Silent science! Heat and small grains did the job with no stirring.',
        support:
          'You have three helpers. One is having a rest, so give the other two more to do.',
      },
      { limit: 30, top: 50, quiet: 'yes' },
      { heat: 30, stir: 'stir', grains: 'lumps' },
      { heat: 50, stir: 'still', grains: 'fine' },
    ),
    split(
      {
        id: 'sv-final',
        stage: 7,
        name: 'The great muddle',
        story:
          'This is the worst one. Iron filings, sand and salt, all in one dry jar!',
        task: 'Plan four steps to collect the iron, the sand and the dry salt in separate piles.',
        hints: [
          'Which one can you pull out while everything is dry?',
          'Salt dissolves and sand does not. How could you use that?',
          'After you add water, filter, and then evaporate.',
        ],
        success:
          'Every pile is pure! You took out the iron, trapped the sand and recovered the salt. The lab is saved!',
        support:
          'Take out one thing at a time. After each step, ask what is left in the jar.',
      },
      { mix: 'iron,sand,salt', wet: 'no' },
      { s1: 'filter', s2: 'evaporate', s3: 'water', s4: 'magnet' },
      { s1: 'magnet', s2: 'water', s3: 'filter', s4: 'evaporate' },
    ),
  ],
  reviews: [
    dissolve(
      {
        id: 'sv-dissolving-review',
        stage: 4,
        name: 'One more spoonful',
        story:
          'The bees want some more. This time the water can only reach 30 °C, and we’ve got 20 seconds.',
        task: 'Dissolve all the sugar in 20 seconds or less.',
        hints: [
          'You can use all three helpers this time.',
          'Set the water as warm as it can go.',
          'Use 30 °C, stirring and fine grains.',
        ],
        success:
          'Buzzing! Warmer, stirred and finer: all three speed things up.',
        support: 'Change one thing and look at the time. Then change the next.',
      },
      { limit: 20, top: 30 },
      { heat: 10, stir: 'stir', grains: 'lumps' },
      { heat: 30, stir: 'stir', grains: 'fine' },
    ),
    mass(
      {
        id: 'sv-mass-review',
        stage: 4,
        name: 'Sweet and steady',
        story: 'I’m dissolving 20 grams of sugar in 100 grams of water.',
        task: 'Predict the balance reading for the solution, and say where the sugar is.',
        hints: [
          'The sugar has not left the jar.',
          'Put the two masses together.',
          'Work out 100 + 20.',
        ],
        success:
          '120 grams. Dissolving hides a solid, but it doesn’t remove it.',
        support:
          'Weigh yourself with a bag on. The bag still counts, even if it is under your coat.',
      },
      { water: 100, solid: 20, name: 'sugar' },
      { reading: 100, where: 'gone' },
      { reading: 120, where: 'mixed' },
    ),
    split(
      {
        id: 'sv-separating-review',
        stage: 4,
        name: 'Pebbles in the brine',
        story:
          'Someone dropped pebbles into my salt water. Can we get both back?',
        task: 'Collect the pebbles from the salt water first. Then get dry salt in one more step.',
        hints: [
          'Pebbles are big and do not dissolve.',
          'The salt will stay in the water until the water has gone.',
          'Take the pebbles out first, then evaporate the water.',
        ],
        success: 'Pebbles in one pile and salt in the other.',
        support:
          'Imagine lifting pasta out of salty water. What is left in the pan?',
      },
      { mix: 'pebbles,salt', wet: 'yes', first: 'pebbles' },
      { s1: 'evaporate', s2: 'magnet' },
      { s1: 'sieve', s2: 'evaporate' },
    ),
  ],
  bonus: split(
    {
      id: 'sv-bonus',
      stage: 8,
      name: 'Low-tide treasure',
      story:
        'A bonus jar! It’s sea water with iron filings, pebbles and sand, and salt dissolved in it.',
      task: 'Plan four steps to collect the iron, pebbles, sand and dry salt in separate piles.',
      hints: [
        'The jar is already wet, so you do not need to add water.',
        'Filter paper would trap everything that has not dissolved. What should come out before you use it?',
        'Use the magnet and the sieve first.',
      ],
      success: 'Four piles from one jar. That’s expert salvage!',
      support:
        'Take out the easy ones first: the magnetic one and the big one.',
    },
    { mix: 'iron,pebbles,sand,salt', wet: 'yes' },
    { s1: 'filter', s2: 'magnet', s3: 'water', s4: 'sieve' },
    { s1: 'magnet', s2: 'sieve', s3: 'filter', s4: 'evaporate' },
  ),
  misconceptions: {
    'too-slow-cold':
      'It is still dissolving. The water could be warmer, and that would speed it up.',
    'too-slow-still':
      'It is still dissolving. The water next to the sugar is already sweet, so get it moving.',
    'too-slow-lumps':
      'The outside of each lump has dissolved, but the middle has not. How could more of the sugar touch the water?',
    noisy:
      'The spoon clinked and woke the seals! Leave the water still, and use the other two helpers.',
    'gone-away':
      'The solid looks as if it has gone, but it is still in the jar in tiny pieces. You could get it back by evaporating the water.',
    'mass-lost':
      'You have only counted the water. The dissolved solid still has mass.',
    'mass-sum':
      'That is not quite balanced. The solution’s mass is the water and the dissolved solid added together.',
    'pebbles-first':
      'Heating first dries the pebbles and salt together. How could you lift out the pebbles while the salt is still dissolved?',
    'needs-water':
      'One step needs a liquid, but the jar was dry. Filtering and evaporating only work when there is water.',
    'filter-dissolved':
      'The salt went straight through. Filter paper traps solid grains, not salt that has dissolved.',
    together:
      'Two materials ended up in the same pile. What is different about them that a tool could use?',
    'still-wet':
      'There is still water in the jar, and anything dissolved is still in it. How could you take the water away?',
    'no-effect':
      'One of your steps did nothing to this mixture. Swap it for a step that matches what is in the jar.',
  },
  badges: {
    finish: 'Salvage Scientist',
    bounceBack: 'Try-again Tide',
    secure: 'Mixture Expert',
  },
  collectible: 'pearl',
  recap: [
    'A soluble solid dissolves faster in warmer water, when it is stirred and when its grains are smaller.',
    'A dissolved solid is still there, so the solution’s mass is the solid and the water together.',
    'Magnets, sieves, filters and evaporation each use a different property to separate a mixture.',
  ],
  sceneNotes:
    'A jar shows what is in the mixture. When an experiment runs, each step fills its own pile, so the learner can see what was collected and what is left. The dissolving clock comes from a simple model.',
  controls: (level) => {
    const { name } = level.goal;
    const missing = level.goal.total !== undefined;
    const tools = pickOptions(TOOLS, Object.keys(TOOLS));
    return controlsFor(level, {
      heat: range(
        'heat',
        'Water temperature',
        10,
        Number(level.goal.top ?? 50),
        10,
        ' °C',
      ),
      stir: choice('stir', 'Stirring', {
        still: 'Leave it still',
        stir: 'Stir it',
      }),
      grains: choice('grains', 'Sugar', {
        lumps: 'Large lumps',
        fine: 'Fine grains',
      }),
      reading: range(
        'reading',
        missing ? 'Mass of water' : 'Balance reading',
        80,
        160,
        10,
        ' g',
      ),
      where: choice('where', `Where is the ${name}?`, {
        gone: 'It has gone',
        mixed: 'Still there, spread through the water',
      }),
      s1: choice('s1', 'Step 1', tools),
      s2: choice('s2', 'Step 2', tools),
      s3: choice('s3', 'Step 3', tools),
      s4: choice('s4', 'Step 4', tools),
    });
  },
  evaluate: (level, setup) => {
    if (level.mode === 'dissolve') {
      if (level.goal.quiet && setup.stir === 'stir') return no('noisy');
      if (dissolveTime(setup) <= Number(level.goal.limit)) return yes;
      if (setup.grains === 'lumps') return no('too-slow-lumps');
      return no(
        setup.stir === 'still' && !level.goal.quiet
          ? 'too-slow-still'
          : 'too-slow-cold',
      );
    }
    if (level.mode === 'mass') {
      if (setup.where === 'gone') return no('gone-away');
      const reading = Number(setup.reading);
      if (reading === level.solution.reading) return yes;
      return no(reading === level.goal.water ? 'mass-lost' : 'mass-sum');
    }
    if (level.goal.first === 'pebbles' && setup.s1 === 'evaporate')
      return no('pebbles-first');
    const { piles, left, wet, idle, blocked } = separate(level, setup);
    if (blocked) return no('needs-water');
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
    if (level.mode === 'dissolve')
      return `${setup.grains === 'fine' ? 'Fine grains' : 'Large lumps'} of sugar in water at ${setup.heat} °C, ${setup.stir === 'stir' ? 'stirred' : 'left still'}. The time limit is ${level.goal.limit} seconds.`;
    if (level.mode === 'mass')
      return level.goal.total === undefined
        ? `${level.goal.water} g of water and ${level.goal.solid} g of ${level.goal.name}. Your prediction for the solution: ${setup.reading} g.`
        : `${level.goal.solid} g of ${level.goal.name} with ${setup.reading} g of water. The solution must be ${level.goal.total} g.`;
    return `In the jar: ${items(level.goal.mix)
      .map((solid) => SOLIDS[solid])
      .join(
        ', ',
      )}, ${level.goal.wet === 'yes' ? 'with water' : 'all dry'}. Your plan: ${stepsOf(
      setup,
    )
      .map((step) => TOOLS[step].toLowerCase())
      .join('; then ')}.`;
  },
};
