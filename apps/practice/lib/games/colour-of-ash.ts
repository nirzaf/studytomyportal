import { levelsFor } from './level';
import {
  choice,
  range,
  yes,
  no,
  validSetup,
  type GameDefinition,
  type Setup,
  type Level,
  type Control,
  type Value,
} from './types';

const cases: readonly Level[] = [
  levelsFor('census', 'panorama')(
    {
      id: 'colour-of-ash-l1',
      stage: 2,
      name: 'The double exposure',
      story: 'The cliff appears twice. So do two of our skimmers.',
      task: 'Join the two views. Set dark, whole and the change in dark share.',
      success: 'B and D each had two portraits.',
      hints: [
        'Align the cliff.',
        'Keep A, B and E in the dark group.',
        'Set three, six and Rise.',
      ],
      support:
        'Trace each matching letter between the prints. Each connecting line represents one skimmer.',
    },
    { dark: 1, pale: 3, leftD: 'AB', leftP: 'CD', rightD: 'BE', rightP: 'DF' },
    { dark: 4, whole: 8, trend: 'Rise' },
    { dark: 3, whole: 6, trend: 'Rise' },
  ),
  levelsFor('contribution', 'families')(
    {
      id: 'colour-of-ash-l2',
      stage: 3,
      name: 'The split fan',
      story: 'Each little fold is one survivor in the new photograph.',
      task: 'Open a fold for each surviving offspring. Predict the dark trend.',
      success: 'Equal starts can lead to unequal shares.',
      hints: [
        'Look below the strip.',
        'Multiply each three separately.',
        'Use six, three and Rise.',
      ],
      support:
        'Look at the bracket under one adult. Each fold above it represents one survivor.',
    },
    { dark: 3, pale: 3, strip: 'Ash' },
    { dark: 3, pale: 3, trend: 'Same' },
    { dark: 6, pale: 3, trend: 'Rise' },
  ),
  levelsFor('census', 'panorama')(
    {
      id: 'colour-of-ash-l3',
      stage: 4,
      name: 'The growing crowd',
      story: 'I see more dark wings than last year. Did their share grow?',
      task: 'Rebuild the whole swarm and tilt the needle for its dark share.',
      success: 'More dark individuals, smaller share.',
      hints: [
        'Join C and G.',
        'Compare both pictures in tenths.',
        'Set four, ten and Fall.',
      ],
      support:
        'Compare the two ten-sector rings. The first picture has three fifths dark.',
    },
    {
      dark: 3,
      pale: 2,
      leftD: 'ABC',
      leftP: 'EFG',
      rightD: 'CD',
      rightP: 'GHIJ',
    },
    { dark: 4, whole: 10, trend: 'Rise' },
    { dark: 4, whole: 10, trend: 'Fall' },
  ),
  levelsFor('contribution', 'families')(
    {
      id: 'colour-of-ash-l4',
      stage: 4,
      name: 'The small advantage',
      story: 'A majority can still be losing ground.',
      task: 'Open both offspring fans. Set the trend for the dark group.',
      success: 'The smaller group increased its share.',
      hints: [
        'Track the same pattern.',
        'Compare four elevenths with two ninths.',
        'Choose four, seven and Rise.',
      ],
      support:
        'Stretch both generations to the same width. Which dark stripe now extends further?',
    },
    { dark: 2, pale: 7, strip: 'Ash' },
    { dark: 4, pale: 7, trend: 'Fall' },
    { dark: 4, pale: 7, trend: 'Rise' },
  ),
  levelsFor('history', 'splice')(
    {
      id: 'colour-of-ash-l5',
      stage: 5,
      name: 'The twin shadows',
      story: 'The light group finishes exactly where it began.',
      task: 'Fill both intervals and draw the swarm after just the first.',
      success: 'Each dark generation doubled.',
      hints: [
        'Leave pale numbers unchanged.',
        'Dark needs two doublings.',
        'Choose Ash twice and draw four, three.',
      ],
      support:
        'Read the two multiplication marks above the gaps. Track each group through both steps.',
    },
    { dark: 2, pale: 3, endDark: 8, endPale: 3 },
    { first: 'Ash', second: 'Mist', dark: 4, pale: 3 },
    { first: 'Ash', second: 'Ash', dark: 4, pale: 3 },
  ),
  levelsFor('census', 'panorama')(
    {
      id: 'colour-of-ash-l6',
      stage: 5,
      name: 'Over the crater',
      story:
        'A reduced fraction fits the caption. I need every individual mark on the film.',
      task: 'Rebuild the full count and compare its dark share.',
      success: 'Three times as many in each group preserves the share.',
      hints: [
        'Match C, D, J and K.',
        'Count A through F once.',
        'Use six, fifteen and Same.',
      ],
      support:
        'Each column contains three skimmers. Which two columns have dark wings?',
    },
    {
      dark: 2,
      pale: 3,
      leftD: 'ABCD',
      leftP: 'GHIJK',
      rightD: 'CDEF',
      rightP: 'JKLMNO',
    },
    { dark: 2, whole: 5, trend: 'Same' },
    { dark: 6, whole: 15, trend: 'Same' },
  ),
  levelsFor('contribution', 'families')(
    {
      id: 'colour-of-ash-l7',
      stage: 6,
      name: 'The white inlet',
      story: 'The biggest fan belonged to yesterday’s shore.',
      task: 'Use the Sand record for both groups and forecast the dark trend.',
      success: 'The dark count held steady while its share fell.',
      hints: [
        'Read Sand again.',
        'Double only the three.',
        'Set eight, six and Fall.',
      ],
      support:
        'Compare the same dark count against each whole population. Notice how far the pale fan extends.',
    },
    { dark: 8, pale: 3, strip: 'Sand' },
    { dark: 16, pale: 3, trend: 'Rise' },
    { dark: 8, pale: 6, trend: 'Fall' },
  ),
  levelsFor('history', 'splice')(
    {
      id: 'colour-of-ash-l8',
      stage: 7,
      name: 'The missing photograph',
      story: 'Can either witness’s memory fit those two prints?',
      task: 'Make one possible film. Draw the population between the two changes.',
      success: 'Your witness could be right. We still need the missing print.',
      hints: [
        'Both groups must double.',
        'Give each pattern one favourable interval.',
        'Try Ash then Sand with six and four, or Sand then Ash with three and eight.',
      ],
      support:
        'Cover the final frame and work from the first strip alone. Lift the flap to check the ending.',
    },
    { dark: 3, pale: 4, endDark: 6, endPale: 8 },
    { first: 'Ash', second: 'Sand', dark: 6, pale: 8 },
    { first: 'Ash', second: 'Sand', dark: 6, pale: 4 },
  ),
  levelsFor('census', 'panorama')(
    {
      id: 'colour-of-ash-r1',
      stage: 4,
      name: 'Rock pool',
      story: 'Check the reflection.',
      task: 'Count distinct marks and compare.',
      success: 'Same dark count, greater share.',
      hints: [
        'Align A.',
        'Compare two sixths with two eighths.',
        'Use two, six and Rise.',
      ],
      support:
        'Ignore the repeat under the translucent band. Count each remaining letter once.',
    },
    { dark: 2, pale: 6, leftD: 'A', leftP: 'BC', rightD: 'AD', rightP: 'EF' },
    { dark: 3, whole: 7, trend: 'Rise' },
    { dark: 2, whole: 6, trend: 'Rise' },
  ),
  levelsFor('contribution', 'families')(
    {
      id: 'colour-of-ash-r2',
      stage: 4,
      name: 'Fog bank',
      story: 'The shore disappeared.',
      task: 'Open the new fans and compare shares.',
      success: 'Five sevenths again.',
      hints: [
        'Check Mist.',
        'Both rates equal one.',
        'Use five, two and Same.',
      ],
      support: 'Line up both rows. Does either pattern gain any extra folds?',
    },
    { dark: 5, pale: 2, strip: 'Mist' },
    { dark: 5, pale: 2, trend: 'Rise' },
    { dark: 5, pale: 2, trend: 'Same' },
  ),
  levelsFor('history', 'splice')(
    {
      id: 'colour-of-ash-r3',
      stage: 4,
      name: 'Shell ridge',
      story: 'Pause halfway.',
      task: 'Restore both strips and the middle census.',
      success: 'One, two, four.',
      hints: [
        'Hold dark steady.',
        'Double pale twice.',
        'Set Sand twice and five, two.',
      ],
      support:
        'Start with the single pale line and pause after just one doubling.',
    },
    { dark: 5, pale: 1, endDark: 5, endPale: 4 },
    { first: 'Sand', second: 'Sand', dark: 5, pale: 4 },
    { first: 'Sand', second: 'Sand', dark: 5, pale: 2 },
  ),
  levelsFor('history', 'splice')(
    {
      id: 'colour-of-ash-bonus',
      stage: 8,
      name: 'The quiet interval',
      story: 'One interval left no change.',
      task: 'Place the quiet interval and sketch the middle.',
      success: 'Both films contain one doubling.',
      hints: [
        'Exclude Sand.',
        'Pair Mist with Ash.',
        'Ash first gives eight, five. Mist first gives four, five.',
      ],
      support:
        'Hold the transparent Mist strip over a frame. Its two rates leave both counts unchanged.',
    },
    { dark: 4, pale: 5, endDark: 8, endPale: 5 },
    { first: 'Ash', second: 'Ash', dark: 8, pale: 5 },
    { first: 'Ash', second: 'Mist', dark: 8, pale: 5 },
  ),
];

