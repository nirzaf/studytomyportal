import { mid, start } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

/** Grade 6 English (Sri Lanka National Curriculum, Unit 03): spatial prepositions & agreement. */

export type MarkId =
  'A1' | 'A2' | 'A3' | 'B1' | 'B2' | 'B3' | 'C1' | 'C2' | 'C3' | 'AB' | 'BC';

export interface MarkInfo {
  readonly id: MarkId;
  readonly prep: 'on' | 'in' | 'under' | 'between';
  readonly place: 'A' | 'B' | 'C' | 'AB' | 'BC';
  readonly label: string;
  readonly relation: string;
  readonly x: number;
  readonly y: number;
}

export const PLACE_NAMES: Readonly<Record<string, string>> = {
  A: 'the shell case',
  B: 'the bell case',
  C: 'the drum case',
  AB: 'the shell case and the bell case',
  BC: 'the bell case and the drum case',
};

export const SHORT_CASE_NAMES: Readonly<Record<string, string>> = {
  A: 'Shell (A)',
  B: 'Bell (B)',
  C: 'Drum (C)',
  AB: 'Between A & B',
  BC: 'Between B & C',
};

export const MARKS: Readonly<Record<MarkId, MarkInfo>> = {
  A1: {
    id: 'A1',
    prep: 'on',
    place: 'A',
    label: 'On shell case (A)',
    relation: 'feet touching the top surface',
    x: 84,
    y: 78,
  },
  A2: {
    id: 'A2',
    prep: 'in',
    place: 'A',
    label: 'In shell case (A)',
    relation: 'surrounded by the frame',
    x: 84,
    y: 126,
  },
  A3: {
    id: 'A3',
    prep: 'under',
    place: 'A',
    label: 'Under shell case (A)',
    relation: 'below the raised base',
    x: 84,
    y: 174,
  },
  B1: {
    id: 'B1',
    prep: 'on',
    place: 'B',
    label: 'On bell case (B)',
    relation: 'feet touching the top surface',
    x: 240,
    y: 78,
  },
  B2: {
    id: 'B2',
    prep: 'in',
    place: 'B',
    label: 'In bell case (B)',
    relation: 'surrounded by the frame',
    x: 240,
    y: 126,
  },
  B3: {
    id: 'B3',
    prep: 'under',
    place: 'B',
    label: 'Under bell case (B)',
    relation: 'below the raised base',
    x: 240,
    y: 174,
  },
  C1: {
    id: 'C1',
    prep: 'on',
    place: 'C',
    label: 'On drum case (C)',
    relation: 'feet touching the top surface',
    x: 396,
    y: 78,
  },
  C2: {
    id: 'C2',
    prep: 'in',
    place: 'C',
    label: 'In drum case (C)',
    relation: 'surrounded by the frame',
    x: 396,
    y: 126,
  },
  C3: {
    id: 'C3',
    prep: 'under',
    place: 'C',
    label: 'Under drum case (C)',
    relation: 'below the raised base',
    x: 396,
    y: 174,
  },
  AB: {
    id: 'AB',
    prep: 'between',
    place: 'AB',
    label: 'Between shell and bell (A–B)',
    relation: 'open gap with shell and bell on each side',
    x: 162,
    y: 126,
  },
  BC: {
    id: 'BC',
    prep: 'between',
    place: 'BC',
    label: 'Between bell and drum (B–C)',
    relation: 'open gap with bell and drum on each side',
    x: 318,
    y: 126,
  },
};

const CASE_MARKS: readonly MarkId[] = [
  'A1',
  'A2',
  'A3',
  'B1',
  'B2',
  'B3',
  'C1',
  'C2',
  'C3',
];
const ALL_MARKS: readonly MarkId[] = [...CASE_MARKS, 'AB', 'BC'];

const markOptions = (ids: readonly MarkId[]) =>
  Object.fromEntries(ids.map((id) => [id, MARKS[id].label]));

export const NOUN_PAIRS: Readonly<Record<string, readonly [string, string]>> = {
  star: ['star', 'stars'],
  fox: ['fox', 'foxes'],
  mouse: ['mouse', 'mice'],
  goose: ['goose', 'geese'],
  kite: ['kite', 'kites'],
  owl: ['owl', 'owls'],
};

