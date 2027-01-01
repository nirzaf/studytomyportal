import { levelsFor, pickOptions } from './level';
import { choice, no, range, yes, type GameDefinition } from './types';

export const HABITATS: Readonly<
  Record<string, { label: string; colour: string }>
> = {
  pond: { label: 'Pond', colour: '#7fc4e8' },
  hedgerow: { label: 'Hedgerow', colour: '#6fae5a' },
  woodland: { label: 'Woodland floor', colour: '#8a6a45' },
  seashore: { label: 'Seashore', colour: '#f2ddae' },
};

export const CREATURES: Readonly<Record<string, string>> = {
  frog: 'Frog',
  dormouse: 'Hazel the dormouse',
  woodlouse: 'Woodlouse',
  crab: 'Crab',
  bluebell: 'Bluebells',
  ladybird: 'Ladybirds',
  hedgehog: 'Hedgehog',
  robin: 'Robin',
  earthworm: 'Earthworms',
  newt: 'Newts',
};

/** The same names for a group: every level is about more than one. */
const GROUPS: Readonly<Record<string, string>> = {
  ...CREATURES,
  frog: 'Frogs',
  dormouse: 'Dormice',
  woodlouse: 'Woodlice',
  crab: 'Crabs',
  hedgehog: 'Hedgehogs',
  robin: 'Robins',
};

const PROVIDES: Readonly<Record<string, string>> = {
  'swim-eggs': 'Water to swim in and lay eggs in',
  'salty-pools': 'Salty rock pools to hide and feed in',
  'shady-soil': 'Shady, damp soil to grow in',
  'branches-berries': 'Branches for a nest and berries to eat',
  'pondweed-eggs': 'Pondweed to lay eggs on and hide among',
  'dry-sand': 'Dry sand to bask on all day',
  'tree-branches': 'High branches to climb and swing from',
};

const FOODS: Readonly<Record<string, string>> = {
  'nuts-berries': 'Hazelnuts and berries',
  seaweed: 'Seaweed from the shore',
  pondweed: 'Pondweed from the pond',
  fish: 'Small fish',
  'flies-slugs': 'Flies, slugs and other small animals',
  hazelnuts: 'Hazelnuts',
  'beetles-worms': 'Beetles, worms and slugs',
  'tiny-shellfish': 'Tiny shellfish and bits of seaweed',
  'grass-seeds': 'Dry grass seeds',
};

const SHELTERS: Readonly<Record<string, string>> = {
  'hedge-nest': 'A nest woven in the hedge branches',
  'rock-pool': 'A crack beside a rock pool',
  'pond-reeds': 'Reeds and lily pads at the pond edge',
  'sand-burrow': 'A burrow in dry sand',
  'leaf-pile': 'A pile of dry leaves under the hedge',
  'bare-path': 'A bare, sunny path with nothing to hide under',
  'rock-cracks': 'Cracks between wet seashore rocks',
};

const SPOTS: Readonly<Record<string, string>> = {
  'under-log': 'Under a damp log',
  'sunny-path': 'On a dry, sunny path',
  'pond-water': 'In the pond water',
  'hot-stone': 'On a hot, dry stone',
  'sunny-leaves': 'On sunny leaves with aphids',
  'dark-soil': 'In dark soil underground',
  'leaf-litter': 'In damp leaf litter',
  'beach-sand': 'On dry beach sand',
};

const CONDITIONS: Readonly<Record<string, string>> = {
  'damp-dark': 'Damp and dark',
  'dry-bright': 'Dry and bright',
  'salty-wet': 'Salty and wet',
  'cold-windy': 'Cold and windy',
  'bright-warm': 'Bright and warm, with food nearby',
};

const pick = (names: Readonly<Record<string, string>>, list: unknown) =>
  pickOptions(names, String(list).split(','));
const habitatOptions = (list: unknown) =>
  Object.fromEntries(
    String(list)
      .split(',')
      .map((key) => [key, HABITATS[key]?.label ?? key]),
  );

export const creatureLabel = (key: unknown): string =>
  CREATURES[String(key)] ?? 'The living thing';
export const habitatLabel = (key: unknown): string =>
  HABITATS[String(key)]?.label ?? 'a habitat';

