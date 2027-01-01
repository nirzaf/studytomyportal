import { controlsFor, levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
  type Verdict,
} from './types';
import { spoken, spokenList, start } from './words';

/**
 * Grade 9 Mathematics (Sri Lanka), Part III, Chapter 22: sets.
 * A travelling grove is held up by a crew of eight flits. Every membership is
 * read from these original creatures, always within the current crew U.
 */

export type Trait = 'F' | 'S' | 'C';
export const TRAIT_NAMES: Readonly<Record<Trait, string>> = {
  F: 'Frill',
  S: 'Spots',
  C: 'Crown of curls',
};

export interface Flit {
  readonly id: number;
  readonly name: string;
  readonly traits: readonly Trait[];
  /** What a pupil can see on the drawing. */
  readonly looks: string;
}
const flit = (
  id: number,
  name: string,
  traits: readonly Trait[],
  looks: string,
): Flit => ({ id, name, traits, looks });

export const FLITS: readonly Flit[] = [
  flit(1, 'Pebble', [], 'a smooth coat and small ears'),
  flit(2, 'Fern', ['F'], 'a cheek frill'),
  flit(3, 'Dot', ['S'], 'a spotted coat'),
  flit(4, 'Curl', ['C'], 'a crown of curls'),
  flit(5, 'Pepper', ['F', 'S'], 'a cheek frill and spots'),
  flit(6, 'Moss', ['F', 'C'], 'a cheek frill and a crown of curls'),
  flit(7, 'Plum', ['S', 'C'], 'spots and a crown of curls'),
  flit(8, 'Fig', ['F', 'S', 'C'], 'a cheek frill, spots and a crown of curls'),
];
export const FULL_CREW = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const flitById = (id: number): Flit => FLITS[id - 1];
export const has = (id: number, trait: Trait) =>
  flitById(id).traits.includes(trait);
/** “Fern (two)”, the way the narrator names a flit. */
export const named = (id: number) => `${flitById(id).name} (${spoken(id)})`;
const names = (ids: readonly number[]) =>
  ids.length ? spokenList(ids.map(named)) : 'nobody';

/* ---------- the three kinds of task ---------- */

export type Region = 'frillOnly' | 'both' | 'spotsOnly' | 'neither';
export const REGIONS: readonly Region[] = [
  'frillOnly',
  'both',
  'spotsOnly',
  'neither',
];
export const REGION_NAMES: Readonly<Record<Region, string>> = {
  frillOnly: 'Frill only',
  both: 'Both',
  spotsOnly: 'Spots only',
  neither: 'Neither',
};
/** Which region of the frill and spots diagram a flit stands in. */
export function regionOf(id: number): Region {
  const f = has(id, 'F');
  const s = has(id, 'S');
  if (f && s) return 'both';
  if (f) return 'frillOnly';
  if (s) return 'spotsOnly';
  return 'neither';
}

export type BoughCall =
  'F' | 'S' | 'Fp' | 'Sp' | 'both' | 'either' | 'neither' | 'notBoth';
export const BOUGH_CALLS: Readonly<Record<BoughCall, string>> = {
  F: 'F · frill',
  S: 'S · spots',
  Fp: 'F′ · no frill',
  Sp: 'S′ · no spots',
  both: 'Both · F ∩ S',
  either: 'Either · F ∪ S',
  neither: 'Neither · (F ∪ S)′',
  notBoth: 'Outside Both-marked · (F ∩ S)′',
};
/** The short formula drawn on a bough’s tag. */
export const BOUGH_FORMULA: Readonly<Record<BoughCall, string>> = {
  F: 'F',
  S: 'S',
  Fp: 'F′',
  Sp: 'S′',
  both: 'F ∩ S',
  either: 'F ∪ S',
  neither: '(F ∪ S)′',
  notBoth: '(F ∩ S)′',
};
/** How the narrator reads each bough call. */
const BOUGH_SPOKEN: Readonly<Record<BoughCall, string>> = {
  F: 'F, everyone with a frill',
  S: 'S, everyone with spots',
  Fp: 'F complement, everyone without a frill',
  Sp: 'S complement, everyone without spots',
  both: 'Both, the intersection of F and S',
  either: 'Either, the union of F and S',
  neither: 'Neither, the complement of the union of F and S',
  notBoth:
    'Outside Both-marked, the complement of the intersection of F and S: everyone except flits with both marks',
};

