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

const count = levelsFor('count', 'count');
const seat = levelsFor('seat', 'seat');
const silhouette = levelsFor('silhouette', 'silhouette');

// Work from the Lewis fragment, not a memorised formula-to-name answer table.
export interface Fragment {
  centre: string;
  neighbour: string;
  attached: number;
  pairs: number;
  double?: boolean;
  charge?: string;
}
export const fragments: Record<string, Fragment> = {
  'NH₃': { centre: 'N', neighbour: 'H', attached: 3, pairs: 1 },
  'SF₄': { centre: 'S', neighbour: 'F', attached: 4, pairs: 1 },
  'CO₂': { centre: 'C', neighbour: 'O', attached: 2, pairs: 0, double: true },
  'ClF₃': { centre: 'Cl', neighbour: 'F', attached: 3, pairs: 2 },
  'PCl₃': { centre: 'P', neighbour: 'Cl', attached: 3, pairs: 1 },
  'H₃O⁺': { centre: 'O', neighbour: 'H', attached: 3, pairs: 1, charge: '+' },
  'XeF₄': { centre: 'Xe', neighbour: 'F', attached: 4, pairs: 2 },
  'CH₄': { centre: 'C', neighbour: 'H', attached: 4, pairs: 0 },
  'H₂O': { centre: 'O', neighbour: 'H', attached: 2, pairs: 2 },
  'BrF₅': { centre: 'Br', neighbour: 'F', attached: 5, pairs: 1 },
  'XeF₂': { centre: 'Xe', neighbour: 'F', attached: 2, pairs: 3 },
  'BF₃': { centre: 'B', neighbour: 'F', attached: 3, pairs: 0 },
};
export const sites = ['U', 'D', 'A', 'B', 'C', 'F'] as const;
export const frames: Record<number, readonly string[]> = {
  2: ['linear'],
  3: ['trigonal planar', 'bent'],
  4: ['tetrahedral', 'trigonal pyramidal', 'bent'],
  5: ['trigonal bipyramidal', 'see-saw', 'T-shaped', 'linear'],
  6: ['octahedral', 'square pyramidal', 'square planar'],
};
const shapes = Object.fromEntries(
  Object.values(frames)
    .flat()
    .map((name) => [name, name]),
);
function frameControls(prefix = '', suffix = '') {
  return [
    range('seats' + suffix, prefix + 'Total seats', 2, 6),
    range('pads' + suffix, prefix + 'Pads', 0, 3),
    choice('mould' + suffix, prefix + 'Outline mould', shapes),
  ];
}
function controls(l: Level): Control[] {
  if (l.mode === 'seat')
    return [
      ...sites.slice(0, Number(l.goal.seats)).map((site) =>
        choice(site, 'Socket ' + (site === 'D' ? 'D (down)' : site), {
          stone: 'Stone',
          pad: 'Pad',
        }),
      ),
      range('forecast', 'Visible stone forecast', 0, 6),
    ];
  if (l.mode === 'design')
    return [
      ...frameControls('First pin · '),
      ...frameControls('Second pin · ', '2'),
    ];
  return frameControls().slice(0, l.mode === 'count' ? 2 : 3);
}

