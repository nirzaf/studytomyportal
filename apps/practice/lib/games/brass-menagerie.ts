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

export function intervalsToMetres(intervals: number): string {
  const m = intervals / 4;
  return Number.isInteger(m) ? `${m} m` : `${m.toFixed(2).replace(/0$/, '')} m`;
}

export function momentNm(weightN: number, intervals: number): number {
  return (weightN * intervals) / 4;
}

const springLevel = levelsFor('measure', 'spring');
const frameLevel = levelsFor('balance', 'frame');
const branchLevel = levelsFor('suspend', 'branch');

const misconceptions: Readonly<Record<string, string>> = {
  'l1-cw': 'Both turns pull the right side down. Reverse the spring.',
  'l2-equal':
    'The heavier head wins at equal distances. Move it in and let the beak reach out.',
  'l3-diag':
    'The diagonal reaches the ornament. Your gauge only needs to reach its line of pull.',
  'l4-heavy-out':
    'That gives the larger force a longer arm as well. Which part needs the extra reach?',
  'l5-equal-upper':
    'Equal arms would need equal weights. Twelve newtons needs more reach than sixteen.',
  'l6-last-stretch':
    'You counted the last stretch. Trace back to the original pivot.',
  'l7-patched': 'Your width fits. The patched horn is heavier and farther out.',
  'l8-equal-lower':
    'Give the lighter plate more reach. Try two spaces on the left for every three on the right.',
  'r1-drop': 'Vertical drop adds no reach.',
  'r2-right': 'The right shell needs the shorter arm.',
  'r3-both': 'The upper hook carries both orchids.',
  'bonus-ratio': 'The lighter fish needs three times the reach.',
  'gauge-wrong': 'Stop at the hanging line.',
  'spring-dir': 'Oppose the turn.',
  'spring-weak': 'Your spring is too weak.',
  'spring-strong': 'Your spring is too strong.',
  'span-short': 'The hooks are too close.',
  'span-long': 'The hooks are too far apart.',
  'tilt-left':
    'The left side descends. Shorten that arm or increase the opposite turn.',
  'tilt-right':
    'The right side descends. Shorten that arm or increase the opposite turn.',
  'lower-left':
    'On the lower bar, the left side descends. Shorten that arm or move the other weight further out.',
  'lower-right':
    'On the lower bar, the right side descends. Shorten that arm or move the other weight further out.',
  'upper-left':
    'The upper left side descends. Move the lower branch further right.',
  'upper-right':
    'The upper right side descends. Move the lower branch closer in.',
};

function evaluate(level: Level, setup: Setup): Verdict {
  if (level.mode === 'spring') {
    const gauge = Number(setup.gauge);
    const dir = String(setup.dir);
    const torque = Number(setup.torque);
    const targetGauge = Number(level.goal.gauge);
    const targetDir = String(level.goal.dir);
    const targetTorque = Number(level.goal.torque);

    if (gauge !== targetGauge) {
      if (level.id === 'brass-menagerie-l3' && gauge === 5)
        return no('l3-diag');
      if (level.id === 'brass-menagerie-l6' && gauge === 3)
        return no('l6-last-stretch');
      if (level.id === 'brass-menagerie-r1' && gauge === 4)
        return no('r1-drop');
      return no('gauge-wrong');
    }
    if (dir !== targetDir) {
      if (level.id === 'brass-menagerie-l1' && dir === 'cw') return no('l1-cw');
      return no('spring-dir');
    }
    if (torque < targetTorque) return no('spring-weak');
    if (torque > targetTorque) return no('spring-strong');
    return yes;
  }

  if (level.mode === 'frame') {
    const l = Number(setup.left);
    const r = Number(setup.right);
    const lw = Number(level.goal.lw);
    const rw = Number(level.goal.rw);
    const span = Number(level.goal.span);

    if (l + r < span) return no('span-short');
    if (l + r > span) return no('span-long');
    const lm = lw * l;
    const rm = rw * r;
    if (lm !== rm) {
      if (level.id === 'brass-menagerie-l2' && l === r) return no('l2-equal');
      if (level.id === 'brass-menagerie-l4' && r > l) return no('l4-heavy-out');
      if (level.id === 'brass-menagerie-l7' && l === 4 && r === 5)
        return no('l7-patched');
      if (level.id === 'brass-menagerie-r2' && l === 3 && r === 4)
        return no('r2-right');
      return lm > rm ? no('tilt-left') : no('tilt-right');
    }
    return yes;
  }

  // branch
  const ll = Number(setup.ll);
  const lr = Number(setup.lr);
  const ur = Number(setup.ur);
  const llw = Number(level.goal.llw);
  const lrw = Number(level.goal.lrw);
  const ulw = Number(level.goal.ulw);
  const uld = Number(level.goal.uld);

  const lowerLeft = llw * ll;
  const lowerRight = lrw * lr;
  if (lowerLeft !== lowerRight) {
    if (level.id === 'brass-menagerie-l8' && ll === lr)
      return no('l8-equal-lower');
    if (level.id === 'brass-menagerie-bonus' && ll < lr)
      return no('bonus-ratio');
    return lowerLeft > lowerRight ? no('lower-left') : no('lower-right');
  }

  const branchW = llw + lrw;
  const upperLeft = ulw * uld;
  const upperRight = branchW * ur;
  if (upperLeft !== upperRight) {
    if (level.id === 'brass-menagerie-l5' && ur === 3)
      return no('l5-equal-upper');
    if (level.id === 'brass-menagerie-r3' && ur === 5) return no('r3-both');
    return upperLeft > upperRight ? no('upper-left') : no('upper-right');
  }
  return yes;
}