export function answersBough(call: unknown, id: number): boolean {
  const f = has(id, 'F');
  const s = has(id, 'S');
  switch (call as BoughCall) {
    case 'F':
      return f;
    case 'S':
      return s;
    case 'Fp':
      return !f;
    case 'Sp':
      return !s;
    case 'both':
      return f && s;
    case 'either':
      return f || s;
    case 'neither':
      return !f && !s;
    case 'notBoth':
      return !(f && s);
    default:
      return false;
  }
}

export interface Places {
  readonly left: readonly number[];
  readonly right: readonly number[];
  readonly sling: readonly number[];
  readonly trunk: readonly number[];
}

export type GroveData =
  | {
      readonly mode: 'gather';
      readonly crew: readonly number[];
      readonly target: readonly number[];
      /** The named feature that grows on success. */
      readonly feature: string;
    }
  | {
      readonly mode: 'shelter';
      readonly crew: readonly number[];
      readonly target: readonly number[];
      readonly feature: string;
    }
  | {
      readonly mode: 'steer';
      readonly crew: readonly number[];
      /** Required destinations (L5, R3), or the finale and bridge rules. */
      readonly rule: 'places' | 'partition' | 'bridge';
      readonly places?: Places;
      readonly feature: string;
    };

const ID = 'walking-grove';
const without = (...away: number[]) =>
  FULL_CREW.filter((n) => !away.includes(n));

export const DATA: Readonly<Record<string, GroveData>> = {
  [`${ID}-l1`]: {
    mode: 'gather',
    crew: FULL_CREW,
    target: [5, 8],
    feature: 'Forked twig',
  },
  [`${ID}-l2`]: {
    mode: 'shelter',
    crew: FULL_CREW,
    target: [1, 3, 4, 7],
    feature: 'Folded leaf',
  },
  [`${ID}-l3`]: {
    mode: 'gather',
    crew: without(7),
    target: [2, 4, 5, 6, 8],
    feature: 'Fruit cluster',
  },
  [`${ID}-l4`]: {
    mode: 'shelter',
    crew: without(4, 7),
    target: [1, 2, 6],
    feature: 'Pollen comb',
  },
  [`${ID}-l5`]: {
    mode: 'steer',
    crew: FULL_CREW,
    rule: 'places',
    places: { left: [2, 6], right: [3, 7], sling: [5, 8], trunk: [1, 4] },
    feature: 'Woven sling',
  },
  [`${ID}-l6`]: {
    mode: 'gather',
    crew: without(6, 8),
    target: [7],
    feature: 'Spiral footprint',
  },
  [`${ID}-l7`]: {
    mode: 'shelter',
    crew: without(6),
    target: [1, 2, 3, 4, 7],
    feature: 'Silk window',
  },
  [`${ID}-l8`]: {
    mode: 'steer',
    crew: FULL_CREW,
    rule: 'partition',
    feature: 'Clock flower',
  },
  [`${ID}-r1`]: {
    mode: 'gather',
    crew: without(5, 7, 8),
    target: [3, 4, 6],
    feature: 'Blossom',
  },
  [`${ID}-r2`]: {
    mode: 'shelter',
    crew: without(7),
    target: [1, 4],
    feature: 'Seed shell',
  },
  [`${ID}-r3`]: {
    mode: 'steer',
    crew: without(4),
    rule: 'places',
    places: { left: [3, 7], right: [2, 6], sling: [1], trunk: [5, 8] },
    feature: 'Swing',
  },
  [`${ID}-bonus`]: {
    mode: 'steer',
    crew: FULL_CREW,
    rule: 'bridge',
    feature: 'Canopy bridge',
  },
};

export function groveData(level: Level): GroveData {
  const data = DATA[level.id];
  if (!data) throw new Error(`No grove data for ${level.id}`);
  return data;
}

/** Flits in the crew who are resting at the nursery today. */
export const atNursery = (data: GroveData) =>
  FULL_CREW.filter((n) => !data.crew.includes(n));

