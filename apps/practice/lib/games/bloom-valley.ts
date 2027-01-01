import {
  controlsFor,
  firstDifference,
  items,
  levelsFor,
  pickOptions,
} from './level';
import { choice, no, yes, type GameDefinition } from './types';

export const PARTS: Readonly<Record<string, string>> = {
  petal: 'Petal',
  sepal: 'Sepal',
  anther: 'Anther',
  filament: 'Filament',
  stigma: 'Stigma',
  style: 'Style',
  ovary: 'Ovary',
};
const FEATURES: Readonly<Record<string, string>> = {
  parachute: 'Fluffy parachute',
  hooks: 'Tiny hooks',
  husk: 'Light husk that floats',
  pod: 'Springy pod that bursts',
};
const CARRIERS: Readonly<Record<string, string>> = {
  wind: 'The wind',
  animal: 'A passing animal',
  water: 'A river',
  burst: 'The pod itself',
};
const GOES_WITH: Readonly<Record<string, string>> = {
  parachute: 'wind',
  hooks: 'animal',
  husk: 'water',
  pod: 'burst',
};

const pollen = levelsFor('flower', 'pollen');
const tube = levelsFor('flower', 'tube');
const jobs = levelsFor('flower', 'jobs');
const design = levelsFor('pollination', 'design');
const record = levelsFor('pollination', 'record');
const spread = levelsFor('seeds', 'spread');
const sprout = levelsFor('seeds', 'sprout');