function successLine(level: Level, setup: Setup): string {
  if (level.id === 'brass-menagerie-l8') {
    return Number(setup.ll) === 2
      ? 'At five lower spaces the curved ends meet as claws. A crab sidesteps with a double tap! The whole branch still weighed 20 N.'
      : 'At ten lower spaces the outer edges reveal wings. A fruit bat unfolds with a fabric rustle! The whole branch still weighed 20 N.';
  }
  if (level.id === 'brass-menagerie-bonus') {
    return Number(setup.ll) === 3
      ? 'Fish bunch neatly overhead. Two level bars carry the shoal.'
      : 'Fish spread wide overhead. Two level bars carry the shoal.';
  }
  return level.success;
}

function describe(level: Level, setup: Setup): string {
  if (level.mode === 'spring') {
    const g = Number(setup.gauge);
    const dir = setup.dir === 'cw' ? 'clockwise' : 'anticlockwise';
    return `Spring rig: ${level.goal.weight} N load, gauge ${g} spaces (${intervalsToMetres(g)}), spring ${dir} at ${setup.torque} N m.`;
  }
  if (level.mode === 'frame') {
    const l = Number(setup.left);
    const r = Number(setup.right);
    const lw = Number(level.goal.lw);
    const rw = Number(level.goal.rw);
    return `Frame rig: ${lw} N left at ${l} (${momentNm(lw, l)} N m), ${rw} N right at ${r} (${momentNm(rw, r)} N m). Total span ${l + r} of ${level.goal.span} spaces.`;
  }
  const ll = Number(setup.ll);
  const lr = Number(setup.lr);
  const ur = Number(setup.ur);
  const llw = Number(level.goal.llw);
  const lrw = Number(level.goal.lrw);
  const ulw = Number(level.goal.ulw);
  const uld = Number(level.goal.uld);
  const branchW = llw + lrw;
  return `Two-tier mobile: lower ${llw} N at ${ll} (${momentNm(llw, ll)} N m) vs ${lrw} N at ${lr} (${momentNm(lrw, lr)} N m). Upper ${ulw} N at ${uld} (${momentNm(ulw, uld)} N m) vs ${branchW} N branch at ${ur} (${momentNm(branchW, ur)} N m).`;
}