/** The flits a pair of leaf calls brings, within the crew, smallest number first. */
export function gathered(crew: readonly number[], setup: Setup): number[] {
  const a = setup.first as Trait;
  const b = setup.second as Trait;
  return crew.filter((id) =>
    setup.join === 'both' ? has(id, a) && has(id, b) : has(id, a) || has(id, b),
  );
}

/** The flits standing under lowered awnings. */
export function sheltered(crew: readonly number[], setup: Setup): number[] {
  return crew.filter((id) => setup[regionOf(id)] === 'lowered');
}

/** Where every crew member ends up when the two bough calls go out. */
export function placesFor(crew: readonly number[], setup: Setup): Places {
  const left: number[] = [];
  const right: number[] = [];
  const sling: number[] = [];
  const trunk: number[] = [];
  for (const id of crew) {
    const l = answersBough(setup.left, id);
    const r = answersBough(setup.right, id);
    if (l && r) sling.push(id);
    else if (l) left.push(id);
    else if (r) right.push(id);
    else trunk.push(id);
  }
  return { left, right, sling, trunk };
}

const same = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((n, i) => n === b[i]);

/** The flits who carry exactly one of frill and spots, and the pair with both. */
export const SINGLE_MARKED = [2, 3, 6, 7] as const;
export const DOUBLE_MARKED = [5, 8] as const;

/** Which garden a solved finale wakes: the heavier bough touches the soil. */
export function garden(setup: Setup): 'day' | 'night' | null {
  const { left, right } = placesFor(FULL_CREW, setup);
  if (left.length === 6) return 'day';
  if (right.length === 6) return 'night';
  return null;
}

/* ---------- checking, in the scripted order ---------- */

/** First the lowest extra flit, then the lowest missing one. */
function membership(
  got: readonly number[],
  want: readonly number[],
): Verdict | null {
  const extra = got.find((n) => !want.includes(n));
  if (extra !== undefined) return no(`grove-extra-${extra}`);
  const missing = want.find((n) => !got.includes(n));
  if (missing !== undefined) return no(`grove-missing-${missing}`);
  return null;
}

function judgeGather(
  short: string,
  data: Extract<GroveData, { mode: 'gather' }>,
  setup: Setup,
): Verdict {
  const group = gathered(data.crew, setup);
  if (!same(group, data.target)) {
    if (short === 'l1' && setup.join === 'either' && group.includes(2))
      return no('grove-l1-either');
    if (short === 'l6' && setup.join === 'either' && group.includes(3))
      return no('grove-l6-either');
    return membership(group, data.target) ?? no('grove-extra-2');
  }
  const perches = Number(setup.perches);
  if (perches === group.length) return yes;
  if (short === 'l3' && perches === 7) return no('grove-l3-seven');
  return no(
    perches > group.length ? 'grove-perches-over' : 'grove-perches-short',
  );
}

function judgeShelter(
  short: string,
  data: Extract<GroveData, { mode: 'shelter' }>,
  setup: Setup,
): Verdict {
  const covered = sheltered(data.crew, setup);
  if (!same(covered, data.target)) {
    const neitherAlone = REGIONS.every(
      (r) => (setup[r] === 'lowered') === (r === 'neither'),
    );
    if (short === 'l2' && neitherAlone) return no('grove-l2-neither');
    if (short === 'l7' && neitherAlone) return no('grove-l7-neither');
    return membership(covered, data.target) ?? no('grove-extra-2');
  }
  const cups = Number(setup.cups);
  if (cups === covered.length) return yes;
  if (short === 'l4' && cups === 4) return no('grove-l4-four');
  return no(cups > covered.length ? 'grove-cups-over' : 'grove-cups-short');
}

