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
  type Verdict,
} from './types';

export interface Nuclide {
  readonly id: string;
  readonly symbol: string;
  readonly z: number;
  readonly a: number;
}

export const NUCLIDES: Readonly<Record<string, Nuclide>> = {
  'N-15': { id: 'N-15', symbol: 'N', z: 7, a: 15 },
  'O-16': { id: 'O-16', symbol: 'O', z: 8, a: 16 },
  'O-17': { id: 'O-17', symbol: 'O', z: 8, a: 17 },
  'O-18': { id: 'O-18', symbol: 'O', z: 8, a: 18 },
  'F-19': { id: 'F-19', symbol: 'F', z: 9, a: 19 },
  'Ne-20': { id: 'Ne-20', symbol: 'Ne', z: 10, a: 20 },
  'Mg-24': { id: 'Mg-24', symbol: 'Mg', z: 12, a: 24 },
  'Mg-25': { id: 'Mg-25', symbol: 'Mg', z: 12, a: 25 },
  'Mg-26': { id: 'Mg-26', symbol: 'Mg', z: 12, a: 26 },
};

export const ELEMENT_STRIP = [
  { sym: 'C', z: 6 },
  { sym: 'N', z: 7 },
  { sym: 'O', z: 8 },
  { sym: 'F', z: 9 },
  { sym: 'Ne', z: 10 },
  { sym: 'Na', z: 11 },
  { sym: 'Mg', z: 12 },
  { sym: 'Al', z: 13 },
] as const;

export function elementByZ(z: number): string {
  return ELEMENT_STRIP.find((e) => e.z === z)?.sym ?? '?';
}

export function sidesFor(
  level: Level,
  setup: Setup,
): {
  leftZ: number;
  leftA: number;
  rightZ: number;
  rightA: number;
  leftSym: string;
  rightSym: string;
} {
  if (level.id === 'ten-shirt-derby-l8') {
    return setup.end === 'terrace'
      ? {
          leftZ: 12,
          leftA: 24,
          rightZ: 8,
          rightA: 16,
          leftSym: 'Mg',
          rightSym: 'O',
        }
      : {
          leftZ: 8,
          leftA: 16,
          rightZ: 12,
          rightA: 24,
          leftSym: 'O',
          rightSym: 'Mg',
        };
  }
  if (level.id === 'ten-shirt-derby-bonus') {
    return setup.end === 'terrace'
      ? {
          leftZ: 12,
          leftA: 26,
          rightZ: 8,
          rightA: 16,
          leftSym: 'Mg',
          rightSym: 'O',
        }
      : {
          leftZ: 8,
          leftA: 18,
          rightZ: 12,
          rightA: 24,
          leftSym: 'O',
          rightSym: 'Mg',
        };
  }
  return {
    leftZ: Number(level.goal.leftZ ?? 0),
    leftA: Number(level.goal.leftA ?? 0),
    rightZ: Number(level.goal.rightZ ?? 0),
    rightA: Number(level.goal.rightA ?? 0),
    leftSym: elementByZ(Number(level.goal.leftZ ?? 0)),
    rightSym: elementByZ(Number(level.goal.rightZ ?? 0)),
  };
}

const draftLevel = levelsFor('draft', 'draft');
const passLevel = levelsFor('pass', 'pass');
const switchLevel = levelsFor('switch', 'switch');

const subChoice = choice('sub', 'Substitute card (left club)', {
  'N-15': 'N-15',
  'O-16': 'O-16',
  'O-17': 'O-17',
  'O-18': 'O-18',
  'F-19': 'F-19',
  'Ne-20': 'Ne-20',
  'Mg-24': 'Mg-24',
  'Mg-25': 'Mg-25',
  'Mg-26': 'Mg-26',
});