export function brooch(level: Level, s: Setup, suffix = '') {
  const seats = Number(level.goal.seats ?? s['seats' + suffix]);
  const sockets = sites.slice(0, seats);
  const positions =
    seats === 5
      ? ['A', 'B', 'C']
      : seats === 6
        ? ['U', 'D', 'A']
        : sockets.slice().sort();
  const requested = Number(s['pads' + suffix] ?? 0);
  const pads =
    level.mode === 'seat'
      ? sockets.filter((site) => s[site] === 'pad')
      : positions.slice(0, requested);
  return {
    seats,
    sockets,
    pads,
    spare: Math.max(0, requested - pads.length),
    visible: seats - pads.length,
    mould: s['mould' + suffix],
    shape: frames[seats]?.[pads.length],
  };
}
export function drawings(l: Level) {
  return String(l.goal.drawings ?? '')
    .split(' ')
    .filter(Boolean);
}
function evaluate(l: Level, s: Setup): Verdict {
  const { seats, pads, visible, mould } = brooch(l, s);
  if (l.mode === 'design') {
    const a = brooch(l, s),
      b = brooch(l, s, '2');
    if (
      [a, b].some(
        (f) => f.spare || f.mould !== 'linear' || f.shape !== 'linear',
      )
    )
      return no('straight');
    return a.seats === b.seats ? no('repeat') : yes;
  }
  const targets = drawings(l).map((name) => fragments[name]);
  const chosen = targets.find((f) => f.attached + f.pairs === seats);
  if (l.mode === 'count') {
    if (!chosen) {
      if (l.id.endsWith('-l1') && seats === 3) return no('cushion');
      if (l.id.endsWith('-l3') && seats === 4) return no('parallel');
      if (l.id.endsWith('-r1') && seats === 2) return no('water');
      return no('directions');
    }
    if (s.pads !== chosen.pairs)
      return no(l.id.endsWith('-l6') && s.pads === 2 ? 'charge' : 'dots');
    return yes;
  }
  if (l.mode === 'seat') {
    if (pads.length !== targets[0].pairs)
      return no(
        l.id.endsWith('-r2') && pads.length === 2 ? 'vacancy' : 'reserves',
      );
    if (seats === 5 && (pads.includes('U') || pads.includes('D')))
      return no(
        pads.length === 1
          ? 'pole'
          : pads.length === 2 && pads.includes('U') && pads.includes('D')
            ? 'poles'
            : 'contacts',
      );
    if (
      seats === 6 &&
      pads.length === 2 &&
      !['UD', 'AC', 'BF'].includes(pads.join(''))
    )
      return no('opposite');
    return s.forecast === visible ? yes : no('forecast');
  }
  if (!chosen || s.pads !== chosen.pairs) {
    if (l.id.endsWith('-r3') && s.mould === 'linear') return no('belt');
    if (l.stage === 8 && s.pads !== 0 && s.pads !== 2) return no('signature');
    return no('frame');
  }
  if (mould === frames[seats][chosen.pairs]) return yes;
  if (l.id.endsWith('-l5') && mould === 'tetrahedral') return no('fourth');
  if (l.stage === 7 && seats === 4 && mould === 'square planar')
    return no('methane');
  return no('outline');
}

export function describeFragment(name: string) {
  const f = fragments[name];
  return (
    f.centre +
    ' with ' +
    f.attached +
    (f.double ? ' double' : ' single') +
    ' bonds to ' +
    f.neighbour +
    ' and ' +
    f.pairs +
    ' central lone ' +
    (f.pairs === 1 ? 'pair' : 'pairs') +
    (f.charge ? ', charge plus one' : '') +
    '.'
  );
}