// Only the survivors attributed to one adult change between strips.
// A pair always means dark first, then pale, never dark and whole.
export type Pair = readonly [number, number];
export const strips = ['Ash', 'Sand', 'Mist'] as const;
const rates: Record<string, Pair> = { Ash: [2, 1], Sand: [1, 2], Mist: [1, 1] };
export function rate(strip: Value) {
  return rates[strip];
}
export function total([d, p]: Pair) {
  return d + p;
}
export function fraction(pair: Pair) {
  return `${pair[0]}/${total(pair)}`;
}
export function caption(pair: Pair) {
  return `${pair[0]} dark, ${pair[1]} pale (${fraction(pair)} dark)`;
}
export function trend(a: Pair, b: Pair) {
  const delta = b[0] * total(a) - a[0] * total(b);
  return delta > 0 ? 'Rise' : delta < 0 ? 'Fall' : 'Same';
}
function generation([d, p]: Pair, strip: Value): Pair {
  const [dr, pr] = rate(strip);
  return [d * dr, p * pr];
}
export function prints(g: Setup) {
  const left = [String(g.leftD), String(g.leftP)];
  const right = [String(g.rightD), String(g.rightP)];
  const whole = left.map((letters, i) =>
    [...new Set(letters + right[i])].sort().join(''),
  );
  const duplicates = left.map((letters, i) =>
    [...letters].filter((ch) => right[i].includes(ch)).join(''),
  );
  return { left, right, whole, duplicates };
}
export function film(level: Level, s: Setup) {
  const g = level.goal;
  const start: Pair =
    level.mode === 'design'
      ? [Number(s.startDark), Number(s.startPale)]
      : [Number(g.dark), Number(g.pale)];
  const middle = () => {
    if (level.mode === 'panorama') {
      const { whole } = prints(g);
      return [whole[0].length, whole[1].length] as const;
    }
    return generation(start, level.mode === 'families' ? g.strip : s.first);
  };
  const next = middle();
  const end = s.second ? generation(next, s.second) : next;
  return { start, next, end };
}
const needle = choice('trend', 'Dark share', {
  Rise: 'Rise',
  Fall: 'Fall',
  Same: 'Same',
});
const strip = (key: string, label: string) =>
  choice(key, label, { Ash: 'Ash', Sand: 'Sand', Mist: 'Mist' });
