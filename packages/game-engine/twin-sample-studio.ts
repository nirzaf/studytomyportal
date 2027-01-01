import {
  choice,
  no,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
  type Stage,
} from './types';

type Trial = 'see' | 'fold' | 'blot' | 'wrap';
export const trials: Record<Trial, string> = {
  see: 'Read the star through it',
  fold: 'Fold it round the tube',
  blot: 'Blot a water drop',
  wrap: 'Fold it and blot a drop',
};
type Sample = {
  name: string;
  colour: string;
  see: boolean;
  fold: boolean;
  blot: boolean;
};
// Results for these six prepared specimens, not blanket properties of every plastic or metal.
export const samples: Record<string, Sample> = {
  glass: {
    name: 'Clear glass tile',
    colour: '#92dbdc',
    see: true,
    fold: false,
    blot: false,
  },
  film: {
    name: 'Clear plastic film',
    colour: '#c3dff8',
    see: true,
    fold: true,
    blot: false,
  },
  cloth: {
    name: 'Cotton cloth',
    colour: '#edac72',
    see: false,
    fold: true,
    blot: true,
  },
  felt: {
    name: 'Wool felt',
    colour: '#9572ae',
    see: false,
    fold: true,
    blot: true,
  },
  sponge: {
    name: 'Thin sponge sheet',
    colour: '#e7c35b',
    see: false,
    fold: true,
    blot: true,
  },
  steel: {
    name: 'Thick steel tile',
    colour: '#8297ae',
    see: false,
    fold: false,
    blot: false,
  },
};
export function fitsTrial(key: unknown, trial: unknown): boolean {
  const s = samples[String(key)];
  if (!s) return false;
  if (trial === 'wrap') return s.fold && s.blot;
  return (trial === 'see' || trial === 'fold' || trial === 'blot') && s[trial];
}
export function observation(key: unknown, trial: unknown): string {
  const s = samples[String(key)];
  if (!s) return 'No sample';
  if (trial === 'see') return s.see ? 'Star visible' : 'Star hidden';
  if (trial === 'fold') return s.fold ? 'Curves round tube' : 'Stays flat';
  if (trial === 'blot') return s.blot ? 'Soaks up drop' : 'Drop stays on top';
  return (
    (s.fold ? 'Bends' : 'Stays flat') +
    '; ' +
    (s.blot ? 'blots' : 'does not blot')
  );
}
const sampleName = (key: unknown) =>
  samples[String(key)]?.name ?? 'Unknown sample';