export const brassMenagerie: GameDefinition = {
  id: 'brass-menagerie',
  title: 'The Brass Menagerie',
  genre: 'Kinetic sculpture equilibrium puzzle',
  setting:
    'A sunlit museum rooftop loft filled with hanging brass animal mobiles',
  role: 'Kinetic sculptor',
  guide: {
    name: 'Tharu',
    description:
      'An apprentice brass worker surrounded by curved animal plates.',
  },
  intro: [
    'I found the wings in a box marked ‘claws’. Could the label be right?',
    'Balance the moving sculptures and find the second animal.',
  ],
  invitation: 'Enter the loft',
  mission:
    'Measure perpendicular moment arms, balance unequal weights on fixed frames and suspend two-tier mobiles.',
  testLabel: 'Release the rig',
  skills: [
    {
      id: 'measure',
      label: 'Find a moment',
      objective:
        'Use perpendicular horizontal distance in metres and an opposing turning sense.',
      mechanic:
        'Extend the square gauge to the vertical line of pull and wind the spring.',
      evidence: 'Two independent calibrations (L3 and L6).',
    },
    {
      id: 'balance',
      label: 'Place unequal weights',
      objective:
        'Match left and right moments while fitting the required total span.',
      mechanic:
        'Slide left and right hooks along notched intervals (0.25 m each).',
      evidence: 'Two independent frames (L4 and L7).',
    },
    {
      id: 'suspend',
      label: 'Combine two balances',
      objective:
        'Balance the lower bar and hang its combined weight to balance the upper bar.',
      mechanic:
        'Set lower left, lower right and upper right suspension distances.',
      evidence: 'Two independent installations (L5 and L8).',
    },
  ],
  levels: [
    springLevel(
      {
        id: 'brass-menagerie-l1',
        stage: 2,
        name: 'A tail with a curl',
        story: 'My spring is helping the tail fall. Can you make it hold?',
        task: 'An 8 N civet tail hangs 3 spaces right. Reach its string and wind the spring against it.',
        hints: [
          'Look where the tail pulls.',
          'Three spaces are three quarters of a metre (0.75 m).',
          'Choose 3, anticlockwise and 6 N m.',
        ],
        success: 'Two equal turns in opposite directions held the tail.',
        support:
          'Opposing CW and ACW arrows balance above the stationary pivot.',
      },
      {
        weight: 8,
        side: 'right',
        gauge: 3,
        drop: 0,
        dir: 'acw',
        torque: 6,
        creature: 'civet',
      },
      { gauge: 3, dir: 'cw', torque: 6 },
      { gauge: 3, dir: 'acw', torque: 6 },
    ),
    frameLevel(
      {
        id: 'brass-menagerie-l2',
        stage: 3,
        name: 'The wide beak',
        story: 'Can a small beak lift a heavy head?',
        task: 'Left hornbill head 8 N, right beak 4 N. Keep 6 spaces between them and hold level.',
        hints: [
          'Compare the weights.',
          'Split six spaces into three equal groups.',
          'Give the head 2 and the beak 4.',
        ],
        success: 'The lighter beak reached twice as far.',
        support: 'Six spaces bracketed into three pairs of 2.',
      },
      { lw: 8, rw: 4, span: 6, creature: 'hornbill' },
      { left: 3, right: 3 },
      { left: 2, right: 4 },
    ),
    springLevel(
      {
        id: 'brass-menagerie-l3',
        stage: 4,
        name: 'A dangling ear',
        story: 'I measured along the seam. My elephant keeps nodding.',
        task: 'A 12 N elephant ear hangs 4 spaces left and 3 down (5-space diagonal). Find the perpendicular distance and opposing spring.',
        hints: [
          'Extend the string upwards.',
          'Four spaces span one metre.',
          'Set 4, clockwise and 12 N m.',
        ],
        success: 'The string runs down. Its perpendicular runs across.',
        support:
          'Slide the ear vertically along its line of pull; the 4-space gauge stays fixed.',
      },
      {
        weight: 12,
        side: 'left',
        gauge: 4,
        drop: 3,
        dir: 'cw',
        torque: 12,
        creature: 'elephant',
      },
      { gauge: 5, dir: 'cw', torque: 15 },
      { gauge: 4, dir: 'cw', torque: 12 },
    ),
    frameLevel(
      {
        id: 'brass-menagerie-l4',
        stage: 4,
        name: 'The diving duck',
        story:
          'The bill is three times as heavy. We want a duck that stays level.',
        task: 'Fit a 4 N tail left and a 12 N bill right across 8 spaces.',
        hints: [
          'Keep eight spaces.',
          'Give the tail three times the bill’s distance.',
          'Use 6 left and 2 right.',
        ],
        success: 'The longer arm belongs to the lighter tail.',
        support: 'Four equal 2-space sections across the 8-space span.',
      },
      { lw: 4, rw: 12, span: 8, creature: 'duck' },
      { left: 2, right: 6 },
      { left: 6, right: 2 },
    ),
    branchLevel(
      {
        id: 'brass-menagerie-l5',
        stage: 5,
        name: 'Two beetles on a leaf',
        story: 'The beetles balance. Why does their branch still pull down?',
        task: 'Lower beetles: 8 N left, 4 N right. Upper leaf: 16 N at 3 spaces left. Balance both bars.',
        hints: [
          'Keep the right beetle twice as far out.',
          'The leaf makes 12 N m.',
          'Try 2, 4 and 4.',
        ],
        success: 'Level beetles still weigh twelve newtons together.',
        support:
          'Both beetle arrows fold into one 12 N arrow at the upper hook.',
      },
      { llw: 8, lrw: 4, ulw: 16, uld: 3, creature: 'beetles' },
      { ll: 2, lr: 4, ur: 3 },
      { ll: 1, lr: 2, ur: 4 },
    ),
    springLevel(
      {
        id: 'brass-menagerie-l6',
        stage: 5,
        name: 'The crooked neck',
        story: 'The neck has a bend. The pivot hasn’t moved.',
        task: 'The neck steps 2 right, 2 up and 3 right to a 20 N head. Reach its line of force and stop its turn.',
        hints: [
          'Drop a vertical line from the tip.',
          'Add 2 and 3 spaces.',
          'Set 5, anticlockwise and 25 N m.',
        ],
        success:
          'Both sideways stretches count. The rise adds no horizontal reach.',
        support:
          'Project both horizontal stretches (2 + 3 = 5) onto one ruler.',
      },
      {
        weight: 20,
        side: 'right',
        gauge: 5,
        drop: -2,
        bent: 1,
        dir: 'acw',
        torque: 25,
        creature: 'heron',
      },
      { gauge: 3, dir: 'acw', torque: 15 },
      { gauge: 5, dir: 'acw', torque: 25 },
    ),
    frameLevel(
      {
        id: 'brass-menagerie-l7',
        stage: 6,
        name: 'Nine spaces for two horns',
        story: 'One horn carries a repair patch. Can you see which one?',
        task: 'Fit 16 N left and 20 N right across 9 spaces without tipping.',
        hints: [
          'Move the heavier horn inward.',
          'Divide nine into 5 and 4.',
          'Put 5 left and 4 right.',
        ],
        success: 'Sixteen times five quarters matches twenty times one.',
        support: 'Force-by-distance rectangles match at 20 N m each.',
      },
      { lw: 16, rw: 20, span: 9, creature: 'buffalo' },
      { left: 4, right: 5 },
      { left: 5, right: 4 },
    ),
    branchLevel(
      {
        id: 'brass-menagerie-l8',
        stage: 7,
        name: 'The box marked claws',
        story:
          'The engravings meet at two different widths. Let’s see which animal you find.',
        task: 'Lower plates: 12 N left, 8 N right. Upper counterweight: 16 N at 5 spaces left. Make both bars level.',
        hints: [
          'Make equal lower moments first.',
          'The branch weighs 20 N.',
          'Try 2, 3 and 4 (or 4, 6 and 4).',
        ],
        success:
          'At five lower spaces the curved ends meet as claws. A crab sidesteps with a double tap! The whole branch still weighed 20 N.',
        support:
          'Lower moments match at 6 or 12 N m; the upper hook always balances 20 N m at 4 spaces.',
      },
      { llw: 12, lrw: 8, ulw: 16, uld: 5, branching: 1, creature: 'crab-bat' },
      { ll: 3, lr: 3, ur: 5 },
      { ll: 2, lr: 3, ur: 4 },
    ),
  ],
  reviews: [
    springLevel(
      {
        id: 'brass-menagerie-r1',
        stage: 4,
        name: 'Hanging mouse',
        story: 'Look beyond the tassel.',
        task: 'A 16 N mouse hangs 2 spaces left and 4 down. Set the gauge and spring.',
        hints: [
          'Find the string.',
          'Use half a metre (0.5 m).',
          'Set 2, clockwise and 8 N m.',
        ],
        success: 'The mouse hangs still.',
        support:
          'Ignore the vertical drop; the perpendicular width is 2 spaces.',
      },
      {
        weight: 16,
        side: 'left',
        gauge: 2,
        drop: 4,
        dir: 'cw',
        torque: 8,
        creature: 'mouse',
      },
      { gauge: 4, dir: 'cw', torque: 16 },
      { gauge: 2, dir: 'cw', torque: 8 },
    ),
    frameLevel(
      {
        id: 'brass-menagerie-r2',
        stage: 4,
        name: 'Twin turtles',
        story: 'Fit both shells.',
        task: 'Hang 12 N left and 16 N right across 7 spaces.',
        hints: ['Compare the forces.', 'Aim for 12 N m each.', 'Use 4 and 3.'],
        success: 'The shells line up.',
        support: 'Equal moment rectangles at 12 N m each.',
      },
      { lw: 12, rw: 16, span: 7, creature: 'turtles' },
      { left: 3, right: 4 },
      { left: 4, right: 3 },
    ),
    branchLevel(
      {
        id: 'brass-menagerie-r3',
        stage: 4,
        name: 'Two orchids',
        story: 'An orchid for each beetle.',
        task: 'Hang 8 N left and 12 N right below a bar carrying 12 N five spaces left. Balance both tiers.',
        hints: [
          'Put the lighter flower farther out.',
          'Balance 15 N m above.',
          'Try 3, 2 and 3.',
        ],
        success: 'Both flowers face up.',
        support: 'The combined weight of the orchids is 20 N.',
      },
      { llw: 8, lrw: 12, ulw: 12, uld: 5, creature: 'orchids' },
      { ll: 2, lr: 3, ur: 5 },
      { ll: 3, lr: 2, ur: 3 },
    ),
  ],
  bonus: branchLevel(
    {
      id: 'brass-menagerie-bonus',
      stage: 8,
      name: 'The swimming ceiling',
      story: 'Let’s hang a shoal overhead.',
      task: 'Use 4 N left and 12 N right below. Above, balance 20 N four spaces left.',
      hints: [
        'Start below.',
        'Hang 16 N above.',
        'Try 6, 2 and 5 (or 3, 1 and 5).',
      ],
      success: 'Fish bunch neatly overhead. Two level bars carry the shoal.',
      support:
        'Three equal arm sections separate the lighter and heavier fish.',
    },
    { llw: 4, lrw: 12, ulw: 20, uld: 4, branching: 1, creature: 'shoal' },
    { ll: 1, lr: 3, ur: 4 },
    { ll: 3, lr: 1, ur: 5 },
  ),
  misconceptions,
  badges: {
    finish: 'Gallery Keeper',
    bounceBack: 'Steady Hands',
    secure: 'Mobile Maker',
  },
  collectible: 'brass mobile',
  recap: [
    'Measure a moment arm perpendicularly from the pivot to the vertical line of pull.',
    'Balance unequal forces by matching their clockwise and anticlockwise moments.',
    'A balanced lower branch still loads the upper bar with its combined weight.',
  ],
  sceneNotes:
    'Warm brass kinetic sculpture loft with face-on square grid (0.25 m intervals), springs, perpendicular gauges, hanging animals, and crab or bat reveal.',
  controls: (level): readonly Control[] => {
    if (level.mode === 'spring') {
      return [
        range('gauge', 'Gauge width (spaces of 0.25 m)', 1, 6, 1, ''),
        choice('dir', 'Spring direction', {
          cw: 'Clockwise (CW)',
          acw: 'Anticlockwise (ACW)',
        }),
        range('torque', 'Spring strength (N m)', 1, 36, 1, ' N m'),
      ];
    }
    if (level.mode === 'frame') {
      return [
        range('left', 'Left hook distance (spaces)', 1, 6, 1, ''),
        range('right', 'Right hook distance (spaces)', 1, 6, 1, ''),
      ];
    }
    return [
      range('ll', 'Lower left distance (spaces)', 1, 6, 1, ''),
      range('lr', 'Lower right distance (spaces)', 1, 6, 1, ''),
      range('ur', 'Upper hook distance (spaces)', 1, 6, 1, ''),
    ];
  },
  evaluate,
  describe,
  successLine,
  compareEndings: {
    buttonLabel: 'Find the other animal',
    prompt:
      'With the top hook locked at 4 spaces, double or halve both lower distances to form the other animal.',
    reflection:
      'When both lower arms double, why can the upper hook stay in the same place?',
    lockedKeys: ['ur'],
    isDifferent: (first, second) => first.ll !== second.ll,
    describeEnding: (_level, setup) =>
      Number(setup.ll) === 2
        ? 'Crab (2, 3, 4): lower span 5 spaces, moments 6 N m each. Total branch weight 20 N at upper hook 4.'
        : 'Fruit bat (4, 6, 4): lower span 10 spaces, moments 12 N m each. Total branch weight 20 N at upper hook 4.',
  },
};
