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

export type Genotype = 'SS' | 'Ss' | 'ss';

export function gametes(g: Genotype): [string, string] {
  if (g === 'SS') return ['S', 'S'];
  if (g === 'ss') return ['s', 's'];
  return ['S', 's'];
}

export function combine(a: string, b: string): Genotype {
  if (a === 'S' && b === 'S') return 'SS';
  if (a === 's' && b === 's') return 'ss';
  return 'Ss';
}

export function crossGrid(
  rowLabels: readonly [string, string],
  colLabels: readonly [string, string],
): [Genotype, Genotype, Genotype, Genotype] {
  return [
    combine(rowLabels[0], colLabels[0]),
    combine(rowLabels[0], colLabels[1]),
    combine(rowLabels[1], colLabels[0]),
    combine(rowLabels[1], colLabels[1]),
  ];
}

export function countTraits(cells: readonly Genotype[]): {
  striped: number;
  mixed: number;
  plain: number;
} {
  let striped = 0;
  let mixed = 0;
  let plain = 0;
  for (const c of cells) {
    if (c === 'ss') plain += 1;
    else striped += 1;
    if (c === 'Ss') mixed += 1;
  }
  return { striped, mixed, plain };
}

function isStriped(g: Genotype): boolean {
  return g !== 'ss';
}

const traceLevel = levelsFor('trace', 'crossings');
const forecastLevel = levelsFor('forecast', 'bands');
const deduceLevel = levelsFor('deduce', 'histories');

const pairChoice = (key: string, label: string): Control =>
  choice(key, label, { SS: 'SS', Ss: 'Ss', ss: 'ss' });