const sampleChoices = Object.fromEntries(
  Object.entries(samples).map(([key, s]) => [key, s.name]),
);
const evidence: Record<Trial, [string, string, string]> = {
  see: [
    'let you see a star clearly through it',
    'Look for a clear sample. Shiny is not the same as see-through.',
    'The star stays visible.',
  ],
  fold: [
    'fold round a tube without breaking',
    'Try a sheet that bends easily rather than a rigid tile.',
    'The sheet curves round the tube.',
  ],
  blot: [
    'pick up a water drop from a tile',
    'Look for a sample that takes in water instead of pushing it away.',
    'The drop is taken up.',
  ],
  wrap: [
    'both fold round a handle and pick up a drop',
    'Test both things: a flexible piece can still leave the drop behind.',
    'The sample bends and takes up the drop.',
  ],
};
const task = (
  id: string,
  stage: Stage,
  skill: string,
  name: string,
  object: string,
  rule: Trial,
  story: string,
): Level => {
  const pair =
    rule === 'see'
      ? ['glass', 'film']
      : rule === 'fold'
        ? ['film', 'cloth']
        : ['felt', 'sponge'];
  return {
    id,
    stage,
    skill,
    name,
    story,
    task:
      'Make two versions of the ' +
      object +
      ' from different samples. Each must ' +
      evidence[rule][0] +
      '. Choose the test that checks the whole job.',
    mode: 'pair',
    goal: { object, rule },
    start: {
      left: 'steel',
      right: 'steel',
      trial: rule === 'see' ? 'blot' : 'see',
    },
    solution: { left: pair[0], right: pair[1], trial: rule },
    hints: [
      'The objects stay the same. Change what they are made of.',
      evidence[rule][1],
      'One possible pair: ' +
        sampleName(pair[0]) +
        ' and ' +
        sampleName(pair[1]) +
        '. Now choose the test that fits the job.',
    ],
    support:
      'Try the two samples in turn. What does each one do in the same test?',
    success:
      'Both samples passed the same test for the ' +
      object +
      '. ' +
      evidence[rule][2],
  };
};
export const twinSampleStudio: GameDefinition = {
  id: 'twin-sample-studio',
  title: 'Twin Sample Studio',
  genre: 'Paired materials investigation',
  setting: 'A twin workbench at a lantern festival.',
  role: 'Festival sample maker',
  guide: { name: 'Pipet', description: 'a little twin-lens inspection robot' },
  intro: [
    'The festival needs two versions of each object. The shape stays the same; the materials must be different.',
    'Pick a pair and try a test. Watch both benches: a shiny surface does not always let you see through it.',
  ],
  mission: 'Find different materials that can do the same job.',
  testLabel: 'Try both samples',
  skills: [
    {
      id: 'pair',
      label: 'Same object, different materials',
      objective: 'Identify different materials for the same object.',
      mechanic: 'Fit a different sample to each bench.',
      evidence: 'Selects two distinct specimens that each meet the job.',
    },
    {
      id: 'evidence',
      label: 'Choose a revealing test',
      objective: 'Match a property test to the stated job.',
      mechanic: 'Select a trial and compare the results.',
      evidence: 'Uses the same relevant test on both samples.',
    },
  ],
  levels: [
    task(
      'ts-star',
      2,
      'pair',
      'First light',
      'star window',
      'see',
      'A star is painted behind each frame. Guests need to see it through either window.',
    ),
    task(
      'ts-roll',
      3,
      'evidence',
      'Ribbon rehearsal',
      'tube sleeve',
      'fold',
      'Two sleeves must curl round the same cardboard tube.',
    ),
    task(
      'ts-card',
      4,
      'pair',
      'Message in a frame',
      'notice cover',
      'see',
      'Both notice covers must keep the printed star visible.',
    ),
    task(
      'ts-mat',
      4,
      'evidence',
      'The drip table',
      'blotting mat',
      'blot',
      'A water drop lands on each tile. Choose two mats that can lift it.',
    ),
    task(
      'ts-hinge',
      5,
      'pair',
      'Fold the stage',
      'puppet hinge',
      'fold',
      'The puppet hinges have to fold round a thin tube.',
    ),
    task(
      'ts-stamp',
      5,
      'evidence',
      'A pair of printing pads',
      'water pad',
      'blot',
      'Each printing pad must take up a drop from the mixing tile.',
    ),
    task(
      'ts-grip',
      6,
      'evidence',
      'Rain on the handles',
      'handle wrap',
      'wrap',
      'A useful wrap bends round the handle and blots up a drip. One test alone is not enough.',
    ),
    task(
      'ts-finale',
      7,
      'pair',
      'Two makers, one job',
      'drip-catching sleeve',
      'wrap',
      'Choose two different materials for the festival sleeves. Each sleeve must both bend and soak up water.',
    ),
  ],
  reviews: [
    task(
      'ts-review-pair',
      4,
      'pair',
      'Window repair',
      'viewing panel',
      'see',
      'Both replacement panels must leave the star in view.',
    ),
    task(
      'ts-review-test',
      4,
      'evidence',
      'Bottle-ring repair',
      'bottle sleeve',
      'fold',
      'The bottles have round necks. Each sleeve must curve round one.',
    ),
  ],
  bonus: task(
    'ts-bonus',
    8,
    'evidence',
    'After the rain',
    'clean-up pad',
    'blot',
    'Two clean-up pads must collect the drops left on the tables.',
  ),
  design: task(
    'ts-design',
    8,
    'pair',
    'Make a spare kit',
    'handle wrap',
    'wrap',
    'Find a new pair of working wraps. Swap just one sample and test again.',
  ),
  misconceptions: {
    same: 'These are the same material. Keep one and swap the other.',
    trial:
      'That test does not check the whole job. Read what both objects must do.',
    left: 'Look at the left result. This sample does not meet the job.',
    right: 'Look at the right result. This sample does not meet the job.',
  },
  badges: {
    finish: 'Double Maker',
    bounceBack: 'Bench Detective',
    secure: 'Festival Designer',
  },
  collectible: 'paired sample stamp',
  recap: [
    'An object is the thing; a material is what it is made of.',
    'Different materials can sometimes do the same job.',
    'A useful test checks what the object needs to do.',
  ],
  sceneNotes:
    'Two labelled holders display the selected samples. Each tested side shows its own measured outcome. The text equivalent names the samples and test; web graphics are optional.',
  controls: () => [
    choice('left', 'Left sample', sampleChoices),
    choice('right', 'Right sample', sampleChoices),
    choice('trial', 'Bench test', trials),
  ],
  evaluate: (l, s) =>
    s.left === s.right
      ? no('same')
      : s.trial !== l.goal.rule
        ? no('trial')
        : !fitsTrial(s.left, s.trial)
          ? no('left')
          : !fitsTrial(s.right, s.trial)
            ? no('right')
            : yes,
  describe: (l, s, tested = false) =>
    'Two versions of the ' +
    l.goal.object +
    '. Left: ' +
    sampleName(s.left) +
    '. Right: ' +
    sampleName(s.right) +
    '. Chosen test: ' +
    trials[s.trial as Trial] +
    '.' +
    (tested
      ? ' Left result: ' +
        observation(s.left, s.trial) +
        '. Right result: ' +
        observation(s.right, s.trial) +
        '.'
      : ''),
  compareEndings: {
    buttonLabel: 'Compare material pairs',
    prompt: 'Keep the job. Try a different winning pair.',
    reflection: 'Which property did the old and new materials share?',
    isDifferent: (a, b) =>
      [a.left, a.right].sort().join(':') !== [b.left, b.right].sort().join(':'),
    describeEnding: (_l, s: Setup) =>
      sampleName(s.left) + ' and ' + sampleName(s.right),
  },
};