const misconceptions: Readonly<Record<string, string>> = {
  'l1-mass-neutrons': 'Sixteen counts both kinds of centre disc.',
  'l2-sign':
    'Count the signs on the arriving shirts. Gaining a negative shirt lowers the charge.',
  'l3-swap':
    'Your total fits. A neutral team must have just as many protons as shirts.',
  'l4-recv-flag':
    'You called the receiving club. The right club gave shirts away.',
  'l5-extra-n': 'Oxygen fits. Count the extra neutrons again.',
  'l6-swap': 'Put the spare disc in the neutral row.',
  'l7-short': 'Compare seven with ten. Every gap needs one electron.',
  'l8-one-n': 'You kept the crest but added only one neutron.',
  'r1-equal': 'Equal halves leave no spare neutrons.',
  'r2-dir': 'The eleven-shirt club needs to give a shirt away.',
  'r3-element': 'A new element would change the crest.',
  'bonus-mass': 'Remove two from the mass number and leave the crest alone.',
  'draft-p':
    'Check the club’s proton count or the clue about the extra neutrons.',
  'draft-mass': 'Add only the centre discs.',
  'switch-element': 'That crest changes the element.',
  'switch-mass': 'Keep the crest and check the difference in mass numbers.',
  'pass-dir': 'Send from the larger squad.',
  'pass-count': 'Count the gaps to ten.',
  'pass-flag': 'On the right, subtract shirts from protons.',
};

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.mode === 'draft') {
    const p = Number(setup.p);
    const n = Number(setup.n);
    const targetP = Number(level.goal.p);
    const targetN = Number(level.goal.n);
    const targetA = targetP + targetN;

    if (level.id === 'ten-shirt-derby-l1' && p === 8 && n === 16)
      return no('l1-mass-neutrons');
    if (level.id === 'ten-shirt-derby-l3' && p === 12 && n === 11)
      return no('l3-swap');
    if (level.id === 'ten-shirt-derby-l6' && p === 13 && n === 12)
      return no('l6-swap');
    if (level.id === 'ten-shirt-derby-r1' && p === 11 && n === 11)
      return no('r1-equal');

    if (p !== targetP) return no('draft-p');
    if (p + n !== targetA) return no('draft-mass');
    return yes;
  }

  const sides = sidesFor(level, setup);
  if (level.mode === 'switch') {
    const card = NUCLIDES[String(setup.sub)];
    if (!card || card.z !== sides.leftZ) {
      if (level.id === 'ten-shirt-derby-r3') return no('r3-element');
      return no('switch-element');
    }
    const deltaA = Number(level.goal.deltaA);
    if (card.a !== sides.leftA + deltaA) {
      if (level.id === 'ten-shirt-derby-l5' && card.id === 'O-18')
        return no('l5-extra-n');
      if (
        level.id === 'ten-shirt-derby-l8' &&
        Math.abs(card.a - sides.leftA) === 1
      )
        return no('l8-one-n');
      if (level.id === 'ten-shirt-derby-bonus') return no('bonus-mass');
      return no('switch-mass');
    }
  }

  const neededT = sides.leftZ - 10; // positive means rightwards
  const dir = String(setup.dir);
  const count = Number(setup.count);
  const flag = Number(setup.flag);
  const t = dir === 'right' ? count : -count;

  if ((neededT > 0 && dir !== 'right') || (neededT < 0 && dir !== 'left')) {
    if (level.id === 'ten-shirt-derby-r2') return no('r2-dir');
    return no('pass-dir');
  }
  if (count !== Math.abs(neededT)) {
    if (level.id === 'ten-shirt-derby-l7' && count < 3) return no('l7-short');
    return no('pass-count');
  }
  if (flag !== -t) {
    if (level.id === 'ten-shirt-derby-l2' && flag === 1) return no('l2-sign');
    if (level.id === 'ten-shirt-derby-l4' && flag === -2)
      return no('l4-recv-flag');
    return no('pass-flag');
  }
  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'ten-shirt-derby-l8') {
    return setup.end === 'terrace'
      ? 'Terrace sends a rustling scarf wave from left to right. Oxygen received the pass! (Right flag: −2.)'
      : 'Tunnel sends a rolling foot stamp the other way. Magnesium supplied the pass! (Right flag: +2.)';
  }
  if (level.id === 'ten-shirt-derby-bonus') {
    return setup.end === 'terrace'
      ? 'Two flags fold with a rustle. Both captains are back: Mg-24 passed 2 to O-16 (right flag −2).'
      : 'Two flags fold with a rustle. Both captains are back: Mg-24 passed 2 to O-16 (right flag +2).';
  }
  return level.success;
}

