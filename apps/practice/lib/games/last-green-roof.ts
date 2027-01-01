import { levelsFor } from './level';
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
import { spoken } from './words';

/**
 * Grade 11 Science (Sri Lanka), Part II, Chapter 15: feeding relationships
 * and energy flow. Nine invented species: three producers, three primary
 * consumers (leaf bugs) and three secondary consumers (hunting insects).
 * Arrows point from food to feeder. In the simplified annual model a patch
 * of area A square metres yields A × rate kilojoules per year at the
 * producer level, a tenth reaches the primary consumers and a hundredth the
 * secondary consumers: 10% per transfer in this model. A patch’s energy is
 * never multiplied by its number of outgoing links.
 */

export type Plant = 'bean' | 'grass' | 'vine';
export type Bug = 'spot' | 'coil' | 'pip';
export type Hunter = 'amber' | 'jet' | 'mist';

export const PLANTS: readonly Plant[] = ['bean', 'grass', 'vine'];
export const BUGS: readonly Bug[] = ['spot', 'coil', 'pip'];
export const HUNTERS: readonly Hunter[] = ['amber', 'jet', 'mist'];

export const PLANT_NAMES: Readonly<Record<Plant, string>> = {
  bean: 'Bean',
  grass: 'Grass',
  vine: 'Vine',
};
export const BUG_NAMES: Readonly<Record<Bug, string>> = {
  spot: 'Spot',
  coil: 'Coil',
  pip: 'Pip',
};
export const HUNTER_NAMES: Readonly<Record<Hunter, string>> = {
  amber: 'Amber',
  jet: 'Jet',
  mist: 'Mist',
};
export const BUG_DESCRIPTIONS: Readonly<Record<Bug, string>> = {
  spot: 'spotted leaf bug',
  coil: 'curled leaf bug',
  pip: 'pointed leaf bug',
};

/** Producer energy available per square metre per year, in kilojoules. */
export const PLANT_RATES: Readonly<Record<Plant, number>> = {
  bean: 2000,
  grass: 3000,
  vine: 4000,
};

/** Primary consumers observed feeding on each producer. */
export const FEEDS_ON: Readonly<Record<Plant, readonly Bug[]>> = {
  bean: ['spot', 'coil'],
  grass: ['coil', 'pip'],
  vine: ['pip', 'spot'],
};

/** Secondary consumers observed eating each primary consumer. */
export const EATEN_BY: Readonly<Record<Bug, readonly Hunter[]>> = {
  spot: ['amber', 'jet'],
  coil: ['jet', 'mist'],
  pip: ['mist', 'amber'],
};

/** Producer energy E in kilojoules per year for one patch. */
export const patchEnergy = (plant: Plant, area: number) =>
  PLANT_RATES[plant] * area;
/** Energy reaching the primary consumer level: E/10. */
export const primaryEnergy = (producerEnergy: number) => producerEnergy / 10;
/** Energy reaching the secondary consumer level: E/100. */
export const secondaryEnergy = (producerEnergy: number) => producerEnergy / 100;
/** Secondary-level energy one route delivers on its own. */
export const routeEnergy = (plant: Plant, area: number) =>
  secondaryEnergy(patchEnergy(plant, area));

/** A proposed planting can only feed the hunter through two observed links. */
export function deliveredEnergy(
  plant: Plant,
  bug: Bug,
  hunter: Hunter,
  area: number,
) {
  return FEEDS_ON[plant].includes(bug) && EATEN_BY[bug].includes(hunter)
    ? routeEnergy(plant, area)
    : 0;
}

export type RoofData =
  | {
      readonly mode: 'thread';
      readonly place: string;
      readonly plant: Plant;
      readonly hunter: Hunter;
      /** A feeding link closed this season, though both species remain. */
      readonly blocked?: readonly [Plant, Bug];
    }
  | {
      readonly mode: 'terrace';
      readonly place: string;
      /** Producer being planted in the new bed. */
      readonly plant: Plant;
      /** A bed already planted, counted once. */
      readonly fixed?: { readonly plant: Plant; readonly area: number };
      /** Target for the secondary consumer level, in kilojoules per year. */
      readonly target: number;
    }
  | {
      readonly mode: 'refuge';
      readonly place: string;
      readonly hunter: Hunter;
      /** The route already on the roof. */
      readonly existing: {
        readonly plant: Plant;
        readonly bug: Bug;
        readonly area: number;
      };
      /** Energy each route alone must deliver, in kilojoules per year. */
      readonly target: number;
    };

