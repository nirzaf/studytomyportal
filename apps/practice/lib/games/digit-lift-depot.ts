import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Stage,
} from './types';

// Exponents increase from right to left on the six-bay board.
export const bays = [
  'ones',
  'tens',
  'hundreds',
  'thousands',
  'ten-thousands',
  'hundred-thousands',
] as const;
const tracks = {
  one: 'One stop',
  express: 'Two-stop express',
  relay: 'Two single stops',
};
const sides = {
  left: 'Towards larger places',
  right: 'Towards smaller places',
};
const positions = Object.fromEntries(bays.map((b) => [b, b]));
const print = (n: number) => n.toLocaleString('en-GB');
export function digitAt(n: number, place: number) {
  return Math.floor(n / 10 ** place) % 10;
}
export function journey(l: Level, s: Setup) {
  const stops = s.track === 'one' ? 1 : 2;
  const sign = s.side === 'left' ? 1 : -1;
  const start = Number(l.goal.start);
  return {
    stops,
    result: sign > 0 ? start * 10 ** stops : start / 10 ** stops,
    bay: Number(l.goal.fromBay) + sign * stops,
    via: s.track === 'relay' ? (sign > 0 ? start * 10 : start / 10) : null,
  };
}
const make = (
  id: string,
  stage: Stage,
  skill: string,
  name: string,
  start: number,
  fromBay: number,
  shift: number,
  infer = false,
): Level => {
  const end = shift > 0 ? start * 10 ** shift : start / 10 ** -shift;
  const marker = digitAt(start, fromBay);
  const multiplier = 10 ** Math.abs(shift);
  const way = shift > 0 ? 'left' : 'right';
  const destination = bays[fromBay + shift];
  return {
    id,
    stage,
    skill,
    name,
    mode: 'dispatch',
    goal: { start, fromBay, end },
    story:
      'The depot has a label reading ' +
      print(start) +
      '. Brass corners mark the ' +
      marker +
      ' in the ' +
      bays[fromBay] +
      ' column.',
    task:
      (infer
        ? 'Change ' + print(start) + ' into ' + print(end) + '.'
        : (shift > 0 ? 'Multiply ' : 'Divide ') +
          print(start) +
          ' by ' +
          multiplier +
          '.') +
      ' Choose the route for every digit. Predict the marked digit’s new column.',
    start: {
      side: way === 'left' ? 'right' : 'left',
      track: 'one',
      tag: bays[fromBay],
    },
    solution: {
      side: way,
      track: Math.abs(shift) === 1 ? 'one' : 'express',
      tag: destination,
    },
    hints: [
      'Read the fixed column names. Which direction makes a digit worth more?',
      'A move by one column scales every digit by ten. Two such moves scale by one hundred.',
      'Follow the digit ' +
        marker +
        ' from the ' +
        bays[fromBay] +
        ' column ' +
        Math.abs(shift) +
        ' place' +
        (Math.abs(shift) === 1 ? '' : 's') +
        ' to the ' +
        way +
        '.',
    ],
    support:
      'Follow just the marked digit first. The other digits move the same distance in the same direction.',
    success:
      'The new label reads ' +
      print(end) +
      '. The marked ' +
      marker +
      ' is now in the ' +
      destination +
      ' column.',
  };
};
const tasks = [
  make('dd-ticket', 2, 'scale', 'A brass ticket', 53, 0, 1),
  make('dd-spare', 3, 'trace', 'Empty bay', 204, 2, 1),
  make('dd-return', 4, 'scale', 'Returning platform', 680, 2, -1),
  make('dd-violet', 4, 'trace', 'Violet carriage', 47, 1, 2),
  make('dd-inside', 5, 'scale', 'Middle zero', 302, 0, 2, true),
  make('dd-separate', 5, 'trace', 'Two matching digits', 6600, 2, -2, true),
  make('dd-reverse', 6, 'trace', 'Reverse delivery', 7030, 1, -1, true),
  make('dd-finale', 7, 'scale', 'The two-stop delivery', 406, 2, 2, true),
];
export const digitLiftDepot: GameDefinition = {
  id: 'digit-lift-depot',
  title: 'Digit Lift Depot',
  genre: 'Place-value switchyard',
  setting: 'A night train depot with fixed, numbered cargo bays.',
  role: 'Dispatch controller',
  guide: {
    name: 'Rivet',
    description: 'a brass signal lamp with a ticket clip',
  },
  intro: [
    'The signs above the cargo bays never move. The digits on the train can move to different bays.',
    'Watch the brass corners. Can you tell where that digit will land before dispatch?',
  ],
  mission: 'Route whole numbers through the place-value depot.',
  testLabel: 'Dispatch the digits',
  skills: [
    {
      id: 'scale',
      label: 'Scale a whole number',
      objective:
        'Multiply or divide a whole number by ten or one hundred using place value.',
      mechanic: 'Choose the direction and number of column moves.',
      evidence: 'Reaches the target as a whole number.',
    },
    {
      id: 'trace',
      label: 'Track one digit',
      objective:
        'Explain how the value of a marked digit changes when all digits shift.',
      mechanic: 'Predict the landing column of a marked digit.',
      evidence:
        'Names the correct new column even with middle zeros or repeated digits.',
    },
  ],
  levels: tasks,
  reviews: [
    make('dd-review-scale', 4, 'scale', 'Fog signal', 5200, 3, -2),
    make('dd-review-trace', 4, 'trace', 'Spare lantern', 809, 0, 1),
  ],
  bonus: make('dd-bonus', 8, 'trace', 'Last train home', 4800, 2, -2, true),
  design: make(
    'dd-design',
    8,
    'scale',
    'Two routes, same depot',
    37,
    0,
    2,
    true,
  ),
  misconceptions: {
    direction: 'That route moves every digit towards the wrong place values.',
    distance:
      'The direction fits, but the number of stops does not. Compare a factor of ten with a factor of one hundred.',
    marker:
      'The train reaches the target, but the marker is on a different column. Follow the same marked digit, not a matching digit.',
  },
  badges: {
    finish: 'Signal Keeper',
    bounceBack: 'Switch Finder',
    secure: 'Depot Controller',
  },
  collectible: 'brass ticket',
  recap: [
    'Column names stay fixed; the digits move.',
    'One place left multiplies by ten; one place right divides by ten.',
    'Two single moves give the same scale factor as one two-place move.',
  ],
  sceneNotes:
    'A fixed six-column board shows the starting label and the actual dispatched label. Brass corners track a specific digit by position; words describe the same path. Empty places and written zeros are distinguished.',
  controls: () => [
    choice('side', 'Travel direction', sides),
    choice('track', 'Switch track', tracks),
    choice('tag', 'Predicted landing column', positions),
  ],
  evaluate: (l, s) => {
    const actual = journey(l, s);
    const want = Number(l.goal.end) > Number(l.goal.start) ? 'left' : 'right';
    return s.side !== want
      ? no('direction')
      : actual.result !== l.goal.end
        ? no('distance')
        : s.tag !== bays[actual.bay]
          ? no('marker')
          : yes;
  },
  describe: (l, s, tested = false) => {
    const actual = journey(l, s);
    const start = Number(l.goal.start);
    const from = Number(l.goal.fromBay);
    return (
      'Start: ' +
      print(start) +
      '. Marked digit: ' +
      digitAt(start, from) +
      ' in the ' +
      bays[from] +
      '. Predicted column: ' +
      s.tag +
      '.' +
      (tested
        ? ' Actual result: ' +
          print(actual.result) +
          '.' +
          (Number.isInteger(actual.result)
            ? ' Marked digit is in the ' +
              (bays[actual.bay] ?? 'fractional places') +
              '.'
            : ' This route goes beyond whole-number bays.') +
          (actual.via !== null
            ? ' Intermediate label: ' + print(actual.via) + '.'
            : '')
        : '')
    );
  },
  compareEndings: {
    buttonLabel: 'Compare depot routes',
    prompt: 'Reach the same target using the other two-stop track.',
    reflection:
      'Why did the express and the two single stops give the same result?',
    isDifferent: (a, b) => a.track !== b.track,
    describeEnding: (l, s) => {
      const a = journey(l, s);
      return (
        tracks[s.track as keyof typeof tracks] +
        ': ' +
        print(Number(l.goal.start)) +
        ' → ' +
        (a.via === null ? '' : print(a.via) + ' → ') +
        print(a.result)
      );
    },
  },
};
