import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
  type Setup,
} from './types';

const partition = levelsFor('partition-hundreds', 'partition');
const compare = levelsFor('compare-hundreds', 'compare');
const order = levelsFor('compare-hundreds', 'order');
const jump = levelsFor('jump-round', 'jump');
const designSplit = levelsFor('partition-hundreds', 'design-split');

/** Total shown by a hundreds / tens / ones build, whatever the split. */
export function builtTotal(s: Setup) {
  return (
    Number(s.hundreds ?? 0) * 100 +
    Number(s.tens ?? 0) * 10 +
    Number(s.ones ?? 0)
  );
}

/** True for the usual split of 635, false for a swapped split of it. */
export function isUsualSplit(s: Setup) {
  return (
    Number(s.hundreds) === 6 && Number(s.tens) === 3 && Number(s.ones) === 5
  );
}

const digitsOf = (n: number) => ({
  hundreds: Math.floor(n / 100),
  tens: Math.floor(n / 10) % 10,
  ones: n % 10,
});

/** The drawn star line: long enough for every star and every flag. */
export function starLine(goal: Setup) {
  const lo = Math.min(Number(goal.lo), Number(goal.flo));
  const hi = Math.max(Number(goal.hi), Number(goal.fhi));
  return { lo, hi, step: hi - lo > 100 ? 50 : 10 };
}

