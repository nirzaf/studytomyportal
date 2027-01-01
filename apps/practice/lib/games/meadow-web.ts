import { firstDifference, items, levelsFor, pickOptions } from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export const LIVING: Readonly<
  Record<string, { name: string; eats: readonly string[] }>
> = {
  clover: { name: 'Clover', eats: [] },
  grass: { name: 'Grass', eats: [] },
  berries: { name: 'Berries', eats: [] },
  oak: { name: 'Oak leaves', eats: [] },
  pondweed: { name: 'Pondweed', eats: [] },
  snail: { name: 'Snail', eats: ['clover'] },
  rabbit: { name: 'Rabbit', eats: ['clover', 'grass'] },
  caterpillar: { name: 'Caterpillar', eats: ['oak'] },
  tadpole: { name: 'Tadpole', eats: ['pondweed'] },
  larva: { name: 'Dragonfly larva', eats: ['tadpole'] },
  thrush: { name: 'Thrush', eats: ['snail', 'berries'] },
  bluetit: { name: 'Blue tit', eats: ['caterpillar'] },
  hawk: { name: 'Hawk', eats: ['thrush', 'bluetit', 'rabbit'] },
  fox: { name: 'Fox', eats: ['rabbit', 'berries'] },
  heron: { name: 'Heron', eats: ['larva'] },
};
const names = Object.fromEntries(
  Object.entries(LIVING).map(([id, { name }]) => [id, name]),
);
const isPlant = (id: string) => LIVING[id].eats.length === 0;

/** Feeding links between the living things in one level: food first, eater second. */
export function links(level: Level): [string, string][] {
  const web = items(level.goal.web);
  return web.flatMap((eater) =>
    LIVING[eater].eats
      .filter((food) => web.includes(food))
      .map((food): [string, string] => [food, eater]),
  );
}
function dietOf(level: Level, id: string) {
  const food = links(level)
    .filter(([, eater]) => eater === id)
    .map(([item]) => item);
  const plants = food.some(isPlant);
  const animals = food.some((item) => !isPlant(item));
  return plants && animals ? 'both' : plants ? 'plants' : 'animals';
}
function huntOf(level: Level, id: string) {
  const hunts = dietOf(level, id) !== 'plants';
  const hunted = links(level).some(([food]) => food === id);
  return hunts && hunted ? 'both' : hunts ? 'predator' : 'prey';
}
/** The right card for one or two animals in a web. */
const cards = (web: string, ...ids: string[]): Setup => {
  const level = { goal: { web } } as unknown as Level;
  return Object.fromEntries(
    ids.flatMap((id, i) => [
      [`diet${i + 1}`, dietOf(level, id)],
      [`hunt${i + 1}`, huntOf(level, id)],
    ]),
  );
};
export const chainOf = (setup: Setup) =>
  ['s1', 's2', 's3', 's4']
    .filter((key) => key in setup)
    .map((key) => String(setup[key]));

const chain = levelsFor('chains', 'chain');
const card = levelsFor('roles', 'role');
const predict = levelsFor('changes', 'predict');