function describe(l: Level, s: Setup) {
  const frame = (suffix = '') => {
    const f = brooch(l, s, suffix);
    return (
      f.seats +
      ' seats. ' +
      (f.pads.length ? 'Pads on ' + f.pads.join(', ') + '. ' : 'No pads. ') +
      (f.spare ? f.spare + ' unplaced. ' : '') +
      f.visible +
      ' stones visible.' +
      (f.mould ? ' Mould ' + f.mould + '.' : '')
    );
  };
  if (l.mode === 'design')
    return 'First pin. ' + frame() + ' Second pin. ' + frame('2');
  return (
    drawings(l).map(describeFragment).join(' ') +
    ' ' +
    frame() +
    (l.mode === 'seat' ? ' Forecast ' + s.forecast + ' stones.' : '')
  );
}
export const invisibleSeats: GameDefinition = {
  title: 'The Invisible Seats',
  id: 'invisible-seats',
  testLabel: 'Release the clasp',
  intro: [
    'They asked me to replace the fourth stone. I think that seat is taken.',
    'Find out what takes up space even when no atom sits there.',
  ],
  invitation: 'Open the velvet case',
  genre: 'Kinetic jewellery puzzle',
  setting: 'An exhibition of reversible brooches',
  role: 'Jewellery engineer',
  guide: {
    name: 'Mahi',
    description:
      'The exhibition curator wears a velvet scarf and a gold ear cuff with a loose stone.',
  },
  mission:
    'Fit eight mounts and restore any loose clasps. Unveil a four-stone crystal or a flat compass.',
  badges: {
    finish: 'Curator',
    bounceBack: 'Reset Stone',
    secure: 'Spatial Designer',
  },
  collectible: 'Miniature',
  recap: [
    'Count directions.',
    'Place the lone pairs.',
    'Read the shape from the nuclei.',
  ],
  sceneNotes:
    'The electron frame keeps all domains. Inspect the visible nuclei from two angles. Idealised directions can be distorted in real molecules.',
  skills: [
    {
      id: 'count',
      label: 'Interpret a Lewis drawing',
      objective:
        'Each bond to one neighbouring atom counts as one domain, regardless of bond order. Each central lone pair adds one.',
      mechanic: 'Change the cage size and reserve pads.',
      evidence: 'Both counts match the central atom.',
    },
    {
      id: 'seat',
      label: 'Place lone pairs',
      objective:
        'Equatorial sites reduce close contacts in a five-domain cage. Two lone pairs prefer opposite sites in a six-domain cage.',
      mechanic:
        'Pin pads to labelled sites and predict the number of stones left.',
      evidence:
        'A valid low-repulsion arrangement and accurate remaining count.',
    },
    {
      id: 'silhouette',
      label: 'Predict shape',
      objective:
        'Electron geometry includes lone pairs. Molecular shape follows nuclear positions.',
      mechanic: 'Fit a cage and a mould around a fixed set of atoms.',
      evidence:
        'The assembled frame, pad count and mould all agree with a permitted species.',
    },
  ],
  levels: [
    count(
      {
        id: 'invisible-seats-l1',
        stage: 2,
        name: 'The clear cushion',
        story: 'Three stones arrived. The cushion still needs a home.',
        task: 'Count every direction around nitrogen, then reserve the lone-pair seats.',
        hints: [
          'Read the centre.',
          'Add one domain to the three bonds.',
          'Set four seats and one pad.',
        ],
        success: 'Four directions hold three stones.',
        support:
          'Group each N–H bond separately and circle both dots together.',
      },
      { drawings: 'NH₃' },
      { seats: 3, pads: 0 },
      { seats: 4, pads: 1 },
    ),
    seat(
      {
        id: 'invisible-seats-l2',
        stage: 3,
        name: 'The wide belt',
        story:
          'The cushion crowds the top. Where will it touch fewer neighbours at right angles?',
        task: 'Seat one pad and predict the exposed stones.',
        hints: [
          'Compare pole and belt.',
          'Count two axial neighbours from the belt.',
          'Put one pad on A and set four.',
        ],
        success: 'Two close contacts instead of three.',
        support:
          'A pole has three right-angle contacts. A belt seat has just two.',
      },
      { drawings: 'SF₄', seats: 5 },
      { U: 'pad', D: 'stone', A: 'stone', B: 'stone', C: 'stone', forecast: 4 },
      { U: 'stone', D: 'stone', A: 'pad', B: 'stone', C: 'stone', forecast: 4 },
    ),
    count(
      {
        id: 'invisible-seats-l3',
        stage: 4,
        name: 'Twin bars',
        story:
          'The engraver drew four lines. How many ways does carbon actually point?',
        task: 'Fit the cage and reserve carbon’s pads.',
        hints: [
          'Follow each bond to its endpoint.',
          'There are two oxygen nuclei.',
          'Choose two seats and zero pads.',
        ],
        success: 'Two neighbours give two directions.',
        support:
          'Slide one sleeve around each pair of parallel lines. How many sleeves cover all four lines?',
      },
      { drawings: 'CO₂' },
      { seats: 4, pads: 0 },
      { seats: 2, pads: 0 },
    ),
    seat(
      {
        id: 'invisible-seats-l4',
        stage: 4,
        name: 'Three stones at right angles',
        story: 'The poles are far apart, but look at what surrounds each pole.',
        task: 'Fit two pads to the preferred seats. Predict how many stones remain.',
        hints: [
          'Use the five-seat rule.',
          'Keep both poles free.',
          'Pad A and B and predict three.',
        ],
        success: 'Both poles are visible.',
        support: 'A and B each meet only U and D at right angles. C does too.',
      },
      { drawings: 'ClF₃', seats: 5 },
      { U: 'pad', D: 'pad', A: 'stone', B: 'stone', C: 'stone', forecast: 3 },
      { U: 'stone', D: 'stone', A: 'pad', B: 'pad', C: 'stone', forecast: 3 },
    ),
    silhouette(
      {
        id: 'invisible-seats-l5',
        stage: 5,
        name: 'A triangle with depth',
        story: 'Look from the edge. Does the centre lie in that triangle?',
        task: 'Build the frame. Fit a mould to the nuclei.',
        hints: [
          'Include the dots in the frame.',
          'Hide the cushion for the final mould.',
          'Set four, one, trigonal pyramidal.',
        ],
        success: 'The frame is tetrahedral. The four nuclei trace a pyramid.',
        support:
          'Look edge-on. The central phosphorus sits above the triangle of chlorine atoms.',
      },
      { drawings: 'PCl₃' },
      { seats: 3, pads: 0, mould: 'trigonal planar' },
      { seats: 4, pads: 1, mould: 'trigonal pyramidal' },
    ),
    count(
      {
        id: 'invisible-seats-l6',
        stage: 5,
        name: 'The silver seal',
        story:
          'Someone copied oxygen’s two cushions from water. Read this particular drawing.',
        task: 'Count oxygen’s domains and fit the pads shown.',
        hints: [
          'Read the actual dots.',
          'Count three neighbours and one pair.',
          'Use four seats and one pad.',
        ],
        success: 'The charge belongs outside the brackets.',
        support:
          'Separate the charge outside the brackets from the bonds and dots inside.',
      },
      { drawings: 'H₃O⁺' },
      { seats: 5, pads: 2 },
      { seats: 4, pads: 1 },
    ),
    seat(
      {
        id: 'invisible-seats-l7',
        stage: 6,
        name: 'Opposite ends',
        story:
          'Find the pair of sockets joined by a straight line through the stud.',
        task: 'Place both pads as far apart as possible. Predict the visible stones.',
        hints: [
          'Follow a line through the centre.',
          'The two poles are one possibility.',
          'Pad U and D and set four.',
        ],
        success: 'The four stones share a plane.',
        support:
          'Trace straight through the stud. The diameters connect U with D, A with C and B with F.',
      },
      { drawings: 'XeF₄', seats: 6 },
      {
        U: 'stone',
        D: 'stone',
        A: 'pad',
        B: 'pad',
        C: 'stone',
        F: 'stone',
        forecast: 4,
      },
      {
        U: 'pad',
        D: 'pad',
        A: 'stone',
        B: 'stone',
        C: 'stone',
        F: 'stone',
        forecast: 4,
      },
    ),
    silhouette(
      {
        id: 'invisible-seats-l8',
        stage: 7,
        name: 'The four-stone commission',
        story:
          'Four stones for either client. One wants depth. One wants a flat compass.',
        task: 'Build either commission with its own complete frame and nuclear outline.',
        hints: [
          'Choose one drawing.',
          'Count its empty-looking seats first.',
          'Use four, zero, tetrahedral or six, two, square planar.',
        ],
        success: 'Four stones can tell two different stories.',
        support:
          'Compare the edge views. Four stones surround carbon in space, but four sit in a plane around xenon.',
      },
      { drawings: 'CH₄ XeF₄' },
      { seats: 4, pads: 0, mould: 'square planar' },
      { seats: 4, pads: 0, mould: 'tetrahedral' },
    ),
  ],
  reviews: [
    count(
      {
        id: 'invisible-seats-r1',
        stage: 4,
        name: 'Bent clasp',
        story: 'Both cushions count.',
        task: 'Fit the water frame.',
        hints: ['Look at O.', 'Add two to two.', 'Set four and two.'],
        success: 'Both pads fit.',
        support:
          'Separate the two O–H bonds from the two pairs of dots on oxygen.',
      },
      { drawings: 'H₂O' },
      { seats: 2, pads: 2 },
      { seats: 4, pads: 2 },
    ),
    seat(
      {
        id: 'invisible-seats-r2',
        stage: 4,
        name: 'One vacancy',
        story: 'One reserve only.',
        task: 'Pad one octahedral seat and predict the stones.',
        hints: [
          'Count the dots.',
          'Every site is equivalent here.',
          'Keep U alone and choose five.',
        ],
        success: 'Five remain.',
        support:
          'Rotate the octahedron. Each of the six sites can take the place of any other.',
      },
      { drawings: 'BrF₅', seats: 6 },
      {
        U: 'pad',
        D: 'pad',
        A: 'stone',
        B: 'stone',
        C: 'stone',
        F: 'stone',
        forecast: 4,
      },
      {
        U: 'pad',
        D: 'stone',
        A: 'stone',
        B: 'stone',
        C: 'stone',
        F: 'stone',
        forecast: 5,
      },
    ),
    silhouette(
      {
        id: 'invisible-seats-r3',
        stage: 4,
        name: 'A straight pin',
        story: 'The outline alone could fool us.',
        task: 'Show the hidden belt and fit the outline.',
        hints: [
          'Count all directions.',
          'Leave both poles visible.',
          'Set five, three, linear.',
        ],
        success: 'Straight, with five domains.',
        support:
          'Cover all three belt positions. Which two tips are still visible?',
      },
      { drawings: 'XeF₂' },
      { seats: 2, pads: 0, mould: 'linear' },
      { seats: 5, pads: 3, mould: 'linear' },
    ),
  ],
  bonus: silhouette(
    {
      id: 'invisible-seats-bonus',
      stage: 8,
      name: 'Three-point signature',
      story: 'Pick a signature.',
      task: 'Build either displayed frame and its outline.',
      hints: [
        'Choose a central atom.',
        'Boron has no pads.',
        'Try three, zero, trigonal planar.',
      ],
      success: 'Signed.',
      support:
        'Highlight just the three fluorines in each drawing. Compare a triangle with a T.',
    },
    { drawings: 'BF₃ ClF₃' },
    { seats: 4, pads: 1, mould: 'trigonal pyramidal' },
    { seats: 3, pads: 0, mould: 'trigonal planar' },
  ),
  design: {
    id: 'invisible-seats-design',
    stage: 7,
    skill: 'silhouette',
    mode: 'design',
    name: 'Two straight pins',
    story: 'Can an elaborate frame leave the same outline as a simple one?',
    task: 'Make two linear pieces with different cages.',
    goal: {},
    start: {
      seats: 2,
      pads: 0,
      mould: 'linear',
      seats2: 2,
      pads2: 0,
      mould2: 'linear',
    },
    solution: {
      seats: 2,
      pads: 0,
      mould: 'linear',
      seats2: 5,
      pads2: 3,
      mould2: 'linear',
    },
    hints: [
      'Use the reference plate.',
      'Which two frames have straight outlines?',
      'Try two seats without pads and five with three pads.',
    ],
    success: 'Identical straight pins, with a hidden belt inside one frame.',
    support: 'Compare the two linear entries in the reference plate.',
  },
  controls,
  evaluate,
  describe,
  misconceptions: {
    directions: 'Count neighbouring atoms and central pairs.',
    dots: 'Read the central dots in twos.',
    cushion: 'The dots near N occupy space too.',
    parallel: 'The two lines going to one oxygen share a direction.',
    charge: 'Only one pair is drawn on this oxygen.',
    reserves: 'Match the reserve count.',
    pole: 'All three belt seats meet this pole at right angles.',
    poles: 'Each axial pad has three contacts at 90°. Compare the belt.',
    contacts: 'Compare the contacts.',
    opposite: 'These pads meet at 90°. Can you put them opposite?',
    forecast: 'Count unpadded sockets.',
    vacancy: 'Two pads would hide an extra direction.',
    water: 'Two outer atoms leave two extra directions.',
    frame: 'Choose one whole drawing.',
    outline: 'Hide the pads before tracing the nuclei.',
    fourth: 'The fourth outer direction holds a lone pair.',
    methane:
      'Your methane frame fits. Its four stones cannot all lie in a plane.',
    belt: 'The belt holds three pairs.',
    signature: 'This drawing needs zero or two pads.',
  },
  designMisconceptions: {
    repeat: 'Can an entire belt disappear?',
    straight:
      'Use a frame and pads that leave two opposite stones. Fit the linear mould.',
  },
  successLine: (level, s) =>
    level.stage === 7 && level.mode === 'silhouette'
      ? (s.seats === 4
          ? 'The peaked crystal catches the light. '
          : 'The flat compass opens. ') + level.success
      : level.success,
  compareEndings: {
    buttonLabel: 'Exchange the commission',
    predictionInvite:
      'Before we open the other brooch, predict where the extra electron directions sit when four visible stones lie flat in a compass.',
    prompt:
      'Can you fit the other four-stone commission? Compare the stones from above and from the side, then reveal the pads again.',
    reflection:
      'Where do the two extra directions go when four visible neighbours form a flat compass?',
    isDifferent: (a, b) => a.mould !== b.mould,
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_, s) =>
      s.seats === 4
        ? 'Peaked crystal · CH₄, tetrahedral, no lone pairs.'
        : 'Flat compass · XeF₄, square planar, two opposite lone pairs.',
  },
};
