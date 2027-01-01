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
import { spoken, spokenList } from './words';

/**
 * Grade 8 Mathematics (Sri Lanka), Part II, Chapter 29: probability.
 * A wheel is written (petals, spirals, shells): that many consecutive
 * equally likely sectors of each symbol, clockwise from the top pointer.
 * Forecast levels wire an event and its complement, record levels report a
 * fixed strip of observed turns, and plan levels build the wheel itself.
 */

export type Symbol = 'P' | 'S' | 'H';
export const SYMBOLS: readonly Symbol[] = ['P', 'S', 'H'];
export const SYMBOL_NAMES: Readonly<Record<Symbol, string>> = {
  P: 'petal',
  S: 'spiral',
  H: 'shell',
};
/** Plural display names, for labels such as “3 petals”. */
export const SYMBOL_PLURALS: Readonly<Record<Symbol, string>> = {
  P: 'petals',
  S: 'spirals',
  H: 'shells',
};

export type Counts = Readonly<Record<Symbol, number>>;

/** One condition of a design brief, checked in the order listed. */
export interface Brief {
  /** Short label for the request card, such as “Petal or shell: 3/4”. */
  readonly label: string;
  /** The symbols whose places are counted; empty for an equality brief. */
  readonly symbols: readonly Symbol[];
  /** The exact fraction of the ring required, when symbols are counted. */
  readonly fraction?: readonly [number, number];
  /** Two symbols that must take equally many places. */
  readonly equal?: readonly [Symbol, Symbol];
}

export type WindseedData =
  | {
      readonly mode: 'forecast';
      readonly feature: string;
      readonly wheel: Counts;
      /** The symbols that count as the event. */
      readonly event: readonly Symbol[];
      readonly eventLabel: string;
    }
  | {
      readonly mode: 'record';
      readonly feature: string;
      readonly wheel: Counts;
      readonly target: Symbol;
      /** Fixed recordings, read left to right; a second strip is a second keeper. */
      readonly strips: readonly (readonly Symbol[])[];
    }
  | {
      readonly mode: 'plan';
      readonly feature: string;
      readonly sectors: number;
      readonly brief: readonly [Brief, Brief];
    };

const counts = (p: number, s: number, h: number): Counts => ({
  P: p,
  S: s,
  H: h,
});

const ID = 'windseed-park';
export const DATA: Readonly<Record<string, WindseedData>> = {
  [`${ID}-l1`]: {
    mode: 'forecast',
    feature: 'spiral rail',
    wheel: counts(4, 3, 1),
    event: ['S'],
    eventLabel: 'spiral',
  },
  [`${ID}-l2`]: {
    mode: 'record',
    feature: 'first planter',
    wheel: counts(4, 2, 2),
    target: 'P',
    strips: [['P', 'S', 'P', 'H', 'P', 'P', 'S', 'H', 'P', 'P']],
  },
  [`${ID}-l3`]: {
    mode: 'forecast',
    feature: 'shared pool',
    wheel: counts(2, 5, 5),
    event: ['P', 'H'],
    eventLabel: 'petal or shell',
  },
  [`${ID}-l4`]: {
    mode: 'record',
    feature: 'viewing lens',
    wheel: counts(2, 3, 3),
    target: 'P',
    strips: [['S', 'H', 'H', 'S', 'H', 'S']],
  },
  [`${ID}-l5`]: {
    mode: 'plan',
    feature: 'raised beds',
    sectors: 8,
    brief: [
      { label: 'Petal: 1/4', symbols: ['P'], fraction: [1, 4] },
      { label: 'Shell: 1/2', symbols: ['H'], fraction: [1, 2] },
    ],
  },
  [`${ID}-l6`]: {
    mode: 'forecast',
    feature: 'dry channel',
    wheel: counts(5, 3, 0),
    event: ['P', 'S'],
    eventLabel: 'no shell',
  },
  [`${ID}-l7`]: {
    mode: 'record',
    feature: 'tally book',
    wheel: counts(2, 4, 2),
    target: 'S',
    strips: [
      ['S', 'S', 'S', 'P'],
      ['H', 'S', 'P', 'S', 'H', 'P', 'S', 'H'],
    ],
  },
  [`${ID}-l8`]: {
    mode: 'plan',
    feature: 'opening wheel',
    sectors: 12,
    brief: [
      { label: 'Petal or shell: 3/4', symbols: ['P', 'H'], fraction: [3, 4] },
      { label: 'Shell alone: 1/3', symbols: ['H'], fraction: [1, 3] },
    ],
  },
  [`${ID}-r1`]: {
    mode: 'forecast',
    feature: 'birdbath',
    wheel: counts(3, 2, 3),
    event: ['S', 'H'],
    eventLabel: 'spiral or shell',
  },
  [`${ID}-r2`]: {
    mode: 'record',
    feature: 'reed',
    wheel: counts(2, 4, 2),
    target: 'H',
    strips: [['P', 'S', 'H', 'P', 'S', 'S', 'P', 'S']],
  },
  [`${ID}-r3`]: {
    mode: 'plan',
    feature: 'spiral gate',
    sectors: 12,
    brief: [
      { label: 'Spiral: 1/2', symbols: ['S'], fraction: [1, 2] },
      { label: 'Petal: 1/4', symbols: ['P'], fraction: [1, 4] },
    ],
  },
  [`${ID}-bonus`]: {
    mode: 'plan',
    feature: 'fountain',
    sectors: 12,
    brief: [
      { label: 'Shell: 1/3', symbols: ['H'], fraction: [1, 3] },
      { label: 'Petal and spiral equal', symbols: [], equal: ['P', 'S'] },
    ],
  },
};