export const bloomValley: GameDefinition = {
  id: 'bloom-valley',
  title: 'Bloom Valley',
  genre: 'Nature simulation',
  setting: 'A wide green valley with a meadow, a river and a windy hilltop.',
  role: 'Valley ranger',
  guide: { name: 'Tilda', description: 'a busy bumblebee dusted with pollen' },
  intro: [
    'Hello! I’m Tilda. I’ve been visiting flowers all morning, and I’m covered in pollen.',
    'Bloom Valley used to be full of flowers. We can fill it again, from pollen to seed to sprout.',
    'Let’s start inside a flower and finish with a brand-new plant.',
  ],
  mission:
    'Follow the life cycle of flowering plants and fill the valley with flowers.',
  testLabel: 'Try it in the valley',
  skills: [
    {
      id: 'flower',
      label: 'Use the parts of a flower',
      objective:
        'Identify petals, sepals, stamen (anther and filament) and carpel (stigma, style and ovary).',
      mechanic: 'Carry pollen between flower parts and follow the pollen tube.',
      evidence: 'Picks the right part for each step without help.',
    },
    {
      id: 'pollination',
      label: 'Compare insect and wind pollination',
      objective: 'Compare insect and wind pollination.',
      mechanic: 'Design a flower, then see how pollen travels to it.',
      evidence: 'Every feature suits the way the pollen travels.',
    },
    {
      id: 'seeds',
      label: 'Spread and grow seeds',
      objective: 'Explain fertilisation, seed dispersal and germination.',
      mechanic:
        'Match a seed to a way of travelling, then set the conditions for it to sprout.',
      evidence: 'The seed lands away from its parent, and it germinates.',
    },
  ],
  levels: [
    pollen(
      {
        id: 'bv-tutorial',
        stage: 2,
        name: 'The first delivery',
        story:
          'I carry pollen from one flower to another. But where do I pick it up, and where do I drop it?',
        task: 'Choose the part that makes pollen and the part the pollen must land on.',
        hints: [
          'Look for the dusty yellow tips around the middle of the flower.',
          'The landing place is sticky, so pollen stays there.',
          'Pick up from an anther. Drop off on the stigma.',
        ],
        success:
          'Special delivery! Pollen went from an anther to a stigma. That’s pollination.',
        support:
          'Think of a post office and a letterbox. One sends the pollen and the other receives it.',
      },
      {},
      { from: 'petal', to: 'sepal' },
      { from: 'anther', to: 'stigma' },
    ),
    design(
      {
        id: 'bv-guided',
        stage: 3,
        name: 'A flower for a bee',
        story:
          'Design a flower I’d love to visit! What would make me fly over and land?',
        task: 'Design a flower that suits pollination by insects.',
        hints: [
          'I look for colour from far away.',
          'I also follow my nose to something sweet.',
          'Inside, a sticky stigma and tucked-in stamens brush against me.',
        ],
        success:
          'Delicious! Bright petals and nectar bring me in, and pollen brushes onto my fur.',
        support:
          'Imagine opening a café for bees. You’d need a bright sign and a good menu.',
      },
      { by: 'insect' },
      {
        petals: 'small',
        nectar: 'no',
        stamens: 'dangling',
        stigma: 'feathery',
      },
      { petals: 'bright', nectar: 'yes', stamens: 'inside', stigma: 'sticky' },
    ),
    jobs(
      {
        id: 'bv-jobs',
        stage: 4,
        name: 'Who does what?',
        story:
          'Every part of a flower has a job. Three of these parts have lost their name badges.',
        task: 'Choose the flower part that does each job.',
        hints: [
          'One part wraps around the bud before it opens.',
          'The ovules are hidden deep inside, at the bottom.',
          'Pollen is made at the top of the stamen.',
        ],
        success:
          'Badges on! Sepals protect, anthers make pollen and the ovary holds ovules.',
        support:
          'Think of a coat, a powder factory and a safe. Which part is most like each?',
      },
      { parts: 'sepal,anther,ovary,petal' },
      { protect: 'petal', makes: 'petal', holds: 'petal' },
      { protect: 'sepal', makes: 'anther', holds: 'ovary' },
    ),
    design(
      {
        id: 'bv-design-2',
        stage: 4,
        name: 'The windy hilltop',
        story:
          'Brr! It’s too windy for me up here. This grass has to manage without insects.',
        task: 'Design a flower that suits pollination by wind.',
        hints: [
          'The wind cannot see colours or smell nectar.',
          'Pollen needs to blow away easily, so where should the stamens be?',
          'A feathery stigma can catch pollen, like a net.',
        ],
        success:
          'Whoosh! Dangling stamens let pollen go, and a feathery stigma catches it.',
        support:
          'Think of shaking flour in the wind, then trying to catch it. Would you use a spoon or a net?',
      },
      { by: 'wind' },
      { petals: 'bright', nectar: 'yes', stamens: 'inside', stigma: 'sticky' },
      {
        petals: 'small',
        nectar: 'no',
        stamens: 'dangling',
        stigma: 'feathery',
      },
    ),
    spread(
      {
        id: 'bv-spread',
        stage: 4,
        name: 'Seeds on the move',
        story:
          'These seeds need to leave their parent plant, or they’ll be crowded. A fox trots past every evening.',
        task: 'Choose a seed that can travel with the fox, and what will carry it.',
        hints: [
          'The seed needs a way to hold on.',
          'Foxes have thick fur.',
          'Tiny hooks can catch in an animal’s fur.',
        ],
        success:
          'What a ride! The hooks held on to the fox’s fur, and the seed fell off far away.',
        support:
          'Have you ever found little burrs stuck to your socks after a walk?',
      },
      { place: 'fox', carrier: 'animal' },
      { feature: 'husk', carrier: 'burst' },
      { feature: 'hooks', carrier: 'animal' },
    ),
    tube(
      {
        id: 'bv-tube',
        stage: 5,
        name: 'The hidden tunnel',
        story:
          'Pollen has landed. Now a tiny tube grows from it, so fertilisation can happen.',
        task: 'Put the parts in order, from where the pollen lands to where seeds form.',
        hints: [
          'The pollen lands on the sticky top.',
          'The tube grows down through a stalk.',
          'Seeds form where the ovules are.',
        ],
        success:
          'You found the way: stigma, style, ovary. After fertilisation, seeds form there.',
        support:
          'Think of a lift going down: top floor, lift shaft, ground floor.',
      },
      { parts: 'ovary,petal,stigma,style' },
      { one: 'petal', two: 'ovary', three: 'stigma' },
      { one: 'stigma', two: 'style', three: 'ovary' },
    ),
    record(
      {
        id: 'bv-record',
        stage: 6,
        name: 'The mystery flower',
        story:
          'I found a plain green flower with stamens hanging outside. Pollen is blowing off it. Let’s write its record.',
        task: 'Choose how it is pollinated, the best clue, and what the wind is doing right now.',
        hints: [
          'Would an insect notice a plain green flower?',
          'Many plants are green. Which clue is about moving pollen?',
          'Pollen is moving here, not seeds. What do we call that?',
        ],
        success:
          'A careful record. Moving pollen to a stigma is pollination. Moving seeds is dispersal.',
        support:
          'Ask, “What is moving?” If it’s pollen, it is one word. If it’s seeds, it is the other.',
      },
      {},
      { by: 'insect', clue: 'green', word: 'dispersal' },
      { by: 'wind', clue: 'stamens', word: 'pollination' },
    ),
    sprout(
      {
        id: 'bv-final',
        stage: 7,
        name: 'Wake up, little seeds',
        story:
          'The seeds have landed. Now give them just what they need to germinate!',
        task: 'Set the conditions so the cress seeds germinate.',
        hints: [
          'A dry seed stays asleep.',
          'Think of a mild spring day, not a fridge or an oven.',
          'Seeds need oxygen from the air as well.',
        ],
        success:
          'They’re sprouting! Water, oxygen and warmth did it. Bloom Valley is alive again!',
        support:
          'A seed has its own packed lunch inside. What else does it need to wake up?',
      },
      {},
      { water: 'dry', warmth: '2', air: 'none', light: 'dark' },
      { water: 'damp', warmth: '20', air: 'open', light: 'dark' },
    ),
  ],
  reviews: [
    jobs(
      {
        id: 'bv-flower-review',
        stage: 4,
        name: 'Three more badges',
        story: 'Let’s look inside the flower again. Three parts need badges.',
        task: 'Choose the flower part that does each job.',
        hints: [
          'Which part would a bee notice first?',
          'Pollen is made at the tip of a stamen.',
          'Pollen sticks to the top of the carpel.',
        ],
        success:
          'All matched. Petals attract, anthers make pollen and the stigma catches it.',
        support:
          'Pretend to be the bee. What do you see first? What do you touch next?',
      },
      { parts: 'stigma,petal,sepal,anther' },
      { attract: 'sepal', makes: 'sepal', catches: 'sepal' },
      { attract: 'petal', makes: 'anther', catches: 'stigma' },
    ),
    record(
      {
        id: 'bv-pollination-review',
        stage: 4,
        name: 'The purple visitor',
        story:
          'This flower is bright purple and smells sweet. I’m taking its pollen to another flower.',
        task: 'Choose how it is pollinated, the best clue, and what I am doing right now.',
        hints: [
          'Who is carrying the pollen?',
          'Which clue would bring an insect closer?',
          'Moving pollen to a stigma has its own name.',
        ],
        success: 'Yes! It attracts insects, and we pollinate it.',
        support: 'Bright and sweet is an invitation. Who is it for?',
      },
      { bee: 'yes' },
      { by: 'wind', clue: 'green', word: 'dispersal' },
      { by: 'insect', clue: 'nectar', word: 'pollination' },
    ),
    spread(
      {
        id: 'bv-seeds-review',
        stage: 4,
        name: 'Over the hill',
        story:
          'There’s nothing on this hill but a steady breeze. How could a seed cross it?',
        task: 'Choose a seed that can travel across the windy hill, and what will carry it.',
        hints: [
          'The seed must be light and catch the breeze.',
          'Think of a dandelion clock.',
          'Choose the parachute, and let the wind carry it.',
        ],
        success: 'Off it floats! A fluffy parachute catches the wind.',
        support:
          'Blow on a feather, then on a pebble. Which would you choose for this trip?',
      },
      { place: 'hill', carrier: 'wind' },
      { feature: 'hooks', carrier: 'water' },
      { feature: 'parachute', carrier: 'wind' },
    ),
  ],
  bonus: spread(
    {
      id: 'bv-bonus',
      stage: 8,
      name: 'The river island',
      story:
        'There’s an empty island down the river. No animals go there, and the air is very still.',
      task: 'Choose a seed that can reach the island, and what will carry it.',
      hints: [
        'What moves past the plant and towards the island?',
        'The seed must not sink.',
        'A coconut travels like this.',
      ],
      success: 'Land ahoy! The husk floated all the way to the island.',
      support:
        'Would you send a letter to an island by fox, by parachute or in a bottle?',
    },
    { place: 'island', carrier: 'water' },
    { feature: 'pod', carrier: 'wind' },
    { feature: 'husk', carrier: 'water' },
  ),
  misconceptions: {
    'not-pollen':
      'There is no pollen to collect there. Which part of the stamen makes pollen?',
    'not-stigma':
      'The pollen did not stick there. Which part is at the top of the carpel, ready to catch it?',
    attract:
      'Think about who or what moves the pollen. Would it notice bright petals or sweet nectar?',
    stamens:
      'The pollen did not get moving. Should the stamens hang out in the breeze, or brush against a visitor inside?',
    stigma:
      'The pollen went past. Which kind of stigma would catch it best this time?',
    job: 'One part has the wrong job. Look at where each part is in the flower.',
    route:
      'The tube could not grow that way. Start where pollen lands, and end where the ovules are.',
    'cannot-travel':
      'That seed cannot travel that way. Does its shape suit what is carrying it?',
    'not-here':
      'That would work somewhere else, but not here. What is moving in this place?',
    pollinator:
      'Look at the flower again. Is it bright and sweet, or plain and open to the breeze?',
    'weak-clue':
      'That is true of many plants, so it does not tell us how this flower is pollinated.',
    'pollen-or-seeds':
      'Pollination moves pollen to a stigma. Seed dispersal moves seeds away from the parent plant. Which one is moving here?',
    dry: 'Nothing happened. A seed needs water before it can start to grow.',
    temperature:
      'That temperature does not suit the seeds. They need gentle warmth.',
    'no-air':
      'The seeds need oxygen from the air, even while they are sprouting.',
  },
  badges: {
    finish: 'Valley Ranger',
    bounceBack: 'Bloom-again Badge',
    secure: 'Flower Expert',
  },
  collectible: 'petal',
  recap: [
    'Pollination moves pollen from an anther to a stigma, often with help from insects or wind.',
    'After fertilisation, seeds form in the ovary. Then they are spread away from the parent plant.',
    'Seeds need water, oxygen and warmth to germinate. Most do not need light.',
  ],
  sceneNotes:
    'A cut-away flower shows every part, and tapping a part can choose it. Designed flowers change to match each feature. The seed scenes show a hillside, a fox, a river island or a dish of seeds.',
  controls: (level) => {
    const parts = pickOptions(PARTS, items(level.goal.parts));
    return controlsFor(level, {
      from: choice('from', 'Collect pollen from', PARTS),
      to: choice('to', 'Drop pollen on', PARTS),
      protect: choice('protect', 'Protects the bud', parts),
      makes: choice('makes', 'Makes pollen', parts),
      holds: choice('holds', 'Holds the ovules', parts),
      attract: choice('attract', 'Attracts insects', parts),
      catches: choice('catches', 'Catches pollen', parts),
      one: choice('one', 'First', parts),
      two: choice('two', 'Next', parts),
      three: choice('three', 'Last', parts),
      petals: choice('petals', 'Petals', {
        bright: 'Large and bright',
        small: 'Small and green',
      }),
      nectar: choice('nectar', 'Scent and nectar', {
        yes: 'Sweet scent and nectar',
        no: 'No scent or nectar',
      }),
      stamens: choice('stamens', 'Stamens', {
        inside: 'Tucked inside',
        dangling: 'Dangling outside',
      }),
      stigma: choice('stigma', 'Stigma', {
        sticky: 'Small and sticky',
        feathery: 'Large and feathery',
      }),
      by: choice('by', 'Pollinated by', { insect: 'Insects', wind: 'Wind' }),
      clue: choice('clue', 'Best clue', {
        green: 'It has green leaves',
        stamens: 'Its stamens dangle in the breeze',
        nectar: 'It has bright petals and a sweet scent',
      }),
      word: choice('word', 'What is happening now', {
        pollination: 'Pollination',
        dispersal: 'Seed dispersal',
      }),
      feature: choice('feature', 'Seed', FEATURES),
      carrier: choice('carrier', 'Carried by', CARRIERS),
      water: choice('water', 'Water', {
        dry: 'Dry cotton wool',
        damp: 'Damp cotton wool',
      }),
      warmth: choice('warmth', 'Temperature', {
        2: '2 °C',
        20: '20 °C',
        80: '80 °C',
      }),
      air: choice('air', 'Air', {
        none: 'Sealed with no oxygen',
        open: 'Open to the air',
      }),
      light: choice('light', 'Light', {
        dark: 'Dark cupboard',
        bright: 'Sunny shelf',
      }),
    });
  },
  evaluate: (level, setup) => {
    switch (level.mode) {
      case 'pollen':
        return firstDifference(setup, level.solution, {
          from: 'not-pollen',
          to: 'not-stigma',
        });
      case 'tube':
        return firstDifference(setup, level.solution, 'route');
      case 'jobs':
        return firstDifference(setup, level.solution, 'job');
      case 'design':
        return firstDifference(setup, level.solution, {
          petals: 'attract',
          nectar: 'attract',
          stamens: 'stamens',
          stigma: 'stigma',
        });
      case 'record':
        return firstDifference(setup, level.solution, {
          by: 'pollinator',
          clue: 'weak-clue',
          word: 'pollen-or-seeds',
        });
      case 'spread':
        if (GOES_WITH[setup.feature] !== setup.carrier)
          return no('cannot-travel');
        return setup.carrier === level.goal.carrier ? yes : no('not-here');
      default:
        if (setup.water === 'dry') return no('dry');
        if (setup.warmth !== '20') return no('temperature');
        return setup.air === 'none' ? no('no-air') : yes;
    }
  },
  describe: (level, setup) => {
    const small = (part: unknown) => PARTS[String(part)].toLowerCase();
    switch (level.mode) {
      case 'pollen':
        return `A flower cut in half. Pollen will be collected from the ${small(setup.from)} and dropped on the ${small(setup.to)}.`;
      case 'tube':
        return `The inside of a flower. Your path: ${[setup.one, setup.two, setup.three].map(small).join(', then ')}.`;
      case 'jobs':
        return `A flower cut in half. Sepals are at the base. Your choices: ${Object.values(setup).map(small).join(', ')}.`;
      case 'design':
        return `Your flower has ${setup.petals === 'bright' ? 'large, bright' : 'small, green'} petals, ${setup.nectar === 'yes' ? 'nectar' : 'no nectar'}, ${setup.stamens === 'inside' ? 'stamens tucked inside' : 'dangling stamens'} and a ${setup.stigma} stigma.`;
      case 'record':
        return level.goal.bee
          ? 'A bright purple flower with a bee on it. The bee is carrying pollen.'
          : 'A small green flower with stamens hanging outside. Pollen is blowing in the wind.';
      case 'spread': {
        const place = {
          fox: 'A fox walks past the plant.',
          hill: 'A steady wind blows over the hill.',
          island: 'A river flows towards an island. The air is still.',
        }[String(level.goal.place)];
        return `${place} Your seed: ${FEATURES[setup.feature].toLowerCase()}. Carried by: ${CARRIERS[setup.carrier].toLowerCase()}.`;
      }
      default:
        return `Seeds on ${setup.water} cotton wool at ${setup.warmth} °C, ${setup.air === 'open' ? 'open to the air' : 'sealed with no oxygen'}, in ${setup.light === 'dark' ? 'a dark cupboard' : 'sunlight'}.`;
    }
  },
};
