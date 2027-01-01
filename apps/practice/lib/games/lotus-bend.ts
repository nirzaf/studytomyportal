import { levelsFor } from './level';
import {
  choice,
  no,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spokenList } from './words';

/**
 * Grade 7 Science (Sri Lanka), Part I, Chapter 6: animal diversity.
 * Every feature refers to these original drawings, never to outside knowledge.
 */

export type Feature = 'W' | 'D' | 'F' | 'H';
export const FEATURES: readonly Feature[] = ['W', 'D', 'F', 'H'];
export const FEATURE_NAMES: Readonly<Record<Feature, string>> = {
  W: 'Wings',
  D: 'Round spots',
  F: 'Feathers',
  H: 'Visible shell',
};
export const FEATURE_QUESTIONS: Readonly<Record<Feature, string>> = {
  W: 'Does it have wings?',
  D: 'Does it have round spots?',
  F: 'Does it have feathers?',
  H: 'Does it have a visible shell?',
};

export type CardId =
  | 'egret'
  | 'pigeon'
  | 'bat'
  | 'moth'
  | 'tortoise'
  | 'snail'
  | 'spider'
  | 'skink';
export interface Card {
  readonly name: string;
  readonly backbone: boolean;
  readonly features: Readonly<Record<Feature, boolean>>;
  /** What a pupil can see and hear about the drawing. */
  readonly looks: string;
}
const f = (W: boolean, D: boolean, F: boolean, H: boolean) => ({ W, D, F, H });
export const CARDS: Readonly<Record<CardId, Card>> = {
  egret: {
    name: 'Egret',
    backbone: true,
    features: f(true, false, true, false),
    looks: 'a tall white bird with long legs and feathered wings',
  },
  pigeon: {
    name: 'Pigeon',
    backbone: true,
    features: f(true, true, true, false),
    looks: 'a plump bird with feathered wings and large round spots',
  },
  bat: {
    name: 'Fruit bat',
    backbone: true,
    features: f(true, false, false, false),
    looks: 'wings made of a thin stretched membrane, with no feathers',
  },
  moth: {
    name: 'Moth',
    backbone: false,
    features: f(true, true, false, false),
    looks: 'scaly wings with large round spots and a firm outer body covering',
  },
  tortoise: {
    name: 'Tortoise',
    backbone: true,
    features: f(false, false, false, true),
    looks: 'a domed hard shell, four sturdy legs and no wings',
  },
  snail: {
    name: 'Snail',
    backbone: false,
    features: f(false, true, false, true),
    looks: 'a spiral shell with round spots and a soft body, with no legs',
  },
  spider: {
    name: 'Spider',
    backbone: false,
    features: f(false, true, false, false),
    looks: 'eight legs and round spots, with no wings and no shell',
  },
  skink: {
    name: 'Skink',
    backbone: true,
    features: f(false, false, false, false),
    looks: 'a smooth lizard with four short legs and a long tail',
  },
};

export type LotusData =
  | {
      readonly mode: 'drawers';
      readonly place: string;
      readonly cards: readonly CardId[];
      /** The card whose spine is highlighted on the teaching overlay. */
      readonly highlight?: CardId;
      /** Cards that show a walking symbol, as a deliberate distraction. */
      readonly walking?: readonly CardId[];
    }
  | {
      readonly mode: 'walk';
      readonly place: string;
      readonly key: readonly [Feature, Feature, Feature];
      readonly tabs: readonly CardId[];
      readonly mystery: CardId;
      readonly lit?: boolean;
    }
  | {
      readonly mode: 'signs';
      readonly place: string;
      readonly cards: readonly CardId[];
    };

