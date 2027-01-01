import {
  controlsFor,
  firstDifference,
  items,
  levelsFor,
  pickOptions,
} from './level';
import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

export interface Creature {
  readonly name: string;
  readonly plant?: boolean;
  readonly flowers?: boolean;
  readonly backbone: boolean;
  readonly legs: number;
  readonly wings: boolean;
  readonly cover: 'feathers' | 'fur' | 'scales' | 'moist' | 'shell' | 'plain';
  readonly colour: string;
}
const animal = (
  name: string,
  backbone: boolean,
  legs: number,
  wings: boolean,
  cover: Creature['cover'],
  colour: string,
): Creature => ({ name, backbone, legs, wings, cover, colour });

export const CREATURES: Readonly<Record<string, Creature>> = {
  robin: animal('Robin', true, 2, true, 'feathers', '#b5562c'),
  penguin: animal('Penguin', true, 2, true, 'feathers', '#33475a'),
  frog: animal('Frog', true, 4, false, 'moist', '#5c9a4a'),
  newt: animal('Newt', true, 4, false, 'moist', '#8a7a3c'),
  lizard: animal('Lizard', true, 4, false, 'scales', '#6f8f4e'),
  snake: animal('Snake', true, 0, false, 'scales', '#8d6e3f'),
  trout: animal('Trout', true, 0, false, 'scales', '#5f8fae'),
  fox: animal('Fox', true, 4, false, 'fur', '#c8662b'),
  bat: animal('Bat', true, 2, true, 'fur', '#6a5148'),
  bee: animal('Bee', false, 6, true, 'plain', '#e0a21b'),
  ant: animal('Ant', false, 6, false, 'plain', '#5a3b30'),
  spider: animal('Spider', false, 8, false, 'plain', '#5b4b63'),
  snail: animal('Snail', false, 0, false, 'shell', '#a5793f'),
  crab: animal('Crab', false, 10, false, 'shell', '#c4523a'),
  worm: animal('Worm', false, 0, false, 'plain', '#c98a80'),
  fern: { ...animal('Fern', false, 0, false, 'plain', '#3f8a4d'), plant: true },
  daisy: {
    ...animal('Daisy', false, 0, false, 'plain', '#4b9a4f'),
    plant: true,
    flowers: true,
  },
};

const QUESTIONS: Readonly<Record<string, string>> = {
  backbone: 'Does it have a backbone?',
  feathers: 'Does it have feathers?',
  fur: 'Does it have fur?',
  wings: 'Does it have wings?',
  six: 'Does it have six legs?',
  plant: 'Does it make its own food in green leaves?',
  flowers: 'Does it grow flowers?',
  moist: 'Does it have smooth, moist skin?',
  shell: 'Does it have a hard outer shell?',
  pretty: 'Is it pretty?',
};
function answer(question: string, id: string): boolean {
  const it = CREATURES[id];
  switch (question) {
    case 'backbone':
      return it.backbone;
    case 'wings':
      return it.wings;
    case 'six':
      return it.legs === 6;
    case 'plant':
      return it.plant === true;
    case 'flowers':
      return it.flowers === true;
    default:
      return it.cover === question;
  }
}

/** Where every living thing ends up: yes-yes, yes-no, no-yes, no-no. */
export function trays(level: Level, setup: Setup): string[][] {
  const out: string[][] = [[], [], [], []];
  for (const id of items(level.goal.group)) {
    const first = answer(String(setup.first), id);
    const next = first ? setup.yes : setup.no;
    const second = next !== undefined && answer(String(next), id);
    out[(first ? 0 : 2) + (second ? 0 : 1)].push(id);
  }
  return out;
}
export function caught(level: Level, setup: Setup): string[] {
  return items(level.goal.group).filter((id) => {
    const it = CREATURES[id];
    return (
      it.backbone === (setup.backbone === 'yes') &&
      (setup.legs === 'any' || it.legs === Number(setup.legs)) &&
      (setup.wings === 'any' || it.wings === (setup.wings === 'yes'))
    );
  });
}
const named = (ids: readonly string[]) =>
  ids.length
    ? ids.map((id) => CREATURES[id].name.toLowerCase()).join(', ')
    : 'nothing';