const COUNT_WORDS: Readonly<Record<number, string>> = {
  1: 'one',
  2: 'two',
  3: 'three',
};

export function countWord(n: number): string {
  return COUNT_WORDS[n] ?? String(n);
}

export function resolveMark(prep: string, place: string): MarkId | undefined {
  if (prep === 'between') {
    if (place === 'AB' || place === 'BC') return place;
    return undefined;
  }
  if (place !== 'A' && place !== 'B' && place !== 'C') return undefined;
  const row =
    prep === 'on' ? '1' : prep === 'in' ? '2' : prep === 'under' ? '3' : '';
  if (!row) return undefined;
  return `${place}${row}` as MarkId;
}

export function formatSentence(
  verb: string,
  count: number,
  noun: string,
  prep: string,
  place: string,
): string {
  return `There ${verb} ${countWord(count)} ${noun} ${prep} ${PLACE_NAMES[place] ?? place}.`;
}

export type WellFormedResult =
  | {
      readonly valid: true;
      readonly mark: MarkId;
      readonly sentence: string;
    }
  | {
      readonly valid: false;
      readonly issue: 'verb' | 'noun' | 'landmark';
      readonly sentence: string;
    };

export function checkSendWellFormed(
  nounKey: string,
  setup: Setup,
): WellFormedResult {
  const verb = String(setup.verb);
  const count = Number(setup.count);
  const noun = String(setup.noun);
  const prep = String(setup.prep);
  const place = String(setup.place);
  const [sing, plur] = NOUN_PAIRS[nounKey];
  const sentence = formatSentence(verb, count, noun, prep, place);
  const expectedVerb = count === 1 ? 'is' : 'are';
  const expectedNoun = count === 1 ? sing : plur;
  if (verb !== expectedVerb) return { valid: false, issue: 'verb', sentence };
  if (noun !== expectedNoun) return { valid: false, issue: 'noun', sentence };
  const mark = resolveMark(prep, place);
  if (!mark) return { valid: false, issue: 'landmark', sentence };
  return { valid: true, mark, sentence };
}

function makeControls(level: Level): Control[] {
  if (level.mode === 'direct') {
    const ids = level.goal.gaps ? ALL_MARKS : CASE_MARKS;
    const opts = markOptions(ids);
    const out: Control[] = [choice('g1', String(level.goal.g1Label), opts)];
    if ('g2' in level.start) {
      out.push(choice('g2', String(level.goal.g2Label), opts));
    }
    return out;
  }
  if (level.mode === 'cast') {
    const [s1, p1] = NOUN_PAIRS[String(level.goal.n1Key)];
    const [s2, p2] = NOUN_PAIRS[String(level.goal.n2Key)];
    return [
      choice('v1', 'First verb', { is: 'is', are: 'are' }),
      range('c1', 'First count', 1, 3),
      choice('n1', 'First noun', { [s1]: s1, [p1]: p1 }),
      choice('v2', 'Second verb', { is: 'is', are: 'are' }),
      range('c2', 'Second count', 1, 3),
      choice('n2', 'Second noun', { [s2]: s2, [p2]: p2 }),
    ];
  }
  const [sing, plur] = NOUN_PAIRS[String(level.goal.nounKey)];
  return [
    choice('verb', 'Verb', { is: 'is', are: 'are' }),
    range('count', 'Count', 1, 3),
    choice('noun', 'Noun', { [sing]: sing, [plur]: plur }),
    choice('prep', 'Position word', {
      in: 'in',
      on: 'on',
      under: 'under',
      between: 'between',
    }),
    choice('place', 'Case or gap', PLACE_NAMES),
  ];
}

const direct = levelsFor('e1', 'direct');
const cast = levelsFor('e2', 'cast');
const send = levelsFor('e3', 'send');