const ID = 'last-green-roof';

export const DATA: Readonly<Record<string, RoofData>> = {
  [`${ID}-l1`]: {
    mode: 'thread',
    place: 'drain',
    plant: 'grass',
    hunter: 'jet',
  },
  [`${ID}-l2`]: {
    mode: 'terrace',
    place: 'folding garden',
    plant: 'grass',
    target: 120,
  },
  [`${ID}-l3`]: {
    mode: 'thread',
    place: 'hunter’s viewpoint',
    plant: 'vine',
    hunter: 'jet',
  },
  [`${ID}-l4`]: {
    mode: 'terrace',
    place: 'shade over the steps',
    plant: 'vine',
    target: 200,
  },
  [`${ID}-l5`]: {
    mode: 'refuge',
    place: 'shared weakness',
    hunter: 'jet',
    existing: { plant: 'bean', bug: 'coil', area: 4 },
    target: 80,
  },
  [`${ID}-l6`]: {
    mode: 'thread',
    place: 'gap in the notebook',
    plant: 'bean',
    hunter: 'jet',
    blocked: ['bean', 'spot'],
  },
  [`${ID}-l7`]: {
    mode: 'terrace',
    place: 'two tenants',
    plant: 'grass',
    fixed: { plant: 'bean', area: 1 },
    target: 140,
  },
  [`${ID}-l8`]: {
    mode: 'refuge',
    place: 'last open roof',
    hunter: 'amber',
    existing: { plant: 'bean', bug: 'spot', area: 6 },
    target: 120,
  },
  [`${ID}-r1`]: {
    mode: 'thread',
    place: 'gutter',
    plant: 'grass',
    hunter: 'amber',
  },
  [`${ID}-r2`]: {
    mode: 'terrace',
    place: 'reading desk',
    plant: 'vine',
    fixed: { plant: 'grass', area: 2 },
    target: 220,
  },
  [`${ID}-r3`]: {
    mode: 'refuge',
    place: 'west tower',
    hunter: 'jet',
    existing: { plant: 'grass', bug: 'coil', area: 2 },
    target: 60,
  },
  [`${ID}-bonus`]: {
    mode: 'refuge',
    place: 'east wing',
    hunter: 'mist',
    existing: { plant: 'vine', bug: 'pip', area: 3 },
    target: 120,
  },
};

