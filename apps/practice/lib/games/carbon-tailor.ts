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

const trace = levelsFor('trace', 'trace');
const number = levelsFor('number', 'number');
const reshape = levelsFor('reshape', 'reshape');
export const names: Record<number, string> = {
  4: 'butane',
  5: 'pentane',
  6: 'hexane',
  7: 'heptane',
  8: 'octane',
  9: 'nonane',
};
export const arms = ['X', 'Y', 'Z'] as const;
export const pairs = ['XY', 'XZ', 'YZ'];
export function seams(level: Level) {
  return pairs.map(
    (pair) => Number(level.goal[pair[0]]) + 1 + Number(level.goal[pair[1]]),
  );
}
const sub = (n: number) =>
  String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
export function banner(level: Level, s: Setup, suffix = '') {
  const parent = Number(level.goal.parent);
  const socket = Number(level.goal.socket ?? s['socket' + suffix]);
  const fromRight = s['start' + suffix] === 'Right';
  const reverse = parent + 1 - socket;
  const minimum = Math.min(socket, reverse);
  const reading = fromRight ? reverse : socket;
  const internal = minimum > 1;
  const name = internal
    ? minimum + '-methyl' + names[parent]
    : names[parent + 1];
  return {
    parent,
    socket,
    fromRight,
    reverse,
    minimum,
    reading,
    internal,
    name,
    locant: s['locant' + suffix],
  };
}