/** The learner's own choices in words, for the picture. */
export const choiceLabel = (setup: Readonly<Record<string, unknown>>) => ({
  provides: PROVIDES[String(setup.provides)] ?? '',
  food: FOODS[String(setup.food)] ?? '',
  shelter: SHELTERS[String(setup.shelter)] ?? '',
  spot: SPOTS[String(setup.spot)] ?? '',
  condition: CONDITIONS[String(setup.condition)] ?? '',
});

const home = levelsFor('home', 'home');
const needs = levelsFor('needs', 'needs');
const micro = levelsFor('micro', 'micro');

const qty = (label: string, max = 6) => ({
  qtyLabel: label,
  qtyMin: 1,
  qtyMax: max,
  qtyStep: 1,
});

export const hedgerowHomes: GameDefinition = {
  id: 'hedgerow-homes',
  title: 'Hedgerow Homes',
  genre: 'Habitat building simulation',
  setting:
    'A hedgerow cross-section with a pond, a log, leaf litter and the seashore beyond.',
  role: 'Habitat helper',
  guide: {
    name: 'Hazel',
    description: 'a dormouse who knows every nook of the hedgerow',
  },
  intro: [
    'Hello, I’m Hazel the dormouse. This hedgerow is my home — it gives me food, water and a safe place to sleep.',
    'Every living thing needs a habitat that gives it what it needs. Some homes are tiny, under a single log!',
    'Help me find the right home for each creature and plant, and stock each habitat with food, water and shelter.',
  ],
  mission:
    'Give every living thing in the hedgerow a home that meets its needs.',
  testLabel: 'Visit the habitat',
  skills: [
    {
      id: 'home',
      label: 'Match living things to habitats',
      objective:
        'Match animals and plants to a habitat — pond, hedgerow, woodland floor or seashore — that provides what they need.',
      mechanic:
        'Place a living thing in a habitat zone, name what the habitat provides, and add enough of what it needs.',
      evidence:
        'Chooses a habitat that provides food, water, shelter or the right conditions.',
    },
    {
      id: 'needs',
      label: 'Stock a habitat with what is needed',
      objective:
        'Explain that a habitat provides food, water and shelter, and choose suitable food and shelter for a living thing.',
      mechanic:
        'Stock a habitat with the right food and shelter and enough feeding or hiding places.',
      evidence: 'Food and shelter both suit the living thing and its habitat.',
    },
    {
      id: 'micro',
      label: 'Explore microhabitats',
      objective:
        'Describe microhabitats such as under a log or in leaf litter, and match minibeasts to the damp, dark or sunny conditions they need.',
      mechanic:
        'Choose a tiny spot and its conditions, then add enough logs, leaves or clusters for the group.',
      evidence:
        'Matches a minibeast to a microhabitat with the conditions it needs.',
    },
  ],
  levels: [
    home(
      {
        id: 'hh-tutorial',
        stage: 2,
        name: 'A home for Frog',
        story:
          'I’m Hazel. Frog has arrived with five friends — six frogs in all. Each lily pad can hold 2 frogs.',
        task: 'Choose Frog’s habitat, what it provides, and enough lily pads for 6 frogs.',
        hints: [
          'Frog swims and lays eggs in water.',
          'A hedgerow has no water to swim in.',
          'Frogs live in a pond. Count in twos: 2, 4, 6 — that is 3 pads.',
        ],
        success:
          'Plop! Six happy frogs on three lily pads. The pond gives them water to swim and lay eggs in.',
        support:
          'Think of where you would find frogspawn in spring. It is always in water.',
      },
      {
        creature: 'frog',
        habitats: 'pond,hedgerow,woodland,seashore',
        provides: 'swim-eggs,dry-sand,tree-branches,shady-soil',
        ...qty('Lily pads'),
      },
      { habitat: 'hedgerow', provides: 'tree-branches', qty: 1 },
      { habitat: 'pond', provides: 'swim-eggs', qty: 3 },
    ),
    needs(
      {
        id: 'hh-guided',
        stage: 3,
        name: 'Stock Hazel’s hedge',
        story:
          'My hedgerow has a stream for drinking. Six dormice live here, and each berry bush can feed 2 of us.',
        task: 'Choose our food, our shelter, and enough berry bushes for 6 dormice.',
        hints: [
          'Dormice nibble nuts and berries from the hedge.',
          'We sleep in a round nest woven in the branches.',
          'Count in twos to 6: that is 3 berry bushes.',
        ],
        success:
          'Hazelnuts, berries and a cosy nest in the hedge, with the stream nearby. Home sweet home!',
        support:
          'A habitat is more than a bed. It must also provide food and water.',
      },
      {
        creature: 'dormouse',
        habitat: 'hedgerow',
        foods: 'nuts-berries,seaweed,pondweed,fish',
        shelters: 'hedge-nest,rock-pool,pond-reeds,sand-burrow',
        ...qty('Berry bushes'),
      },
      { food: 'seaweed', shelter: 'rock-pool', qty: 1 },
      { food: 'nuts-berries', shelter: 'hedge-nest', qty: 3 },
    ),
    micro(
      {
        id: 'hh-under-log',
        stage: 4,
        name: 'Under the log',
        story:
          'Ten woodlice are looking for a tiny home. One log can shelter 5 woodlice. Woodlice dry out quickly in the sun.',
        task: 'Choose their tiny spot, the conditions they need, and enough logs for 10 woodlice.',
        hints: [
          'Woodlice need to stay damp or they dry out.',
          'Look for somewhere dark where the sun cannot reach.',
          'Under a damp log is damp and dark. Two logs shelter 10 woodlice.',
        ],
        success:
          'Under the damp, dark log, all ten woodlice are safe and moist. A perfect microhabitat!',
        support:
          'A microhabitat is a very small home, like the space under one log.',
      },
      {
        creature: 'woodlouse',
        spots: 'under-log,sunny-path,pond-water,hot-stone',
        conditions: 'damp-dark,dry-bright,salty-wet,cold-windy',
        sunnySpot: 'sunny-path',
        ...qty('Logs', 5),
      },
      { spot: 'sunny-path', condition: 'dry-bright', qty: 1 },
      { spot: 'under-log', condition: 'damp-dark', qty: 2 },
    ),
    home(
      {
        id: 'hh-crab-home',
        stage: 4,
        name: 'Crab’s salty home',
        story:
          'Eight crabs have scuttled in. Each rock pool can shelter 2 crabs when the sea goes out.',
        task: 'Choose Crab’s habitat, what it provides, and enough rock pools for 8 crabs.',
        hints: [
          'Crabs need salty sea water, not pond water.',
          'Rock pools stay full of sea water when the tide goes out.',
          'Count in twos to 8: that is 4 rock pools.',
        ],
        success:
          'Eight crabs tucked into salty rock pools, safe until the sea returns.',
        support: 'Think of a beach holiday. Where do you find crabs hiding?',
      },
      {
        creature: 'crab',
        habitats: 'seashore,pond,hedgerow,woodland',
        provides: 'salty-pools,swim-eggs,branches-berries,shady-soil',
        ...qty('Rock pools'),
      },
      { habitat: 'pond', provides: 'swim-eggs', qty: 2 },
      { habitat: 'seashore', provides: 'salty-pools', qty: 4 },
    ),
    needs(
      {
        id: 'hh-frog-needs',
        stage: 4,
        name: 'Frog’s pond pantry',
        story:
          'The pond already gives Frog water. Eight frogs hide here, and each clump of reeds can hide 2 frogs.',
        task: 'Choose Frog’s food, Frog’s shelter, and enough reed clumps for 8 frogs.',
        hints: [
          'Frogs catch flies and slugs with their long tongues.',
          'Reeds and lily pads give frogs somewhere damp to hide.',
          'Count in twos to 8: that is 4 clumps of reeds.',
        ],
        success:
          'Flies to catch, reeds to hide in, and pond water all around. Frog has everything needed!',
        support: 'Food, water and shelter — a good habitat provides all three.',
      },
      {
        creature: 'frog',
        habitat: 'pond',
        foods: 'flies-slugs,hazelnuts,seaweed,grass-seeds',
        shelters: 'pond-reeds,hedge-nest,sand-burrow,rock-pool',
        ...qty('Reed clumps'),
      },
      { food: 'hazelnuts', shelter: 'hedge-nest', qty: 1 },
      { food: 'flies-slugs', shelter: 'pond-reeds', qty: 4 },
    ),
    home(
      {
        id: 'hh-bluebells',
        stage: 5,
        name: 'Bluebells in the shade',
        story:
          'Plants need habitats too! Ten bluebells are ready to plant. Each shady patch can grow 5 bluebells.',
        task: 'Choose the bluebells’ habitat, what it provides, and enough shady patches for 10 bluebells.',
        hints: [
          'Bluebells grow under trees, where the soil stays damp.',
          'Salty sea water would harm them.',
          'The woodland floor is shady and damp. Two patches grow 10 bluebells.',
        ],
        success:
          'A carpet of blue under the trees! Plants need the right habitat, just like animals.',
        support:
          'Think of a spring woodland walk. Bluebells grow in the shade of the trees.',
      },
      {
        creature: 'bluebell',
        plant: 'yes',
        habitats: 'woodland,seashore,pond',
        provides: 'shady-soil,salty-pools,swim-eggs,dry-sand',
        ...qty('Shady patches', 5),
      },
      { habitat: 'seashore', provides: 'salty-pools', qty: 1 },
      { habitat: 'woodland', provides: 'shady-soil', qty: 2 },
    ),
    micro(
      {
        id: 'hh-ladybirds',
        stage: 6,
        name: 'Ladybirds in the sun',
        story:
          'Not every minibeast wants damp and dark! Eight ladybirds are hunting aphids to eat. Each leaf cluster can hold 4 ladybirds.',
        task: 'Choose their tiny spot, the conditions they need, and enough leaf clusters for 8 ladybirds.',
        hints: [
          'Ladybirds hunt aphids on plant leaves.',
          'They are active in warm sunshine, unlike woodlice.',
          'Sunny leaves are bright and warm. Two clusters hold 8 ladybirds.',
        ],
        success:
          'Ladybirds munching aphids in the sunshine. Different minibeasts need different microhabitats!',
        support:
          'Compare the woodlouse and the ladybird. One hides from the sun, the other hunts in it.',
      },
      {
        creature: 'ladybird',
        spots: 'sunny-leaves,under-log,pond-water,dark-soil',
        conditions: 'bright-warm,damp-dark,salty-wet,cold-windy',
        dampSpot: 'under-log',
        ...qty('Leaf clusters', 5),
      },
      { spot: 'under-log', condition: 'damp-dark', qty: 1 },
      { spot: 'sunny-leaves', condition: 'bright-warm', qty: 2 },
    ),
    needs(
      {
        id: 'hh-final',
        stage: 7,
        name: 'Hedgehog’s leafy bed',
        story:
          'Autumn is here. Three hedgehogs need a hedgerow home for winter, with water from the stream. Each hedgehog needs its own leaf pile.',
        task: 'Choose the hedgehogs’ food, their shelter, and enough leaf piles for 3 hedgehogs.',
        hints: [
          'Hedgehogs snuffle up beetles, worms and slugs at night.',
          'A pile of dry leaves under the hedge makes a cosy winter bed.',
          'Three hedgehogs each need one pile, so make 3 piles.',
        ],
        success:
          'Beetles to eat, leafy beds to sleep in, and stream water nearby. The hedgehogs are ready for winter!',
        support:
          'Food, water and shelter, in the right habitat — you have done it all.',
      },
      {
        creature: 'hedgehog',
        habitat: 'hedgerow',
        foods: 'beetles-worms,pondweed,seaweed,hazelnuts',
        shelters: 'leaf-pile,rock-pool,pond-reeds,bare-path',
        ...qty('Leaf piles'),
      },
      { food: 'pondweed', shelter: 'bare-path', qty: 1 },
      { food: 'beetles-worms', shelter: 'leaf-pile', qty: 3 },
    ),
  ],
  reviews: [
    home(
      {
        id: 'hh-home-review',
        stage: 4,
        name: 'Robin’s hedge home',
        story:
          'Robin is looking for a home with a place to nest and food to find. In autumn, 4 birds will visit for berries, and each berry bush can feed 2 of them.',
        task: 'Choose Robin’s habitat, what it provides, and enough berry bushes for 4 birds.',
        hints: [
          'Robins build nests in hedge branches.',
          'Robins eat insects, and berries in autumn and winter.',
          'Count in twos to 4: that is 2 berry bushes.',
        ],
        success:
          'A nest in the branches, and berries to eat in autumn. The hedgerow provides both!',
        support: 'Where do garden birds hide their nests in spring?',
      },
      {
        creature: 'robin',
        habitats: 'hedgerow,pond,seashore',
        provides: 'branches-berries,swim-eggs,salty-pools,dry-sand',
        ...qty('Berry bushes'),
      },
      { habitat: 'pond', provides: 'swim-eggs', qty: 1 },
      { habitat: 'hedgerow', provides: 'branches-berries', qty: 2 },
    ),
    needs(
      {
        id: 'hh-needs-review',
        stage: 4,
        name: 'Crab’s rock pool feast',
        story:
          'The seashore gives Crab salty water. Six crabs are feeding here, and each rock pool can shelter 2 crabs.',
        task: 'Choose Crab’s food, Crab’s shelter, and enough rock pools for 6 crabs.',
        hints: [
          'Crabs pick at tiny shellfish and bits of seaweed.',
          'Cracks between wet rocks keep crabs damp and hidden.',
          'Count in twos to 6: that is 3 rock pools.',
        ],
        success:
          'Food to pick at, cracks to hide in, and salty water all around. Crab is content!',
        support: 'Food, water and shelter — check all three for Crab.',
      },
      {
        creature: 'crab',
        habitat: 'seashore',
        foods: 'tiny-shellfish,hazelnuts,flies-slugs,grass-seeds',
        shelters: 'rock-cracks,hedge-nest,pond-reeds,sand-burrow',
        ...qty('Rock pools'),
      },
      { food: 'hazelnuts', shelter: 'hedge-nest', qty: 1 },
      { food: 'tiny-shellfish', shelter: 'rock-cracks', qty: 3 },
    ),
    micro(
      {
        id: 'hh-micro-review',
        stage: 4,
        name: 'Worms in the leaf litter',
        story:
          'Twelve earthworms are looking for a tiny home. Each pile of leaf litter can shelter 4 worms. Worms must stay damp.',
        task: 'Choose their tiny spot, the conditions they need, and enough leaf piles for 12 worms.',
        hints: [
          'Earthworms dry out in sunshine.',
          'Fallen leaves keep the ground damp and dark.',
          'Count in fours: 4, 8, 12 — that is 3 leaf piles.',
        ],
        success:
          'Damp, dark leaf litter for all twelve worms. They will help the soil stay healthy.',
        support:
          'Think of the woodlice under the log. Worms need similar conditions.',
      },
      {
        creature: 'earthworm',
        spots: 'leaf-litter,sunny-path,pond-water,beach-sand',
        conditions: 'damp-dark,dry-bright,salty-wet,cold-windy',
        sunnySpot: 'sunny-path',
        ...qty('Leaf piles', 5),
      },
      { spot: 'sunny-path', condition: 'dry-bright', qty: 1 },
      { spot: 'leaf-litter', condition: 'damp-dark', qty: 3 },
    ),
  ],
  bonus: home(
    {
      id: 'hh-bonus',
      stage: 8,
      name: 'Newts in the pondweed',
      story:
        'Eight newts have arrived for spring. Each clump of pondweed can hide 2 newts, and they lay their eggs on its leaves.',
      task: 'Choose the newts’ habitat, what it provides, and enough pondweed clumps for 8 newts.',
      hints: [
        'Newts swim and lay eggs in water, like frogs.',
        'Pondweed gives them leaves for eggs and places to hide.',
        'Count in twos to 8: that is 4 clumps of pondweed.',
      ],
      success:
        'Eight newts hiding among the pondweed, with eggs folded into its leaves. Splendid!',
      support: 'Newts are cousins of frogs. They need water too.',
    },
    {
      creature: 'newt',
      habitats: 'pond,hedgerow,seashore,woodland',
      provides: 'pondweed-eggs,branches-berries,salty-pools,dry-sand',
      ...qty('Pondweed clumps'),
    },
    { habitat: 'hedgerow', provides: 'branches-berries', qty: 1 },
    { habitat: 'pond', provides: 'pondweed-eggs', qty: 4 },
  ),
  misconceptions: {
    'not-just-food':
      'Food alone is not enough. That habitat does not give this living thing the water, shelter or conditions it needs, so it could not live there.',
    'plants-need-homes':
      'Plants need the right habitat too. That place does not give bluebells the shady, damp soil they need to grow.',
    'wrong-need':
      'That is not what this living thing needs from its habitat. Think about how it lives, feeds and shelters.',
    'more-than-a-house':
      'A habitat is more than a house or bed. It must also provide the right food and water, and that food does not suit this living thing.',
    'wrong-shelter':
      'That shelter does not keep this living thing safe and in the right conditions. Choose shelter in its own habitat.',
    'not-all-sunny':
      'Not all minibeasts like dry, sunny places. This one dries out in the sun and needs somewhere damp and dark.',
    'not-all-damp':
      'Not all minibeasts want damp and dark. This one hunts for food in bright, warm sunshine.',
    'wrong-spot':
      'That tiny spot does not give this minibeast the conditions it needs. Think about where you would really find it.',
    'wrong-condition':
      'Those are not the conditions this minibeast needs in its microhabitat. Think about damp or dry, dark or bright.',
    'too-few':
      'There are not enough for the whole group. Count again in groups to see how many are needed.',
    'too-many':
      'That is more than the group needs. Count again in groups to find just enough.',
  },
  badges: {
    finish: 'Hedgerow Hero',
    bounceBack: 'Second-home Star',
    secure: 'Habitat Expert',
  },
  collectible: 'hazelnut',
  recap: [
    'A habitat provides food, water and shelter. It is more than just a house.',
    'Frogs and newts need pond water, crabs need salty rock pools, dormice and robins find food and nesting places in the hedgerow, and bluebells grow on the shady woodland floor.',
    'Microhabitats are tiny homes. Woodlice and worms need damp, dark places, but ladybirds hunt in sunny leaves.',
  ],
  sceneNotes:
    'A hedgerow cross-section shows the pond, hedge, woodland floor with a log and leaf litter, and the seashore. The chosen habitat is highlighted, creatures gather there, and counts of pads, bushes, logs or piles match the setup.',
  controls: (level) => {
    const count = range(
      'qty',
      String(level.goal.qtyLabel),
      Number(level.goal.qtyMin),
      Number(level.goal.qtyMax),
      Number(level.goal.qtyStep),
    );
    if (level.mode === 'home')
      return [
        choice('habitat', 'Habitat', habitatOptions(level.goal.habitats)),
        choice(
          'provides',
          'What it provides',
          pick(PROVIDES, level.goal.provides),
        ),
        count,
      ];
    if (level.mode === 'needs')
      return [
        choice('food', 'Food', pick(FOODS, level.goal.foods)),
        choice('shelter', 'Shelter', pick(SHELTERS, level.goal.shelters)),
        count,
      ];
    return [
      choice('spot', 'Tiny spot', pick(SPOTS, level.goal.spots)),
      choice(
        'condition',
        'Conditions',
        pick(CONDITIONS, level.goal.conditions),
      ),
      count,
    ];
  },
  evaluate: (level, setup) => {
    const solution = level.solution;
    if (level.mode === 'home') {
      if (setup.habitat !== solution.habitat)
        return no(
          level.goal.plant === 'yes' ? 'plants-need-homes' : 'not-just-food',
        );
      if (setup.provides !== solution.provides) return no('wrong-need');
    } else if (level.mode === 'needs') {
      if (setup.food !== solution.food) return no('more-than-a-house');
      if (setup.shelter !== solution.shelter) return no('wrong-shelter');
    } else {
      if (setup.spot !== solution.spot) {
        if (setup.spot === level.goal.sunnySpot) return no('not-all-sunny');
        if (setup.spot === level.goal.dampSpot) return no('not-all-damp');
        return no('wrong-spot');
      }
      if (setup.condition !== solution.condition) return no('wrong-condition');
    }
    if (Number(setup.qty) < Number(solution.qty)) return no('too-few');
    return Number(setup.qty) > Number(solution.qty) ? no('too-many') : yes;
  },
  describe: (level, setup) => {
    const creature = GROUPS[String(level.goal.creature)] ?? 'The living things';
    if (level.mode === 'home')
      return `${creature} are placed ${/^(woodland|seashore)$/.test(String(setup.habitat)) ? 'on' : 'in'} the ${habitatLabel(setup.habitat).toLowerCase()}, which you say provides: ${PROVIDES[String(setup.provides)]?.toLowerCase() ?? 'something'}. ${level.goal.qtyLabel}: ${setup.qty}.`;
    if (level.mode === 'needs')
      return `The ${habitatLabel(level.goal.habitat).toLowerCase()} is stocked with ${FOODS[String(setup.food)]?.toLowerCase() ?? 'food'} and shelter: ${SHELTERS[String(setup.shelter)]?.toLowerCase() ?? 'shelter'}. ${level.goal.qtyLabel}: ${setup.qty}.`;
    return `${creature} are in this microhabitat: ${SPOTS[String(setup.spot)]?.toLowerCase() ?? 'a tiny spot'}, where it is ${CONDITIONS[String(setup.condition)]?.toLowerCase() ?? 'just right'}. ${level.goal.qtyLabel}: ${setup.qty}.`;
  },
};