const misconceptions: Readonly<Record<string, string>> = {
  'l1-ss-same':
    'Both capital letters came from the same parent. Follow a column from the other one.',
  'l2-two-striped': 'Look at SS. Does it have the dominant allele?',
  'l3-tally': 'Your totals work. Follow the upper row all the way across.',
  'l4-all-mixed':
    'The right parent sometimes sends a capital S. Look at what joins it.',
  'l5-parent-ss':
    'This parent always supplies a capital S. The plain hatchling needs small s from both.',
  'l6-top-ss':
    'The top ripple now carries a small s. Trace it before using a familiar pattern.',
  'l7-past-sample':
    'Those three shells are past observations. Build the four possible pairings for the next one.',
  'l8-both-plain': 'Neither parent can supply the capital S in Ralu’s stripe.',
  'r1-col': 'The first column has no capital letter.',
  'r2-homo':
    'The parents have matching copies within themselves. Their hatchling receives one from each.',
  'r3-plain-possible': 'Two mixed parents leave a plain possibility.',
  'bonus-no-s': 'Both parents must be able to supply small s.',
  'cross-tally': 'The counts match. Trace the marked chamber.',
  'cross-read': 'Read one letter from each rim.',
  'band-striped': 'Check the striped band. Count each of the four paths once.',
  'band-mixed': 'Check the mixed-pair band. Count each of the four paths once.',
  'hist-parent': 'This parent’s markings disagree with the record.',
  'hist-possible': 'The observed hatchling needs at least one possible path.',
  'hist-forecast': 'Test the forecast against all four paths.',
};

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.mode === 'crossings') {
    const r0 = String(setup.r0 ?? level.goal.r0);
    const r1 = String(setup.r1 ?? level.goal.r1);
    const c0 = String(setup.c0 ?? level.goal.c0);
    const c1 = String(setup.c1 ?? level.goal.c1);
    const expected = crossGrid(
      [String(level.goal.r0), String(level.goal.r1)],
      [String(level.goal.c0), String(level.goal.c1)],
    );
    const actual: Genotype[] = [
      setup.tl as Genotype,
      setup.tr as Genotype,
      setup.bl as Genotype,
      setup.br as Genotype,
    ];
    void r0;
    void r1;
    void c0;
    void c1;
    if (actual.every((v, i) => v === expected[i])) return yes;

    if (level.id === 'echo-shells-l1' && actual[0] === 'SS')
      return no('l1-ss-same');
    if (level.id === 'echo-shells-l6' && actual[0] === 'SS')
      return no('l6-top-ss');
    if (
      level.id === 'echo-shells-r1' &&
      (actual[0] !== 'ss' || actual[2] !== 'ss')
    )
      return no('r1-col');

    const expCounts = JSON.stringify(expected.slice().sort());
    const actCounts = JSON.stringify(actual.slice().sort());
    if (expCounts === actCounts) {
      if (level.id === 'echo-shells-l3') return no('l3-tally');
      return no('cross-tally');
    }
    return no('cross-read');
  }

  if (level.mode === 'bands') {
    const left = level.goal.left as Genotype;
    const right = level.goal.right as Genotype;
    const grid = crossGrid(gametes(left), gametes(right));
    const counts = countTraits(grid);
    const s = Number(setup.striped);
    const m = Number(setup.mixed);

    if (s !== counts.striped) {
      if (level.id === 'echo-shells-l2' && s === 2) return no('l2-two-striped');
      if (level.id === 'echo-shells-l7' && (s === 3 || s === 4))
        return no('l7-past-sample');
      return no('band-striped');
    }
    if (m !== counts.mixed) {
      if (level.id === 'echo-shells-l4' && m === 4) return no('l4-all-mixed');
      if (level.id === 'echo-shells-r2' && m === 0) return no('r2-homo');
      return no('band-mixed');
    }
    return yes;
  }

  // histories
  const left = setup.left as Genotype;
  const right = setup.right as Genotype;
  const forecast = Number(setup.forecast);
  const leftWant = String(level.goal.leftTrait);
  const rightWant = String(level.goal.rightTrait);

  if (leftWant === 'plain' && isStriped(left)) return no('hist-parent');
  if (leftWant === 'striped' && !isStriped(left)) return no('hist-parent');
  if (rightWant === 'plain' && isStriped(right)) return no('hist-parent');
  if (rightWant === 'striped' && !isStriped(right)) return no('hist-parent');

  const grid = crossGrid(gametes(left), gametes(right));
  const counts = countTraits(grid);

  if (level.id === 'echo-shells-l5') {
    if (left === 'SS' || right === 'SS') return no('l5-parent-ss');
  }
  if (level.id === 'echo-shells-l8') {
    if (left === 'ss' && right === 'ss') return no('l8-both-plain');
  }
  if (level.id === 'echo-shells-r3') {
    if (counts.plain > 0) return no('r3-plain-possible');
    if (counts.mixed !== 2) return no('hist-possible');
  }
  if (level.id === 'echo-shells-bonus') {
    if (counts.plain === 0) return no('bonus-no-s');
  }

  const obs = String(level.goal.observed ?? '');
  if (obs === 'plain' && counts.plain === 0) return no('hist-possible');
  if (obs === 'striped' && counts.striped === 0) return no('hist-possible');

  if (forecast !== counts.striped) return no('hist-forecast');
  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'echo-shells-l8') {
    return setup.right === 'SS'
      ? 'Four striped chambers form a continuous spiral. In this family every possibility is striped (4/4).'
      : 'Alternating striped and plain chambers form stepping stones. In this family half the possibilities are striped (2/4).';
  }
  if (level.id === 'echo-shells-bonus') {
    return setup.right === 'ss'
      ? 'One plain shell fits two different histories. With Ss × ss, two of four tracks are striped.'
      : 'One plain shell fits two different histories. With Ss × Ss, three of four tracks are striped.';
  }
  return level.success;
}

function sayPair(g: string): string {
  return g
    .split('')
    .map((ch) => (ch === 'S' ? 'capital S' : 'small s'))
    .join(' ');
}

function describe(level: Level, setup: Setup): string {
  if (level.mode === 'crossings') {
    return `Echo shell grid (rows ${String(level.goal.r0)}, ${String(level.goal.r1)}; columns ${String(level.goal.c0)}, ${String(level.goal.c1)}): top-left ${sayPair(String(setup.tl))}, top-right ${sayPair(String(setup.tr))}, bottom-left ${sayPair(String(setup.bl))}, bottom-right ${sayPair(String(setup.br))}.`;
  }
  if (level.mode === 'bands') {
    return `Probability bands for ${sayPair(String(level.goal.left))} × ${sayPair(String(level.goal.right))}: ${setup.striped}/4 striped, ${setup.mixed}/4 mixed pairs (Ss).`;
  }
  return `Family history: left parent ${sayPair(String(setup.left))}, right parent ${sayPair(String(setup.right))}, forecast ${setup.forecast}/4 striped.`;
}