export const hundredsObservatory: GameDefinition = {
  id: 'hundreds-observatory',
  title: 'The Hundreds Observatory',
  genre: 'Observatory number puzzle',
  setting:
    'A hilltop observatory with star charts, hundred-flats and a telescope.',
  role: 'Star-chart keeper',
  guide: {
    name: 'Aster',
    description: 'a small owl astronomer with a star-chart scarf',
  },
  intro: [
    'Hello! I am Aster the owl. I keep the star charts at the Hundreds Observatory.',
    'Our charts count stars in hundreds, tens and ones, all the way to 1000.',
    'Help me build numbers, compare clusters and plant flags on the star line.',
  ],
  mission: 'Finish every star chart before the great dome opens.',
  invitation: 'Open the star charts',
  testLabel: 'Check the chart',
  skills: [
    {
      id: 'partition-hundreds',
      label: 'Split numbers into hundreds, tens and ones',
      objective:
        'Partition three-digit numbers into hundreds, tens and ones, including other ways to split the same number.',
      mechanic: 'Set hundred-flats, ten-rods and one-cubes to build a target.',
      evidence:
        'Builds the target with the asked-for split, or a valid swapped split.',
    },
    {
      id: 'compare-hundreds',
      label: 'Compare and order three-digit numbers',
      objective:
        'Compare and order three-digit numbers by looking at the hundreds first, then the tens, then the ones.',
      mechanic:
        'Choose the bigger cluster, or order three clusters, then build a number.',
      evidence:
        'Picks or orders correctly and builds the digits of the chosen number.',
    },
    {
      id: 'jump-round',
      label: 'Jump in tens and hundreds and round',
      objective:
        'Find 10 or 100 more or less than a three-digit number and round to the nearest ten or hundred.',
      mechanic:
        'Slide a star along the number line and plant a nearest-ten or nearest-hundred flag.',
      evidence:
        'Places the star after the jump and flags its nearest ten or hundred.',
    },
  ],
  levels: [
    partition(
      {
        id: 'hundreds-observatory-l1',
        stage: 2,
        name: 'First star chart',
        story:
          'I am Aster. This chart shows 342 stars. Flats hold 100, rods hold 10 and cubes hold 1.',
        task: 'Build 342. Use 3 hundred-flats, 4 ten-rods and 2 one-cubes.',
        hints: [
          'The first digit of 342 tells you the hundreds.',
          '342 is 300 and 40 and 2.',
          'Set 3 flats, 4 rods and 2 cubes.',
        ],
        success: 'Lovely! 342 is 3 hundreds, 4 tens and 2 ones.',
        support:
          'Say it in parts: three hundred, forty, two. Each part matches one digit.',
      },
      { target: 342, hundreds: 3, tens: 4, ones: 2 },
      { hundreds: 0, tens: 0, ones: 0 },
      { hundreds: 3, tens: 4, ones: 2 },
    ),
    compare(
      {
        id: 'hundreds-observatory-l2',
        stage: 3,
        name: 'Two bright clusters',
        story:
          'One cluster has 458 stars. The other has 485. The hundreds are the same!',
        task: 'Choose the cluster with more stars. Then build that number.',
        hints: [
          'Both numbers have 4 hundreds, so look at the tens next.',
          '458 has 5 tens. 485 has 8 tens.',
          '485 is bigger. Build 4 hundreds, 8 tens and 5 ones.',
        ],
        success: 'Yes! The hundreds tied, so the tens decided. 485 is bigger.',
        support: 'Cover the ones digit. Compare 45 tens with 48 tens.',
      },
      { left: 458, right: 485, bigger: 'right', hundreds: 4, tens: 8, ones: 5 },
      { bigger: 'left', hundreds: 0, tens: 0, ones: 0 },
      { bigger: 'right', hundreds: 4, tens: 8, ones: 5 },
    ),
    jump(
      {
        id: 'hundreds-observatory-l3',
        stage: 4,
        name: 'Ten steps east',
        story: 'A star sits at 638. Tonight it drifts exactly 10 steps east.',
        task: 'Slide the star to 10 more than 638. Then plant its nearest-ten flag.',
        hints: [
          '10 more means one more ten. The hundreds and ones stay the same.',
          '638 plus 10 is 648. Is 648 closer to 640 or 650?',
          'Star at 648, flag at 650.',
        ],
        success:
          '648, and its nearest ten is 650. Only the tens digit changed.',
        support: 'Jump one whole ten-step on the line, not ten tiny one-steps.',
      },
      {
        from: 638,
        target: 648,
        nearest: 650,
        trap: 639,
        lo: 610,
        hi: 680,
        flo: 600,
        fhi: 700,
        fstep: 10,
      },
      { position: 638, flag: 640 },
      { position: 648, flag: 650 },
    ),
    partition(
      {
        id: 'hundreds-observatory-l4',
        stage: 4,
        name: 'A swapped ten',
        story:
          'Oh dear, only 6 ten-rods are left in the tray! We still need 472 stars in all.',
        task: 'Build 472 using 4 hundred-flats and only 6 ten-rods. Use one-cubes for the rest.',
        hints: [
          '4 hundreds and 6 tens make 460. How many more make 472?',
          'Count on from 460 to 472. That is 12 ones.',
          'Set 4 flats, 6 rods and 12 cubes.',
        ],
        success:
          'Clever! 472 can be 4 hundreds, 6 tens and 12 ones. Same total, new split.',
        support:
          'One ten-rod can be swapped for 10 one-cubes. The total does not change.',
      },
      { target: 472, hundreds: 4, tens: 6, ones: 12 },
      { hundreds: 4, tens: 7, ones: 2 },
      { hundreds: 4, tens: 6, ones: 12 },
    ),
    order(
      {
        id: 'hundreds-observatory-l5',
        stage: 4,
        name: 'Three clusters in a row',
        story:
          'Three clusters have 529, 592 and 295 stars. They must line up smallest first.',
        task: 'Choose the order from smallest to biggest. Then build the middle number.',
        hints: [
          'Look at the hundreds first. One number has only 2 hundreds.',
          '295 is smallest. Then compare 529 and 592 by their tens.',
          'Order 295, 529, 592. Build the middle number, 529.',
        ],
        success: '295, then 529, then 592. Hundreds first, then tens.',
        support:
          'Sort by hundreds. If hundreds tie, the tens digit breaks the tie.',
      },
      {
        a: 529,
        b: 592,
        c: 295,
        answer: '295-529-592',
        hundreds: 5,
        tens: 2,
        ones: 9,
      },
      { order: '529-592-295', hundreds: 0, tens: 0, ones: 0 },
      { order: '295-529-592', hundreds: 5, tens: 2, ones: 9 },
    ),
    jump(
      {
        id: 'hundreds-observatory-l6',
        stage: 5,
        name: 'A hundred steps back',
        story: 'A comet sits at 815. It slides back by exactly 100.',
        task: 'Slide the comet to 100 less than 815. Then plant its nearest-hundred flag.',
        hints: [
          '100 less means one fewer hundred. The tens and ones stay the same.',
          '815 take away 100 is 715. Is 715 closer to 700 or 800?',
          'Comet at 715, flag at 700.',
        ],
        success: '715, nearest hundred 700. Only the hundreds digit changed.',
        support:
          'Jump back one whole hundred-step. Do not take away 10 ten times in your head.',
      },
      {
        from: 815,
        target: 715,
        nearest: 700,
        trap: 805,
        lo: 660,
        hi: 860,
        flo: 600,
        fhi: 900,
        fstep: 100,
      },
      { position: 815, flag: 800 },
      { position: 715, flag: 700 },
    ),
    compare(
      {
        id: 'hundreds-observatory-l7',
        stage: 6,
        name: 'The tricky bright pair',
        story:
          'One cluster has 908 stars and one has 899. The 99 looks big, but be careful!',
        task: 'Choose the cluster with more stars. Then build that number.',
        hints: [
          'Hundreds first! 908 has 9 hundreds and 899 has 8 hundreds.',
          '9 hundreds already beats 8 hundreds, whatever the rest says.',
          '908 is bigger. Build 9 hundreds, 0 tens and 8 ones.',
        ],
        success:
          'You were not tricked! 908 beats 899 because 9 hundreds beat 8 hundreds.',
        support:
          'A big tens and ones part cannot beat a bigger hundreds digit.',
      },
      { left: 908, right: 899, bigger: 'left', hundreds: 9, tens: 0, ones: 8 },
      { bigger: 'right', hundreds: 0, tens: 0, ones: 0 },
      { bigger: 'left', hundreds: 9, tens: 0, ones: 8 },
    ),
    partition(
      {
        id: 'hundreds-observatory-l8',
        stage: 7,
        name: 'Light the great dome',
        story:
          'The great dome needs 635 stars. Predict first: will you use the usual split, or swap a piece for smaller pieces?',
        task: 'Build 635 in any way you like. The usual split works, and so does swapping a hundred or a ten for smaller pieces.',
        hints: [
          'The usual split is 6 hundreds, 3 tens and 5 ones.',
          'Or swap one ten for 10 ones: 6 hundreds, 2 tens and 15 ones.',
          'Any split that totals 635 lights the dome. Try 5 hundreds, 13 tens and 5 ones.',
        ],
        success: 'The dome is lit! 635 is 6 hundreds, 3 tens and 5 ones.',
        support:
          'Swapping 1 hundred for 10 tens, or 1 ten for 10 ones, keeps the total at 635.',
      },
      { target: 635, hundreds: 6, tens: 3, ones: 5, anySplit: 1 },
      { hundreds: 6, tens: 3, ones: 4 },
      { hundreds: 6, tens: 3, ones: 5 },
    ),
  ],
  reviews: [
    partition(
      {
        id: 'hundreds-observatory-r1',
        stage: 4,
        name: 'Chart for the small dome',
        story:
          'Let us build one more number together. This chart shows 384 stars.',
        task: 'Build 384 with hundred-flats, ten-rods and one-cubes, any way you like.',
        hints: [
          'The first digit tells you the hundreds.',
          '384 is 300 and 80 and 4.',
          'Set 3 flats, 8 rods and 4 cubes.',
        ],
        success: '384 is 3 hundreds, 8 tens and 4 ones. Nicely charted!',
        support: 'Three hundred, eighty, four. One digit for each part.',
      },
      { target: 384, hundreds: 3, tens: 8, ones: 4, anySplit: 1 },
      { hundreds: 4, tens: 8, ones: 3 },
      { hundreds: 3, tens: 8, ones: 4 },
    ),
    compare(
      {
        id: 'hundreds-observatory-r2',
        stage: 4,
        name: 'Which cluster shines more',
        story: 'One cluster has 364 stars. The other has 436.',
        task: 'Choose the cluster with more stars. Then build that number.',
        hints: [
          'Compare the hundreds first: 3 hundreds or 4 hundreds?',
          '4 hundreds is more than 3 hundreds.',
          '436 is bigger. Build 4 hundreds, 3 tens and 6 ones.',
        ],
        success: '436 wins! Its 4 hundreds beat the 3 hundreds in 364.',
        support:
          'The digits look similar. The hundreds digit is worth the most.',
      },
      { left: 364, right: 436, bigger: 'right', hundreds: 4, tens: 3, ones: 6 },
      { bigger: 'left', hundreds: 0, tens: 0, ones: 0 },
      { bigger: 'right', hundreds: 4, tens: 3, ones: 6 },
    ),
    jump(
      {
        id: 'hundreds-observatory-r3',
        stage: 4,
        name: 'Flag on the star line',
        story:
          'A small star must sit at 467 on the line. Then we round it for the chart.',
        task: 'Slide the star to 467. Then plant its nearest-ten flag.',
        hints: [
          'Find 460 first, then count on 7 ones.',
          '467 is only 3 steps from 470.',
          'Star at 467, flag at 470.',
        ],
        success: '467 is placed, and its nearest ten is 470.',
        support: 'Is 467 closer to 460 or to 470? Count the steps each way.',
      },
      {
        from: 467,
        target: 467,
        nearest: 470,
        trap: 457,
        lo: 430,
        hi: 500,
        flo: 400,
        fhi: 500,
        fstep: 10,
      },
      { position: 440, flag: 440 },
      { position: 467, flag: 470 },
    ),
  ],
  bonus: partition(
    {
      id: 'hundreds-observatory-bonus',
      stage: 8,
      name: 'One thousand stars',
      story:
        'The captain of the comet wants 1000 stars, but only 9 hundred-flats fit in the dome.',
      task: 'Build 1000 using 9 hundred-flats and 9 ten-rods. Use one-cubes for the rest.',
      hints: [
        '9 hundreds and 9 tens make 990.',
        'From 990 to 1000 is 10 more.',
        'Set 9 flats, 9 rods and 10 cubes.',
      ],
      success: 'One thousand! 9 hundreds, 9 tens and 10 ones make 1000.',
      support:
        'The last hundred can be built from tens and ones: 90 and 10 make 100.',
    },
    { target: 1000, hundreds: 9, tens: 9, ones: 10 },
    { hundreds: 9, tens: 9, ones: 9 },
    { hundreds: 9, tens: 9, ones: 10 },
  ),
  design: designSplit(
    {
      id: 'hundreds-observatory-design',
      stage: 7,
      name: 'Design a star total',
      story:
        'Can you design your own chart? Use exactly 3 hundred-flats, and swap a ten so you need more than 9 one-cubes.',
      task: 'Build any total from 430 to 460 using exactly 3 hundred-flats and more than 9 one-cubes.',
      hints: [
        '3 hundreds make 300, so the rods and cubes must make 130 to 160.',
        'Try 12 tens. That is 120, so you need 10 to 40 ones — but at most 19 fit.',
        'Try 3 flats, 12 rods and 15 cubes. That totals 435.',
      ],
      success: 'A chart of your own design, with a swapped ten. Splendid!',
      support:
        'Pick the tens first, then choose ones over 9 to land between 430 and 460.',
    },
    { target: 435, hundreds: 3, tens: 12, ones: 15 },
    { hundreds: 4, tens: 3, ones: 5 },
    { hundreds: 3, tens: 12, ones: 15 },
  ),
  designMisconceptions: {
    'design-hundreds':
      'Your design must use exactly 3 hundred-flats. Count the flats again.',
    'design-swap':
      'Swap a ten-rod for one-cubes. Your design needs more than 9 one-cubes.',
    'design-total':
      'Your total must land from 430 to 460. Adjust the rods or cubes.',
  },
  misconceptions: {
    'digit-swap':
      'The digits swapped places! The first digit is the hundreds and the last is the ones.',
    'wrong-split':
      'The total is right, but the split is not the one I asked for. Check each tray.',
    'too-few':
      'That is not enough stars yet. Count the hundreds first, then tens, then ones.',
    'too-many':
      'That is too many stars. Take some pieces away until the total matches.',
    'tens-ignored':
      'The hundreds are the same, so the tens decide. You looked at the ones too soon.',
    'hundreds-ignored':
      'You skipped the hundreds! Compare the hundreds first — they are worth 100 each.',
    'order-mix':
      'That order is not smallest to biggest. Compare hundreds first, then tens.',
    'build-mismatch':
      'You chose well, but the flats, rods and cubes do not build that number yet.',
    'jump-size':
      'That jump was the wrong size. Check whether you need 10 more or less, or 100.',
    'line-miscount':
      'The star is not in the right place. Find the hundred or ten below, then count on.',
    'round-ten':
      'The star is right, but the flag is not on its nearest ten. Look at the ones digit.',
    'round-hundred':
      'The star is right, but the flag is not on its nearest hundred. Look at the tens digit.',
  },
  badges: {
    finish: 'Dome Lighter',
    bounceBack: 'Brave Astronomer',
    secure: 'Hundreds Keeper',
  },
  collectible: 'golden star',
  recap: [
    'A three-digit number splits into hundreds, tens and ones, like 472 = 400 + 70 + 2.',
    'To compare numbers, look at the hundreds first, then the tens, then the ones.',
    '10 or 100 more or less changes one digit. Rounding looks at the digit after the place.',
  ],
  sceneNotes:
    'An observatory dome with hundred-flats, ten-rods and one-cubes for building numbers, star clusters for comparing and ordering, and a number line with a star and a rounding flag.',
  controls: (level) => {
    const g = level.goal;
    const permutations = (nums: number[]) =>
      nums.flatMap((a) =>
        nums
          .filter((b) => b !== a)
          .map((b) => {
            const c = nums.find((n) => n !== a && n !== b) ?? 0;
            return [`${a}-${b}-${c}`, `${a}, ${b}, ${c}`] as const;
          }),
      );
    const all: Record<string, Control> = {
      hundreds: range('hundreds', 'Hundred-flats (100 each)', 0, 9, 1, ''),
      tens: range(
        'tens',
        'Ten-rods (10 each)',
        0,
        level.mode === 'partition' || level.mode === 'design-split' ? 19 : 9,
        1,
        '',
      ),
      ones: range(
        'ones',
        'One-cubes',
        0,
        level.mode === 'partition' || level.mode === 'design-split' ? 19 : 9,
        1,
        '',
      ),
      bigger: choice('bigger', 'Bigger cluster', {
        left: `${g.left} stars`,
        right: `${g.right} stars`,
      }),
      order: choice(
        'order',
        'Smallest to biggest',
        Object.fromEntries(
          permutations([Number(g.a), Number(g.b), Number(g.c)]),
        ),
      ),
      position: range(
        'position',
        'Star position',
        Number(g.lo ?? 0),
        Number(g.hi ?? 100),
        1,
        '',
      ),
      flag: range(
        'flag',
        Number(g.fstep) === 100 ? 'Nearest-hundred flag' : 'Nearest-ten flag',
        Number(g.flo ?? 0),
        Number(g.fhi ?? 100),
        Number(g.fstep ?? 10),
        '',
      ),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const g = level.goal;
    if (level.mode === 'design-split') {
      if (Number(setup.hundreds) !== 3) return no('design-hundreds');
      if (Number(setup.ones) <= 9) return no('design-swap');
      const total = builtTotal(setup);
      return total >= 430 && total <= 460 ? yes : no('design-total');
    }
    if (level.mode === 'partition') {
      const total = builtTotal(setup);
      if (g.anySplit && total === Number(g.target)) return yes;
      if (
        Number(setup.hundreds) === g.hundreds &&
        Number(setup.tens) === g.tens &&
        Number(setup.ones) === g.ones
      )
        return yes;
      if (
        Number(setup.hundreds) === g.ones &&
        Number(setup.tens) === g.tens &&
        Number(setup.ones) === g.hundreds
      )
        return no('digit-swap');
      if (total === Number(g.target)) return no('wrong-split');
      return no(total < Number(g.target) ? 'too-few' : 'too-many');
    }
    if (level.mode === 'compare' || level.mode === 'order') {
      if (level.mode === 'compare' && setup.bigger !== g.bigger) {
        return no(
          digitsOf(Number(g.left)).hundreds ===
            digitsOf(Number(g.right)).hundreds
            ? 'tens-ignored'
            : 'hundreds-ignored',
        );
      }
      if (level.mode === 'order' && setup.order !== g.answer)
        return no('order-mix');
      if (
        Number(setup.hundreds) === g.hundreds &&
        Number(setup.tens) === g.tens &&
        Number(setup.ones) === g.ones
      )
        return yes;
      if (
        Number(setup.hundreds) === g.ones &&
        Number(setup.tens) === g.tens &&
        Number(setup.ones) === g.hundreds
      )
        return no('digit-swap');
      return no('build-mismatch');
    }
    if (Number(setup.position) !== g.target) {
      return no(
        Number(setup.position) === g.trap ? 'jump-size' : 'line-miscount',
      );
    }
    if (Number(setup.flag) === g.nearest) return yes;
    return no(Number(g.fstep) === 100 ? 'round-hundred' : 'round-ten');
  },
  describe: (level, setup) => {
    const g = level.goal;
    if (level.mode === 'compare')
      return `Two clusters have ${g.left} and ${g.right} stars. You chose the cluster on the ${setup.bigger} and built ${setup.hundreds} hundreds, ${setup.tens} tens and ${setup.ones} ones.`;
    if (level.mode === 'order')
      return `Three clusters have ${g.a}, ${g.b} and ${g.c} stars. Your order is ${String(setup.order).replaceAll('-', ', ')} and you built ${setup.hundreds} hundreds, ${setup.tens} tens and ${setup.ones} ones for the middle number.`;
    if (level.mode === 'jump')
      return `The star line runs from ${starLine(g).lo} to ${starLine(g).hi}. Your star sits at ${setup.position} and your flag is at ${setup.flag}.`;
    if (level.mode === 'design-split')
      return `Your own design uses ${setup.hundreds} hundred-flats, ${setup.tens} ten-rods and ${setup.ones} one-cubes, totalling ${builtTotal(setup)} stars.`;
    return `The chart needs ${g.target} stars. You have set out ${setup.hundreds} hundred-flats, ${setup.tens} ten-rods and ${setup.ones} one-cubes.`;
  },
  successLine: (level, setup) =>
    level.id === 'hundreds-observatory-l8' && !isUsualSplit(setup)
      ? 'The dome is lit by a swapped split! Same 635, built a different way.'
      : level.success,
  compareEndings: {
    buttonLabel: 'Build 635 another way',
    prompt:
      'Predict first: if you swap a hundred or a ten for smaller pieces, will the total stay at 635? Now build 635 the other way — the usual split if you swapped, or a swapped split if you used the usual one.',
    reflection:
      'Why does swapping 1 hundred for 10 tens, or 1 ten for 10 ones, keep the total at 635?',
    isDifferent: (first, second) =>
      isUsualSplit(first) !== isUsualSplit(second),
    initialSetup: () => ({ hundreds: 6, tens: 3, ones: 4 }),
    describeEnding: (_level, setup) =>
      isUsualSplit(setup)
        ? `Usual split: ${setup.hundreds} hundreds, ${setup.tens} tens, ${setup.ones} ones`
        : `Swapped split: ${setup.hundreds} hundreds, ${setup.tens} tens, ${setup.ones} ones`,
  },
};