const controlsByMode: Record<string, Control[]> = {
  panorama: [
    range('dark', 'Dark ring', 0, 9),
    range('whole', 'Whole ring', 1, 16),
    needle,
  ],
  families: [
    range('dark', 'Dark fan', 0, 16),
    range('pale', 'Pale fan', 0, 16),
    needle,
  ],
  splice: [
    strip('first', 'First strip'),
    strip('second', 'Second strip'),
    range('dark', 'Middle frame · dark', 0, 16),
    range('pale', 'Middle frame · pale', 0, 16),
  ],
  design: [
    range('startDark', 'Starting dark count', 1, 6),
    range('startPale', 'Starting pale count', 1, 6),
    strip('first', 'First strip'),
    strip('second', 'Second strip'),
  ],
};
const misconceptions: Record<string, string> = {
  'colour-of-ash-l1':
    'Four dark sightings include B twice. Count the distinct marks.',
  'colour-of-ash-l2':
    'You have kept the adult numbers. On Ash each dark line contributes two.',
  'colour-of-ash-l3':
    'Three in five would fill six places in ten. Compare four with six.',
  'colour-of-ash-l4':
    'Four is below seven. The needle compares the dark share across generations.',
  'colour-of-ash-l5':
    'Mist holds the first four steady. The last picture has eight.',
  'colour-of-ash-l6':
    'Two fifths is the proportion. The ring needs all fifteen individuals.',
  'colour-of-ash-l7':
    'On this strip pale lines have the higher contribution. Starting numbers do not set that rate.',
  'colour-of-ash-l8':
    'Six and eight belong to the last photograph. Stop the film after one strip.',
  'colour-of-ash-r1': 'A appears twice.',
  'colour-of-ash-r2': 'A majority alone cannot demonstrate an increase.',
  'colour-of-ash-r3': 'Four needs both intervals.',
  'colour-of-ash-bonus': 'Two Ash strips give sixteen.',
  impossible:
    'Dark individuals cannot outnumber the whole population. Check both rings.',
  distinct:
    'Count each individual once, even if its letter appears in both views.',
  fan: 'Multiply the number of adults by the number each line contributes.',
  share: 'Compare the dark fractions across generations.',
  final: 'Check both strips against the last photograph.',
  middle: 'Stop after the first strip and sketch only this generation.',
};
const designMisconceptions: Record<string, string> = {
  minority: 'Start with fewer dark than pale skimmers.',
  lead: 'Dark must lead after the first strip.',
  restore: 'Restore the original dark fraction in the final frame.',
};
const design = levelsFor('history', 'design')(
  {
    id: 'colour-of-ash-design',
    name: 'Vanishing advantage',
    stage: 7,
    story: 'Make a dark majority appear halfway and disappear again.',
    task: 'Begin with fewer dark wings. Give them a strict majority in the middle and restore the original dark share at the end.',
    hints: [
      'Choose a narrow starting minority.',
      'Change which line contributes more.',
      'Try three dark, five pale, Ash then Sand.',
    ],
    support: 'Compare the widths of the dark stripes.',
    success: 'Only the middle frame has a dark majority.',
  },
  {},
  { startDark: 2, startPale: 5, first: 'Mist', second: 'Mist' },
  { startDark: 3, startPale: 5, first: 'Ash', second: 'Sand' },
);