function describe(level: Level, setup: Setup): string {
  if (level.mode === 'draft') {
    const p = Number(setup.p);
    const n = Number(setup.n);
    return `Tactics draft: ${p} protons (${elementByZ(p)}), ${n} neutrons (mass number ${p + n}), ${p} neutral electrons.`;
  }
  const sides = sidesFor(level, setup);
  const subNote =
    level.mode === 'switch' ? `substitute ${String(setup.sub)} on left, ` : '';
  const dirWord = setup.dir === 'right' ? 'right' : 'left';
  const count = Number(setup.count);
  const flag = Number(setup.flag);
  const flagStr = flag > 0 ? `+${flag}` : String(flag);
  return `Tactics board: ${subNote}${sides.leftSym}-${sides.leftA} vs ${sides.rightSym}-${sides.rightA}. Pass ${count} electron${count === 1 ? '' : 's'} ${dirWord}, right club charge ${flagStr}.`;
}

export const tenShirtDerby: GameDefinition = {
  id: 'ten-shirt-derby',
  title: 'The Ten-Shirt Derby',
  genre: 'Overhead tactical atom puzzle',
  setting:
    'Two football clubs sharing a pitch where both yards aim for ten electron shirts',
  role: 'Coach of both clubs',
  guide: {
    name: 'Avi',
    description:
      'Team captain in a reversible striped jersey holding a tactics clipboard.',
  },
  intro: [
    'We’ve tried beating each other. What happens if both sides finish with ten?',
    'Build the clubs, pass the electrons and explain what stays the same when the captain changes.',
  ],
  invitation: 'Take the tactics board',
  mission:
    'Draft neutral nuclei, pass electrons so both sides reach 10, predict the right club’s charge and swap isotopes cleanly.',
  testLabel: 'Run the play',
  skills: [
    {
      id: 'draft',
      label: 'Build a neutral model',
      objective:
        'Match protons to atomic number Z and protons + neutrons to mass number A.',
      mechanic:
        'Place proton (+) and neutron (0) counters in the centre circle.',
      evidence: 'Two independent drafts (L3 and L6).',
    },
    {
      id: 'pass',
      label: 'Account for charge',
      objective:
        'Transfer electrons so both yards hold 10 and calculate charge = p − e.',
      mechanic:
        'Choose pass direction, count (1–3) and right club charge flag.',
      evidence: 'Two independent passes (L4 and L7).',
    },
    {
      id: 'switch',
      label: 'Identify isotopes',
      objective:
        'Swap an atom with an isotope (same Z, different A) before transferring.',
      mechanic: 'Choose the substitute card and complete the pass.',
      evidence: 'Two independent substitutions (L5 and L8).',
    },
  ],
  levels: [
    draftLevel(
      {
        id: 'ten-shirt-derby-l1',
        stage: 2,
        name: 'The first eight',
        story: 'Oxygen brought a whole squad. Only some wear the plus sign.',
        task: 'Build neutral O-16. Place the protons and neutrons.',
        hints: [
          'Read oxygen’s crest (Z = 8).',
          'Eight places are already taken by protons.',
          'Fit eight protons and eight neutrons.',
        ],
        success: 'Eight plus eight in the middle, eight shirts outside.',
        support:
          'A 16-place tray shows 8 occupied proton slots and 8 remaining neutron slots.',
      },
      { p: 8, n: 8, label: 'O-16' },
      { p: 6, n: 6 },
      { p: 8, n: 8 },
    ),
    passLevel(
      {
        id: 'ten-shirt-derby-l2',
        stage: 3,
        name: 'One spare shirt',
        story:
          'The right side is one short. What will the extra shirt do to its charge?',
        task: 'Left Na-23, right F-19. Give both clubs ten electrons and predict the right charge.',
        hints: [
          'Find the larger team.',
          'Send one from eleven to nine.',
          'Choose Right, one, minus one.',
        ],
        success: 'They gained one negative charge. The other side lost one.',
        support:
          'Pair nine protons with nine electrons on the right; one negative shirt stands alone.',
      },
      { leftZ: 11, leftA: 23, rightZ: 9, rightA: 19, showGap: 1 },
      { dir: 'right', count: 1, flag: 1 },
      { dir: 'right', count: 1, flag: -1 },
    ),
    draftLevel(
      {
        id: 'ten-shirt-derby-l3',
        stage: 4,
        name: 'The captain’s number',
        story: 'The runners still know who they play for.',
        task: 'Rebuild this neutral nucleus: 11 electrons, A = 23.',
        hints: [
          'Use the word neutral.',
          'Place eleven positive counters first.',
          'Set eleven protons and twelve neutrons.',
        ],
        success: 'Sodium. Eleven decided the name.',
        support:
          'Match each of the 11 shirts to one proton before adding neutrons.',
      },
      { p: 11, n: 12, label: 'Na-23' },
      { p: 12, n: 11 },
      { p: 11, n: 12 },
    ),
    passLevel(
      {
        id: 'ten-shirt-derby-l4',
        stage: 4,
        name: 'Turn the pitch',
        story: 'The club with spare shirts is on your right today.',
        task: 'Left O-16 faces right Mg-24. Make ten each. Call the charge of magnesium after the pass.',
        hints: [
          'Compare eight with twelve.',
          'Magnesium sends two.',
          'Set Left, two, plus two.',
        ],
        success: 'Magnesium still has twelve protons.',
        support: 'Bracket the two unmatched positive discs left on the right.',
      },
      { leftZ: 8, leftA: 16, rightZ: 12, rightA: 24, showGap: 0 },
      { dir: 'right', count: 2, flag: -2 },
      { dir: 'left', count: 2, flag: 2 },
    ),
    switchLevel(
      {
        id: 'ten-shirt-derby-l5',
        stage: 5,
        name: 'A heavier captain',
        story:
          'The new captain must keep our name and add one to the mass number.',
        task: 'Left O-16 faces right Mg-24. Replace O-16 with its isotope 1 mass unit higher. Make ten each and call the right charge.',
        hints: [
          'Keep eight protons.',
          'Add one neutron, then look at the shirts.',
          'Pick O-17, Left, two, plus two.',
        ],
        success: 'Same transfer. A different nucleus.',
        support: 'Compare O-16 and O-17 side by side: one extra neutral disc.',
      },
      { leftZ: 8, leftA: 16, rightZ: 12, rightA: 24, deltaA: 1 },
      { sub: 'F-19', dir: 'left', count: 1, flag: 1 },
      { sub: 'O-17', dir: 'left', count: 2, flag: 2 },
    ),
    draftLevel(
      {
        id: 'ten-shirt-derby-l6',
        stage: 5,
        name: 'The unsigned sheet',
        story: 'There is one more neutron than proton.',
        task: 'Build the nucleus of a neutral atom with mass number 25 and one more neutron than proton.',
        hints: [
          'Set aside one neutron.',
          'Split the remaining 24 equally.',
          'Place twelve protons and thirteen neutrons.',
        ],
        success: 'Mg-25. Our mystery player can keep the old crest.',
        support: 'Twelve paired slots plus one spare striped neutron slot.',
      },
      { p: 12, n: 13, label: 'Mg-25' },
      { p: 13, n: 12 },
      { p: 12, n: 13 },
    ),
    passLevel(
      {
        id: 'ten-shirt-derby-l7',
        stage: 6,
        name: 'Three abreast',
        story: 'Read the small crest numbers before you count a single shirt.',
        task: 'Left Al-27 faces right N-14. Finish with ten each. Predict nitrogen’s charge.',
        hints: [
          'Read aluminium (13) and nitrogen (7) on the strip.',
          'Thirteen can supply all three gaps.',
          'Set Right, three, minus three.',
        ],
        success: 'Seven protons still hold the nitrogen crest.',
        support: 'Line up 13 and 7 opposite two target rows of 10.',
      },
      { leftZ: 13, leftA: 27, rightZ: 7, rightA: 14, showGap: 0 },
      { dir: 'left', count: 3, flag: 3 },
      { dir: 'right', count: 3, flag: -3 },
    ),
    switchLevel(
      {
        id: 'ten-shirt-derby-l8',
        stage: 7,
        name: 'Pick the home end',
        story:
          'I can wear either crest. My substitute must be two mass numbers heavier.',
        task: 'Pick the home end. Change the left captain to an isotope 2 higher, finish with ten each and predict the charge on the right.',
        hints: [
          'Keep the left Z and add two to A.',
          'Electrons move from twelve to eight.',
          'Terrace uses Mg-26, Right, two, −2. Tunnel uses O-18, Left, two, +2.',
        ],
        success:
          'Terrace sends a rustling scarf wave from left to right. Oxygen received the pass! (Right flag: −2.)',
        support:
          'Keep the left proton count fixed and check the right club’s charge flag.',
      },
      { branching: 1, deltaA: 2 },
      { end: 'terrace', sub: 'Mg-25', dir: 'right', count: 2, flag: -2 },
      { end: 'terrace', sub: 'Mg-26', dir: 'right', count: 2, flag: -2 },
    ),
  ],
  reviews: [
    draftLevel(
      {
        id: 'ten-shirt-derby-r1',
        stage: 4,
        name: 'Neon bibs',
        story: 'Two spare striped discs.',
        task: 'Build A = 22 with two more neutrons than protons.',
        hints: [
          'Remove two first.',
          'Make ten pairs.',
          'Set ten protons and twelve neutrons.',
        ],
        success: 'Neon has its ten.',
        support:
          'Ten paired proton-neutron slots plus two extra striped neutron slots.',
      },
      { p: 10, n: 12, label: 'Ne-22' },
      { p: 11, n: 11 },
      { p: 10, n: 12 },
    ),
    passLevel(
      {
        id: 'ten-shirt-derby-r2',
        stage: 4,
        name: 'Reverse sprint',
        story: 'Fluorine has moved to the left.',
        task: 'Left F-19, right Na-23. Finish ten each and call sodium’s charge.',
        hints: [
          'Find the team with eleven.',
          'Send a single shirt left.',
          'Use Left, one, plus one.',
        ],
        success: 'Sodium is positive.',
        support:
          'Highlight the one unmatched proton on the right after the transfer.',
      },
      { leftZ: 9, leftA: 19, rightZ: 11, rightA: 23, showGap: 0 },
      { dir: 'right', count: 1, flag: 1 },
      { dir: 'left', count: 1, flag: 1 },
    ),
    switchLevel(
      {
        id: 'ten-shirt-derby-r3',
        stage: 4,
        name: 'New number',
        story: 'Nitrogen is changing captain.',
        task: 'Left N-14, right Al-27. Replace nitrogen with its isotope one higher, make ten each and call aluminium’s charge.',
        hints: [
          'Hold seven protons.',
          'The new mass number is fifteen.',
          'Use N-15, Left, three, plus three.',
        ],
        success: 'The new captain needed the same three.',
        support: 'Pin seven positive discs in the nitrogen circle.',
      },
      { leftZ: 7, leftA: 14, rightZ: 13, rightA: 27, deltaA: 1 },
      { sub: 'O-16', dir: 'left', count: 2, flag: 2 },
      { sub: 'N-15', dir: 'left', count: 3, flag: 3 },
    ),
  ],
  bonus: switchLevel(
    {
      id: 'ten-shirt-derby-bonus',
      stage: 8,
      name: 'Return shirts',
      story: 'Give the first captains a lap of honour.',
      task: 'Choose Terrace (Mg-26 vs O-16) or Tunnel (O-18 vs Mg-24). Make the left captain 2 mass numbers lighter, play to ten each and call the right charge.',
      hints: [
        'Keep Z fixed.',
        'Start at 26 or 18 and subtract two.',
        'Use Mg-24, Right, two, −2 on Terrace or O-16, Left, two, +2 in Tunnel.',
      ],
      success:
        'Two flags fold with a rustle. Both captains are back: Mg-24 passed 2 to O-16 (right flag −2).',
      support: 'Outline the two departing neutron counters.',
    },
    { branching: 1, deltaA: -2 },
    { end: 'tunnel', sub: 'O-17', dir: 'left', count: 2, flag: 2 },
    { end: 'terrace', sub: 'Mg-24', dir: 'right', count: 2, flag: -2 },
  ),
  misconceptions,
  badges: {
    finish: 'Joint Champions',
    bounceBack: 'Tactical Rethink',
    secure: 'Particle Coach',
  },
  collectible: 'tactics diagram',
  recap: [
    'Protons decide the element’s crest (atomic number Z).',
    'Neutrons distinguish isotopes of the same element (changing mass number A).',
    'Losing electrons makes the charge more positive; gaining them makes it more negative.',
  ],
  sceneNotes:
    'Overhead pitch tactics board in stadium green with chalk halfway line, nucleus discs (+ and 0), electron shirt tally rows, and element reference strip.',
  controls: (level): readonly Control[] => {
    if (level.mode === 'draft') {
      return [
        range('p', 'Protons (+)', 6, 13, 1, ''),
        range('n', 'Neutrons (0)', 0, 27, 1, ''),
      ];
    }
    const passCtrls: Control[] = [
      choice('dir', 'Pass direction', { right: 'Right →', left: '← Left' }),
      range('count', 'Electrons passed', 1, 3, 1, ''),
      range('flag', 'Right club charge', -3, 3, 1, ''),
    ];
    if (level.mode === 'pass') return passCtrls;
    if (level.id === 'ten-shirt-derby-l8') {
      return [
        choice('end', 'Home end', {
          terrace: 'Terrace (Mg-24 vs O-16)',
          tunnel: 'Tunnel (O-16 vs Mg-24)',
        }),
        subChoice,
        ...passCtrls,
      ];
    }
    if (level.id === 'ten-shirt-derby-bonus') {
      return [
        choice('end', 'Home end', {
          terrace: 'Terrace (Mg-26 vs O-16)',
          tunnel: 'Tunnel (O-18 vs Mg-24)',
        }),
        subChoice,
        ...passCtrls,
      ];
    }
    return [subChoice, ...passCtrls];
  },
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Swap the stands',
    prompt:
      'Switch to the other home end and update the isotope substitute, pass direction and right club charge flag.',
    reflection:
      'Why does the right-hand charge change sign when you swap the clubs even though magnesium is positive both times?',
    isDifferent: (first, second) => first.end !== second.end,
    initialSetup: (first) => ({
      ...first,
      end: first.end === 'terrace' ? 'tunnel' : 'terrace',
    }),
    describeEnding: (_level, setup) =>
      setup.end === 'terrace'
        ? 'Terrace: Mg-26 passed 2 to O-16. Oxygen on the right is −2; Magnesium on the left is +2.'
        : 'Tunnel: O-18 received 2 from Mg-24. Magnesium on the right is +2; Oxygen on the left is −2.',
  },
};