export const echoShells: GameDefinition = {
  id: 'echo-shells',
  title: 'The Echo Shells',
  genre: 'Tide-pool inheritance puzzle',
  setting:
    'A spiral tide-pool shell that unrolls into a four-chamber Punnett grid',
  role: 'Tide-pool detective',
  guide: {
    name: 'Ralu',
    description:
      'A curious shore snail with a single narrow stripe along its shell.',
  },
  intro: [
    'That smooth shell on the left belonged to my plain parent. How did I get this stripe?',
    'Learn to read four possibilities. Then decide what the shoreline can really tell us.',
  ],
  invitation: 'Follow the tide',
  mission:
    'Complete monohybrid crosses, separate genotype from phenotype probabilities and deduce plausible family histories.',
  testLabel: 'Open the shell',
  skills: [
    {
      id: 'trace',
      label: 'Complete a cross',
      objective:
        'Pair one allele from each parent into all four grid positions.',
      mechanic:
        'Set SS, Ss or ss in each of the four chambers in reading order.',
      evidence: 'Two independent reconstructions (L3 and L6).',
    },
    {
      id: 'forecast',
      label: 'Separate genotype and phenotype',
      objective:
        'Distinguish striped probability (SS and Ss) from heterozygous probability (Ss).',
      mechanic:
        'Slide the outer striped band and inner mixed-pair band independently (0–4 quarters).',
      evidence: 'Two independent forecasts (L4 and L7).',
    },
    {
      id: 'deduce',
      label: 'Test family histories',
      objective:
        'Reconstruct parent genotypes compatible with observed offspring and forecast shares.',
      mechanic: 'Choose left and right parent records and the striped share.',
      evidence: 'Two independent explanations (L5 and L8).',
    },
  ],
  levels: [
    traceLevel(
      {
        id: 'echo-shells-l1',
        stage: 2,
        name: 'The first ripple',
        story: 'Why does one half of my shell have only big letters?',
        task: 'Left rim S, S and right rim s, s. Follow one ripple from each parent into every chamber.',
        hints: [
          'Use a row and a column.',
          'Every column carries small s.',
          'Fit Ss in all four chambers.',
        ],
        success: 'Each crossing received one capital S and one small s.',
        support:
          'Trace the row S and column s into the top-left chamber together.',
      },
      { r0: 'S', r1: 'S', c0: 's', c1: 's' },
      { tl: 'SS', tr: 'SS', bl: 'ss', br: 'ss' },
      { tl: 'Ss', tr: 'Ss', bl: 'Ss', br: 'Ss' },
    ),
    forecastLevel(
      {
        id: 'echo-shells-l2',
        stage: 3,
        name: 'The double band',
        story: 'I see two mixed pairs. Are there only two striped shells?',
        task: 'Both parents are Ss (SS, Ss, Ss, ss). Set the striped band (outer) and mixed-pair band (inner).',
        hints: [
          'Start with the plain chamber.',
          'Only ss is plain.',
          'Set 3 striped quarters and 2 mixed quarters.',
        ],
        success: 'The double capital pair shows a stripe too.',
        support: 'Stripe symbols sit above SS, Ss and Ss.',
      },
      { left: 'Ss', right: 'Ss', hideLetters: 0 },
      { striped: 2, mixed: 2 },
      { striped: 3, mixed: 2 },
    ),
    traceLevel(
      {
        id: 'echo-shells-l3',
        stage: 4,
        name: 'The broken ledge',
        story: 'I counted two of each and the seam still won’t close.',
        task: 'Rows S, s and columns s, s. Repair the four crossings in their actual positions.',
        hints: [
          'Compare the column labels.',
          'Matching columns must make matching pairs in each row.',
          'Use Ss twice above and ss twice below.',
        ],
        success:
          'Both upper paths carry capital S. Both lower paths carry small s.',
        support:
          'Stretch the row labels S and s all the way across both columns.',
      },
      { r0: 'S', r1: 's', c0: 's', c1: 's' },
      { tl: 'Ss', tr: 'ss', bl: 'Ss', br: 'ss' },
      { tl: 'Ss', tr: 'Ss', bl: 'ss', br: 'ss' },
    ),
    forecastLevel(
      {
        id: 'echo-shells-l4',
        stage: 4,
        name: 'The identical beach',
        story: 'If every shell has a stripe, can you tell the pairs apart?',
        task: 'Left parent SS and right parent Ss. Forecast the striped and mixed shares.',
        hints: [
          'Every row supplies S.',
          'Only one column supplies s.',
          'Set 4 outside and 2 inside.',
        ],
        success: 'Certain stripes can hide different genotypes.',
        support: 'Lift the cover on the first column to compare SS with Ss.',
      },
      { left: 'SS', right: 'Ss', hideLetters: 1 },
      { striped: 4, mixed: 4 },
      { striped: 4, mixed: 2 },
    ),
    deduceLevel(
      {
        id: 'echo-shells-l5',
        stage: 5,
        name: 'Two stripes and a surprise',
        story:
          'There’s a plain shell in the family. Where could both small letters have come from?',
        task: 'Both observed parents are striped. A plain hatchling was seen. Restore both parents and forecast stripes.',
        hints: [
          'Plain means ss.',
          'Each parent needs a stripe and a small s.',
          'Set both to Ss and the band to 3.',
        ],
        success: 'Each striped parent could pass on small s.',
        support: 'Trace both small s letters backwards from the plain shell.',
      },
      { leftTrait: 'striped', rightTrait: 'striped', observed: 'plain' },
      { left: 'SS', right: 'Ss', forecast: 4 },
      { left: 'Ss', right: 'Ss', forecast: 3 },
    ),
    traceLevel(
      {
        id: 'echo-shells-l6',
        stage: 5,
        name: 'The returning tide',
        story: 'The tide turned one rim around. Did it change the odds?',
        task: 'Rows s, S (reversed) and columns S, s. Rebuild every chamber from the new paths.',
        hints: [
          'Read the left rim afresh.',
          'The plain chamber is in the top row.',
          'Fit Ss, ss, SS and Ss.',
        ],
        success:
          'The positions changed. Three of the four possibilities still have stripes.',
        support:
          'Follow the lower row S into column 1 (S) to get SS at bottom left.',
      },
      { r0: 's', r1: 'S', c0: 'S', c1: 's' },
      { tl: 'SS', tr: 'Ss', bl: 'Ss', br: 'ss' },
      { tl: 'Ss', tr: 'ss', bl: 'SS', br: 'Ss' },
    ),
    forecastLevel(
      {
        id: 'echo-shells-l7',
        stage: 6,
        name: 'Three shells on the sand',
        story: 'All three had stripes. Is the next one certain to match?',
        task: 'Parents are ss and Ss. Forecast one further hatchling despite 3 earlier striped shells.',
        hints: [
          'One parent only supplies small s.',
          'Half the crossings get a capital S.',
          'Use 2 quarters on both bands.',
        ],
        success:
          'Each new hatchling still has a half chance of a stripe in this model.',
        support:
          'Keep the 3 past observations separate from the 4 future possibilities.',
      },
      { left: 'ss', right: 'Ss', observedCount: 3, hideLetters: 0 },
      { striped: 3, mixed: 3 },
      { striped: 2, mixed: 2 },
    ),
    deduceLevel(
      {
        id: 'echo-shells-l8',
        stage: 7,
        name: 'Ralu’s missing half',
        story: 'What can you work out about the other shell from mine?',
        task: 'The left parent was plain and Ralu is striped. Build a possible family and forecast stripes.',
        hints: [
          'Fix the plain parent first.',
          'The other parent needs at least one capital S.',
          'Try ss, Ss and 2 striped quarters (or ss, SS and 4).',
        ],
        success:
          'Four striped chambers form a continuous spiral. In this family every possibility is striped (4/4).',
        support:
          'Ralu must be Ss: small s from the plain parent, capital S from the unknown parent.',
      },
      {
        leftTrait: 'plain',
        rightTrait: 'any',
        observed: 'striped',
        branching: 1,
      },
      { left: 'ss', right: 'ss', forecast: 0 },
      { left: 'ss', right: 'SS', forecast: 4 },
    ),
  ],
  reviews: [
    traceLevel(
      {
        id: 'echo-shells-r1',
        stage: 4,
        name: 'Turning pool',
        story: 'This time check the columns.',
        task: 'Rows s, s. Columns s, S. Restore every chamber.',
        hints: [
          'Trace downwards.',
          'Both rows match.',
          'Use ss then Ss on each row.',
        ],
        success: 'The plain shells line up.',
        support: 'Highlight the first column: both labels are small s.',
      },
      { r0: 's', r1: 's', c0: 's', c1: 'S' },
      { tl: 'Ss', tr: 'ss', bl: 'Ss', br: 'ss' },
      { tl: 'ss', tr: 'Ss', bl: 'ss', br: 'Ss' },
    ),
    forecastLevel(
      {
        id: 'echo-shells-r2',
        stage: 4,
        name: 'Long strand',
        story: 'Each parent can send only one letter type.',
        task: 'Use SS and ss to forecast stripes and mixed pairs.',
        hints: [
          'Trace one pair.',
          'Every crossing is Ss.',
          'Set both bands to 4.',
        ],
        success: 'Every possibility is striped and mixed.',
        support: 'Every crossing combines one S with one s.',
      },
      { left: 'SS', right: 'ss', hideLetters: 0 },
      { striped: 4, mixed: 0 },
      { striped: 4, mixed: 4 },
    ),
    deduceLevel(
      {
        id: 'echo-shells-r3',
        stage: 4,
        name: 'The old forecast',
        story: 'This is a model forecast.',
        task: 'Both parents were striped. Plain was impossible and half the pairs were mixed. Restore records and striped share.',
        hints: [
          'Exclude ss offspring.',
          'One parent always sends S.',
          'Try SS, Ss and 4.',
        ],
        success: 'Either parent could hold the mixed pair.',
        support:
          'Compare 0 plain chambers (SS × Ss) with 1 plain chamber (Ss × Ss).',
      },
      { leftTrait: 'striped', rightTrait: 'striped', observed: 'none-plain' },
      { left: 'Ss', right: 'Ss', forecast: 3 },
      { left: 'SS', right: 'Ss', forecast: 4 },
    ),
  ],
  bonus: deduceLevel(
    {
      id: 'echo-shells-bonus',
      stage: 8,
      name: 'Footprints at dawn',
      story: 'One more trail before the tide comes in.',
      task: 'The left parent is striped. A plain hatchling was seen. Rebuild the parents and forecast stripes.',
      hints: [
        'Trace ss backwards.',
        'The striped left parent must be mixed.',
        'Try Ss, ss and 2 (or Ss, Ss and 3).',
      ],
      success:
        'One plain shell fits two different histories. With Ss × ss, two of four tracks are striped.',
      support: 'Trace both recessive s letters back to each parent.',
    },
    {
      leftTrait: 'striped',
      rightTrait: 'any',
      observed: 'plain',
      branching: 1,
    },
    { left: 'SS', right: 'ss', forecast: 4 },
    { left: 'Ss', right: 'ss', forecast: 2 },
  ),
  misconceptions,
  badges: {
    finish: 'Shell Reader',
    bounceBack: 'Second Look',
    secure: 'Tide Detective',
  },
  collectible: 'shoreline shell',
  recap: [
    'Take one allele from each parent for every chamber in the Punnett square.',
    'Count all four paths once: SS and Ss are striped, only ss is plain.',
    'A single observed shell can fit more than one family history.',
  ],
  sceneNotes:
    'Tide-pool sandstone shell that unrolls to a high-contrast 2×2 Punnett grid, paired outer/inner probability bands, and monochrome-safe stripe patterns.',
  controls: (level): readonly Control[] => {
    if (level.mode === 'crossings') {
      return [
        pairChoice('tl', 'Top-left chamber'),
        pairChoice('tr', 'Top-right chamber'),
        pairChoice('bl', 'Bottom-left chamber'),
        pairChoice('br', 'Bottom-right chamber'),
      ];
    }
    if (level.mode === 'bands') {
      return [
        range('striped', 'Striped band (quarters of 4)', 0, 4, 1, ''),
        range('mixed', 'Mixed-pair Ss band (quarters of 4)', 0, 4, 1, ''),
      ];
    }
    return [
      pairChoice('left', 'Left parent record'),
      pairChoice('right', 'Right parent record'),
      range('forecast', 'Striped forecast (quarters of 4)', 0, 4, 1, ''),
    ];
  },
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Find another family',
    prompt:
      'Keep the plain left parent locked at ss. Find another valid right parent and forecast that still explains Ralu’s stripe.',
    reflection:
      'What does Ralu’s stripe tell you about the missing parent? Which allele remains unknown?',
    lockedKeys: ['left'],
    isDifferent: (first, second) => first.right !== second.right,
    describeEnding: (_level, setup) =>
      setup.right === 'SS'
        ? 'ss × SS → 4/4 striped (all Ss). Continuous spiral of striped shells.'
        : 'ss × Ss → 2/4 striped (half Ss, half ss). Alternating stepping-stone shells.',
  },
};