export function windseedData(level: Level): WindseedData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No Windseed Park data for ${level.id}`);
  return data;
}

/** The sectors in clockwise order from the top pointer. */
export function wheelSymbols(wheel: Counts): Symbol[] {
  return SYMBOLS.flatMap((symbol) =>
    Array.from({ length: wheel[symbol] }, () => symbol),
  );
}

export const totalPlaces = (wheel: Counts) => wheel.P + wheel.S + wheel.H;

/** How many places on the wheel belong to the event. */
export const eventPlaces = (
  data: Extract<WindseedData, { mode: 'forecast' }>,
) => data.event.reduce((sum, symbol) => sum + data.wheel[symbol], 0);

/** The hits and turns actually recorded, pooling every strip. */
export function recordStats(data: Extract<WindseedData, { mode: 'record' }>): {
  hits: number;
  turns: number;
} {
  const strip = data.strips.flat();
  return {
    hits: strip.filter((symbol) => symbol === data.target).length,
    turns: strip.length,
  };
}

/** Below, equal or above: the recorded fraction against the wheel’s chance. */
export function comparison(
  data: Extract<WindseedData, { mode: 'record' }>,
): 'below' | 'equal' | 'above' {
  const { hits, turns } = recordStats(data);
  const left = hits * totalPlaces(data.wheel);
  const right = data.wheel[data.target] * turns;
  return left < right ? 'below' : left > right ? 'above' : 'equal';
}

/** The wheel a plan setup builds; shells fill what petals and spirals leave. */
export function planCounts(
  data: Extract<WindseedData, { mode: 'plan' }>,
  setup: Setup,
): Counts {
  const petals = Number(setup.petals);
  const spirals = Number(setup.spirals);
  return counts(petals, spirals, data.sectors - petals - spirals);
}

function briefMet(brief: Brief, wheel: Counts, sectors: number): boolean {
  if (brief.equal) return wheel[brief.equal[0]] === wheel[brief.equal[1]];
  const places = brief.symbols.reduce((sum, symbol) => sum + wheel[symbol], 0);
  const [numerator, denominator] = brief.fraction ?? [0, 1];
  return places * denominator === numerator * sectors;
}

const short = (level: Level) => level.id.slice(ID.length + 1);

function judgeForecast(
  level: Level,
  data: Extract<WindseedData, { mode: 'forecast' }>,
  setup: Setup,
): Verdict {
  const places = totalPlaces(data.wheel);
  const event = eventPlaces(data);
  const wired = Number(setup.event);
  const other = Number(setup.other);
  if (wired !== event) {
    if (short(level) === 'l1' && wired === 1) return no('wind-l1-one-kind');
    if (short(level) === 'l3' && (wired === 5 || wired === 2))
      return no('wind-l3-both-pipes');
    if (short(level) === 'l3' && wired === 10) return no('wind-l3-spiral');
    if (short(level) === 'l6' && wired === 0 && other === 8)
      return no('wind-l6-no-shell');
    if (short(level) === 'l6' && wired === 5) return no('wind-l6-spirals');
    if (short(level) === 'r1' && wired === 3) return no('wind-r1-spirals');
    return no('forecast-event');
  }
  if (other !== places - event) {
    if (short(level) === 'l1' && other === 4) return no('wind-l1-shell');
    return no('forecast-other');
  }
  return yes;
}

function judgeRecord(
  level: Level,
  data: Extract<WindseedData, { mode: 'record' }>,
  setup: Setup,
): Verdict {
  const { hits, turns } = recordStats(data);
  if (Number(setup.turns) !== turns) {
    if (short(level) === 'l2' && Number(setup.turns) === 8)
      return no('wind-l2-wheel-places');
    return no('record-turns');
  }
  if (Number(setup.hits) !== hits) {
    if (short(level) === 'l4' && Number(setup.hits) === 2)
      return no('wind-l4-two-possibilities');
    if (short(level) === 'l7' && Number(setup.hits) === 3)
      return no('wind-l7-both-keepers');
    if (short(level) === 'r2' && Number(setup.hits) === 2)
      return no('wind-r2-design');
    return no('record-hits');
  }
  if (setup.compare !== comparison(data)) {
    if (short(level) === 'l2' && setup.compare === 'equal')
      return no('wind-l2-sixth-petal');
    if (short(level) === 'l4' && setup.compare === 'equal')
      return no('wind-l4-empty-strip');
    if (short(level) === 'l7' && setup.compare === 'above')
      return no('wind-l7-shorter-strip');
    return no('record-compare');
  }
  return yes;
}

function judgePlan(
  level: Level,
  data: Extract<WindseedData, { mode: 'plan' }>,
  setup: Setup,
): Verdict {
  const wheel = planCounts(data, setup);
  if (wheel.H < 0) return no('plan-surplus');
  if (short(level) === 'l8' && wheel.P === 9) return no('wind-l8-nine');
  const [first, second] = data.brief;
  if (!briefMet(first, wheel, data.sectors)) return no('plan-first');
  if (!briefMet(second, wheel, data.sectors)) {
    if (short(level) === 'l5' && wheel.S === 4) return no('wind-l5-shells');
    if (short(level) === 'l8' && wheel.S === 3) return no('wind-l8-boundary');
    if (short(level) === 'r3') return no('wind-r3-quarter');
    if (short(level) === 'bonus') return no('wind-bonus-share');
    return no('plan-second');
  }
  return yes;
}

const forecast = levelsFor('forecast', 'forecast');
const record = levelsFor('record', 'record');
const plan = levelsFor('plan', 'plan');

const wheelWords = (wheel: Counts) =>
  `${spoken(wheel.P)} petal, ${spoken(wheel.S)} spiral and ${spoken(wheel.H)} shell ${wheel.H === 1 ? 'place' : 'places'}`;

export const windseedPark: GameDefinition = {
  id: 'windseed-park',
  title: 'Windseed Park',
  genre: 'Probability garden and design commission',
  setting:
    'A breeze turns a symbol wheel in the middle of a rooftop garden. A petal opens a flower, a spiral turns a pinwheel and a shell sends a ripple through the pool.',
  role: 'Exhibition designer',
  guide: {
    name: 'Ira',
    description:
      'the garden’s designer, who has kept the maintenance recordings of every turn',
  },
  intro: [
    'A spiral spins three times while a flower stays still. Ira asks, “Is the flower broken, or did its symbol simply miss three turns?”',
    'First inspect the wheel. Then read the record. At the end, build one yourself.',
    'A wheel that gives a flower a one-in-four chance need not open that flower exactly twice in eight turns.',
  ],
  invitation: 'Unlock the roof',
  mission:
    'Forecast how often parts of the garden should move, reconstruct what actually happened, then fit new wheel sectors to meet the gardeners’ brief.',
  testLabel: 'Test the wheel',
  skills: [
    {
      id: 'forecast',
      label: 'Calculate chances',
      objective:
        'Work out the probability of an event and of everything else from equally likely sectors.',
      mechanic:
        'Divide equally wide wheel sectors between a target display and its opposite.',
      evidence:
        'Both tracks match all positions on the wheel, including extremes.',
    },
    {
      id: 'record',
      label: 'Find an experimental probability',
      objective:
        'Report an observed proportion from recorded turns and compare it with the design.',
      mechanic:
        'Sort recorded turns onto a tally strip and compare the fraction with the design.',
      evidence:
        'Exact hit and trial counts and a correct higher, equal or lower judgement.',
    },
    {
      id: 'plan',
      label: 'Engineer the probability',
      objective:
        'Build a wheel whose sector counts fulfil linked probability conditions.',
      mechanic: 'Move two dividers around a ring of tiles.',
      evidence:
        'The constructed wheel satisfies all probability conditions together.',
    },
  ],
  levels: [
    forecast(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'The spiral rail',
        story:
          'Every stopping place has its own lamp. Three symbols share the wheel.',
        task: 'Wire the positions that spin the spiral. Wire every other position on the lower rail.',
        hints: [
          'Follow the rim once.',
          'Count each spiral tile.',
          'Light three above and five below.',
        ],
        success: 'All eight positions have a home.',
        support:
          'The rim unrolls into an eight-place strip with the matching tiles raised.',
      },
      {},
      { event: 0, other: 0 },
      { event: 3, other: 5 },
    ),
    record(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The first recording',
        story:
          'I recorded each turn. Did the flowers open on exactly half of them?',
        task: 'Mark the petal hits and the number of recorded turns. Compare the observed fraction with half.',
        hints: [
          'Count the frames before the petals.',
          'Mark the middle of ten.',
          'Set six out of ten and Above.',
        ],
        success: 'The wheel offers half. This record gave us six out of ten.',
        support:
          'The ten frames sit in two rows of five, with one track for each symbol.',
      },
      {},
      { hits: 4, turns: 8, compare: 'equal' },
      { hits: 6, turns: 10, compare: 'above' },
    ),
    forecast(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The shared pool',
        story: 'The petal switch and shell switch now share a pipe.',
        task: 'Wire every sector that starts a ripple. Put the silent sectors on the other rail.',
        hints: [
          'Point to the two connected symbols.',
          'Count the petals and shells once each.',
          'Put seven on the first rail and five on the other.',
        ],
        success: 'Two switches, seven possible starting places.',
        support:
          'Two pipes feed a single basin, with a separate spiral outlet.',
      },
      {},
      { event: 2, other: 10 },
      { event: 7, other: 5 },
    ),
    record(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'The quiet flower',
        story: 'Nobody saw the flower open. Should we remove it from the plan?',
        task: 'Record what happened on this strip. Compare it with the chance built into the wheel.',
        hints: [
          'Count all six frames.',
          'An empty hit rail is allowed.',
          'Use zero out of six and Below.',
        ],
        success:
          'Zero in six turns. Two places on the wheel can still open the flower.',
        support:
          'A labelled recording tray sits apart from a fixed eight-place wheel.',
      },
      {},
      { hits: 2, turns: 8, compare: 'equal' },
      { hits: 0, turns: 6, compare: 'below' },
    ),
    plan(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'The gardener’s first brief',
        story: 'You can change the tiles. The ring has to stay the same size.',
        task: 'Give petals a one-quarter chance and shells a one-half chance. Let spirals take the remaining places.',
        hints: [
          'Divide the rim into four equal arcs.',
          'Reserve four places for shells.',
          'Fit two petals and two spirals.',
        ],
        success: 'Two, two and four fill the ring.',
        support: 'Four removable two-tile brackets sit around the disc.',
      },
      {},
      { petals: 4, spirals: 2 },
      { petals: 2, spirals: 2 },
    ),
    forecast(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The dry channel',
        story:
          'Last time a symbol simply didn’t appear in the recording. This time look at the wheel itself.',
        task: 'Wire all positions that leave the shell channel dry. Put all shell positions on the opposite rail.',
        hints: [
          'Read the word no.',
          'Find a single shell if you can.',
          'Light all eight above and none below.',
        ],
        success:
          'No shell tile exists here. A dry channel is certain on this wheel.',
        support: 'Each tile flips over to reveal whether it connects to water.',
      },
      {},
      { event: 0, other: 8 },
      { event: 8, other: 0 },
    ),
    record(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'The two keepers',
        story:
          'One keeper worked twice as many turns. Give every turn the same weight.',
        task: 'Join both strips. Report the spiral hits out of all turns and compare that fraction with the wheel.',
        hints: [
          'Join the strips end to end.',
          'Add the turns and the hits separately.',
          'Six out of twelve matches a half.',
        ],
        success:
          'Three plus three hits in four plus eight turns. Six twelfths matches four eighths.',
        support: 'Three four-frame strips align under the half-mark.',
      },
      {},
      { hits: 3, turns: 4, compare: 'above' },
      { hits: 6, turns: 12, compare: 'equal' },
    ),
    plan(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The opening wheel',
        story:
          'One display uses both pipes. The smaller display listens to shells alone.',
        task: 'Make both lamps work at once. Decide how many petals and spirals to fit.',
        hints: [
          'Find three quarters of twelve.',
          'One third of twelve is four.',
          'Five petals and three spirals leave four shells.',
        ],
        success:
          'You counted the shells inside the nine. All twelve places fit.',
        support: 'A four-tile bracket nests within a nine-tile arc.',
      },
      {},
      { petals: 3, spirals: 6 },
      { petals: 5, spirals: 3 },
    ),
  ],
  reviews: [
    forecast(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Birdbath',
        story: 'Two new pipes feed this bath.',
        task: 'Wire spiral or shell, then all other positions.',
        hints: ['Find S and H.', 'Two plus three.', 'Set five and three.'],
        success: 'Five wet positions, three dry.',
        support:
          'The two spiral and three shell places sit apart from the three petals.',
      },
      {},
      { event: 3, other: 5 },
      { event: 5, other: 3 },
    ),
    record(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Afternoon log',
        story: 'Read the pool recording.',
        task: 'Compare the shell fraction with one quarter.',
        hints: [
          'Count all the frames.',
          'Find the single shell.',
          'One eighth is below one quarter.',
        ],
        success: 'One shell this time.',
        support: 'A quarter of eight frames is overlaid on the strip.',
      },
      {},
      { hits: 2, turns: 8, compare: 'equal' },
      { hits: 1, turns: 8, compare: 'below' },
    ),
    plan(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Spiral gate',
        story: 'A new gate needs more wind.',
        task: 'Give the spiral half the rim and petals one quarter.',
        hints: [
          'Find half first.',
          'Reserve six spirals.',
          'Set three petals and six spirals.',
        ],
        success: 'Three shells still fit.',
        support:
          'Twelve places lie in four equal groups, with two groups bracketed for spirals.',
      },
      {},
      { petals: 4, spirals: 4 },
      { petals: 3, spirals: 6 },
    ),
  ],
  bonus: plan(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Two equal pools',
      story: 'Share the dry places fairly.',
      task: 'Set shells to one third. Give P and S equal chances.',
      hints: [
        'Reserve the shells.',
        'Eight places remain.',
        'Use four petals and four spirals.',
      ],
      success: 'Three equal chances.',
      support: 'The eight non-shell tiles sit in pairs.',
    },
    {},
    { petals: 6, spirals: 2 },
    { petals: 4, spirals: 4 },
  ),
  misconceptions: {
    'forecast-event': 'Trace each position in the event.',
    'forecast-other': 'Put every remaining position on the opposite rail.',
    'record-turns': 'Count all frames.',
    'record-hits': 'Find the named symbol in the strip.',
    'record-compare': 'Compare the two shaded fractions.',
    'plan-surplus':
      'Move the surplus tiles off the shelf by shortening a band.',
    'plan-first': 'Check the first request.',
    'plan-second': 'Keep the first request true while you repair the second.',
    'wind-l1-one-kind':
      'There’s one kind of spiral symbol. How many places carry it?',
    'wind-l1-shell':
      'The shell belongs with the other non-spiral positions too.',
    'wind-l2-wheel-places':
      'Eight counts places on the wheel. Count the recording frames.',
    'wind-l2-sixth-petal':
      'Half of ten is five. Where does your sixth petal sit?',
    'wind-l3-both-pipes': 'Trace both pipes back to their symbols.',
    'wind-l3-spiral': 'The spiral operates a different display.',
    'wind-l4-two-possibilities':
      'The wheel shows two possibilities. Find a petal in the recording.',
    'wind-l4-empty-strip': 'Compare the empty strip with two out of eight.',
    'wind-l5-shells':
      'The half-ring is promised to shells. They fill the spaces you leave.',
    'wind-l6-no-shell':
      'The upper label says no shell. Which tile could wet the channel?',
    'wind-l6-spirals': 'The spirals leave it dry too.',
    'wind-l7-both-keepers': 'Each keeper saw three spirals. Include both.',
    'wind-l7-shorter-strip':
      'The shorter strip has the higher fraction. Count each turn once across both strips.',
    'wind-l8-nine':
      'Nine covers petals and shells together. Four of those belong to shells.',
    'wind-l8-boundary':
      'Keep the three spirals. Move the boundary inside the other nine.',
    'wind-r1-spirals': 'Include the two spiral tiles too.',
    'wind-r2-design': 'The two shell tiles are part of the design.',
    'wind-r3-quarter': 'A quarter of twelve contains three positions.',
    'wind-bonus-share': 'Share the eight remaining positions equally.',
  },
  badges: {
    finish: 'Garden Designer',
    bounceBack: 'Second Look',
    secure: 'Chance Architect',
  },
  collectible: 'garden marker',
  recap: [
    'Count equally likely places.',
    'Count actual trials separately.',
    'A short record can differ from a wheel’s design.',
  ],
  sceneNotes:
    'Original rooftop garden with a sector wheel of petal, spiral and shell tiles, each with its own outline and texture so colour is never the only cue. Forecast levels light two lamp rails, record levels show the fixed strip beside the wheel, and plan levels rebuild the ring with surplus tiles on a side shelf. A straight tile strip sits below the wheel, and the inspection sweep is deterministic: no spin outcome is ever required.',
  controls: (level) => {
    const data = windseedData(level);
    if (data.mode === 'forecast') {
      const places = totalPlaces(data.wheel);
      return [
        range('event', `Event: ${data.eventLabel}`, 0, places),
        range('other', 'Everything else', 0, places),
      ];
    }
    if (data.mode === 'record')
      return [
        range('hits', `${SYMBOL_NAMES[data.target]} hits`, 0, 20),
        range('turns', 'Recorded turns', 1, 20),
        choice('compare', 'Compared with the wheel', {
          below: 'Below',
          equal: 'Equal',
          above: 'Above',
        }),
      ];
    return [
      range('petals', 'Petal places', 0, data.sectors),
      range('spirals', 'Spiral places', 0, data.sectors),
    ];
  },
  evaluate: (level, setup) => {
    const data = windseedData(level);
    if (data.mode === 'forecast') return judgeForecast(level, data, setup);
    if (data.mode === 'record') return judgeRecord(level, data, setup);
    return judgePlan(level, data, setup);
  },
  describe: (level, setup) => {
    const data = windseedData(level);
    if (data.mode === 'forecast') {
      const places = totalPlaces(data.wheel);
      return `A wheel of ${spoken(places)} equal places: ${wheelWords(data.wheel)}. The event is ${data.eventLabel}. You have wired ${spoken(Number(setup.event))} of ${spoken(places)} places on the event rail and ${spoken(Number(setup.other))} of ${spoken(places)} on the everything-else rail.`;
    }
    if (data.mode === 'record') {
      const places = totalPlaces(data.wheel);
      const strips = data.strips
        .map(
          (strip, i) =>
            `${data.strips.length > 1 ? `Strip ${spoken(i + 1)}: ` : 'The recording: '}${spokenList(strip.map((symbol) => SYMBOL_NAMES[symbol]))}`,
        )
        .join('. ');
      return `A wheel of ${spoken(places)} equal places: ${wheelWords(data.wheel)}, so the ${SYMBOL_NAMES[data.target]} chance is ${spoken(data.wheel[data.target])} out of ${spoken(places)}. ${strips}. You have marked ${spoken(Number(setup.hits))} ${SYMBOL_NAMES[data.target]} ${Number(setup.hits) === 1 ? 'hit' : 'hits'} in ${spoken(Number(setup.turns))} turns, ${setup.compare === 'equal' ? 'equal to' : String(setup.compare)} the wheel’s chance.`;
    }
    const wheel = planCounts(data, setup);
    const brief = spokenList(data.brief.map((item) => item.label));
    const shells =
      wheel.H < 0
        ? `. That is ${spoken(-wheel.H)} places too many, so surplus tiles wait on the shelf`
        : `, leaving ${spoken(wheel.H)} shell ${wheel.H === 1 ? 'place' : 'places'}`;
    return `A ring of ${spoken(data.sectors)} places to build. The brief asks for ${brief}. You have fitted ${spoken(wheel.P)} petal and ${spoken(wheel.S)} spiral places${shells}.`;
  },
};