// An atom has one identity wherever the cloth goes. Geometry never creates a bond.
export function skeleton(l: Level, s: Setup, suffix = '') {
  const edges: [string, string][] = [];
  if (l.mode === 'trace') {
    for (const arm of arms) {
      for (let i = 1; i <= Number(l.goal[arm]); i++)
        edges.push([i === 1 ? 'J' : arm + (i - 1), arm + i]);
    }
  } else {
    const { parent, socket } = banner(l, s, suffix);
    for (let i = 1; i < parent; i++) edges.push([String(i), String(i + 1)]);
    edges.push([String(socket), String(parent + 1)]);
  }
  const atoms: Record<string, string[]> = {};
  for (const [a, b] of edges) {
    (atoms[a] ??= []).push(b);
    (atoms[b] ??= []).push(a);
  }
  const hydrogens: Record<string, number> = {};
  for (const [atom, neighbours] of Object.entries(atoms))
    hydrogens[atom] = 4 - neighbours.length;
  const h = Object.values(hydrogens).reduce((n, count) => n + count, 0);
  return {
    edges,
    atoms,
    hydrogens,
    formula: 'C' + sub(Object.keys(atoms).length) + 'H' + sub(h),
  };
}
function controls(l: Level): Control[] {
  if (l.mode === 'trace')
    return [
      choice('tabs', 'Endpoint tabs', { XY: 'XY', XZ: 'XZ', YZ: 'YZ' }),
      range('count', 'Parent carbon count', 3, 8),
    ];
  const set = (prefix = '', suffix = '') => [
    ...(l.mode === 'number'
      ? []
      : [
          range(
            'socket' + suffix,
            prefix + 'Attachment socket',
            1,
            Number(l.goal.parent),
          ),
        ]),
    choice('start' + suffix, prefix + 'Start numbering from', {
      Left: 'Left',
      Right: 'Right',
    }),
    range('locant' + suffix, prefix + 'Methyl locant', 1, 7),
  ];
  if (l.mode === 'design')
    return [...set('First banner · '), ...set('Second banner · ', '2')];
  return l.mode === 'number'
    ? [
        ...set(),
        choice(
          'stem',
          'Parent name',
          Object.fromEntries([4, 5, 6, 7, 8].map((n) => [names[n], names[n]])),
        ),
      ]
    : set();
}
function tag(level: Level, s: Setup, suffix = ''): Verdict {
  const { parent, socket, reading, minimum, internal, locant } = banner(
    level,
    s,
    suffix,
  );
  const id = level.id.split('-').at(-1);
  if (!internal) {
    if (id === 'l5' && socket === 5) return no('straight');
    if (id === 'l8') return no('heptane');
    return no('end');
  }
  if (
    level.goal.allowed &&
    !String(level.goal.allowed).includes(String(minimum))
  )
    return no(id === 'r3' ? 'spare' : 'position');
  if (reading !== minimum) {
    if (id === 'l2' && locant === 4) return no('tag');
    if (id === 'r2' && locant === 6) return no('hem');
    if (id === 'bonus') return no('tape');
    return no('reverse');
  }
  if (locant !== minimum)
    return no(id === 'l7' && locant === 3 ? 'attachment' : 'count');
  if (level.mode === 'number' && s.stem !== names[parent])
    return no(id === 'l4' && s.stem === 'heptane' ? 'loose' : 'stem');
  return yes;
}
function evaluate(l: Level, s: Setup): Verdict {
  if (l.mode === 'trace') {
    const lengths = seams(l),
      chosen = lengths[pairs.indexOf(String(s.tabs))];
    if (chosen !== Math.max(...lengths)) {
      if (l.id.endsWith('-l1') && s.tabs === 'XZ') return no('seam');
      if (l.id.endsWith('-l6')) return no('twin');
      if (l.id.endsWith('-r1') && s.tabs === 'YZ') return no('high');
      return no('arms');
    }
    return chosen === s.count
      ? yes
      : no(l.id.endsWith('-l3') && s.count === 7 ? 'seven' : 'junction');
  }
  const first = tag(l, s);
  if (!first.ok || l.mode !== 'design') return first;
  const second = tag(l, s, '2');
  if (!second.ok) return second;
  if (s.socket === s.socket2) return no('repeat');
  return banner(l, s).name === banner(l, s, '2').name ? yes : no('different');
}
function describe(l: Level, s: Setup) {
  if (l.mode === 'trace') {
    return (
      arms.map((arm) => arm + ' has ' + l.goal[arm] + ' beyond J').join(', ') +
      '. Each arm joins J only. Pull ' +
      s.tabs +
      ' and predict ' +
      s.count +
      ' carbons.'
    );
  }
  const piece = (suffix = '') => {
    const b = banner(l, s, suffix);
    return (
      'Squares 1 to ' +
      b.parent +
      ' are stitched in order. Square ' +
      (b.parent + 1) +
      ' joins ' +
      b.socket +
      '. Start at ' +
      s['start' + suffix] +
      ', tag ' +
      b.locant +
      (s.stem ? ', parent ' + s.stem : '') +
      '.'
    );
  };
  return l.mode === 'design'
    ? 'First banner. ' + piece() + ' Second banner. ' + piece('2')
    : piece();
}
export const carbonTailor: GameDefinition = {
  title: 'Carbon Tailor',
  id: 'carbon-tailor',
  testLabel: 'Fasten the chain',
  intro: [
    'I thought I had two designs. I had one design and a different way of hanging it.',
    'Follow the carbon connections and change where the branch belongs.',
  ],
  invitation: 'Pull the first tab',
  genre: 'Kinetic fabric studio',
  setting: 'Devi’s cutting floor and an opening-night gallery',
  role: 'Banner designer',
  guide: {
    name: 'Devi',
    description:
      'A textile artist with a pinwheel ribbon and a measuring tape over her shoulder.',
  },
  mission:
    'Pull the longest seam, name each branch and recut a seven-square banner into a swallowtail or a side sail.',
  badges: {
    finish: 'Pattern Maker',
    bounceBack: 'Restitched',
    secure: 'Carbon Tailor',
  },
  collectible: 'Embroidered card',
  recap: [
    'Trace the longest chain.',
    'Use the lower branch number.',
    'Compare connections before declaring a new isomer.',
  ],
  sceneNotes:
    'Each fabric square is a carbon. Each stitch represents one carbon–carbon bond. Only the connections matter. The editor models structural diagrams of acyclic alkanes.',
  skills: [
    {
      id: 'trace',
      label: 'Find a parent chain',
      objective: 'A longest path may bend. A carbon cannot be counted twice.',
      mechanic:
        'Pull two endpoint tabs and mark the number of squares on the taut seam.',
      evidence:
        'The endpoints span a longest simple path and the carbon count is exact.',
    },
    {
      id: 'number',
      label: 'Form a name',
      objective:
        'The parent length gives the stem. With one methyl group, use the lowest possible locant.',
      mechanic:
        'Roll a numbered tape, set the methyl tag and choose the parent stem.',
      evidence: 'Correct orientation, number and stem appear together.',
    },
    {
      id: 'reshape',
      label: 'Distinguish chain isomers',
      objective:
        'Different connectivity can preserve a molecular formula. End-for-end reversal preserves identity.',
      mechanic:
        'Detach a terminal square and snap it to another point. Set the tape and tag.',
      evidence:
        'A valid branched structure matches the commission and its generated name.',
    },
  ],
  levels: [
    trace(
      {
        id: 'carbon-tailor-l1',
        stage: 2,
        name: 'The long seam',
        story: 'You’ve pulled a real seam. Is it the longest?',
        task: 'Pull two tabs to straighten a longest carbon chain. Mark its carbon count.',
        hints: [
          'Compare the three arms.',
          'Use both arms with two carbons.',
          'Pull XY and mark five.',
        ],
        success: 'Two plus one plus two makes five.',
        support:
          'Lay out two squares on X, two on Y and one on Z. Count the junction just once.',
      },
      { X: 2, Y: 2, Z: 1 },
      { tabs: 'XZ', count: 4 },
      { tabs: 'XY', count: 5 },
    ),
    number(
      {
        id: 'carbon-tailor-l2',
        stage: 3,
        name: 'The reversed tag',
        story: 'The printer numbered the whole run from the loading door.',
        task: 'Name this chain using the lower branch number.',
        hints: [
          'Count the five parent carbons.',
          'The branch is next to the right end.',
          'Choose Right, two, pentane.',
        ],
        success: 'Four from the left is two from the right.',
        support:
          'Run a tape from each end of the same strip. Both point to one attachment.',
      },
      { parent: 5, socket: 4 },
      { start: 'Left', locant: 4, stem: 'pentane' },
      { start: 'Right', locant: 2, stem: 'pentane' },
    ),
    trace(
      {
        id: 'carbon-tailor-l3',
        stage: 4,
        name: 'Round the corner',
        story: 'The wall is straight. The longest seam can turn.',
        task: 'Pull a longest path and mark the number of carbons it contains.',
        hints: [
          'Compare the lengths beyond J.',
          'Follow three through the centre to two.',
          'Pull YZ and mark six.',
        ],
        success: 'The parent turns at the junction.',
        support:
          'Compare the three seams side by side. Every route passes through J just once.',
      },
      { X: 1, Y: 3, Z: 2 },
      { tabs: 'XY', count: 5 },
      { tabs: 'YZ', count: 6 },
    ),
    number(
      {
        id: 'carbon-tailor-l4',
        stage: 4,
        name: 'Seven squares on the table',
        story: 'I ordered seven squares. Does that settle the parent name?',
        task: 'Roll the tape and label the parent with its single methyl branch.',
        hints: [
          'Count only the parent.',
          'The two branch readings are three and four.',
          'Use Left, three, hexane.',
        ],
        success: 'Six in the parent and one in the branch.',
        support:
          'Separate the six parent squares from the single suspended square.',
      },
      { parent: 6, socket: 3 },
      { start: 'Left', locant: 3, stem: 'heptane' },
      { start: 'Left', locant: 3, stem: 'hexane' },
    ),
    reshape(
      {
        id: 'carbon-tailor-l5',
        stage: 5,
        name: 'The first genuine change',
        story:
          'The end tab is loose. Put it somewhere that changes the connections.',
        task: 'Make 2-methylpentane. Use every square.',
        hints: [
          'Use an internal socket.',
          'Choose the second square from either end.',
          'Use socket two, Left, two.',
        ],
        success: 'These two placements give the same name.',
        support:
          'Compare the original chain with the new fork. A fork has three stitched neighbours.',
      },
      { parent: 5, allowed: '2' },
      { socket: 5, start: 'Left', locant: 5 },
      { socket: 2, start: 'Left', locant: 2 },
    ),
    trace(
      {
        id: 'carbon-tailor-l6',
        stage: 5,
        name: 'Either short arm',
        story: 'The two short tabs are twins.',
        task: 'Choose any longest seam and mark its length.',
        hints: [
          'Include X.',
          'The other two arms tie.',
          'Pull XY or XZ and set four.',
        ],
        success: 'Either twin extends the long arm by the same amount.',
        support:
          'Hold XY next to XZ. Both share the long arm and include one short arm.',
      },
      { X: 2, Y: 1, Z: 1 },
      { tabs: 'YZ', count: 3 },
      { tabs: 'XY', count: 4 },
    ),
    number(
      {
        id: 'carbon-tailor-l7',
        stage: 6,
        name: 'An exact middle',
        story: 'Do the two ends disagree this time?',
        task: 'Name the chain from an end that gives the minimum branch number.',
        hints: [
          'The first square is number one.',
          'Three squares sit on each side.',
          'Either end gives four, heptane.',
        ],
        success: 'Same locant either way.',
        support:
          'Pair the two outside squares, then the next two and keep going. One square remains in the middle.',
      },
      { parent: 7, socket: 4 },
      { start: 'Right', locant: 3, stem: 'heptane' },
      { start: 'Left', locant: 4, stem: 'heptane' },
    ),
    reshape(
      {
        id: 'carbon-tailor-l8',
        stage: 7,
        name: 'The seven-square show',
        story:
          'I need one real alternative to heptane. Show me what these seven squares can become.',
        task: 'Keep a six-carbon parent. Build and label either single-methyl design. Preserve C₇H₁₆.',
        hints: [
          'Leave both ends available to the parent.',
          'Compare the second and third sockets.',
          'Use two, Left, two or three, Left, three.',
        ],
        success: 'The branch sits beside the end.',
        support:
          'Line up the nearer ends of both drawings. Compare the second and third sockets.',
      },
      { parent: 6, allowed: '23' },
      { socket: 1, start: 'Left', locant: 1 },
      { socket: 2, start: 'Left', locant: 2 },
    ),
  ],
  reviews: [
    trace(
      {
        id: 'carbon-tailor-r1',
        stage: 4,
        name: 'The high tab',
        story: 'The shortest arm points straight.',
        task: 'Pull any longest seam and count.',
        hints: ['Keep Z.', 'Add X and the junction.', 'Use XZ, six.'],
        success: 'Six together.',
        support:
          'Lay out all three arms with their junctions together. Z and X reach furthest.',
      },
      { X: 2, Y: 1, Z: 3 },
      { tabs: 'YZ', count: 5 },
      { tabs: 'XZ', count: 6 },
    ),
    number(
      {
        id: 'carbon-tailor-r2',
        stage: 4,
        name: 'The tall hem',
        story: 'Try the far end.',
        task: 'Label the single methyl group and parent.',
        hints: [
          'Keep eight.',
          'Count backwards from the right.',
          'Use Right, three, octane.',
        ],
        success: '3-methyloctane.',
        support: 'Read the dotted tape backwards from the right end.',
      },
      { parent: 8, socket: 6 },
      { start: 'Left', locant: 6, stem: 'octane' },
      { start: 'Right', locant: 3, stem: 'octane' },
    ),
    reshape(
      {
        id: 'carbon-tailor-r3',
        stage: 4,
        name: 'Spare cloth',
        story: 'Hang it one step further in.',
        task: 'Make 3-methylheptane.',
        hints: [
          'Keep seven in line.',
          'Count to the third square.',
          'Try three, Left, three.',
        ],
        success: 'Ready.',
        support:
          'Highlight square three from each end. Sockets three and five are a matching pair.',
      },
      { parent: 7, allowed: '3' },
      { socket: 2, start: 'Left', locant: 2 },
      { socket: 3, start: 'Left', locant: 3 },
    ),
  ],
  bonus: reshape(
    {
      id: 'carbon-tailor-bonus',
      stage: 8,
      name: 'The long gallery',
      story: 'The first two positions are reserved at both ends.',
      task: 'Use a branch locant of three or four on an octane parent.',
      hints: [
        'Keep clear of both ends.',
        'Choose between sockets three and six inclusive.',
        'Try three, Left, three or four, Left, four.',
      ],
      success: 'Two names for two designs.',
      support:
        'Pair each socket with the same position from the opposite end. Ignore the first two pairs.',
    },
    { parent: 8, allowed: '34' },
    { socket: 6, start: 'Left', locant: 6 },
    { socket: 3, start: 'Left', locant: 3 },
  ),
  design: {
    id: 'carbon-tailor-design',
    stage: 7,
    skill: 'reshape',
    mode: 'design',
    name: 'Two drawings of one idea',
    story: 'Can one name fit two hangers?',
    task: 'Make different drawings of the same branched compound. Choose two different sockets, then label both designs.',
    goal: { parent: 6, allowed: '23' },
    start: {
      socket: 2,
      start: 'Left',
      locant: 2,
      socket2: 3,
      start2: 'Left',
      locant2: 3,
    },
    solution: {
      socket: 2,
      start: 'Left',
      locant: 2,
      socket2: 5,
      start2: 'Right',
      locant2: 2,
    },
    hints: [
      'Try turning the second design round.',
      'Compare each branch from its nearer end.',
      'Try Left at socket two and Right at socket five, both labelled two.',
    ],
    success:
      'The second drawing turns to match the first. All the same neighbours meet.',
    support: 'Match the two closer ends and compare the attachment points.',
  },
  controls,
  evaluate,
  describe,
  misconceptions: {
    arms: 'Compare the two arms you kept.',
    junction: 'Count the junction once.',
    reverse: 'Try the other end.',
    count: 'Count the attachment square.',
    stem: 'Read the parent length.',
    end: 'An end socket makes one long unbranched chain. Choose an internal socket.',
    position: 'Check the commission’s allowed locants.',
    seam: 'The hanging Y arm has one more carbon than Z.',
    tag: 'The tag matches your tape. Check the other end.',
    seven: 'To collect X too you would have to revisit the junction.',
    loose: 'Your stem includes the loose pennant.',
    straight: 'That makes an uninterrupted six-carbon chain again.',
    twin: 'You have left the longest arm hanging.',
    attachment:
      'You counted the three squares before the branch. Count the attachment square too.',
    heptane: 'The six-carbon parent vanished. We made heptane again.',
    high: 'Include the longer of X and Y.',
    hem: 'Six is the longer reading.',
    spare: 'Compare the attachment with the nearer end.',
    tape: 'The tape must give the lower reading.',
  },
  designMisconceptions: {
    repeat:
      'Turn one design round. Its branch must occupy a different physical socket.',
    different:
      'Align the nearer ends. The branches meet different carbon neighbours.',
  },
  successLine: (l, s) =>
    l.stage === 7 && l.mode === 'reshape' && banner(l, s).minimum === 3
      ? 'One more step inwards changed the connections.'
      : l.success,
  compareEndings: {
    buttonLabel: 'Hang the second banner',
    predictionInvite:
      'Before fastening the second banner, predict whether moving the branch one step inwards gives a new chemical name or just turns the banner round.',
    prompt:
      'Make the other chemical name. How can you change which carbons are neighbours while keeping the formula?',
    reflection:
      'Which change gives the branch a different neighbourhood and which simply turns the chain round?',
    sameEnding: 'The same carbon neighbours meet again.',
    initialSetup: (first) => ({ ...first }),
    describeEnding: (l, s) =>
      banner(l, s).name +
      ' · ' +
      (banner(l, s).minimum === 2 ? 'swallowtail' : 'side sail') +
      ' · C₇H₁₆.',
    isDifferent: (a, b) =>
      Math.min(Number(a.socket), 7 - Number(a.socket)) !==
      Math.min(Number(b.socket), 7 - Number(b.socket)),
  },
};