function judgeSteer(
  short: string,
  data: Extract<GroveData, { mode: 'steer' }>,
  setup: Setup,
): Verdict {
  const at = placesFor(data.crew, setup);
  if (data.rule === 'places' && data.places) {
    if (short === 'l5' && setup.left === 'both')
      return no('grove-l5-both-left');
    if (!same(at.sling, data.places.sling)) return no('grove-sling');
    if (!same(at.trunk, data.places.trunk)) return no('grove-trunk');
    if (!same(at.left, data.places.left) || !same(at.right, data.places.right))
      return no('grove-side');
    return yes;
  }
  const together = (group: readonly number[]) =>
    SINGLE_MARKED.every((n) => group.includes(n));
  if (data.rule === 'partition') {
    // Every flit rides exactly one side.
    if (at.sling.length)
      return no(at.sling.length === 2 ? 'grove-l8-sling' : 'grove-sling');
    if (at.trunk.length) return no('grove-trunk');
    if (!together(at.left) && !together(at.right)) return no('grove-l8-split');
    if (!DOUBLE_MARKED.every((n) => at.left.includes(n)))
      return no('grove-l8-pair');
    return yes;
  }
  // The canopy bridge: 1 and 4 on the trunk, 5 and 8 in the sling, the rest together.
  if (!same(at.sling, DOUBLE_MARKED)) return no('grove-sling');
  if (!same(at.trunk, [1, 4])) return no('grove-trunk');
  if (!together(at.left) && !together(at.right)) return no('grove-side');
  return yes;
}

/* ---------- learner-facing copy ---------- */

const TRAIT_WORDS = (id: number) => {
  const f = flitById(id);
  return f.traits.length ? `${f.looks}` : 'no marks at all';
};
const FLIT_FEEDBACK = Object.fromEntries(
  FLITS.flatMap((f) => [
    [
      `grove-extra-${f.id}`,
      `${f.name} (flit ${f.id}) is in your group but doesn’t belong there. ${f.name} has ${TRAIT_WORDS(f.id)}. Compare the two invitations.`,
    ],
    [
      `grove-missing-${f.id}`,
      `${f.name} (flit ${f.id}) belongs in this group but was left out. ${f.name} has ${TRAIT_WORDS(f.id)}. Check the whole crew again.`,
    ],
  ]),
) as Record<string, string>;

/** Per-flit messages that some setup can actually reach. */
const REACHABLE_FLIT_KEYS = [
  'grove-extra-2',
  'grove-extra-3',
  'grove-extra-4',
  'grove-extra-5',
  'grove-extra-6',
  'grove-extra-7',
  'grove-missing-1',
  'grove-missing-2',
  'grove-missing-3',
  'grove-missing-4',
  'grove-missing-7',
];

const SPECIFIC: Readonly<Record<string, string>> = {
  'grove-l1-either':
    'Fern has a frill but no spots. Should Fern be lifting this branch?',
  'grove-l2-neither': 'Dot has spots. Does Dot have a frill?',
  'grove-l3-seven':
    'Moss and Fig each appeared on two rolls. Find their second seats.',
  'grove-l4-four': 'Read the border of today’s platform. Is Curl travelling?',
  'grove-l5-both-left':
    'The left call must reach the centre crew and the two left passengers. Find their shared mark.',
  'grove-l6-either':
    'Dot has spots without curls. That call lets Dot through too.',
  'grove-l7-neither':
    'Fern carries one mark. Only passengers carrying both marks need the opening.',
  'grove-l8-sling':
    'The middle sling still holds two. Try a call and its complement.',
  'grove-l8-split':
    'Everyone has a side. Fern and Dot still need to travel together.',
  'grove-l8-pair':
    'Follow the passenger to the requested side. Pepper and Fig, the double-marked pair, must ride the left bough.',
};

const gather = levelsFor('gather', 'gather');
const shelter = levelsFor('shelter', 'shelter');
const steer = levelsFor('steer', 'steer');

const leafOptions = { F: 'Frill (F)', S: 'Spots (S)', C: 'Crown of curls (C)' };
const awning = { raised: 'Raised', lowered: 'Lowered' };
const raised = {
  frillOnly: 'raised',
  both: 'raised',
  spotsOnly: 'raised',
  neither: 'raised',
} as const;

const CONTROLS: Readonly<Record<string, Control>> = {
  first: choice('first', 'First leaf', leafOptions),
  second: choice('second', 'Second leaf', leafOptions),
  join: choice('join', 'Join the leaves', {
    both: 'Both · intersection ∩',
    either: 'Either · union ∪',
  }),
  perches: range('perches', 'Perches', 0, 8),
  frillOnly: choice('frillOnly', 'Frill only awning', awning),
  both: choice('both', 'Both awning', awning),
  spotsOnly: choice('spotsOnly', 'Spots only awning', awning),
  neither: choice('neither', 'Neither awning', awning),
  cups: range('cups', 'Seed cups', 0, 8),
  left: choice('left', 'Left bough call', BOUGH_CALLS),
  right: choice('right', 'Right bough call', BOUGH_CALLS),
};