export function roofData(level: Level): RoofData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No roof data for ${level.id}`);
  return data;
}

/** Total producer energy of a terrace setup, fixed bed included once. */
export function terraceEnergy(
  data: Extract<RoofData, { mode: 'terrace' }>,
  area: number,
): number {
  return (
    patchEnergy(data.plant, area) +
    (data.fixed ? patchEnergy(data.fixed.plant, data.fixed.area) : 0)
  );
}

const SPECIFIC: Readonly<Record<string, string>> = {
  'roof-l1-spot': 'Jet eats Spot. Is there a Spot observation on Grass?',
  'roof-l2-sixty':
    'Your middle band fits this area. The top receives only sixty.',
  'roof-l3-down': 'Jet seeks food below. Energy reaches Jet from that food.',
  'roof-l4-blocks':
    'That matches the top. The primary consumers receive ten times as much in this model.',
  'roof-l5-shared': 'Both routes begin at Bean. One closure removes both.',
  'roof-l6-covered': 'Spot is present, but this feeding link is unavailable.',
  'roof-l7-bean':
    'Twelve blocks cover Grass alone. Include the fixed Bean square.',
  'roof-l8-spot':
    'Spot has no recorded Grass link. Which other bug feeds Amber?',
  'roof-l8-vine':
    'That route transfers 160. The roof plan reserves the extra space for reading.',
  'roof-r1-coil': 'Amber has no Coil link.',
  'roof-r3-eighty': 'Two Vine squares provide eighty.',
  'roof-bonus-pip': 'Both routes still need Pip.',
};

function judge(level: Level, setup: Setup): Verdict {
  const data = roofData(level);
  const short = level.id.slice(ID.length + 1);
  if (data.mode === 'thread') {
    const plant = setup.plant as Plant;
    const bug = setup.bug as Bug;
    const hunter = setup.hunter as Hunter;
    // Specified plant and hunter, availability, both links, then direction.
    if (plant !== data.plant || hunter !== data.hunter)
      return no('thread-endpoint');
    if (data.blocked && plant === data.blocked[0] && bug === data.blocked[1])
      return no('roof-l6-covered');
    if (!FEEDS_ON[plant].includes(bug)) {
      if (short === 'l1' && bug === 'spot') return no('roof-l1-spot');
      return no('thread-plant-link');
    }
    if (!EATEN_BY[bug].includes(hunter)) {
      if (short === 'r1' && bug === 'coil') return no('roof-r1-coil');
      return no('thread-hunter-link');
    }
    if (setup.arrows !== 'up') {
      if (short === 'l3') return no('roof-l3-down');
      return no('thread-direction');
    }
    return yes;
  }
  if (data.mode === 'terrace') {
    const area = Number(setup.area);
    const blocks = Number(setup.blocks);
    const energy = terraceEnergy(data, area);
    // Whether E/100 equals the target, then whether the band equals E/10.
    if (secondaryEnergy(energy) !== data.target) {
      if (
        short === 'l2' &&
        area === 2 &&
        100 * blocks === primaryEnergy(energy)
      )
        return no('roof-l2-sixty');
      return no(
        secondaryEnergy(energy) < data.target
          ? 'terrace-little'
          : 'terrace-much',
      );
    }
    if (100 * blocks !== primaryEnergy(energy)) {
      if (short === 'l4' && blocks === 2) return no('roof-l4-blocks');
      if (short === 'l7' && blocks === 12) return no('roof-l7-bean');
      return no('terrace-band');
    }
    return yes;
  }
  const plant = setup.plant as Plant;
  const bug = setup.bug as Bug;
  const area = Number(setup.area);
  // Both new feeding links first.
  if (!FEEDS_ON[plant].includes(bug)) {
    if (short === 'l8' && plant === 'grass' && bug === 'spot')
      return no('roof-l8-spot');
    return no('thread-plant-link');
  }
  if (!EATEN_BY[bug].includes(data.hunter)) return no('thread-hunter-link');
  // Then the loss of each selected species separately: a shared plant or bug
  // species means one closure removes both routes.
  if (plant === data.existing.plant || bug === data.existing.bug) {
    if (short === 'l5' && plant === 'bean') return no('roof-l5-shared');
    if (short === 'bonus' && bug === 'pip') return no('roof-bonus-pip');
    return no(
      plant === data.existing.plant
        ? 'refuge-shared-plant'
        : 'refuge-shared-bug',
    );
  }
  // Each active route alone must deliver exactly the target.
  if (routeEnergy(plant, area) !== data.target) {
    if (short === 'l8' && plant === 'vine' && area === 4)
      return no('roof-l8-vine');
    if (short === 'r3' && plant === 'vine' && area === 2)
      return no('roof-r3-eighty');
    return no('refuge-energy');
  }
  return yes;
}

const thread = levelsFor('link', 'thread');
const terrace = levelsFor('transfer', 'terrace');
const refuge = levelsFor('restore', 'refuge');

const plantOptions = { bean: 'Bean', grass: 'Grass', vine: 'Vine' };
const bugOptions = {
  spot: 'Spot · spotted leaf bug',
  coil: 'Coil · curled leaf bug',
  pip: 'Pip · pointed leaf bug',
};
const hunterOptions = { amber: 'Amber', jet: 'Jet', mist: 'Mist' };

const kilojoules = (value: number) =>
  `${value.toLocaleString('en-GB')} kilojoules per year`;

export const lastGreenRoof: GameDefinition = {
  id: 'last-green-roof',
  title: 'The Last Green Roof',
  genre: 'Food-web restoration puzzle',
  setting:
    'The only garden still open on a street of scaffolded shops, running across the top of a public library.',
  role: 'Garden planner',
  guide: {
    name: 'Yumi',
    description:
      'the volunteer surveyor, with nine species recorded in pocket-sized field sketches',
  },
  intro: [
    'One roof lights up above a row of grey scaffolds. A thread from a leaf ends beside a blank patch of sky.',
    'The tiny hunter is still here. My notebook says its usual food has gone. What did I miss?',
    'Reconstruct the feeding routes and keep one available through the repairs.',
  ],
  invitation: 'Open the field book',
  mission:
    'Stitch the sightings into a food web, allocate growing space, and keep a route carrying energy when a terrace closes.',
  testLabel: 'Run the season',
  skills: [
    {
      id: 'link',
      label: 'Build a food chain',
      objective:
        'Construct a directed food chain from the feeding records in the field book.',
      mechanic:
        'Pin three survey sketches and orient the thread from food to feeder.',
      evidence:
        'The path matches the brief, the observed relationships and the direction of energy flow.',
    },
    {
      id: 'transfer',
      label: 'Model energy flow',
      objective:
        'Account for energy transferred through two consumer levels in the annual model.',
      mechanic:
        'Expand a terrace and set the width of the primary consumer band in a folding energy pyramid.',
      evidence:
        'The primary band matches the annual input and the secondary band meets the requested budget.',
    },
    {
      id: 'restore',
      label: 'Keep an alternative route',
      objective:
        'Restore a second food path that meets a stated energy target during a disruption.',
      mechanic:
        'Install a new patch and herbivore route, then run a season with one resource unavailable.',
      evidence:
        'Across all named outages a complete path remains with the exact specified allocation.',
    },
  ],
  levels: [
    thread(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Grass at the drain',
        story: 'I drew the leaf and the hunter. The middle sketch blew away.',
        task: 'Connect Grass to Jet through one observed feeder. Point the arrows along the energy flow.',
        hints: [
          'Read the Grass row.',
          'Compare Coil and Pip against Jet’s food.',
          'Use Grass, Coil, Jet and Up.',
        ],
        success: 'Coil eats Grass. Jet eats Coil.',
        support: 'The Grass feeder list sits beside Jet’s prey list.',
      },
      { plant: 'grass', hunter: 'jet' },
      { plant: 'grass', bug: 'spot', hunter: 'jet', arrows: 'up' },
      { plant: 'grass', bug: 'coil', hunter: 'jet', arrows: 'up' },
    ),
    terrace(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The folding garden',
        story: 'Each square begins with three thousand. Watch where it goes.',
        task: 'Grow enough Grass for exactly 120 kilojoules per year at the top. Set the primary band for the whole bed.',
        hints: [
          'Follow one square through two steps.',
          'Each square supplies thirty at the top.',
          'Use four squares and twelve blocks.',
        ],
        success: 'Two transfers. Each took a tenth onwards.',
        support: 'Identical 3,000 → 300 → 30 strips are stacked.',
      },
      { plant: 'grass', target: 120 },
      { area: 2, blocks: 6 },
      { area: 4, blocks: 12 },
    ),
    thread(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The hunter’s viewpoint',
        story:
          'My eyes followed a hunter downwards. Did the energy travel the same way?',
        task: 'Rebuild the feeding chain connecting Vine and Jet. Trace the direction of energy.',
        hints: [
          'Start where the food is made.',
          'Spot eats Vine.',
          'Use Vine, Spot, Jet and Up.',
        ],
        success: 'We investigated backwards and drew the flow forwards.',
        support:
          'The arrows are temporarily replaced with the words “provides food for”.',
      },
      { plant: 'vine', hunter: 'jet' },
      { plant: 'vine', bug: 'spot', hunter: 'jet', arrows: 'down' },
      { plant: 'vine', bug: 'spot', hunter: 'jet', arrows: 'up' },
    ),
    terrace(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'Shade over the steps',
        story: 'The shade makes it hard to read the middle shelf.',
        task: 'Allocate Vine squares. Build the primary band needed to deliver exactly 200 kilojoules per year above.',
        hints: [
          'Each Vine square starts with four thousand.',
          'One square provides forty at the top.',
          'Use five squares and twenty blocks.',
        ],
        success: 'Twenty thousand, two thousand, two hundred.',
        support:
          'Each band’s scale is labelled and one 100 kilojoule block is expanded.',
      },
      { plant: 'vine', target: 200 },
      { area: 5, blocks: 2 },
      { area: 5, blocks: 20 },
    ),
    refuge(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The shared weakness',
        story: 'Two bugs, two paths. How did both go quiet at once?',
        task: 'Jet has four Bean squares feeding Coil. Give Jet another route supplying exactly 80 kilojoules per year by itself. Keep a route when any one plant or bug species is unavailable.',
        hints: [
          'Jet needs a second kind of prey.',
          'Spot also feeds on Vine.',
          'Use Vine, Spot and two squares.',
        ],
        success: 'When Bean disappeared, Spot could still feed on Vine.',
        support: 'All instances of one species are dimmed together.',
      },
      { hunter: 'jet', existing: 'bean,coil,4', target: 80 },
      { plant: 'bean', bug: 'spot', area: 4 },
      { plant: 'vine', bug: 'spot', area: 2 },
    ),
    thread(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'A gap in the notebook',
        story: 'Spot can still use Vine. This one line is closed.',
        task: 'Find a working path from Bean to Jet without the covered link.',
        hints: [
          'Check the other Bean feeder.',
          'Which hunter eats Coil?',
          'Use Bean, Coil, Jet and Up.',
        ],
        success: 'Coil kept this route connected.',
        support: 'One line is crossed out while the Spot card stays visible.',
      },
      { plant: 'bean', hunter: 'jet', blocked: 'bean,spot' },
      { plant: 'bean', bug: 'spot', hunter: 'jet', arrows: 'up' },
      { plant: 'bean', bug: 'coil', hunter: 'jet', arrows: 'up' },
    ),
    terrace(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The two tenants',
        story: 'One tenant already planted a square.',
        task: 'One fixed Bean square shares the roof. Add Grass squares to reach exactly 140 kilojoules per year. Build the combined primary band.',
        hints: [
          'The old square gives twenty at the top.',
          'Grass must provide the remaining 120.',
          'Use four new squares and fourteen blocks.',
        ],
        success: 'Both beds fed the middle level.',
        support:
          'The Bean contribution stays hatched within the combined pyramid.',
      },
      { plant: 'grass', fixed: 'bean,1', target: 140 },
      { area: 4, blocks: 12 },
      { area: 4, blocks: 14 },
    ),
    refuge(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The last open roof',
        story:
          'Could we keep a meadow, or hang a canopy above the reading seats?',
        task: 'Amber has six Bean squares feeding Spot, and six additional squares are free. Build another complete route to Amber. Keep exactly 120 kilojoules per year available through every single-species closure in the test.',
        hints: [
          'Remove Spot from the web.',
          'Pip can use two different plants.',
          'Use Grass, Pip, four or Vine, Pip, three.',
        ],
        success: 'The meadow still has room for two.',
        support:
          'The two available per-square outputs sit beneath the Pip card.',
      },
      { hunter: 'amber', existing: 'bean,spot,6', target: 120 },
      { plant: 'grass', bug: 'spot', area: 4 },
      { plant: 'grass', bug: 'pip', area: 4 },
    ),
  ],
  reviews: [
    thread(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Along the gutter',
        story: 'Start at Grass again.',
        task: 'Carry energy from Grass to Amber.',
        hints: [
          'Find Amber’s prey.',
          'Spot cannot use Grass.',
          'Choose Grass, Pip, Amber and Up.',
        ],
        success: 'Pip joins them.',
        support: 'The two lists are highlighted.',
      },
      { plant: 'grass', hunter: 'amber' },
      { plant: 'grass', bug: 'coil', hunter: 'amber', arrows: 'up' },
      { plant: 'grass', bug: 'pip', hunter: 'amber', arrows: 'up' },
    ),
    terrace(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'The reading desk',
        story: 'Keep both old squares.',
        task: 'Two fixed Grass squares remain. Add Vine to deliver exactly 220 kilojoules per year at the top. Set the primary band.',
        hints: [
          'Subtract sixty from 220.',
          'Vine needs to supply 160.',
          'Use four and twenty-two.',
        ],
        success: 'Twenty-two blocks together.',
        support: 'Both bed totals are separated.',
      },
      { plant: 'vine', fixed: 'grass,2', target: 220 },
      { area: 4, blocks: 16 },
      { area: 4, blocks: 22 },
    ),
    refuge(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'West tower',
        story: 'Jet is back.',
        task: 'Two Grass squares feed Coil and then Jet. Keep 60 kilojoules per year available after any one tested closure.',
        hints: [
          'Use Spot.',
          'Bean gives twenty per square at the top.',
          'Choose Bean, Spot, three.',
        ],
        success: 'Sixty on either path.',
        support: 'The two available per-square amounts are shown.',
      },
      { hunter: 'jet', existing: 'grass,coil,2', target: 60 },
      { plant: 'vine', bug: 'spot', area: 2 },
      { plant: 'bean', bug: 'spot', area: 3 },
    ),
  ],
  bonus: refuge(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'The east wing',
      story: 'Mist needs a route.',
      task: 'Three Vine squares feed Pip and then Mist. Keep 120 kilojoules per year available through every listed closure.',
      hints: [
        'Find Mist’s other prey.',
        'Coil uses Bean or Grass.',
        'Choose Bean, Coil, six or Grass, Coil, four.',
      ],
      success: 'The east wing is connected.',
      support: 'Pip is removed temporarily.',
    },
    { hunter: 'mist', existing: 'vine,pip,3', target: 120 },
    { plant: 'grass', bug: 'pip', area: 4 },
    { plant: 'bean', bug: 'coil', area: 6 },
  ),
  misconceptions: {
    'thread-endpoint': 'Follow the named plant and hunter.',
    'thread-plant-link': 'Check the food list for this feeder.',
    'thread-hunter-link': 'Check the food list for this hunter.',
    'thread-direction': 'Start at the food.',
    'terrace-little': 'The bed supplies too little.',
    'terrace-much': 'The bed exceeds the allocation.',
    'terrace-band': 'Count hundreds at the primary level.',
    'refuge-shared-plant':
      'Both routes begin at the same plant. One closure removes both.',
    'refuge-shared-bug':
      'Both routes need the same bug. One closure removes both.',
    'refuge-energy':
      'The surviving route must transfer exactly the target on its own. Check its area against the plant’s rate.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Roof Keeper',
    bounceBack: 'Rethink a Route',
    secure: 'Web Planner',
  },
  collectible: 'field sketch',
  recap: [
    'Follow energy from food to feeder: arrows point towards the consumer.',
    'Apply the fraction at every transfer: a tenth, then a tenth again, in this model.',
    'Check what both routes share: a shared plant or bug is a shared weakness.',
  ],
  sceneNotes:
    'A lush three-storey rooftop cutaway above a library, with grey scaffolded neighbours. Each of the nine species has a distinct silhouette, texture and printed label: bean pods, grass blades and vine leaves; spotted, curled and pointed leaf bugs; amber, jet and mist hunting insects. Thread arrows run from food to feeder, the energy pyramid folds in labelled bands, and refuge outages dim a whole species at once. Cards, beds and bands can all be set by tapping the scene.',
  controls: (level) => {
    const data = roofData(level);
    if (data.mode === 'thread')
      return [
        choice('plant', 'Plant', plantOptions),
        choice('bug', 'Leaf bug', bugOptions),
        choice('hunter', 'Hunter', hunterOptions),
        choice('arrows', 'Arrow direction', {
          up: 'Up · producer to hunter',
          down: 'Down · hunter to producer',
        }),
      ];
    if (data.mode === 'terrace')
      return [
        range('area', `New ${PLANT_NAMES[data.plant]} area`, 1, 6, 1, 'm²'),
        range('blocks', 'Primary band', 1, 30, 1, 'blocks of 100 kJ/year'),
      ];
    return [
      choice('plant', 'New plant', plantOptions),
      choice('bug', 'New leaf bug', bugOptions),
      range('area', 'New area', 1, 6, 1, 'm²'),
    ];
  },
  evaluate: judge,
  successLine: (level, setup) => {
    if (level.id === `${ID}-l8`)
      return setup.plant === 'vine'
        ? 'The canopy left a third square free.'
        : 'The meadow still has room for two.';
    if (level.id === `${ID}-bonus`)
      return setup.plant === 'grass'
        ? 'Four Grass squares join Coil to Mist. The east wing is connected.'
        : 'Six Bean squares join Coil to Mist. The east wing is connected.';
    return level.success;
  },
  describe: (level, setup) => {
    const data = roofData(level);
    if (data.mode === 'thread') {
      const plant = setup.plant as Plant;
      const bug = setup.bug as Bug;
      const hunter = setup.hunter as Hunter;
      return `A feeding thread at the ${data.place}. Your path runs ${PLANT_NAMES[plant]} to ${BUG_NAMES[bug]}, the ${BUG_DESCRIPTIONS[bug]}, to ${HUNTER_NAMES[hunter]}, with arrows pointing ${setup.arrows === 'up' ? 'up, from producer towards hunter' : 'down, from hunter towards producer'}. The brief connects ${PLANT_NAMES[data.plant]} to ${HUNTER_NAMES[data.hunter]}${data.blocked ? `, and the ${PLANT_NAMES[data.blocked[0]]} to ${BUG_NAMES[data.blocked[1]]} link is covered this season` : ''}. Field book: Bean feeds Spot and Coil, Grass feeds Coil and Pip, Vine feeds Pip and Spot; Amber eats Spot and Pip, Jet eats Spot and Coil, Mist eats Coil and Pip.`;
    }
    if (data.mode === 'terrace') {
      const area = Number(setup.area);
      const blocks = Number(setup.blocks);
      const energy = terraceEnergy(data, area);
      return `An energy pyramid at the ${data.place}, with 10% per transfer in this model. ${data.fixed ? `A fixed bed of ${spoken(data.fixed.area)} square ${data.fixed.area === 1 ? 'metre' : 'metres'} of ${PLANT_NAMES[data.fixed.plant]} stays planted. ` : ''}Your new ${PLANT_NAMES[data.plant]} bed is ${spoken(area)} square metres, so the producer level holds ${kilojoules(energy)}, the primary level ${kilojoules(primaryEnergy(energy))} and the secondary level ${kilojoules(secondaryEnergy(energy))}. Your primary band is set to ${spoken(blocks)} blocks of 100 kilojoules per year. The target at the top is ${kilojoules(data.target)}.`;
    }
    const plant = setup.plant as Plant;
    const bug = setup.bug as Bug;
    const area = Number(setup.area);
    const delivered = deliveredEnergy(plant, bug, data.hunter, area);
    const result = delivered
      ? 'delivering ' + kilojoules(delivered) + ' on its own'
      : 'with a missing feeding link, so no energy reaches the hunter through this route';
    return `Two routes to ${HUNTER_NAMES[data.hunter]} at the ${data.place}. The existing route runs ${PLANT_NAMES[data.existing.plant]} to ${BUG_NAMES[data.existing.bug]} to ${HUNTER_NAMES[data.hunter]} from ${spoken(data.existing.area)} square metres, delivering ${kilojoules(routeEnergy(data.existing.plant, data.existing.area))} on its own. Your new route runs ${PLANT_NAMES[plant]} to ${BUG_NAMES[bug]} to ${HUNTER_NAMES[data.hunter]} from ${spoken(area)} square metres, ${result}. Each route alone must keep ${kilojoules(data.target)} available when any one plant or bug species is closed.`;
  },
  ending: {
    label: 'Redesign the reading garden',
    invite:
      'The original plan stays pinned. Predict the other producer and the area that keeps the same energy budget.',
    question:
      'Both gardens deliver the same energy to Amber. Which footprint leaves more room for reading seats?',
    alternate: (solved) => ({
      ...solved,
      plant: solved.plant === 'vine' ? 'grass' : 'vine',
    }),
    name: (_level, setup) => (setup.plant === 'vine' ? 'Canopy' : 'Meadow'),
  },
};