export const meadowWeb: GameDefinition = {
  id: 'meadow-web',
  title: 'Meadow Web Keepers',
  genre: 'Ecosystem simulation',
  setting:
    'Bramble Meadow, with a pond, an oak tree and a hedge full of berries.',
  role: 'Meadow keeper',
  guide: {
    name: 'Bramble',
    description: 'a watchful hedgehog who knows everyone in the meadow',
  },
  intro: [
    'Shh, tread softly. I’m Bramble, and this is my meadow.',
    'Everything here is linked by food. Energy starts with the Sun and passes along.',
    'Build the food chains, learn who eats what and work out what happens when something changes.',
  ],
  mission: 'Rebuild the meadow’s food web and keep it in balance.',
  testLabel: 'Test the web',
  skills: [
    {
      id: 'chains',
      label: 'Build food chains',
      objective: 'Construct and interpret food chains and simple food webs.',
      mechanic:
        'Place living things in a chain, then send energy along the arrows.',
      evidence: 'Every arrow points from the food to the animal that eats it.',
    },
    {
      id: 'roles',
      label: 'Name feeding roles',
      objective:
        'Define producer, consumer, herbivore, carnivore, omnivore, predator and prey.',
      mechanic: 'Read the arrows around an animal and complete its card.',
      evidence: 'Uses the arrows to work out diet and hunting roles.',
    },
    {
      id: 'changes',
      label: 'Predict changes',
      objective:
        'Predict how changes in food availability affect population sizes.',
      mechanic:
        'Set whether each population goes up, down or stays the same after a change.',
      evidence: 'Predicts the effect on food and on eaters.',
    },
  ],
  levels: [
    chain(
      {
        id: 'mw-tutorial',
        stage: 2,
        name: 'Breakfast in the clover',
        story:
          'A food chain shows where energy goes. The Sun’s light starts it all.',
        task: 'Fill the three places so energy can flow along the arrows.',
        hints: [
          'Start with something that makes its own food using light.',
          'An arrow means “is eaten by”.',
          'Clover is eaten by a snail. What eats the snail?',
        ],
        success:
          'The energy flowed all the way! Clover, then snail, then thrush.',
        support:
          'Say it aloud: “…is eaten by…, which is eaten by…”. Does it make sense?',
      },
      { web: 'clover,snail,thrush' },
      { s1: 'thrush', s2: 'snail', s3: 'clover' },
      { s1: 'clover', s2: 'snail', s3: 'thrush' },
    ),
    card(
      {
        id: 'mw-guided',
        stage: 3,
        name: 'The rabbit’s card',
        story:
          'Everyone in the meadow gets a card. Follow the arrows into and out of the rabbit.',
        task: 'Complete the rabbit’s card.',
        hints: [
          'Arrows going into the rabbit come from its food.',
          'Are clover and grass plants or animals?',
          'An arrow goes from the rabbit to the hawk. That means the hawk eats it.',
        ],
        success:
          'The rabbit is a herbivore, because it eats only plants. It is also prey.',
        support:
          'Pretend you are the rabbit. What is on your plate? Who are you hiding from?',
      },
      { web: 'clover,grass,rabbit,hawk', animal: 'rabbit' },
      { diet1: 'both', hunt1: 'predator' },
      cards('clover,grass,rabbit,hawk', 'rabbit'),
    ),
    chain(
      {
        id: 'mw-chain-2',
        stage: 4,
        name: 'Up in the oak',
        story:
          'There’s a busy chain in my oak tree, with four links this time.',
        task: 'Fill all four places so energy can flow to the hawk.',
        hints: [
          'Which one is part of a plant?',
          'Something small munches oak leaves.',
          'Oak leaves, caterpillar, then a small bird, then a bigger one.',
        ],
        success: 'Energy flows from the leaves right up to the hawk.',
        support:
          'Think of a queue. Each one is holding hands with its food on one side and its eater on the other.',
      },
      { web: 'oak,caterpillar,bluetit,hawk' },
      { s1: 'hawk', s2: 'bluetit', s3: 'caterpillar', s4: 'oak' },
      { s1: 'oak', s2: 'caterpillar', s3: 'bluetit', s4: 'hawk' },
    ),
    predict(
      {
        id: 'mw-predict-1',
        stage: 4,
        name: 'The empty pond',
        story:
          'Oh dear. An illness has taken all the tadpoles. What will happen next?',
        task: 'In this pond, tadpoles are the only animals that eat pondweed, and larvae eat only tadpoles. Predict what happens to each.',
        hints: [
          'Who was eating the pondweed?',
          'With fewer animals eating it, what can the pondweed do?',
          'The dragonfly larvae have lost their food.',
        ],
        success:
          'Good thinking. Pondweed can spread, and the larvae go hungry.',
        support:
          'Look both ways from the gap. What used to be eaten by it? What used to eat it?',
      },
      { web: 'pondweed,tadpole,larva', gone: 'tadpole' },
      { pondweed: 'same', larva: 'same' },
      { pondweed: 'up', larva: 'down' },
    ),
    card(
      {
        id: 'mw-role-2',
        stage: 4,
        name: 'The thrush’s card',
        story:
          'The thrush is an interesting bird. Look at all the arrows around it.',
        task: 'Complete the thrush’s card.',
        hints: [
          'Follow the arrows into the thrush. How many foods does it have?',
          'Berries come from a plant. A snail is an animal.',
          'It hunts snails, and a hawk hunts it.',
        ],
        success:
          'The thrush is an omnivore. It is a predator of snails and prey for hawks.',
        support:
          'You can have two jobs at once. You might be a pupil at school and a goalkeeper at the park.',
      },
      { web: 'clover,berries,snail,thrush,hawk', animal: 'thrush' },
      { diet1: 'plants', hunt1: 'prey' },
      cards('clover,berries,snail,thrush,hawk', 'thrush'),
    ),
    predict(
      {
        id: 'mw-predict-2',
        stage: 5,
        name: 'The dry spring',
        story: 'It hasn’t rained for weeks, and all the clover has died.',
        task: 'Here, snails eat only clover, thrushes eat only snails and hawks eat only thrushes. Predict each population.',
        hints: [
          'Who loses their food first?',
          'If there are fewer snails, what about the thrush?',
          'Keep going along the chain. Each eater depends on the one before.',
        ],
        success: 'Yes. Losing the producer affects every animal in this chain.',
        support:
          'Think of a tower of blocks. What happens if you take away the bottom one?',
      },
      { web: 'clover,snail,thrush,hawk', gone: 'clover', only: 'yes' },
      { snail: 'up', thrush: 'same', hawk: 'same' },
      { snail: 'down', thrush: 'down', hawk: 'down' },
    ),
    card(
      {
        id: 'mw-role-3',
        stage: 6,
        name: 'Hawk and fox',
        story:
          'Two hunters share this meadow. Their cards are not quite the same.',
        task: 'Complete a card for the hawk and a card for the fox.',
        hints: [
          'List the foods for one animal at a time.',
          'The fox has an arrow from a rabbit and an arrow from berries.',
          'Nothing in this web eats the hawk or the fox.',
        ],
        success:
          'Both are predators. The hawk is a carnivore and the fox is an omnivore.',
        support:
          'Make two plates. Put the hawk’s food on one and the fox’s food on the other.',
      },
      { web: 'grass,berries,rabbit,hawk,fox', animal: 'hawk', animal2: 'fox' },
      { diet1: 'both', hunt1: 'prey', diet2: 'animals', hunt2: 'both' },
      cards('grass,berries,rabbit,hawk,fox', 'hawk', 'fox'),
    ),
    chain(
      {
        id: 'mw-final',
        stage: 7,
        name: 'The meadow pond',
        story:
          'One chain left! Some visitors from the wood have wandered into the list as well.',
        task: 'Choose the four living things that make a pond food chain, and put them in order.',
        hints: [
          'Start with a plant that grows in water.',
          'What nibbles pondweed when it is young?',
          'The heron stands at the end of the chain.',
        ],
        success: 'The pond is alive again, and the whole meadow is in balance!',
        support:
          'First throw out anyone who does not live in or by the pond. Then line up the rest.',
      },
      { web: 'heron,tadpole,oak,pondweed,larva' },
      { s1: 'heron', s2: 'oak', s3: 'tadpole', s4: 'pondweed' },
      { s1: 'pondweed', s2: 'tadpole', s3: 'larva', s4: 'heron' },
    ),
  ],
  reviews: [
    chain(
      {
        id: 'mw-chains-review',
        stage: 4,
        name: 'The rabbit chain',
        story: 'Let’s build one more chain together.',
        task: 'Fill the three places so energy can flow.',
        hints: [
          'Begin with the plant.',
          'Who eats grass?',
          'Who hunts the rabbit?',
        ],
        success:
          'Grass is eaten by the rabbit, and the rabbit is eaten by the hawk.',
        support:
          'Follow the energy, like passing a parcel. The plant holds it first.',
      },
      { web: 'hawk,grass,rabbit' },
      { s1: 'hawk', s2: 'rabbit', s3: 'grass' },
      { s1: 'grass', s2: 'rabbit', s3: 'hawk' },
    ),
    card(
      {
        id: 'mw-roles-review',
        stage: 4,
        name: 'The blue tit’s card',
        story: 'Here’s another card to fill in. Use the arrows to help you.',
        task: 'Complete the blue tit’s card for this web.',
        hints: [
          'Which arrow goes into the blue tit?',
          'A caterpillar is an animal.',
          'The hawk hunts the blue tit, and the blue tit hunts caterpillars.',
        ],
        success:
          'In this web, the blue tit eats only animals. It is a predator and also prey.',
        support:
          'Point to its food with one hand and its hunter with the other.',
      },
      { web: 'oak,caterpillar,bluetit,hawk', animal: 'bluetit' },
      { diet1: 'plants', hunt1: 'prey' },
      cards('oak,caterpillar,bluetit,hawk', 'bluetit'),
    ),
    predict(
      {
        id: 'mw-changes-review',
        stage: 4,
        name: 'No caterpillars',
        story:
          'It has been a bad year for caterpillars. There are hardly any left.',
        task: 'Here, only caterpillars eat the oak leaves, and blue tits eat only caterpillars. Predict each one.',
        hints: [
          'Who was eating the leaves?',
          'What do the blue tits eat now?',
          'One goes up and one goes down.',
        ],
        success:
          'More leaves are left on the tree, and there are fewer blue tits.',
        support:
          'Think about before and after. Who has more food now? Who has less?',
      },
      { web: 'oak,caterpillar,bluetit', gone: 'caterpillar' },
      { oak: 'down', bluetit: 'up' },
      { oak: 'up', bluetit: 'down' },
    ),
  ],
  bonus: predict(
    {
      id: 'mw-bonus',
      stage: 8,
      name: 'The berry feast',
      story:
        'A tricky one. The rabbits have moved away, but the hedge is heavy with berries.',
      task: 'Only rabbits eat the grass here. Hawks eat only rabbits. Foxes can eat all the berries they need. Predict each one.',
      hints: [
        'Nobody is eating the grass now.',
        'The hawk has only one food in this web.',
        'The fox still has plenty to eat, so its numbers need not change.',
      ],
      success:
        'Brilliant. An animal with another food source can cope better with a change.',
      support:
        'If your favourite sandwich ran out, you’d be fine if there was something else for lunch.',
    },
    { web: 'grass,berries,rabbit,hawk,fox', gone: 'rabbit' },
    { grass: 'same', hawk: 'same', fox: 'down' },
    { grass: 'up', hawk: 'down', fox: 'same' },
  ),
  misconceptions: {
    'starts-with-animal':
      'This chain starts with an animal. Energy comes in from the Sun, so the first link must be a plant that makes its own food.',
    backwards:
      'One arrow is the wrong way round. It should point from the food to the animal that eats it.',
    'not-food':
      'Two neighbours in your chain do not eat each other here. Read each arrow as “is eaten by” to find the gap.',
    diet: 'Look at the arrows going into the animal again. They come from everything it eats. Are those foods plants, animals or both?',
    hunt: 'Check both directions. Arrows in show what it eats. Arrows out show who eats it.',
    'food-lost':
      'This animal has lost the food it depends on. Would its numbers really go up or stay the same?',
    'less-eaten':
      'Nothing is eating this plant any more. Would there be less of it, or could it spread?',
    'other-food':
      'This animal still has another food. Losing one food does not have to change its numbers.',
  },
  badges: {
    finish: 'Meadow Keeper',
    bounceBack: 'Try-again Tracker',
    secure: 'Food Web Expert',
  },
  collectible: 'acorn',
  recap: [
    'Food chains start with a producer, which makes its own food using light from the Sun.',
    'Arrows point from the food to the eater, because they show where the energy goes.',
    'When one population changes, the living things linked to it can change too.',
  ],
  sceneNotes:
    'Living things are shown as picture cards joined by arrows. Arrows light up when energy can flow. Population bars grow or shrink to show a prediction.',
  controls: (level) => {
    const web = items(level.goal.web);
    if (level.mode === 'chain')
      return ['First', 'Second', 'Third', 'Fourth']
        .slice(0, Object.keys(level.start).length)
        .map((label, i) =>
          choice(`s${i + 1}`, `${label} place`, pickOptions(names, web)),
        );
    if (level.mode === 'predict')
      return Object.keys(level.start).map((id) =>
        choice(id, names[id], {
          up: 'Goes up',
          same: 'Stays the same',
          down: 'Goes down',
        }),
      );
    return [level.goal.animal, level.goal.animal2].flatMap((id, i) =>
      id === undefined
        ? []
        : [
            choice(`diet${i + 1}`, `What the ${names[id].toLowerCase()} eats`, {
              plants: 'Only plants (herbivore)',
              animals: 'Only animals (carnivore)',
              both: 'Plants and animals (omnivore)',
            }),
            choice(`hunt${i + 1}`, `The ${names[id].toLowerCase()} is`, {
              predator: 'A predator',
              prey: 'Prey',
              both: 'Both predator and prey',
            }),
          ],
    );
  },
  evaluate: (level, setup) => {
    if (level.mode === 'role')
      return firstDifference(setup, level.solution, {
        diet1: 'diet',
        diet2: 'diet',
        hunt1: 'hunt',
        hunt2: 'hunt',
      });
    if (level.mode === 'predict') {
      for (const [id, expected] of Object.entries(level.solution))
        if (setup[id] !== expected)
          return no(
            expected === 'up'
              ? 'less-eaten'
              : expected === 'down'
                ? 'food-lost'
                : 'other-food',
          );
      return yes;
    }
    const order = chainOf(setup);
    if (!isPlant(order[0])) return no('starts-with-animal');
    for (let i = 1; i < order.length; i += 1) {
      if (LIVING[order[i]].eats.includes(order[i - 1])) continue;
      return no(
        LIVING[order[i - 1]].eats.includes(order[i]) ? 'backwards' : 'not-food',
      );
    }
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'chain')
      return `Your chain: ${chainOf(setup)
        .map((id) => names[id])
        .join(' → ')}.`;
    const web = links(level)
      .map(
        ([food, eater]) =>
          `${names[food].toLowerCase()} → ${names[eater].toLowerCase()}`,
      )
      .join('; ');
    if (level.mode === 'role') return `Arrows in this web: ${web}.`;
    const words = { up: 'up', same: 'the same', down: 'down' };
    return `Arrows: ${web}. ${names[level.goal.gone]}: gone. Your prediction: ${Object.entries(
      setup,
    )
      .map(
        ([id, way]) =>
          `${names[id].toLowerCase()} ${words[way as keyof typeof words]}`,
      )
      .join('; ')}.`;
  },
};