const CLUES = {
  feathers: 'Feathers',
  fur: 'Fur',
  scales: 'Dry scales, and it breathes air',
  moist: 'Smooth, moist skin',
  six: 'Six legs',
  shell: 'A hard outer shell',
  moves: 'It can move',
};
export const GROUPS: Readonly<Record<string, string>> = {
  bird: 'Bird',
  mammal: 'Mammal',
  reptile: 'Reptile',
  amphibian: 'Amphibian',
  insect: 'Insect',
  other: 'Another invertebrate',
};

const net = levelsFor('observe', 'net');
const label = levelsFor('groups', 'label');
const key = levelsFor('keys', 'key');

export const keyKeepers: GameDefinition = {
  id: 'key-keepers',
  title: 'The Key Keepers',
  genre: 'Sorting puzzle and simulation',
  setting:
    'A small nature museum on the night before it opens, with every display mixed up.',
  role: 'Junior museum keeper',
  guide: {
    name: 'Quill',
    description: 'a careful porcupine who looks after the museum',
  },
  intro: [
    'Hello, I’m Quill. The museum opens tomorrow, and somebody has mixed up all our displays!',
    'Scientists sort living things by features that anyone can see and check.',
    'Help me set the sorting net, write the labels and build keys that never get stuck.',
  ],
  mission: 'Sort every display using features you can observe.',
  testLabel: 'Test the sorter',
  skills: [
    {
      id: 'observe',
      label: 'Group by features',
      objective: 'Group living things using shared observable features.',
      mechanic:
        'Set the features on a sorting net, then see which animals it collects.',
      evidence: 'The net collects the whole group and nothing else.',
    },
    {
      id: 'groups',
      label: 'Recognise animal groups',
      objective: 'Distinguish vertebrate classes and common invertebrates.',
      mechanic:
        'Complete a museum label with a backbone check, a clue and a group.',
      evidence: 'Chooses a clue that really decides the group.',
    },
    {
      id: 'keys',
      label: 'Build a key',
      objective:
        'Use and construct simple branching keys for plants and animals.',
      mechanic:
        'Put yes-or-no questions at each branch and send the exhibits through.',
      evidence: 'Every living thing reaches a tray of its own.',
    },
  ],
  levels: [
    net(
      {
        id: 'kk-tutorial',
        stage: 2,
        name: 'The insect case',
        story:
          'This case is for the bee and the ant. My net picks up any animal that matches its settings.',
        task: 'Set the net so it collects only the bee and the ant.',
        hints: [
          'What do a bee and an ant have in common? Count their legs.',
          'Insects do not have a backbone inside.',
          'One has wings and one does not, so wings cannot be your rule.',
        ],
        success: 'Just the insects! They share six legs and no backbone.',
        support:
          'Think of a club with rules on the door. Both insects must pass every rule.',
      },
      { group: 'bee,ant,spider,frog,robin', want: 'bee,ant' },
      { backbone: 'yes', legs: 'any', wings: 'any' },
      { backbone: 'no', legs: '6', wings: 'any' },
    ),
    key(
      {
        id: 'kk-guided',
        stage: 3,
        name: 'The first key',
        story:
          'A key asks one question at a time. Each question splits the group into Yes and No.',
        task: 'Choose two questions so the robin, frog and bee each get their own tray. The second question is for the No group.',
        hints: [
          'Your first question should send just one animal down the Yes path.',
          'If the robin leaves first, you still need to split the frog and the bee.',
          'Only one of the frog and the bee has a backbone.',
        ],
        success: 'Three animals, three trays. Each one followed a single path.',
        support:
          'Picture a path that forks. At each fork, everyone must know which way to walk.',
      },
      { group: 'robin,frog,bee', questions: 'pretty,feathers,backbone,shell' },
      { first: 'pretty', no: 'shell' },
      { first: 'feathers', no: 'backbone' },
    ),
    label(
      {
        id: 'kk-label-1',
        stage: 4,
        name: 'A damp visitor',
        story: 'This frog hopped in from the pond. Its label is blank.',
        task: 'Complete the frog’s label. Choose the clue that best decides its group.',
        hints: [
          'A frog has bones inside its body.',
          'Look at its skin. Is it dry and scaly, or smooth and moist?',
          'Animals with a backbone and moist skin that start life in water are amphibians.',
        ],
        success:
          'Correct! A backbone and smooth, moist skin tell us the frog is an amphibian.',
        support:
          'Imagine touching it gently. A snake feels dry. A frog feels damp.',
      },
      { group: 'frog' },
      { backbone: 'no', clue: 'moves', class: 'reptile' },
      { backbone: 'yes', clue: 'moist', class: 'amphibian' },
    ),
    net(
      {
        id: 'kk-net-2',
        stage: 4,
        name: 'The flying backbones',
        story: 'I want one display of animals that have wings and a backbone.',
        task: 'Set the net to collect only the robin and the bat.',
        hints: [
          'The bee has wings too. What makes it different from the robin and the bat?',
          'Birds and bats both have bones inside.',
          'You need two rules at once: one for the backbone and one for the wings.',
        ],
        success:
          'You used features together. Wings alone would have caught the bee as well.',
        support:
          'Use two sieves, one after the other. The first keeps backbones. The second keeps wings.',
      },
      { group: 'robin,bat,bee,fox,snake', want: 'robin,bat' },
      { backbone: 'no', legs: 'any', wings: 'any' },
      { backbone: 'yes', legs: 'any', wings: 'yes' },
    ),
    key(
      {
        id: 'kk-key-2',
        stage: 4,
        name: 'Four in a box',
        story:
          'Four animals arrived in one box. This key has a second question on both sides.',
        task: 'Choose three questions so all four animals get their own tray.',
        hints: [
          'Try to split the four into two pairs first.',
          'Two of them have a backbone and two do not.',
          'Now find one question that splits each pair.',
        ],
        success: 'A tidy key! Pairs first, then one question for each pair.',
        support:
          'It’s like halving. Four becomes two and two, then each two becomes one and one.',
      },
      {
        group: 'fox,robin,ant,snail',
        questions: 'backbone,shell,pretty,feathers,plant',
      },
      { first: 'pretty', yes: 'plant', no: 'plant' },
      { first: 'backbone', yes: 'feathers', no: 'shell' },
    ),
    net(
      {
        id: 'kk-net-3',
        stage: 5,
        name: 'No legs, no backbone',
        story:
          'A visitor asked for “animals with no legs”. My net keeps catching a snake as well!',
        task: 'Collect only the snail and the worm.',
        hints: [
          'The snake, snail and worm all have no legs.',
          'Which of those three has a backbone inside?',
          'The ant has no backbone either, so you need the leg rule too.',
        ],
        success:
          'You left out the snake because it has a backbone. Hundreds of tiny bones, in fact!',
        support:
          'A snake is bendy, but it is bendy like a chain. It has lots of small bones joined together.',
      },
      { group: 'snail,worm,snake,ant,trout', want: 'snail,worm' },
      { backbone: 'yes', legs: 'any', wings: 'any' },
      { backbone: 'no', legs: '0', wings: 'any' },
    ),
    label(
      {
        id: 'kk-label-2',
        stage: 6,
        name: 'The night flyer',
        story:
          'An old label says this bat is a bird, because it flies. Hmm. Let’s look closer.',
        task: 'Complete the bat’s label using the best clue.',
        hints: [
          'Lots of animals fly: bees, birds and bats. Flying does not decide the group.',
          'What covers the bat’s body?',
          'Animals with a backbone and fur are mammals.',
        ],
        success:
          'The bat is a mammal. It has fur, and it feeds its young on milk.',
        support:
          'A plane flies too, but it isn’t a bird. Look at the body, not at what it does.',
      },
      { group: 'bat' },
      { backbone: 'no', clue: 'moves', class: 'bird' },
      { backbone: 'yes', clue: 'fur', class: 'mammal' },
    ),
    key(
      {
        id: 'kk-final',
        stage: 7,
        name: 'The grand entrance',
        story:
          'The last display has a plant in it as well as animals. Build the key for the front door!',
        task: 'Choose three questions so the robin, frog, bee and fern all get their own tray.',
        hints: [
          'You could split them into two pairs, with a backbone and without.',
          'The bee and the fern have no backbone. Which one makes its own food?',
          'For the robin and the frog, look at what covers the body.',
        ],
        success:
          'Every living thing has its own place. The museum is ready to open!',
        support:
          'Follow one animal at a time with your finger. Does its path end with nobody else in the tray?',
      },
      {
        group: 'robin,frog,bee,fern',
        questions: 'pretty,backbone,shell,plant,moist',
      },
      { first: 'pretty', yes: 'shell', no: 'shell' },
      { first: 'backbone', yes: 'moist', no: 'plant' },
    ),
  ],
  reviews: [
    net(
      {
        id: 'kk-observe-review',
        stage: 4,
        name: 'Four-legged backbones',
        story:
          'Let’s practise with the net again. This case is for the frog and the lizard.',
        task: 'Collect only the frog and the lizard.',
        hints: [
          'Count the legs on the frog and on the lizard.',
          'The robin has a backbone, but a different number of legs.',
          'Set the backbone rule and the leg rule.',
        ],
        success: 'Both have a backbone and four legs. That’s a shared feature.',
        support: 'Say the rule out loud: “It must have… and it must have…”.',
      },
      { group: 'frog,lizard,robin,ant,crab', want: 'frog,lizard' },
      { backbone: 'no', legs: 'any', wings: 'any' },
      { backbone: 'yes', legs: '4', wings: 'any' },
    ),
    label(
      {
        id: 'kk-groups-review',
        stage: 4,
        name: 'The armoured walker',
        story: 'Tap tap! This crab feels hard, but where is the hard part?',
        task: 'Complete the crab’s label.',
        hints: [
          'The hard part is on the outside of a crab.',
          'A shell is not a backbone. A backbone is inside the body.',
          'It has ten legs, so it is not an insect.',
        ],
        success:
          'Yes! The crab is an invertebrate. Its shell is outside, and it has no backbone.',
        support:
          'A shell is like a suit of armour. A backbone is like a tent pole inside.',
      },
      { group: 'crab' },
      { backbone: 'yes', clue: 'moves', class: 'reptile' },
      { backbone: 'no', clue: 'shell', class: 'other' },
    ),
    key(
      {
        id: 'kk-keys-review',
        stage: 4,
        name: 'A small key',
        story:
          'Let’s build one more small key together. The second question is for the No group.',
        task: 'Choose two questions so the fern, penguin and spider get their own trays.',
        hints: [
          'One of these three is a plant.',
          'Pick a first question that only one of them answers Yes to.',
          'Then split the two that are left.',
        ],
        success: 'Every path ends with one living thing. That’s a good key.',
        support: 'Take one out, then compare the two that are left.',
      },
      {
        group: 'fern,penguin,spider',
        questions: 'pretty,plant,feathers,shell,moist',
      },
      { first: 'pretty', no: 'shell' },
      { first: 'plant', no: 'feathers' },
    ),
  ],
  bonus: key(
    {
      id: 'kk-bonus',
      stage: 8,
      name: 'The greenhouse door',
      story:
        'A bonus key with two plants! A daisy makes flowers. A fern makes spores instead.',
      task: 'Choose three questions so the daisy, fern, snail and trout all get their own tray.',
      hints: [
        'Split plants from animals first, or look for another way to make pairs.',
        'Only one of the two plants grows flowers.',
        'Only one of the two animals has a backbone.',
      ],
      success: 'Superb! Plants can go through a key just like animals.',
      support:
        'Make two teams of two. Then find one difference inside each team.',
    },
    {
      group: 'daisy,fern,snail,trout',
      questions: 'pretty,plant,flowers,backbone,fur',
    },
    { first: 'pretty', yes: 'fur', no: 'fur' },
    { first: 'plant', yes: 'flowers', no: 'backbone' },
  ),
  misconceptions: {
    opinion:
      '“Is it pretty?” is an opinion, so people could answer it differently. A key needs questions that anyone can check by looking.',
    'no-split':
      'Everything gave the same answer to your first question, so the group did not split. Try a feature that some of them have and some do not.',
    'still-together':
      'Two living things ended up in the same tray. Find a question that gives them different answers.',
    'net-empty':
      'The net is empty. No animal here matches all your rules at once. Check each rule against the animals you want.',
    'net-extra':
      'The net caught an extra animal. Which feature does it not share with the others?',
    'net-missed':
      'The net missed an animal that belongs in this case. One of your rules may be too strict.',
    backbone:
      'Check the backbone again. A backbone is a row of bones inside the body. A hard shell on the outside is something different.',
    clue: 'That clue does not decide the group for this animal. Look at what covers its body or how many legs it has.',
    class:
      'Your clue is a good one, but it points to a different group. Which group has that feature?',
  },
  badges: {
    finish: 'Museum Keeper',
    bounceBack: 'Look-again Detective',
    secure: 'Master of Keys',
  },
  collectible: 'brass key',
  recap: [
    'Scientists group living things by features that anyone can observe.',
    'Vertebrates have a backbone inside. Invertebrates, such as crabs and snails, do not.',
    'A good key asks clear yes-or-no questions until each living thing has its own path.',
  ],
  sceneNotes:
    'Each animal is drawn from its real features, such as its legs, wings and body covering, so the picture always matches the rules. The net highlights what it collects. The key shows each path ending in a tray.',
  controls: (level) => {
    const questions = pickOptions(QUESTIONS, items(level.goal.questions));
    return controlsFor(level, {
      backbone: choice('backbone', 'Backbone inside', { yes: 'Yes', no: 'No' }),
      legs: choice('legs', 'Number of legs', {
        any: 'Any number',
        0: 'None',
        2: 'Two',
        4: 'Four',
        6: 'Six',
        8: 'Eight',
      }),
      wings: choice('wings', 'Wings', {
        any: 'With or without',
        yes: 'Has wings',
        no: 'No wings',
      }),
      first: choice('first', 'First question', questions),
      yes: choice('yes', 'Question for the Yes group', questions),
      no: choice('no', 'Question for the No group', questions),
      clue: choice('clue', 'Best clue', CLUES),
      class: choice('class', 'Group', GROUPS),
    });
  },
  evaluate: (level, setup) => {
    if (level.mode === 'label')
      return firstDifference(setup, level.solution, {
        backbone: 'backbone',
        clue: 'clue',
        class: 'class',
      });
    if (level.mode === 'net') {
      const got = caught(level, setup);
      const want = items(level.goal.want);
      if (got.length === 0) return no('net-empty');
      if (want.some((id) => !got.includes(id))) return no('net-missed');
      return got.length > want.length ? no('net-extra') : yes;
    }
    if (Object.values(setup).includes('pretty')) return no('opinion');
    const out = trays(level, setup);
    if (
      out[0].length + out[1].length === 0 ||
      out[2].length + out[3].length === 0
    )
      return no('no-split');
    return out.some((tray) => tray.length > 1) ? no('still-together') : yes;
  },
  describe: (level, setup) => {
    const group = named(items(level.goal.group));
    if (level.mode === 'net')
      return `In the case: ${group}. The net is set to: backbone, ${setup.backbone}; legs, ${setup.legs}; wings, ${setup.wings}.`;
    if (level.mode === 'label') {
      const it = CREATURES[String(level.goal.group)];
      const cover = {
        feathers: 'feathers',
        fur: 'fur',
        scales: 'dry scales',
        moist: 'smooth, moist skin',
        shell: 'a hard outer shell',
        plain: 'a plain body',
      }[it.cover];
      return `${it.name}: ${cover}, ${it.legs} legs${it.wings ? ' and wings' : ''}.`;
    }
    const ask = (value: unknown) => QUESTIONS[String(value)].toLowerCase();
    return `To sort: ${group}. First: ${ask(setup.first)}${
      setup.yes === undefined
        ? ''
        : ` Then, for the Yes group: ${ask(setup.yes)}`
    } For the No group: ${ask(setup.no)}`;
  },
};