export const moonlitPuppetPost: GameDefinition = {
  id: 'moonlit-puppet-post',
  title: 'The Moonlit Puppet Post',
  genre: 'Letter-delivery language puzzle',
  setting:
    'A moonlit travelling paper theatre with three open-front wooden travel cases—Shell (A), Bell (B) and Drum (C)—and a hidden second stage behind a crimson curtain.',
  role: 'Stage manager',
  guide: {
    name: 'Ruu',
    description: 'a folded-paper swift carrying a tiny feather seal',
  },
  intro: [
    'The other stage can’t see us. All they get is a letter.',
    'Can you make our two shows match? First follow a letter, then write one.',
  ],
  mission:
    'Arrange puppets from written cues and send exact “There is / There are” letters so both stages match.',
  testLabel: 'Deliver',
  skills: [
    {
      id: 'e1',
      label: 'Follow a location cue',
      objective:
        'Move whole puppet groups to exact marks (on, in, under, between) from written cues.',
      mechanic:
        'Select each puppet group’s destination mark on or between the three travel cases.',
      evidence:
        'Every group occupies the requested landmark and spatial relationship.',
    },
    {
      id: 'e2',
      label: 'Match number and form',
      objective:
        'Rebuild cast lists so count, verb (is/are) and regular or irregular noun agree.',
      mechanic:
        'Set verb, count and noun form tiles for two pictured puppet groups.',
      evidence:
        'Each strip matches the pictured count and agrees internally with singular or plural form.',
    },
    {
      id: 'e3',
      label: 'Describe a precise location',
      objective:
        'Compose a complete sentence giving number, noun, preposition and landmark(s).',
      mechanic:
        'Build a full letter sent across the curtain to a hidden receiving stage.',
      evidence:
        'Valid agreement, exact count and exact destination delivered together in one message.',
    },
  ],
  levels: [
    direct(
      {
        id: 'moonlit-puppet-post-l1',
        stage: 2,
        name: 'The roof rehearsal',
        story: 'Our star needs a roof where it can catch the moonlight.',
        task: 'There is one star on the bell case. Select its place. Deliver the letter.',
        hints: [
          'Find the bell.',
          'Which edge could hold a star up?',
          'Choose the top surface of the bell case.',
        ],
        success: 'Its feet touch the roof. That’s on.',
        support: 'Picture the bell case side-on with a foot touching its roof.',
      },
      {
        gaps: 0,
        g1Label: 'Place for the star',
        g1Noun: 'star',
        g1Count: 1,
        g1Target: 'B1',
      },
      { g1: 'A2' },
      { g1: 'B1' },
    ),
    send(
      {
        id: 'moonlit-puppet-post-l2',
        stage: 3,
        name: 'A chorus in hiding',
        story: 'I can see two tails. The letter only mentions one!',
        task: 'Build the sentence that will put both foxes inside their case. Deliver it.',
        hints: [
          'Touch each fox once.',
          'Two friends need are and foxes.',
          'Finish with in the shell case.',
        ],
        success: 'Both casts can hide behind the frame.',
        support:
          'Pair one fox with “is one fox” and two with “are two foxes” beside a cutaway frame.',
      },
      {
        nounKey: 'fox',
        count: 2,
        mark: 'A2',
        prep: 'in',
        place: 'A',
        scaffolding: 1,
      },
      { verb: 'is', count: 1, noun: 'fox', prep: 'on', place: 'A' },
      { verb: 'are', count: 2, noun: 'foxes', prep: 'in', place: 'A' },
    ),
    direct(
      {
        id: 'moonlit-puppet-post-l3',
        stage: 4,
        name: 'A bridge of feathers',
        story:
          'One letter names two cases. Is our goose meant to stand on both?',
        task: 'Put the goose between the shell case and the bell case. Put the mice under the drum case. Deliver both moves together.',
        hints: [
          'Read both landmarks.',
          'Find the gap shared by shell and bell.',
          'Use the left gap and the space below the drum case.',
        ],
        success: 'One case on each side, and the mice have a roof overhead.',
        support:
          'Follow inward arrows from A and B into the gap, and the line along the drum case base.',
      },
      {
        gaps: 1,
        g1Label: 'Place for the goose',
        g1Noun: 'goose',
        g1Count: 1,
        g1Target: 'AB',
        g2Label: 'Place for the mice',
        g2Noun: 'mouse',
        g2Count: 2,
        g2Target: 'C3',
      },
      { g1: 'A1', g2: 'C2' },
      { g1: 'AB', g2: 'C3' },
    ),
    cast(
      {
        id: 'moonlit-puppet-post-l4',
        stage: 4,
        name: 'The missing dancers',
        story: 'A star went missing in the post, and a spare fox turned up.',
        task: 'Repair both cast lists. Keep the places printed on the letters.',
        hints: [
          'Count each company separately.',
          'Three go with are. One goes with is.',
          'Build are three stars and is one fox.',
        ],
        success: 'Four performers, each in the right company.',
        support:
          'Check each puppet’s ticket in its own row, with a bracket around the group of three.',
      },
      {
        n1Key: 'star',
        c1: 3,
        m1: 'B1',
        n2Key: 'fox',
        c2: 1,
        m2: 'A3',
      },
      { v1: 'is', c1: 2, n1: 'star', v2: 'are', c2: 2, n2: 'foxes' },
      { v1: 'are', c1: 3, n1: 'stars', v2: 'is', c2: 1, n2: 'fox' },
    ),
    send(
      {
        id: 'moonlit-puppet-post-l5',
        stage: 5,
        name: 'The letter with two addresses',
        story:
          'The kites have no roof beneath them. How can we tell the other stage where to hang them?',
        task: 'Send one sentence that recreates the kite display.',
        hints: [
          'Count the kite shapes.',
          'Look left and right from the strings.',
          'Use are two kites between and the bell–drum pair.',
        ],
        success: 'Both neighbours knew where to hold the string.',
        support:
          'Use the overhead plan showing one case icon on each side of the kites.',
      },
      {
        nounKey: 'kite',
        count: 2,
        mark: 'BC',
        prep: 'between',
        place: 'BC',
        scaffolding: 1,
      },
      { verb: 'is', count: 1, noun: 'kite', prep: 'on', place: 'B' },
      { verb: 'are', count: 2, noun: 'kites', prep: 'between', place: 'BC' },
    ),
    direct(
      {
        id: 'moonlit-puppet-post-l6',
        stage: 5,
        name: 'Swapped deliveries',
        story:
          'I delivered these letters to each other’s doors. Can the actors trade places?',
        task: 'Move the owls under the bell case. Put the mouse in the shell case. Deliver when both match.',
        hints: [
          'Move one group at a time.',
          'Sharing a mark during a swap is fine.',
          'Put the owls below B and the mouse inside A.',
        ],
        success: 'The frame surrounds the mouse. The owls sit below the base.',
        support:
          'Compare the starting picture alongside two empty destination outlines.',
      },
      {
        gaps: 1,
        g1Label: 'Place for the owls',
        g1Noun: 'owl',
        g1Count: 3,
        g1Target: 'B3',
        g2Label: 'Place for the mouse',
        g2Noun: 'mouse',
        g2Count: 1,
        g2Target: 'A2',
      },
      { g1: 'A2', g2: 'B3' },
      { g1: 'B3', g2: 'A2' },
    ),
    cast(
      {
        id: 'moonlit-puppet-post-l7',
        stage: 6,
        name: 'A peculiar plural',
        story:
          'These names change in the middle when more friends arrive. Listen to mouse and mice.',
        task: 'Make both cast lists match. Check the name of each group as well as the number.',
        hints: [
          'Count the birds and the mice separately.',
          'Pair mouse with mice and goose with geese.',
          'Use are two mice and is one goose.',
        ],
        success: 'Two mice, one goose. Both names fit.',
        support:
          'Compare one and two silhouettes side by side with the changing letters underlined.',
      },
      {
        n1Key: 'mouse',
        c1: 2,
        m1: 'C1',
        n2Key: 'goose',
        c2: 1,
        m2: 'B2',
      },
      { v1: 'is', c1: 1, n1: 'mouse', v2: 'are', c2: 3, n2: 'geese' },
      { v1: 'are', c1: 2, n1: 'mice', v2: 'is', c2: 1, n2: 'goose' },
    ),
    send(
      {
        id: 'moonlit-puppet-post-l8',
        stage: 7,
        name: 'The moonlit delivery',
        story:
          'The curtain is down. Your words are the only way the other stage can see us.',
        task: 'Write one complete letter. Make the second stage match the number, name and exact place of the birds.',
        hints: [
          'Read the picture from the birds upwards.',
          'More than one goose becomes geese. Find the symbol overhead.',
          'Send are three geese under the shell case.',
        ],
        success: 'Look at that! Two theatres, one picture.',
        support:
          'Trace the case base above three individually numbered bird silhouettes.',
      },
      {
        nounKey: 'goose',
        count: 3,
        mark: 'A3',
        prep: 'under',
        place: 'A',
        scaffolding: 0,
      },
      { verb: 'is', count: 1, noun: 'goose', prep: 'between', place: 'BC' },
      { verb: 'are', count: 3, noun: 'geese', prep: 'under', place: 'A' },
    ),
  ],
  reviews: [
    direct(
      {
        id: 'moonlit-puppet-post-r1',
        stage: 4,
        name: 'The night watch',
        story: 'The watch has changed.',
        task: 'Put two foxes between the bell and drum cases. Put the star on the shell case.',
        hints: [
          'Find the drum.',
          'Use its left gap.',
          'Put the foxes in the right gap and the star on A.',
        ],
        success: 'The star looks down on both guards.',
        support: 'Check the B–C gap and the A roof in profile.',
      },
      {
        gaps: 1,
        g1Label: 'Place for the foxes',
        g1Noun: 'fox',
        g1Count: 2,
        g1Target: 'BC',
        g2Label: 'Place for the star',
        g2Noun: 'star',
        g2Count: 1,
        g2Target: 'A1',
      },
      { g1: 'A3', g2: 'B2' },
      { g1: 'BC', g2: 'A1' },
    ),
    cast(
      {
        id: 'moonlit-puppet-post-r2',
        stage: 4,
        name: 'Bird parade',
        story: 'A little bird is leading the flock.',
        task: 'Rebuild the two bird lists.',
        hints: [
          'Count each row.',
          'One takes is.',
          'Pair one owl with three geese.',
        ],
        success: 'One leader and three followers.',
        support: 'Align the named singular and plural silhouettes.',
      },
      {
        n1Key: 'owl',
        c1: 1,
        m1: 'C2',
        n2Key: 'goose',
        c2: 3,
        m2: 'B1',
      },
      { v1: 'are', c1: 3, n1: 'owls', v2: 'is', c2: 2, n2: 'goose' },
      { v1: 'is', c1: 1, n1: 'owl', v2: 'are', c2: 3, n2: 'geese' },
    ),
    send(
      {
        id: 'moonlit-puppet-post-r3',
        stage: 4,
        name: 'The small guest',
        story: 'One guest needs a quiet room.',
        task: 'Send a letter describing the mouse.',
        hints: [
          'Count the tails.',
          'Look for the drum.',
          'Use is one mouse in the drum case.',
        ],
        success: 'Our visitor is tucked inside.',
        support: 'Picture a cutaway room enclosing one mouse.',
      },
      {
        nounKey: 'mouse',
        count: 1,
        mark: 'C2',
        prep: 'in',
        place: 'C',
        scaffolding: 1,
      },
      { verb: 'are', count: 2, noun: 'mice', prep: 'under', place: 'A' },
      { verb: 'is', count: 1, noun: 'mouse', prep: 'in', place: 'C' },
    ),
  ],
  bonus: send(
    {
      id: 'moonlit-puppet-post-bonus',
      stage: 8,
      name: 'The silent star',
      story: 'Remember our first star? Now you can write its letter.',
      task: 'Send the picture you made in your first rehearsal.',
      hints: [
        'Count the stars.',
        'Find the roof.',
        'Use is one star on the bell case.',
      ],
      success: 'We’re back where our story began!',
      support: 'Look at the bell case roof in profile.',
    },
    {
      nounKey: 'star',
      count: 1,
      mark: 'B1',
      prep: 'on',
      place: 'B',
      scaffolding: 1,
    },
    { verb: 'are', count: 3, noun: 'stars', prep: 'in', place: 'C' },
    { verb: 'is', count: 1, noun: 'star', prep: 'on', place: 'B' },
  ),
  misconceptions: {
    'direct-wrong-case':
      'Read the symbols on the cases again: Shell (A), Bell (B), Drum (C).',
    'direct-l1-in': 'The frame goes round the star. That means in.',
    'direct-l1-under': 'Look up. The case is above your star.',
    'direct-l3-gap':
      'The bell is there. Which other case is beside your goose?',
    'direct-l3-in': 'The mice are still inside the frame.',
    'direct-l6-in': 'The owls found the bell, but they’re in its compartment.',
    'direct-r1-gap': 'Which gap touches the drum?',
    'direct-pos':
      'Trace the top, the frame and the base. Which one tells you where the actors are?',
    count: 'Touch each puppet once. Does the number in your letter match?',
    verb: 'Try saying “there is one” and “there are two”. Which start fits your group?',
    'noun-fox': 'Only one is waiting. Try the form without -es.',
    'noun-mouse': 'A second mouse changes the word itself. Try the other name.',
    'noun-goose':
      'Check whether the bird is alone or in a group: goose or geese.',
    noun: 'Try the name for one, then the name for a group.',
    'landmark-count':
      'Between needs two neighbours here. The other clues need one case.',
    'landmark-wrong': 'Read the symbols on the cases again.',
    'pos-l2-on': 'They landed on the roof. Where do the first pair peep out?',
    'pos-l8-in':
      'Your geese are enclosed. In the first picture the case stands above them.',
    'pos-r3-under': 'The guest is surrounded by a frame.',
    'pos-bonus-in': 'The star needs to touch the roof.',
    pos: 'Trace the top, the frame and the base. Which one tells you where the actors are?',
  },
  badges: {
    finish: 'Curtain Caller',
    bounceBack: 'Letter Mender',
    secure: 'Stage Director',
  },
  collectible: 'stamped letter',
  recap: [
    'Name the group clearly and count how many puppets are there.',
    'Make the verb (is/are) and noun (singular or plural) match the number.',
    'Give the exact position word and landmark, using two neighbours for between.',
  ],
  sceneNotes:
    'A moonlit travelling paper theatre with crimson velvet curtains, wooden open-front cases A (Shell), B (Bell) and C (Drum), origami puppets, a live cream letter strip, dual-stage enactment on delivery, and a matching 3D puppet theatre.',
  controls: (level) => makeControls(level),
  evaluate(level, setup) {
    if (level.mode === 'direct') {
      const check = (mark: MarkId, target: MarkId, isFirst: boolean) => {
        if (mark === target) return null;
        const m = MARKS[mark];
        const t = MARKS[target];
        if (level.id === 'moonlit-puppet-post-l1') {
          if (m.place !== t.place) return no('direct-wrong-case');
          if (mark === 'B2') return no('direct-l1-in');
          return no('direct-l1-under');
        }
        if (level.id === 'moonlit-puppet-post-l3' && isFirst) {
          if (mark === 'BC') return no('direct-l3-gap');
          return no('direct-wrong-case');
        }
        if (level.id === 'moonlit-puppet-post-l3' && !isFirst) {
          if (mark === 'C2') return no('direct-l3-in');
          if (m.place !== t.place) return no('direct-wrong-case');
          return no('direct-pos');
        }
        if (level.id === 'moonlit-puppet-post-l6' && isFirst && mark === 'B2') {
          return no('direct-l6-in');
        }
        if (level.id === 'moonlit-puppet-post-r1' && isFirst && mark === 'AB') {
          return no('direct-r1-gap');
        }
        if (m.place !== t.place) return no('direct-wrong-case');
        return no('direct-pos');
      };
      const first = check(
        String(setup.g1) as MarkId,
        String(level.goal.g1Target) as MarkId,
        true,
      );
      if (first) return first;
      if ('g2' in setup) {
        const second = check(
          String(setup.g2) as MarkId,
          String(level.goal.g2Target) as MarkId,
          false,
        );
        if (second) return second;
      }
      return yes;
    }
    if (level.mode === 'cast') {
      const checkStrip = (
        verb: string,
        count: number,
        noun: string,
        nounKey: string,
        targetCount: number,
      ) => {
        const [sing, plur] = NOUN_PAIRS[nounKey];
        if (count !== targetCount) return no('count');
        if (verb !== (count === 1 ? 'is' : 'are')) return no('verb');
        if (noun !== (count === 1 ? sing : plur)) {
          if (level.id === 'moonlit-puppet-post-l4' && nounKey === 'fox')
            return no('noun-fox');
          if (nounKey === 'mouse') return no('noun-mouse');
          if (nounKey === 'goose') return no('noun-goose');
          return no('noun');
        }
        return null;
      };
      const r1 = checkStrip(
        String(setup.v1),
        Number(setup.c1),
        String(setup.n1),
        String(level.goal.n1Key),
        Number(level.goal.c1),
      );
      if (r1) return r1;
      const r2 = checkStrip(
        String(setup.v2),
        Number(setup.c2),
        String(setup.n2),
        String(level.goal.n2Key),
        Number(level.goal.c2),
      );
      if (r2) return r2;
      return yes;
    }
    // send
    const nounKey = String(level.goal.nounKey);
    const [sing, plur] = NOUN_PAIRS[nounKey];
    const targetCount = Number(level.goal.count);
    const targetPrep = String(level.goal.prep);
    const targetPlace = String(level.goal.place);
    const count = Number(setup.count);
    const verb = String(setup.verb);
    const noun = String(setup.noun);
    const prep = String(setup.prep);
    const place = String(setup.place);
    if (count !== targetCount) return no('count');
    if (verb !== (count === 1 ? 'is' : 'are')) return no('verb');
    if (noun !== (count === 1 ? sing : plur)) {
      if (nounKey === 'goose') return no('noun-goose');
      if (nounKey === 'mouse') return no('noun-mouse');
      return no('noun');
    }
    const mark = resolveMark(prep, place);
    if (!mark) return no('landmark-count');
    if (place !== targetPlace) return no('landmark-wrong');
    if (prep !== targetPrep) {
      if (level.id === 'moonlit-puppet-post-l2' && prep === 'on')
        return no('pos-l2-on');
      if (level.id === 'moonlit-puppet-post-l8' && prep === 'in')
        return no('pos-l8-in');
      if (level.id === 'moonlit-puppet-post-r3' && prep === 'under')
        return no('pos-r3-under');
      if (level.id === 'moonlit-puppet-post-bonus' && prep === 'in')
        return no('pos-bonus-in');
      return no('pos');
    }
    return yes;
  },
  describe(level, setup) {
    if (level.mode === 'direct') {
      const m1 = MARKS[String(setup.g1) as MarkId];
      const part1 = `${countWord(Number(level.goal.g1Count))} ${
        Number(level.goal.g1Count) === 1
          ? NOUN_PAIRS[String(level.goal.g1Noun)][0]
          : NOUN_PAIRS[String(level.goal.g1Noun)][1]
      } placed ${mid(m1.label)} (${m1.relation}).`;
      if (!('g2' in setup))
        return `Stage with Shell (A), Bell (B) and Drum (C). ${start(part1)}`;
      const m2 = MARKS[String(setup.g2) as MarkId];
      const part2 = `${countWord(Number(level.goal.g2Count))} ${
        Number(level.goal.g2Count) === 1
          ? NOUN_PAIRS[String(level.goal.g2Noun)][0]
          : NOUN_PAIRS[String(level.goal.g2Noun)][1]
      } placed ${mid(m2.label)} (${m2.relation}).`;
      return `Stage with cases A, B and C and gaps AB and BC. ${start(part1)} ${start(part2)}`;
    }
    if (level.mode === 'cast') {
      const m1 = MARKS[String(level.goal.m1) as MarkId];
      const m2 = MARKS[String(level.goal.m2) as MarkId];
      const s1 = formatSentence(
        String(setup.v1),
        Number(setup.c1),
        String(setup.n1),
        m1.prep,
        m1.place,
      );
      const s2 = formatSentence(
        String(setup.v2),
        Number(setup.c2),
        String(setup.n2),
        m2.prep,
        m2.place,
      );
      return `Reference shows ${level.goal.c1} ${
        Number(level.goal.c1) === 1
          ? NOUN_PAIRS[String(level.goal.n1Key)][0]
          : NOUN_PAIRS[String(level.goal.n1Key)][1]
      } (${mid(m1.label)}) and ${level.goal.c2} ${
        Number(level.goal.c2) === 1
          ? NOUN_PAIRS[String(level.goal.n2Key)][0]
          : NOUN_PAIRS[String(level.goal.n2Key)][1]
      } (${mid(m2.label)}). Letters: “${s1}” and “${s2}”.`;
    }
    const refMark = MARKS[String(level.goal.mark) as MarkId];
    const [sing, plur] = NOUN_PAIRS[String(level.goal.nounKey)];
    const refCount = Number(level.goal.count);
    const sentence = formatSentence(
      String(setup.verb),
      Number(setup.count),
      String(setup.noun),
      String(setup.prep),
      String(setup.place),
    );
    return `Reference picture shows ${countWord(refCount)} ${refCount === 1 ? sing : plur} (${refMark.relation} at ${SHORT_CASE_NAMES[refMark.place]}). Your letter reads: “${sentence}”`;
  },
};
