import { controlsFor, firstDifference, levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export const CHANGES: Readonly<Record<string, { name: string; undo: string }>> =
  {
    ice: { name: 'An ice cube has melted into water', undo: 'cool' },
    salt: { name: 'Salt has dissolved in water', undo: 'evaporate' },
    butter: { name: 'Butter has set hard in the fridge', undo: 'warm' },
    toast: { name: 'Bread has turned to burnt toast', undo: 'none' },
    chocolate: { name: 'Chocolate has melted in the sun', undo: 'cool' },
  };
const ACTIONS: Readonly<Record<string, string>> = {
  cool: 'Cool it down',
  warm: 'Warm it gently',
  evaporate: 'Let the water evaporate',
  none: 'Stop: this cannot be undone',
};
const LIQUIDS: Readonly<Record<string, string>> = {
  water: 'Water',
  vinegar: 'Vinegar',
  oil: 'Cooking oil',
};
const POWDERS: Readonly<Record<string, string>> = {
  salt: 'Salt',
  sugar: 'Sugar',
  bicarb: 'Bicarbonate of soda',
  sand: 'Sand',
};
const METALS: Readonly<Record<string, string>> = {
  iron: 'Iron nail',
  copper: 'Copper coin',
  plastic: 'Plastic peg',
};

export function reaction(setup: Setup): 'gas' | 'dissolves' | 'nothing' {
  if (setup.liquid === 'vinegar' && setup.powder === 'bicarb') return 'gas';
  return setup.liquid === 'oil' || setup.powder === 'sand'
    ? 'nothing'
    : 'dissolves';
}
export const rusts = (setup: Setup) =>
  setup.metal === 'iron' && setup.water === 'wet' && setup.air === 'open';

/** One observed result for the picture and its tested caption. */
export function mixObservation(setup: Setup) {
  const result = reaction(setup);
  return result === 'gas'
    ? { label: 'New gas!', detail: 'The balloon inflates as gas is produced.' }
    : result === 'dissolves'
      ? {
          label: 'It dissolved',
          detail: 'The visible powder disappears into the solution.',
        }
      : {
          label: 'No visible change',
          detail: 'The solid is still visible and the balloon remains flat.',
        };
}
export function rustObservation(level: Level, setup: Setup) {
  const rusty = level.goal.protect ? setup.coat !== 'paint' : rusts(setup);
  return {
    rusty,
    label: rusty ? 'Rust!' : 'No rust',
    detail: rusty
      ? 'Rust appears in this model.'
      : 'No rust appears in this model.',
  };
}
export function undoObservation(level: Level, setup: Setup) {
  const change = String(level.goal.change);
  const right = CHANGES[change].undo;
  const undone = setup.action === right && right !== 'none';
  const restored: Record<string, string> = {
    ice: 'Solid ice returned.',
    salt: 'Solid salt returned.',
    butter: 'The butter softened.',
    chocolate: 'The chocolate set again.',
  };
  return {
    undone,
    label: undone
      ? 'Undone!'
      : right === 'none' && setup.action !== 'none'
        ? 'Jammed!'
        : setup.action === 'none'
          ? 'Stopped'
          : 'Not reversed',
    detail: undone
      ? restored[change]
      : 'The original changed material remains.',
  };
}

const undo = levelsFor('undo', 'undo');
const mix = levelsFor('new', 'mix');
const rust = levelsFor('new', 'rust');
const pair = levelsFor('new', 'pair');
const undoPair = levelsFor('undo', 'pair');

export const undoMachine: GameDefinition = {
  id: 'undo-machine',
  title: 'The Undo Machine',
  genre: 'Investigation and simulation',
  setting:
    'An inventor’s kitchen, with a huge brass machine that can undo some changes but not others.',
  role: 'Inventor’s assistant',
  guide: { name: 'Tock', description: 'a patient clockwork tortoise' },
  intro: [
    'Tick, tock. I’m Tock, and this is the Undo Machine.',
    'It can bring back an ice cube or a pile of salt. But some changes make it jam!',
    'Help me find out which changes can be undone, and why the others can’t.',
  ],
  mission: 'Teach the Undo Machine which changes are reversible.',
  testLabel: 'Pull the lever',
  skills: [
    {
      id: 'undo',
      label: 'Undo reversible changes',
      objective:
        'Identify melting, freezing, evaporating, condensing and dissolving as reversible changes.',
      mechanic:
        'Choose what the machine should do, and whether the change made anything new.',
      evidence: 'Gets the first material back, or knows when to stop.',
    },
    {
      id: 'new',
      label: 'Spot new substances',
      objective:
        'Identify burning, rusting, baking, and vinegar with bicarbonate of soda as irreversible changes.',
      mechanic: 'Mix materials and set conditions to make something new.',
      evidence: 'Makes a new substance and names the evidence for it.',
    },
  ],
  levels: [
    undo(
      {
        id: 'um-tutorial',
        stage: 2,
        name: 'The puddle that was a cube',
        story: 'My ice cube has melted! Can the machine bring it back?',
        task: 'Choose what the machine should do, and whether melting made a new substance.',
        hints: [
          'What made the ice melt? Now think of the opposite.',
          'The puddle is still water, just in a different state.',
          'Cool it down. No new substance was made.',
        ],
        success:
          'Ice again! Melting is reversible, because it’s water all the way through.',
        support:
          'Think of an ice tray. You can melt and freeze the same water again and again.',
      },
      { change: 'ice' },
      { action: 'warm', made: 'new' },
      { action: 'cool', made: 'same' },
    ),
    mix(
      {
        id: 'um-guided',
        stage: 3,
        name: 'The balloon trick',
        story:
          'I’d like to blow up this balloon without using my breath. We need to make a gas!',
        task: 'Choose a liquid and a powder that make a new gas when they mix.',
        hints: [
          'Salt and sugar just dissolve in water. No new gas is made.',
          'You need a sour liquid from the kitchen.',
          'Mix vinegar with bicarbonate of soda.',
        ],
        success:
          'Fizz! They made carbon dioxide, a new gas that blew up the balloon.',
        support:
          'Look for bubbles that appear out of nowhere. They are a clue that something new is being made.',
      },
      {},
      { liquid: 'water', powder: 'salt' },
      { liquid: 'vinegar', powder: 'bicarb' },
    ),
    undo(
      {
        id: 'um-undo-2',
        stage: 4,
        name: 'Salty soup',
        story:
          'Oops. I tipped salt into a jug of water, and I can’t see it any more.',
        task: 'Choose how to get the salt back, and whether dissolving made a new substance.',
        hints: [
          'The salt is still in there, in tiny pieces.',
          'Cooling would not take the water away.',
          'If the water leaves as vapour, what is left behind?',
        ],
        success:
          'There’s my salt! The water evaporated and left it behind. Dissolving is reversible.',
        support:
          'Think of white marks on a rock after sea water has dried in the sun.',
      },
      { change: 'salt' },
      { action: 'cool', made: 'new' },
      { action: 'evaporate', made: 'same' },
    ),
    rust(
      {
        id: 'um-rust-1',
        stage: 4,
        name: 'The rust recipe',
        story:
          'One of my gears has gone orange and flaky. I want to find out exactly how that happens.',
        task: 'Choose the object and the conditions that will make rust.',
        hints: [
          'Only one of these objects can rust.',
          'Rust needs two more things. One of them falls from the sky.',
          'Iron rusts when it has both water and oxygen from the air.',
        ],
        success:
          'Rust! Iron, water and oxygen made a new, flaky orange substance.',
        support: 'Think of a bike left out in the rain. Which parts go orange?',
      },
      {},
      { metal: 'copper', water: 'dry', air: 'sealed' },
      { metal: 'iron', water: 'wet', air: 'open' },
    ),
    undo(
      {
        id: 'um-undo-3',
        stage: 4,
        name: 'Breakfast disaster',
        story:
          'I left the bread in the toaster for too long. It’s black! Can the machine fix it?',
        task: 'Choose what the machine should do, and whether burning made a new substance.',
        hints: [
          'Scrape it. Is the black part still bread?',
          'Would cooling the toast turn it back into soft, white bread?',
          'Burning makes new substances, so the machine must stop.',
        ],
        success:
          'Good call. Burnt toast has new substances in it, so it can’t turn back into bread.',
        support: 'Can you un-cook an egg? Some changes only go one way.',
      },
      { change: 'toast' },
      { action: 'cool', made: 'same' },
      { action: 'none', made: 'new' },
    ),
    pair(
      {
        id: 'um-candle',
        stage: 5,
        name: 'Two changes in one candle',
        story:
          'A grown-up has lit a candle. Look closely, because two different changes are happening.',
        task: 'Sort both changes, and choose the best evidence that something new was made.',
        hints: [
          'Runny wax near the flame sets hard again when it cools.',
          'Some of the wax burns in the flame, and that part never comes back.',
          'Which clue shows a new substance, not just a new shape?',
        ],
        success:
          'Well spotted! Melting wax is reversible. Burning wax makes new gases and soot.',
        support:
          'Imagine blowing the candle out. Which part would go back to how it was?',
      },
      { first: 'Wax melts', second: 'Wax burns', scene: 'candle' },
      { a: 'one-way', b: 'undo', clue: 'runny' },
      { a: 'undo', b: 'one-way', clue: 'gas' },
    ),
    undoPair(
      {
        id: 'um-chocolate',
        stage: 6,
        name: 'The melted cake topping',
        story:
          'I melted chocolate to go on a cake, and I baked the cake in the oven. What can the machine undo?',
        task: 'Sort both changes, and choose the best evidence that something new was made.',
        hints: [
          'What happens to melted chocolate when it cools?',
          'Could you get the eggs and flour back out of a cake?',
          'Being warm is not evidence of a new substance. Look for something that was not there before.',
        ],
        success:
          'Yes! The chocolate sets again, but a baked cake can’t become batter.',
        support:
          'Try to run each change backwards in your mind, like a film. Which film looks impossible?',
      },
      { first: 'Chocolate melts', second: 'Cake mixture bakes', scene: 'cake' },
      { a: 'one-way', b: 'undo', clue: 'runny' },
      { a: 'undo', b: 'one-way', clue: 'gas' },
    ),
    rust(
      {
        id: 'um-final',
        stage: 7,
        name: 'Save the machine',
        story:
          'The machine’s iron wheel must not rust! It has to work outside in the rain, so I’ll coat it.',
        task: 'The wheel is iron and the weather is wet. Choose a coating and the reason it works, and say if old rust can turn back into iron on its own.',
        hints: [
          'Rust needs iron, water and oxygen, all at once.',
          'If water and air cannot touch the iron, it cannot rust.',
          'Paint makes a barrier. Rust that has already formed is a new substance.',
        ],
        success:
          'The Undo Machine is safe! You know what it can undo and what it can’t.',
        support: 'Think of a raincoat. It works by keeping something out.',
      },
      { protect: 'yes' },
      { coat: 'salt-water', why: 'cold', back: 'yes' },
      { coat: 'paint', why: 'barrier', back: 'no' },
    ),
  ],
  reviews: [
    undo(
      {
        id: 'um-undo-review',
        stage: 4,
        name: 'Hard butter',
        story:
          'My butter has set hard in the fridge, and I need it soft again.',
        task: 'Choose what the machine should do, and whether setting made a new substance.',
        hints: [
          'It went hard because it got cold.',
          'It is still butter.',
          'Warm it gently. Nothing new was made.',
        ],
        success: 'Soft and spreadable. Setting and melting undo each other.',
        support:
          'Say what changed: was it the material, or only how warm it is?',
      },
      { change: 'butter' },
      { action: 'none', made: 'new' },
      { action: 'warm', made: 'same' },
    ),
    rust(
      {
        id: 'um-new-review',
        stage: 4,
        name: 'Another rusty test',
        story:
          'I’ve cleaned the test bench. Can you show me again how rust forms?',
        task: 'Choose the object and the conditions that will make rust.',
        hints: [
          'Which object is made of iron?',
          'A dry nail stays shiny.',
          'It needs iron, water and air together.',
        ],
        success: 'Orange flakes again. Rusting makes a new substance.',
        support:
          'It takes three things together. If one is missing, there is no rust.',
      },
      {},
      { metal: 'plastic', water: 'dry', air: 'open' },
      { metal: 'iron', water: 'wet', air: 'open' },
    ),
  ],
  bonus: undoPair(
    {
      id: 'um-bonus',
      stage: 8,
      name: 'The campfire',
      story:
        'A bonus from the ranger’s campfire. A log is burning, and there’s a steamy kettle above it.',
      task: 'Sort both changes, and choose the best evidence that something new was made.',
      hints: [
        'Water vapour from the kettle can condense on a cold plate.',
        'What is left when a log has burned?',
        'Ash, smoke and new gases were not there before.',
      ],
      success: 'Wonderful! Boiling water can be undone, but a burnt log can’t.',
      support: 'Which one could you catch, cool and pour back into the kettle?',
    },
    { first: 'Water boils', second: 'Wood burns', scene: 'fire' },
    { a: 'one-way', b: 'undo', clue: 'hot' },
    { a: 'undo', b: 'one-way', clue: 'gas' },
  ),
  misconceptions: {
    'wrong-undo':
      'The machine whirred, but it did not get the first material back. What caused the change? Try the opposite.',
    'cannot-undo':
      'The machine jammed. This change made new substances, so there is no way to turn it back.',
    'can-undo':
      'You stopped the machine, but this change can be undone. The first material is still there.',
    'says-new':
      'The right setting! But nothing new was made here. It is the same substance in a different state, or mixed in.',
    'says-same':
      'You were right to stop. Now think about why. Is the black part still the same substance?',
    'only-dissolves':
      'The powder dissolved, but no gas was made. Dissolving can be undone.',
    'no-reaction':
      'Nothing new happened there. One of these does not react with the other.',
    'not-iron': 'No rust there. Only iron, and steel made from it, can rust.',
    'rust-water': 'It stayed shiny. Iron needs water as well as air to rust.',
    'rust-air':
      'It stayed shiny. With no oxygen from the air, iron cannot rust.',
    'first-change':
      'Look at the first change again. If you let it cool, would you get the first material back?',
    'second-change':
      'Look at the second change again. Were any new substances made?',
    'weak-evidence':
      'That happens when things melt or warm up too. Look for something that was not there before.',
    coating:
      'Rust still formed. That coating lets water and air reach the iron.',
    reason:
      'You chose a coating that works. How does it stop rust? Remember the three things that rust needs.',
    'rust-back':
      'Rust is a new substance, so it does not turn back into iron on its own.',
  },
  badges: {
    finish: 'Chief Inventor',
    bounceBack: 'Rewind Ribbon',
    secure: 'Changes Expert',
  },
  collectible: 'brass cog',
  recap: [
    'Melting, freezing, evaporating, condensing and dissolving can be undone. No new substance is made.',
    'Burning, rusting and baking make new substances, so they cannot simply be undone.',
    'New gases, ash or rust are clues that a change is irreversible.',
  ],
  sceneNotes:
    'The machine has a window for the material before and after the lever is pulled. New gas fills a balloon, rust appears only when iron, water and oxygen meet, and paired changes are shown side by side.',
  controls: (level) =>
    controlsFor(level, {
      action: choice('action', 'Set the machine to', ACTIONS),
      made: choice('made', 'Did the change make a new substance?', {
        same: 'No, nothing new',
        new: 'Yes, something new',
      }),
      liquid: choice('liquid', 'Liquid', LIQUIDS),
      powder: choice('powder', 'Powder', POWDERS),
      metal: choice('metal', 'Object', METALS),
      water: choice('water', 'Water', {
        dry: 'Keep it dry',
        wet: 'Make it wet',
      }),
      air: choice('air', 'Air', {
        sealed: 'Seal out the air',
        open: 'Leave it open to the air',
      }),
      a: choice('a', `${level.goal.first}`, {
        undo: 'Can be undone',
        'one-way': 'Cannot be undone',
      }),
      b: choice('b', `${level.goal.second}`, {
        undo: 'Can be undone',
        'one-way': 'Cannot be undone',
      }),
      clue: choice('clue', 'Best evidence of something new', {
        runny: 'It became runny',
        gas:
          level.goal.scene === 'cake'
            ? 'New gas bubbles and a new, firm crumb'
            : 'New gases, and soot or ash',
        hot: 'It got hot',
      }),
      coat: choice('coat', 'Coating', {
        paint: 'A layer of paint',
        'salt-water': 'A splash of salty water',
        none: 'No coating',
      }),
      why: choice('why', 'It works because', {
        barrier: 'It keeps water and air away',
        cold: 'It keeps the iron cold',
      }),
      back: choice('back', 'Can old rust turn back into iron on its own?', {
        yes: 'Yes',
        no: 'No',
      }),
    }),
  evaluate: (level, setup) => {
    switch (level.mode) {
      case 'undo': {
        const right = CHANGES[level.goal.change].undo;
        if (setup.action !== right)
          return no(
            right === 'none'
              ? 'cannot-undo'
              : setup.action === 'none'
                ? 'can-undo'
                : 'wrong-undo',
          );
        if (setup.made === level.solution.made) return yes;
        return no(right === 'none' ? 'says-same' : 'says-new');
      }
      case 'mix': {
        const result = reaction(setup);
        if (result === 'gas') return yes;
        return no(result === 'dissolves' ? 'only-dissolves' : 'no-reaction');
      }
      case 'pair':
        return firstDifference(setup, level.solution, {
          a: 'first-change',
          b: 'second-change',
          clue: 'weak-evidence',
        });
      default:
        if (level.goal.protect)
          return firstDifference(setup, level.solution, {
            coat: 'coating',
            why: 'reason',
            back: 'rust-back',
          });
        if (setup.metal !== 'iron') return no('not-iron');
        if (setup.water === 'dry') return no('rust-water');
        return rusts(setup) ? yes : no('rust-air');
    }
  },
  describe: (level, setup, tested = false) => {
    const evidence = (observation: { label: string; detail: string }) =>
      tested
        ? ` Observed: ${observation.label}${/[.!?]$/.test(observation.label) ? '' : '.'} ${observation.detail}`
        : '';
    switch (level.mode) {
      case 'undo':
        return `${CHANGES[level.goal.change].name}. The machine is set to: ${ACTIONS[setup.action].toLowerCase()}.${evidence(undoObservation(level, setup))}`;
      case 'mix':
        return `A bottle with a balloon on top. In the bottle: ${LIQUIDS[setup.liquid].toLowerCase()} and ${POWDERS[setup.powder].toLowerCase()}.${evidence(mixObservation(setup))}`;
      case 'pair':
        return `Two changes side by side. ${level.goal.first}: ${setup.a === 'undo' ? 'can be undone' : 'cannot be undone'}. ${level.goal.second}: ${setup.b === 'undo' ? 'can be undone' : 'cannot be undone'}.`;
      default:
        if (level.goal.protect)
          return `An iron wheel in the rain. Coating: ${{ paint: 'paint', 'salt-water': 'salty water', none: 'none' }[String(setup.coat)]}.${evidence(rustObservation(level, setup))}`;
        return `${METALS[setup.metal]}, ${setup.water === 'wet' ? 'wet' : 'dry'}, ${setup.air === 'open' ? 'open to the air' : 'air excluded in the model'}.${evidence(rustObservation(level, setup))}`;
    }
  },
};