const ID = 'lotus-bend';
export const DATA: Readonly<Record<string, LotusData>> = {
  [`${ID}-l1`]: {
    mode: 'drawers',
    place: 'low cabinet',
    cards: ['bat', 'moth', 'spider', 'egret'],
    highlight: 'bat',
  },
  [`${ID}-l2`]: {
    mode: 'walk',
    place: 'pond',
    key: ['W', 'F', 'H'],
    tabs: ['egret', 'bat', 'tortoise', 'skink'],
    mystery: 'bat',
    lit: true,
  },
  [`${ID}-l3`]: {
    mode: 'drawers',
    place: 'stair rail',
    cards: ['snail', 'tortoise', 'egret', 'spider'],
  },
  [`${ID}-l4`]: {
    mode: 'walk',
    place: 'fern canopy',
    key: ['W', 'D', 'H'],
    tabs: ['moth', 'bat', 'snail', 'spider'],
    mystery: 'spider',
  },
  [`${ID}-l5`]: {
    mode: 'signs',
    place: 'four-case wall',
    cards: ['egret', 'bat', 'tortoise', 'skink'],
  },
  [`${ID}-l6`]: {
    mode: 'drawers',
    place: 'delivery trolley',
    cards: ['skink', 'spider', 'snail', 'bat'],
    walking: ['skink', 'spider'],
  },
  [`${ID}-l7`]: {
    mode: 'walk',
    place: 'turned display',
    key: ['D', 'W', 'F'],
    tabs: ['pigeon', 'spider', 'egret', 'bat'],
    mystery: 'egret',
  },
  [`${ID}-l8`]: {
    mode: 'signs',
    place: 'main arch',
    cards: ['bat', 'moth', 'spider', 'skink'],
  },
  [`${ID}-r1`]: {
    mode: 'drawers',
    place: 'balcony',
    cards: ['moth', 'pigeon', 'spider', 'skink'],
  },
  [`${ID}-r2`]: {
    mode: 'walk',
    place: 'garden roof',
    key: ['D', 'H', 'W'],
    tabs: ['snail', 'moth', 'bat', 'skink'],
    mystery: 'snail',
  },
  [`${ID}-r3`]: {
    mode: 'signs',
    place: 'bird table',
    cards: ['egret', 'pigeon', 'skink', 'spider'],
  },
  [`${ID}-bonus`]: {
    mode: 'signs',
    place: 'veranda',
    cards: ['moth', 'pigeon', 'tortoise', 'snail'],
  },
};