function evaluate(level: Level, s: Setup) {
  if (!validSetup(controlsByMode[level.mode], s)) return no('distinct');
  const { start, next, end } = film(level, s);
  const g = level.goal;
  if (level.mode === 'design') {
    if (start[0] >= start[1]) return no('minority');
    if (next[0] <= next[1]) return no('lead');
    return trend(start, end) === 'Same' ? yes : no('restore');
  }
  if (level.mode === 'panorama' && s.dark > s.whole) return no('impossible');
  // The scripted first drafts represent a particular misconception.
  const mistake = (kind: string) =>
    no(
      Object.entries(level.start).every(([key, value]) => s[key] === value)
        ? level.id
        : kind,
    );
  if (level.mode === 'splice') {
    if (end[0] !== g.endDark || end[1] !== g.endPale) return mistake('final');
    return s.dark === next[0] && s.pale === next[1] ? yes : mistake('middle');
  }
  if (
    level.mode === 'panorama' &&
    (s.dark !== next[0] || s.whole !== total(next))
  )
    return mistake('distinct');
  if (level.mode === 'families' && (s.dark !== next[0] || s.pale !== next[1]))
    return mistake('fan');
  return s.trend === trend(start, next) ? yes : mistake('share');
}

function feedback(level: Level, s: Setup, error: string) {
  const { start, next, end } = film(level, s);
  const text = misconceptions[error] ?? designMisconceptions[error];
  if (error === 'minority' || error === 'lead')
    return `${text} This frame has ${caption(error === 'minority' ? start : next)}.`;
  if (error === 'restore')
    return `${text} Compare ${fraction(start)} with ${fraction(end)}.`;
  if (error === 'impossible') return text;
  if (
    level.mode === 'panorama' &&
    (s.dark !== next[0] || s.whole !== total(next))
  ) {
    const { duplicates, whole } = prints(level.goal);
    const dark = s.dark !== next[0];
    const duplicate = (dark ? duplicates[0] : duplicates.join(''))[0];
    const over = dark
      ? Number(s.dark) > next[0]
      : Number(s.whole) > total(next);
    return over && duplicate
      ? `${text} Match the two portraits of ${duplicate}.`
      : `${text} Trace ${[...(dark ? whole[0] : whole.join(''))].join(', ')}.`;
  }
  if (level.mode === 'families' && (s.dark !== next[0] || s.pale !== next[1])) {
    const k = s.dark !== next[0] ? 0 : 1;
    return `${text} ${start[k]} ${k ? 'pale' : 'dark'} adults contribute ${rate(level.goal.strip)[k]} each.`;
  }
  if (level.mode === 'splice') {
    const k = end[0] !== level.goal.endDark ? 0 : 1;
    if (end[k] !== level.goal[k ? 'endPale' : 'endDark'])
      return `${text} You reached ${end[k]} ${k ? 'pale' : 'dark'} instead of ${level.goal[k ? 'endPale' : 'endDark']}.`;
    return `${text} ${s.first} produces ${caption(next)}.`;
  }
  return `${text} Compare ${fraction(start)} with ${fraction(next)}.`;
}
export function filmEnding(s: Setup) {
  return `${s.first} then ${s.second}. Middle frame with ${s.dark} dark and ${s.pale} pale, a ${Number(s.dark) > Number(s.pale) ? 'dark' : 'pale'} majority.`;
}
export const colourOfAsh: GameDefinition = {
  title: 'The Colour of Ash',
  genre: 'Wildlife film reconstruction',
  setting: 'The island archive above a volcanic beach',
  role: 'Picture researcher',
  guide: {
    name: 'Dev',
    description:
      'A natural history illustrator with a field camera and a sketchbook.',
  },
  intro: [
    'Our photographers disagree about the middle of the film. Is either of them wrong?',
    'One remembers a dark swarm, the other pale wings everywhere. Both brought back the same final photograph.',
  ],
  invitation: 'Lift the first negative',
  mission: 'Rebuild the evidence one generation at a time.',
  badges: {
    finish: 'Picture Researcher',
    bounceBack: 'Second Exposure',
    secure: 'Island Historian',
  },
  collectible: 'captioned frame',
  recap: [
    'Count individuals once.',
    'Compare shares across generations.',
    'A last photograph can hide more than one history.',
  ],
  sceneNotes:
    'Restore a coastal panorama, open family fans and splice successive generations. Each adult keeps its inherited pattern. Each offspring belongs to one line, with no migration, chance or new variation. These fictional records establish no universal advantage or cause such as camouflage.',
  id: 'colour-of-ash',
  skills: [
    {
      id: 'census',
      label: 'Measure variation',
      mechanic:
        'Align two aerial views, fit dark silhouettes into a population ring and tilt its comparison needle.',
      objective:
        'Repeated sightings count once. Compare like frequencies across different population sizes.',
      evidence:
        'The unreduced fraction identifies the actual individuals and the needle compares it correctly.',
    },
    {
      id: 'contribution',
      label: 'Predict selection',
      mechanic: 'Extend two family fans and set the dark share’s trend.',
      objective:
        'Per-capita reproductive contribution and starting abundance jointly determine the next generation.',
      evidence:
        'Both surviving offspring totals and the change in relative frequency match.',
    },
    {
      id: 'history',
      label: 'Evaluate competing accounts',
      mechanic:
        'Splice two environmental records and draw the intervening swarm.',
      objective:
        'An endpoint can admit different sequences of selective conditions.',
      evidence:
        'A predicted intermediate census and the final census both follow from the selected records.',
    },
  ],
  testLabel: 'Advance a generation',
  levels: cases.slice(0, 8),
  reviews: cases.slice(8, 11),
  bonus: cases[11],
  design,
  misconceptions,
  designMisconceptions,
  controls: (level) => controlsByMode[level.mode],
  evaluate,
  feedback,
  describe(level, s) {
    const g = level.goal;
    const { start } = film(level, s);
    if (level.mode === 'design')
      return `Opening with ${caption(start)}. Run ${s.first}, then ${s.second}.`;
    if (level.mode === 'splice')
      return `First frame with ${caption(start)}. ${s.first} then ${s.second}. Your middle sketch has ${s.dark} dark and ${s.pale} pale. Final photograph has ${g.endDark} dark and ${g.endPale} pale.`;
    if (level.mode === 'panorama')
      return `Earlier photograph with ${caption(start)}. Left view, dark ${[...String(g.leftD)].join(' ')}, pale ${[...String(g.leftP)].join(' ')}. Right view, dark ${[...String(g.rightD)].join(' ')}, pale ${[...String(g.rightP)].join(' ')}. Proposed ring holds ${s.dark} dark of ${s.whole}. Trend set to ${s.trend}.`;
    return `Parents with ${caption(start)}. On ${g.strip}, each dark adult contributes ${rate(g.strip)[0]}, each pale adult contributes ${rate(g.strip)[1]}. Your fans show ${s.dark} dark and ${s.pale} pale. Trend set to ${s.trend}.`;
  },
  successLine: (level, s) =>
    level.stage === 7 && level.mode === 'splice'
      ? `${filmEnding(s)} ${level.success}`
      : level.success,
  compareEndings: {
    buttonLabel: 'Believe the other witness',
    predictionInvite:
      'Before winding the rival film, predict which pattern will outnumber the other halfway through.',
    prompt:
      'Use the opposite first shore. Rebuild the middle photograph. Which missing count would tell these films apart?',
    initialSetup: (first) => ({
      first: first.second,
      second: first.first,
      dark: 0,
      pale: 0,
    }),
    isDifferent: (first, second) =>
      first.first !== second.first &&
      Number(first.dark) > Number(first.pale) !==
        Number(second.dark) > Number(second.pale),
    describeEnding: (_, s) => filmEnding(s),
    reflection:
      'Can the last frame tell you which form was more common halfway through the film?',
  },
};