const L8_SUCCESS = 'Two separate groups. Together they carry everybody.';

export const walkingGrove: GameDefinition = {
  id: 'walking-grove',
  title: 'The Walking Grove',
  genre: 'Creature strategy and moving habitat simulation',
  setting:
    'A grove of small trees that walks to a new clearing every spring. Its roots lift like feet, and a crew of eight tiny gliders called flits keeps the whole grove upright.',
  role: 'Grove pilot',
  guide: {
    name: 'Kes',
    description:
      'the keeper of the seed bank, who rides in the crook of the tallest branch and steers with two flexible boughs',
  },
  intro: [
    'Every spring the grove walks to a new clearing. A root lifts slowly and waits, while Fig, flit eight, tries to answer three rustling leaves at once and wraps its tail around them all.',
    'Three invitations, one very busy flit. We need a pilot who can count passengers.',
    'Meet the crew on the branch. Test a call, watch who moves and reshape the grove.',
  ],
  invitation: 'Climb aboard',
  mission:
    'Pilot the walking grove to the flowering clearing by calling exactly the right flits for every task, so that the crew can wake a day garden or a night garden.',
  testLabel: 'Wake the grove',
  skills: [
    {
      id: 'gather',
      label: 'Gather with intersection and union',
      objective: 'Form intersections and unions of two sets.',
      mechanic:
        'Combine two leaf calls with Both or Either, then grow exactly enough perches for the flits who answer.',
      evidence:
        'The called group and the number of perches both match: an intersection needs both traits, and a union counts each member once.',
    },
    {
      id: 'shelter',
      label: 'Shelter with complements',
      objective: 'Construct complements relative to the current universal set.',
      mechanic:
        'Lower leaf awnings over regions of a living Venn diagram and set out one seed cup for each sheltered flit.',
      evidence:
        'Every intended flit, and only those flits, is sheltered with one cup each, using today’s crew as the universal set.',
    },
    {
      id: 'steer',
      label: 'Steer with two sets',
      objective: 'Predict how two sets interact and partition the crew.',
      mechanic:
        'Send a separate set call down each bough and watch who rides left, right, in the middle sling or stays on the trunk.',
      evidence:
        'Every flit arrives at a permitted destination, so the overlap, the two parts on their own and the rest are all correct.',
    },
  ],
  levels: [
    gather(
      {
        id: `${ID}-l1`,
        stage: 2,
        name: 'Two rustles',
        story: 'Only a flit wearing both marks can lift this branch.',
        task: 'Call everyone with a frill and spots together. Grow one perch for each.',
        hints: [
          'Inspect the two marks separately.',
          'Keep only flits on both lists.',
          'Use F and S, Both, two perches.',
        ],
        success:
          'Two buds open with a pop. Fig has a crown too. That doesn’t stop Fig belonging to both groups.',
        support:
          'The frill roll and the spots roll lie side by side, with one connecting thread for each flit number on both.',
      },
      {},
      { first: 'F', second: 'S', join: 'either', perches: 4 },
      { first: 'F', second: 'S', join: 'both', perches: 2 },
    ),
    shelter(
      {
        id: `${ID}-l2`,
        stage: 3,
        name: 'The rain that falls upwards',
        story: 'The frilled flits love the mist. The rest want dry tails.',
        task: 'Shelter the complement of F. Give each sheltered flit one cup.',
        hints: [
          'Trace the frilled crown.',
          'Cover every region outside it.',
          'Lower Spots only and Neither. Set four cups.',
        ],
        success:
          'The leaves curl down with a rustle. All four lack a frill, including the spotted pair.',
        support:
          'The whole crew is outlined, then the frill crown is hatched so the uncovered complement stands out.',
      },
      {},
      { ...raised, neither: 'lowered', cups: 2 },
      { ...raised, spotsOnly: 'lowered', neither: 'lowered', cups: 4 },
    ),
    gather(
      {
        id: `${ID}-l3`,
        stage: 4,
        name: 'The crowded fruit branch',
        story:
          'I counted four frills and three crowns. Why are there empty seats?',
        task: 'Gather everyone carrying a frill or a crown or both. Match the perches to the passengers.',
        hints: [
          'Read this crew’s roll.',
          'Combine the lists and strike repeated names.',
          'F and C, Either, five.',
        ],
        success:
          'Fruit drops with five hollow taps. The two shared passengers came once each.',
        support:
          'Flits who appear on both rolls are joined by matching ribbons, so each one is counted once.',
      },
      {},
      { first: 'F', second: 'C', join: 'either', perches: 7 },
      { first: 'F', second: 'C', join: 'either', perches: 5 },
    ),
    shelter(
      {
        id: `${ID}-l4`,
        stage: 4,
        name: 'Nursery day',
        story: 'The spotted coats collect pollen. Everyone else is on break.',
        task: 'Lower the shelters for S′ in the travelling crew. Set out one cup each.',
        hints: [
          'Remove the nursery names.',
          'Leave spotted coats uncovered.',
          'Cover Frill only and Neither with three cups.',
        ],
        success:
          'A seed tray retracts an unused cup with a click. Curl has no spots, but Curl stayed behind.',
        support:
          'The two absent flits are faded outside the platform’s border, at the nursery.',
      },
      {},
      { ...raised, frillOnly: 'lowered', neither: 'lowered', cups: 4 },
      { ...raised, frillOnly: 'lowered', neither: 'lowered', cups: 3 },
    ),
    steer(
      {
        id: `${ID}-l5`,
        stage: 5,
        name: 'Hold the middle',
        story: 'If a flit hears both branches, it holds our middle sling.',
        task: 'Put 2 and 6 on the left, 3 and 7 on the right, 5 and 8 in the sling. Keep 1 and 4 on the trunk.',
        hints: [
          'Add the sling names to each side.',
          'The left call needs 2, 5, 6 and 8.',
          'Use F left and S right.',
        ],
        success:
          'Both boughs bend and the sling rises with a rope creak. The centre crew heard both calls.',
        support:
          'A copy of the sling roll hangs above each bough, while each flit still appears only once.',
      },
      {},
      { left: 'both', right: 'either' },
      { left: 'F', right: 'S' },
    ),
    gather(
      {
        id: `${ID}-l6`,
        stage: 5,
        name: 'The solitary footprint',
        story: 'Only Plum made this mark. Can you restore the lost call?',
        task: 'Choose two leaves that bring only flit seven. Rebuild the exact perch supply.',
        hints: [
          'Inspect Plum.',
          'Require the two marks together.',
          'Spots and crown, Both, one.',
        ],
        success:
          'Plum rolls into its own footprint with a soft thud. Only Plum has this pair in today’s crew.',
        support:
          'Plum’s two features are pinned beside the roll, and the absent flits are dimmed.',
      },
      {},
      { first: 'S', second: 'C', join: 'either', perches: 1 },
      { first: 'S', second: 'C', join: 'both', perches: 1 },
    ),
    shelter(
      {
        id: `${ID}-l7`,
        stage: 6,
        name: 'A shelter with a hole',
        story:
          'The flits with both marks are spinning silk in the open. The others are getting chilly.',
        task: 'Shelter everyone except the group with both a frill and spots. Supply one cup each.',
        hints: [
          'Find the silkwinders first.',
          'Leave just their overlap open.',
          'Lower every awning except Both. Set five cups.',
        ],
        success:
          'A leaf roof closes around a central skylight with a fabric flick. Only the overlap stayed open.',
        support:
          'The uncovered overlap glows against the three sheltered regions around it.',
      },
      {},
      { ...raised, neither: 'lowered', cups: 2 },
      {
        frillOnly: 'lowered',
        both: 'raised',
        spotsOnly: 'lowered',
        neither: 'lowered',
        cups: 5,
      },
    ),
    steer(
      {
        id: `${ID}-l8`,
        stage: 7,
        name: 'The day and night tree',
        story:
          'The heavier branch will touch the soil. Will your crew wake the day flowers or the night lanterns?',
        task: 'Every flit must ride exactly one side. Keep the flits with only a frill and the flits with only spots together on one side. Ignore crowns. Send the double-marked pair left.',
        hints: [
          'Pair a group with exactly its complement.',
          'Try the overlap or the whole union on the left.',
          'Use Either left and Neither right.',
        ],
        success: L8_SUCCESS,
        support:
          'Each working split is outlined on its own Venn diagram, without moving the boughs.',
      },
      {},
      { left: 'F', right: 'S' },
      { left: 'both', right: 'notBoth' },
    ),
  ],
  reviews: [
    gather(
      {
        id: `${ID}-r1`,
        stage: 4,
        name: 'Blossom rescue',
        story: 'Our crown crew needs company.',
        task: 'Call every spotted or crowned flit and grow enough places.',
        hints: [
          'Look for separate groups.',
          'Join both lists.',
          'Choose S and C, Either, three.',
        ],
        success: 'The blossom opens. Nobody here has both traits.',
        support:
          'The spots roll and the crown roll open as two loops that do not touch.',
      },
      {},
      { first: 'S', second: 'C', join: 'both', perches: 1 },
      { first: 'S', second: 'C', join: 'either', perches: 3 },
    ),
    shelter(
      {
        id: `${ID}-r2`,
        stage: 4,
        name: 'Seed shell rescue',
        story: 'Just the unmarked pair.',
        task: 'Shelter the complement of F ∪ S. Give one cup each.',
        hints: [
          'Trace both crowns.',
          'Cover the outside.',
          'Choose Neither and two.',
        ],
        success: 'The seed shell closes. Both marks are inside the union.',
        support: 'One outline wraps around the whole union of the two crowns.',
      },
      {},
      { ...raised, both: 'lowered', cups: 2 },
      { ...raised, neither: 'lowered', cups: 2 },
    ),
    steer(
      {
        id: `${ID}-r3`,
        stage: 4,
        name: 'Swing rescue',
        story: 'Pebble wants the swing.',
        task: 'Place 3 and 7 left, 2 and 6 right, 1 in the sling and 5 and 8 on the trunk.',
        hints: [
          'Include Pebble twice in the calls.',
          'Left passengers lack frills.',
          'Use F′ left and S′ right.',
        ],
        success:
          'The swing is steady. Pebble answers neither ordinary trait call.',
        support:
          'Each bough shows the trait its passengers are missing, crossed out.',
      },
      {},
      { left: 'S', right: 'F' },
      { left: 'Fp', right: 'Sp' },
    ),
  ],
  bonus: steer(
    {
      id: `${ID}-bonus`,
      stage: 8,
      name: 'Canopy bridge',
      story: 'One last bridge has a rotating deck.',
      task: 'Keep 1 and 4 on the trunk. Put 5 and 8 in the sling. All four remaining passengers ride together on either side.',
      hints: [
        'The overlap hears both calls.',
        'Use a union and its intersection.',
        'Try Both left and Either right.',
      ],
      success:
        'The deck swings into place. One call must collect every marked passenger.',
      support: 'The smaller group is drawn inside the larger one.',
    },
    {},
    { left: 'F', right: 'S' },
    { left: 'both', right: 'either' },
  ),
  misconceptions: {
    ...Object.fromEntries(
      REACHABLE_FLIT_KEYS.map((k) => [k, FLIT_FEEDBACK[k]]),
    ),
    'grove-perches-over':
      'Everyone in the group has a perch, but some perches are empty. Grow exactly one perch per passenger.',
    'grove-perches-short':
      'Some passengers are hovering without a perch. Grow one perch for each member of the group.',
    'grove-cups-over':
      'Every sheltered flit has a cup, and some cups are left over. Set out one cup each.',
    'grove-cups-short':
      'A sheltered flit is still waiting for a seed cup. Set out one cup each.',
    'grove-sling':
      'Compare the two invitations. The middle sling holds exactly the flits who hear both calls.',
    'grove-trunk':
      'Someone heard neither branch, or the wrong flits stayed behind. Only flits who answer neither call stay on the trunk.',
    'grove-side':
      'Follow the passenger to the requested side. A flit is riding the wrong bough.',
    ...SPECIFIC,
  },
  badges: {
    finish: 'Grove Pilot',
    bounceBack: 'Branch Mender',
    secure: 'Keeper of the Crew',
  },
  collectible: 'seed pod',
  recap: [
    'Count each passenger once in a union: a flit on both lists still needs only one perch.',
    'Check the whole crew before taking a complement: it holds everyone in today’s crew outside the group, and nobody at the nursery.',
    'Shared members answer both calls: the intersection rides in the middle, and a group with its complement carries everybody once.',
  ],
  sceneNotes:
    'Eight original flits, each with a permanent number badge. A cheek frill is a scalloped ruff, spots are ringed dots and a crown is a row of curls, so every trait reads without colour. The crew roll lists today’s universal set; absent flits rest at the nursery. Awnings are hatched leaves, empty perches and cups are outlined, and every group is also listed in words.',
  controls: (level) => controlsFor(level, CONTROLS),
  evaluate: (level, setup) => {
    const data = groveData(level);
    const short = level.id.slice(ID.length + 1);
    if (data.mode === 'gather') return judgeGather(short, data, setup);
    if (data.mode === 'shelter') return judgeShelter(short, data, setup);
    return judgeSteer(short, data, setup);
  },
  describe: (level, setup) => {
    const data = groveData(level);
    const away = atNursery(data);
    const roll = `Today’s crew U: ${names(data.crew)}.${
      away.length
        ? ` Resting at the nursery: ${names(away)}.`
        : ' The full crew is travelling.'
    }`;
    if (data.mode === 'gather') {
      const group = gathered(data.crew, setup);
      const perches = Number(setup.perches);
      const join =
        setup.join === 'both' ? 'Both, the intersection' : 'Either, the union';
      const left = group.length - perches;
      return `${roll} Leaf calls: ${TRAIT_NAMES[setup.first as Trait]?.toLowerCase()} and ${TRAIT_NAMES[
        setup.second as Trait
      ]?.toLowerCase()}, joined by ${join}. ${start(spoken(perches))} perch${perches === 1 ? '' : 'es'} grown. The call brings ${names(group)}${
        left > 0
          ? `; ${spoken(left)} would hover without a perch`
          : left < 0
            ? `; ${spoken(-left)} perch${left === -1 ? '' : 'es'} would stay empty`
            : ''
      }.`;
    }
    if (data.mode === 'shelter') {
      const covered = sheltered(data.crew, setup);
      const lowered = REGIONS.filter((r) => setup[r] === 'lowered');
      const regions = REGIONS.map(
        (r) =>
          `${REGION_NAMES[r].toLowerCase()} holds ${names(data.crew.filter((id) => regionOf(id) === r))}`,
      );
      return `${roll} On the platform, the frill crown and the spots crown overlap: ${regions.join('; ')}. Awnings lowered: ${
        lowered.length
          ? spokenList(lowered.map((r) => REGION_NAMES[r].toLowerCase()))
          : 'none'
      }. Sheltered: ${names(covered)}. ${start(spoken(Number(setup.cups)))} seed cup${
        Number(setup.cups) === 1 ? '' : 's'
      } set out.`;
    }
    const at = placesFor(data.crew, setup);
    return `${roll} Left bough call: ${BOUGH_SPOKEN[setup.left as BoughCall]}. Right bough call: ${
      BOUGH_SPOKEN[setup.right as BoughCall]
    }. Left bough: ${names(at.left)}. Right bough: ${names(at.right)}. Middle sling: ${names(
      at.sling,
    )}. Trunk: ${names(at.trunk)}.`;
  },
  successFor: (level, setup) => {
    if (level.id !== `${ID}-l8`) return level.success;
    const wakes = garden(setup);
    if (wakes === 'day')
      return `${L8_SUCCESS} Six on the left bough wake the day garden: six flower cups open and two leaves form a sunshade.`;
    if (wakes === 'night')
      return `${L8_SUCCESS} Six on the right bough wake the night garden: six seed pods shine like stars and two flits fan the lanterns.`;
    return level.success;
  },
  ending: {
    label: 'Turn the day',
    invite:
      'Can the four single-marked flits change shift while the double-marked pair stays on the left? Predict which garden will wake, then try it. Swapping the two calls is not enough.',
    question:
      'Wake the other garden without moving the shared pair. Which four flits change sides?',
    alternate: (solved) => ({ left: solved.right, right: solved.left }),
    name: (_level, setup) => {
      const wakes = garden(setup);
      return wakes === 'day'
        ? 'Day garden'
        : wakes === 'night'
          ? 'Night garden'
          : 'No garden yet';
    },
  },
};