export function lotusData(level: Level): LotusData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No field guide data for ${level.id}`);
  return data;
}

const isFeature = (value: unknown): value is Feature =>
  FEATURES.includes(value as Feature);

/** Where each card ends up in a sign layout: which side, then which answer at the fork. */
export function route(
  cards: readonly CardId[],
  setup: Setup,
): {
  readonly yes: readonly CardId[];
  readonly no: readonly CardId[];
  readonly cases: readonly (readonly CardId[])[];
} {
  const entrance = setup.entrance as Feature;
  const yesSide = cards.filter((id) => CARDS[id].features[entrance]);
  const noSide = cards.filter((id) => !CARDS[id].features[entrance]);
  const split = (group: readonly CardId[], sign: unknown) => {
    const feature = sign as Feature;
    return [
      group.filter((id) => CARDS[id].features[feature]),
      group.filter((id) => !CARDS[id].features[feature]),
    ];
  };
  return {
    yes: yesSide,
    no: noSide,
    cases: [...split(yesSide, setup.yes), ...split(noSide, setup.no)],
  };
}

/** The second sign a walker meets, chosen by the first answer. */
export const secondSign = (
  data: Extract<LotusData, { mode: 'walk' }>,
  setup: Setup,
) => (setup.first === 'yes' ? data.key[1] : data.key[2]);

const SPECIFIC: Readonly<Record<string, string>> = {
  'lotus-l1-moth':
    'Its body has a firm outer covering. Can you see a chain of vertebrae?',
  'lotus-l1-bat': 'Follow the highlighted line from the head along the back.',
  'lotus-l2-path': 'The shell sign belongs to the other path.',
  'lotus-l2-feathers':
    'Look for a feather shaft on the wing. A membrane stretches between the fingers.',
  'lotus-l3-shells':
    'Open the first two flaps side by side. Only one shows a backbone.',
  'lotus-l3-egret': 'Look past its long legs and trace the neck into the body.',
  'lotus-l4-entrance':
    'The first sign asks about wings. Count only the feature it names.',
  'lotus-l4-snail': 'The snail shares the spots. Compare the shell outlines.',
  'lotus-l5-spots': 'None of these drawings has spots. All four went one way.',
  'lotus-l5-repeat':
    'They have already answered that question together. Find one feature they don’t share.',
  'lotus-l6-walkers':
    'They both walk. Compare the structures along their backs.',
  'lotus-l6-snail': 'A spiral shell is outside. Inspect the diagram inside.',
  'lotus-l7-spots':
    'The wings are visible. The entrance is asking about round spots today.',
  'lotus-l7-bat': 'The wing surface shows individual feathers.',
  'lotus-l8-absent':
    'No card here shows that feature. Inspect the group before choosing a sign.',
  'lotus-r1-wings': 'Two wing types, two different diagrams.',
  'lotus-r2-moth': 'Both have spots. Which has a shell?',
  'lotus-r3-birds': 'Look for the two feathered cards.',
  'lotus-bonus-wings': 'Compare their wing coverings.',
};

function judgeDrawers(
  short: string,
  data: Extract<LotusData, { mode: 'drawers' }>,
  setup: Setup,
): Verdict {
  const wrong = (id: CardId) => setup[id] !== (CARDS[id].backbone ? 'V' : 'I');
  if (short === 'l3' && setup.snail === setup.tortoise)
    return no('lotus-l3-shells');
  if (short === 'l6' && setup.skink === setup.spider)
    return no('lotus-l6-walkers');
  if (short === 'l6' && setup.snail === 'V') return no('lotus-l6-snail');
  if (short === 'r1' && setup.moth === setup.pigeon)
    return no('lotus-r1-wings');
  const first = data.cards.find(wrong);
  if (!first) return yes;
  if (short === 'l1' && first === 'moth') return no('lotus-l1-moth');
  if (short === 'l1' && first === 'bat') return no('lotus-l1-bat');
  if (short === 'l3' && first === 'egret') return no('lotus-l3-egret');
  return no('drawer-flap');
}

function judgeWalk(
  short: string,
  data: Extract<LotusData, { mode: 'walk' }>,
  setup: Setup,
): Verdict {
  const seen = CARDS[data.mystery].features;
  const [entrance] = data.key;
  const firstRight = seen[entrance] ? 'yes' : 'no';
  if (setup.first !== firstRight) {
    if (short === 'l2') return no('lotus-l2-path');
    if (short === 'l4') return no('lotus-l4-entrance');
    if (short === 'l7') return no('lotus-l7-spots');
    return no('walk-fork');
  }
  const second = secondSign(data, setup);
  if (setup.second !== (seen[second] ? 'yes' : 'no')) {
    if (short === 'l2' && setup.second === 'yes')
      return no('lotus-l2-feathers');
    return no('walk-fork');
  }
  if (setup.name !== data.mystery) {
    if (short === 'l4' && setup.name === 'snail') return no('lotus-l4-snail');
    if (short === 'l7' && setup.name === 'bat') return no('lotus-l7-bat');
    if (short === 'r2' && setup.name === 'moth') return no('lotus-r2-moth');
    return no('walk-name');
  }
  return yes;
}

function judgeSigns(
  short: string,
  data: Extract<LotusData, { mode: 'signs' }>,
  setup: Setup,
): Verdict {
  if (![setup.entrance, setup.yes, setup.no].every(isFeature))
    return no('signs-split');
  const paths = route(data.cards, setup);
  const sizes = [paths.yes.length, paths.no.length];
  if (sizes[0] !== 2) {
    if (short === 'l5' && setup.entrance === 'D') return no('lotus-l5-spots');
    if (short === 'l8' && (setup.entrance === 'F' || setup.entrance === 'H'))
      return no('lotus-l8-absent');
    if (short === 'r3') return no('lotus-r3-birds');
    return no('signs-split');
  }
  for (const [i, group] of [
    paths.cases.slice(0, 2),
    paths.cases.slice(2),
  ].entries()) {
    if (group[0].length === 1) continue;
    const sign = i === 0 ? setup.yes : setup.no;
    if (short === 'l5' && sign === setup.entrance) return no('lotus-l5-repeat');
    if (
      short === 'bonus' &&
      group.some((c) => c.includes('moth') && c.includes('pigeon'))
    )
      return no('lotus-bonus-wings');
    return no('signs-pair');
  }
  return yes;
}

const drawers = levelsFor('spine', 'drawers');
const walk = levelsFor('trace', 'walk');
const signs = levelsFor('build', 'signs');

const featureOptions = Object.fromEntries(
  FEATURES.map((key) => [key, FEATURE_NAMES[key]]),
);

export const lotusBend: GameDefinition = {
  id: 'lotus-bend',
  title: 'The Field Guide at Lotus Bend',
  genre: 'Exhibition-building investigation',
  setting:
    'The Lotus Bend nature centre, whose field guide is a walk-through display. Several signs have been moved, so one path now ends at both a bat and a bird.',
  role: 'Curator',
  guide: {
    name: 'Ari',
    description:
      'the exhibition illustrator, with a stack of observation cards and a brass sign kit',
  },
  intro: [
    'At Lotus Bend, visitors follow the field guide by choosing a path at each fork. Someone has moved the signs, and an egret and a bat have ended up in one narrow case.',
    'Both have wings. That sign gets us started. What would separate them?',
    'Inspect the cards, walk the paths, then make a working guide of your own.',
  ],
  invitation: 'Open the cabinet',
  mission:
    'Repair the walk-through field guide so every animal reaches its own display case.',
  testLabel: 'Open the paths',
  skills: [
    {
      id: 'spine',
      label: 'Classify by backbone',
      objective:
        'Use backbone evidence to classify an animal as a vertebrate or an invertebrate.',
      mechanic:
        'Lift each anatomy flap and route the card to the V or I drawer.',
      evidence:
        'Every card reaches the right drawer, even when two animals look alike outside.',
    },
    {
      id: 'trace',
      label: 'Follow a dichotomous key',
      objective: 'Follow a key one feature at a time to identify an animal.',
      mechanic:
        'Walk an observer token through two forks and attach the animal’s name.',
      evidence: 'Both yes-or-no answers and the name agree with the drawing.',
    },
    {
      id: 'build',
      label: 'Design and test a key',
      objective:
        'Choose questions so that every animal in a group ends at its own case.',
      mechanic:
        'Choose a feature for each of three signposts, then run every card.',
      evidence:
        'Four occupied cases, one card in each. Any working design counts.',
    },
  ],
  levels: [
    drawers(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Under the wings',
        story:
          'Three visitors fly. Look under the pictures before deciding where they belong.',
        task: 'Inspect each card. Send the animals with a backbone to V and the others to I.',
        hints: [
          'Lift the four flaps.',
          'Compare the bat with the moth.',
          'Keep the bat and egret in V. Move the other two to I.',
        ],
        success:
          'The bat and egret have backbones. Wing shape alone could have fooled us.',
        support:
          'All four flaps line up in a row, with the spine position drawn underneath each picture.',
      },
      {},
      { bat: 'V', moth: 'V', spider: 'V', egret: 'V' },
      { bat: 'V', moth: 'I', spider: 'I', egret: 'V' },
    ),
    walk(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'A fork above the pond',
        story: 'Each turn tells you which question to read next.',
        task: 'Follow this drawing through both signs. Put its name on the case.',
        hints: [
          'Read the entrance first.',
          'Answer Yes for wings, then inspect feathers.',
          'Choose Yes, No and bat.',
        ],
        success: 'Wings brought us here. The membrane settled it.',
        support:
          'The unused half of the drawing folds away, and the two wing surfaces are magnified side by side.',
      },
      {},
      { first: 'no', second: 'yes', name: 'tortoise' },
      { first: 'yes', second: 'no', name: 'bat' },
    ),
    drawers(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'Shells beside the stairs',
        story:
          'Two shells arrived in the same box. Shall we keep their owners together?',
        task: 'File all four animals using evidence inside their anatomy flaps.',
        hints: [
          'Find the two shell owners.',
          'The tortoise has a spine under its shell.',
          'File tortoise and egret in V. The other two go in I.',
        ],
        success: 'A shell can protect an animal in either group.',
        support:
          'Both shell outlines turn see-through, leaving the anatomy labels visible underneath.',
      },
      {},
      { snail: 'V', tortoise: 'V', egret: 'I', spider: 'I' },
      { snail: 'I', tortoise: 'V', egret: 'V', spider: 'I' },
    ),
    walk(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The spotted visitor',
        story:
          'A visitor followed the spots and ended up at a moth. Was that sign on our route?',
        task: 'Walk from the entrance and identify the eight-legged visitor.',
        hints: [
          'Read W before D.',
          'No wings takes you to H.',
          'Answer No twice and label the spider.',
        ],
        success:
          'The spots were real, but this path asked about wings and shell.',
        support:
          'The spots are covered for a moment, and the route from the wings sign to the shell sign is traced in raised lines.',
      },
      {},
      { first: 'yes', second: 'yes', name: 'moth' },
      { first: 'no', second: 'no', name: 'spider' },
    ),
    signs(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'Four empty cases',
        story:
          'I copied the first sign twice. I think I’ve asked the same question three times!',
        task: 'Choose three signs so each animal reaches its own case. Keep two animals on each side of the entrance.',
        hints: [
          'Look for a pair with wings.',
          'Compare the two wing surfaces, then the two animals on the ground.',
          'Use wings, feathers, shell.',
        ],
        success: 'A good second sign tells us something new.',
        support:
          'Each pair is parked beside two enlarged feature cards, with their differences outlined.',
      },
      {},
      { entrance: 'W', yes: 'W', no: 'W' },
      { entrance: 'W', yes: 'F', no: 'H' },
    ),
    drawers(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The mixed delivery',
        story:
          'Someone sorted these by how they move. Our science drawers need another rule.',
        task: 'Keep the walking symbols on the cards. Sort the animals by backbone.',
        hints: [
          'Ignore the movement strip for this task.',
          'Compare the first two flaps.',
          'Send skink and bat to V, spider and snail to I.',
        ],
        success:
          'Movement gave us a clue about behaviour. The anatomy flaps answered this question.',
        support:
          'The anatomy strip moves above the movement strip, and the labels being tested are highlighted.',
      },
      {},
      { skink: 'I', spider: 'V', snail: 'V', bat: 'I' },
      { skink: 'V', spider: 'I', snail: 'I', bat: 'V' },
    ),
    walk(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'A different entrance',
        story:
          'Yesterday’s entrance is now a side sign. Which feature comes first today?',
        task: 'Use the new entrance and identify the bird without spots.',
        hints: [
          'Read the highest sign.',
          'No spots leads to the feather sign.',
          'Choose No, Yes and egret.',
        ],
        success: 'The questions changed. Our observations still worked.',
        support: 'The two remaining unspotted drawings are shown side by side.',
      },
      {},
      { first: 'yes', second: 'yes', name: 'pigeon' },
      { first: 'no', second: 'yes', name: 'egret' },
    ),
    signs(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'Opening day',
        story: 'Two teams drew different guides. Could both teams be right?',
        task: 'Make all four cases work. You may use the same second question in two different places.',
        hints: [
          'Find two animals with spots.',
          'Does each of those have wings? Check the other pair as well.',
          'Try spots first and wings at both forks.',
        ],
        success: 'Two different first questions. Four unmistakable endings.',
        support:
          'A two-by-two sorting mat is labelled wings present or absent across the top, and spots present or absent down the side.',
      },
      {},
      { entrance: 'F', yes: 'W', no: 'H' },
      { entrance: 'W', yes: 'D', no: 'D' },
    ),
  ],
  reviews: [
    drawers(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Balcony',
        story: 'The winged visitors have arrived.',
        task: 'Sort moth, pigeon, spider and skink by the anatomy flaps.',
        hints: [
          'Inspect the backs.',
          'Compare pigeon with moth.',
          'Put pigeon and skink in V.',
        ],
        success: 'A wing can belong to either group.',
        support:
          'The back outlines of the moth and the pigeon are laid over each other.',
      },
      {},
      { moth: 'V', pigeon: 'I', spider: 'I', skink: 'V' },
      { moth: 'I', pigeon: 'V', spider: 'I', skink: 'V' },
    ),
    walk(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Garden roof',
        story: 'The new guest left a spiral print.',
        task: 'Trace the spotted drawing with a spiral shell.',
        hints: [
          'Look for the discs.',
          'Now inspect the spiral.',
          'Take Yes twice and choose snail.',
        ],
        success: 'The shell separated them.',
        support: 'The two spotted cards are zoomed in side by side.',
      },
      {},
      { first: 'no', second: 'no', name: 'skink' },
      { first: 'yes', second: 'yes', name: 'snail' },
    ),
    signs(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'The bird table',
        story: 'More than one question may work.',
        task: 'Separate egret, pigeon, skink and spider.',
        hints: [
          'Look at the bird pair.',
          'One bird has spots.',
          'Use feathers, spots, spots.',
        ],
        success: 'Different signs can separate the same pair.',
        support:
          'The sets of winged and feathered cards are compared side by side.',
      },
      {},
      { entrance: 'H', yes: 'H', no: 'H' },
      { entrance: 'F', yes: 'D', no: 'D' },
    ),
  ],
  bonus: signs(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The veranda',
      story: 'Try a different pair of tests.',
      task: 'Separate moth, pigeon, tortoise and snail.',
      hints: [
        'Look for two shells.',
        'Only one shell has spots.',
        'Use shell, spots, feathers.',
      ],
      success: 'Every visitor has a route.',
      support: 'The two wing surfaces and the two shells are enlarged.',
    },
    {},
    { entrance: 'W', yes: 'D', no: 'D' },
    { entrance: 'H', yes: 'D', no: 'F' },
  ),
  misconceptions: {
    'drawer-flap': 'Open this flap. Is a backbone shown?',
    'walk-fork':
      'Read the feature at this fork, and answer only that question.',
    'walk-name': 'Check the picture in the case you reached.',
    'signs-split':
      'The entrance must send two animals down each path. Count how many went each way.',
    'signs-pair':
      'Two animals still share a case. Find a difference between these two.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Exhibition Curator',
    bounceBack: 'Sign Repairer',
    secure: 'Key Designer',
  },
  collectible: 'stamp',
  recap: [
    'Use backbone evidence for the two animal groups. Wings or a shell alone cannot decide.',
    'Follow one feature at a time: each answer tells you which question to read next.',
    'Test every ending with every card. More than one key can work.',
  ],
  sceneNotes:
    'Eight original, simplified drawings. Spots are outlined discs with a central dot, feathers show individual shafts, a bat’s wing is a plain membrane and a shell has a thick outline, so each feature reads without colour. Anatomy flaps always show a labelled spine or a diagram saying there is no backbone.',
  controls: (level, setup) => {
    const data = lotusData(level);
    if (data.mode === 'drawers')
      return data.cards.map((id): Control =>
        choice(id, CARDS[id].name, {
          V: 'Vertebrate (V)',
          I: 'Invertebrate (I)',
        }),
      );
    if (data.mode === 'walk') {
      const second = secondSign(data, setup);
      return [
        choice('first', `Entrance: ${FEATURE_QUESTIONS[data.key[0]]}`, {
          yes: 'Yes',
          no: 'No',
        }),
        choice('second', `Next sign: ${FEATURE_QUESTIONS[second]}`, {
          yes: 'Yes',
          no: 'No',
        }),
        choice(
          'name',
          'Name on the case',
          Object.fromEntries(data.tabs.map((id) => [id, CARDS[id].name])),
        ),
      ];
    }
    return [
      choice('entrance', 'Entrance sign', featureOptions),
      choice('yes', 'Sign on the Yes path', featureOptions),
      choice('no', 'Sign on the No path', featureOptions),
    ];
  },
  evaluate: (level, setup) => {
    const data = lotusData(level);
    const short = level.id.slice(ID.length + 1);
    if (data.mode === 'drawers') return judgeDrawers(short, data, setup);
    if (data.mode === 'walk') return judgeWalk(short, data, setup);
    return judgeSigns(short, data, setup);
  },
  describe: (level, setup) => {
    const data = lotusData(level);
    if (data.mode === 'drawers')
      return `Four cards at the ${data.place}: ${spokenList(
        data.cards.map(
          (id) =>
            `${CARDS[id].name.toLowerCase()}, ${CARDS[id].looks}, filed in ${setup[id] === 'V' ? 'the vertebrate drawer' : 'the invertebrate drawer'}`,
        ),
      )}.`;
    if (data.mode === 'walk') {
      const second = secondSign(data, setup);
      return `An unlabelled drawing showing ${CARDS[data.mystery].looks}. The key reads: entrance, ${FEATURE_NAMES[
        data.key[0]
      ].toLowerCase()}; Yes path, ${FEATURE_NAMES[data.key[1]].toLowerCase()}; No path, ${FEATURE_NAMES[
        data.key[2]
      ].toLowerCase()}. The route answers ${String(setup.first)} at the entrance and ${String(setup.second)} at the ${FEATURE_NAMES[
        second
      ].toLowerCase()} sign, ending at the case labelled ${CARDS[setup.name as CardId]?.name.toLowerCase() ?? 'nothing'}.`;
    }
    const paths = route(data.cards, setup);
    const names = (group: readonly CardId[]) =>
      group.length
        ? spokenList(group.map((id) => CARDS[id].name.toLowerCase()))
        : 'nobody';
    return `Four cards: ${names(data.cards)}. Signs: entrance ${FEATURE_NAMES[setup.entrance as Feature]?.toLowerCase()}, Yes path ${FEATURE_NAMES[
      setup.yes as Feature
    ]?.toLowerCase()}, No path ${FEATURE_NAMES[setup.no as Feature]?.toLowerCase()}. The four cases hold ${paths.cases
      .map(names)
      .join('; ')}.`;
  },
};
