import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
} from './types';

const partition = levelsFor('partition', 'partition');
const compare = levelsFor('compare', 'compare');
const line = levelsFor('line', 'line');

export const tensHarbour: GameDefinition = {
  id: 'tens-harbour',
  title: 'The Tens Harbour',
  genre: 'Harbour number puzzle',
  setting: 'A sunny harbour with crate stacks, boats and a number-line jetty.',
  role: 'Harbour crate stacker',
  guide: {
    name: 'Noor',
    description: 'a harbour seal who stacks crates in tens',
  },
  intro: [
    'Hello! I am Noor the seal. I stack crates on the harbour wall.',
    'Big crates hold ten. Small crates hold one. Together they make numbers to 100.',
    'Help me load the boats, choose the bigger cargo and park buoys on the jetty line.',
  ],
  mission: 'Load every boat correctly before the tide comes in.',
  testLabel: 'Check the crates',
  skills: [
    {
      id: 'partition',
      label: 'Split numbers into tens and ones',
      objective:
        'Partition two-digit numbers into tens and ones, including other ways to split the same number.',
      mechanic: 'Set ten-crates and one-crates to build a target number.',
      evidence: 'Builds the target with the asked-for split of tens and ones.',
    },
    {
      id: 'compare',
      label: 'Compare two-digit numbers',
      objective:
        'Compare and order two-digit numbers by looking at the tens first.',
      mechanic: 'Choose the bigger cargo, then build it with crates.',
      evidence: 'Picks the greater number and builds its tens and ones.',
    },
    {
      id: 'line',
      label: 'Use a number line to 100',
      objective:
        'Place numbers on a line, find 10 more or less and round to the nearest ten.',
      mechanic:
        'Slide a buoy along the jetty line and plant a nearest-ten flag.',
      evidence: 'Places the buoy correctly and names its nearest ten.',
    },
  ],
  levels: [
    partition(
      {
        id: 'th-build-34',
        stage: 2,
        name: 'First crates for the ferry',
        story:
          'I am Noor. This ferry needs 34 crates. Big crates hold ten each.',
        task: 'Build 34. Use 3 ten-crates and 4 one-crates.',
        hints: [
          'The first digit of 34 tells you the tens.',
          '3 tens make 30. Then you need 4 more.',
          'Set ten-crates to 3 and one-crates to 4.',
        ],
        success: 'Splendid! 34 is 3 tens and 4 ones. The ferry can sail.',
        support:
          'Say it slowly: thirty-four. Thirty is 3 tens, and four is 4 ones.',
      },
      { target: 34, tens: 3, ones: 4 },
      { tens: 0, ones: 0 },
      { tens: 3, ones: 4 },
    ),
    compare(
      {
        id: 'th-47-or-74',
        stage: 3,
        name: 'Two boats, tricky digits',
        story:
          'One boat has 47 crates. The other has 74. They look alike, but they are not!',
        task: 'Choose the boat with more crates. Then build that number with crates.',
        hints: [
          'Look at the tens digit first, not the ones.',
          '47 has 4 tens. 74 has 7 tens.',
          '74 is bigger. Build 7 tens and 4 ones.',
        ],
        success: 'Yes! 74 has more tens, so 74 is bigger than 47.',
        support:
          'Cover the ones digit with a flipper. Compare only the tens: 4 tens or 7 tens?',
      },
      { left: 47, right: 74, bigger: 'right', tens: 7, ones: 4 },
      { bigger: 'left', tens: 0, ones: 0 },
      { bigger: 'right', tens: 7, ones: 4 },
    ),
    line(
      {
        id: 'th-buoy-67',
        stage: 4,
        name: 'Buoy on the jetty line',
        story: 'The jetty line goes from 0 to 100. A buoy must sit at 67.',
        task: 'Slide the buoy to 67. Then plant its nearest-ten flag.',
        hints: [
          'Find 60 first. Then count on in ones.',
          '67 is 7 steps past 60, so it is closer to 70.',
          'Buoy at 67, flag at 70.',
        ],
        success: 'Perfect parking! 67 sits between 60 and 70, nearest to 70.',
        support:
          'Count in tens along the jetty: 10, 20, 30, 40, 50, 60. Then hop on 7 ones.',
      },
      { target: 67, nearest: 70, trap: -1 },
      { position: 40, nearest: 40 },
      { position: 67, nearest: 70 },
    ),
    partition(
      {
        id: 'th-split-58',
        stage: 4,
        name: 'A different split for 58',
        story:
          'Oh no, only 4 big ten-crates are left! We still need 58 crates in all.',
        task: 'Build 58 using only 4 ten-crates. Use one-crates for the rest.',
        hints: [
          '4 tens make 40. How many more make 58?',
          'Count on from 40 to 58. That is 18 ones.',
          'Set 4 ten-crates and 18 one-crates.',
        ],
        success: 'Clever! 58 can be 4 tens and 18 ones. Same total, new split.',
        support:
          'One ten-crate can be swapped for 10 one-crates. The total does not change.',
      },
      { target: 58, tens: 4, ones: 18 },
      { tens: 5, ones: 8 },
      { tens: 4, ones: 18 },
    ),
    compare(
      {
        id: 'th-69-or-65',
        stage: 4,
        name: 'Same tens on both boats',
        story:
          'These boats have 69 and 65 crates. The tens are the same this time.',
        task: 'Choose the boat with more crates. Then build that number.',
        hints: [
          'Both numbers have 6 tens, so look at the ones now.',
          '9 ones is more than 5 ones.',
          '69 is bigger. Build 6 tens and 9 ones.',
        ],
        success: 'Right! The tens tied, so the ones decided. 69 is bigger.',
        support: 'When the tens match, the ones digit is the tie-breaker.',
      },
      { left: 69, right: 65, bigger: 'left', tens: 6, ones: 9 },
      { bigger: 'right', tens: 0, ones: 0 },
      { bigger: 'left', tens: 6, ones: 9 },
    ),
    line(
      {
        id: 'th-ten-less',
        stage: 5,
        name: 'Ten less along the jetty',
        story: 'A buoy sits at 73. The tide pulls it back by exactly 10.',
        task: 'Slide the buoy to 10 less than 73. Then plant its nearest-ten flag.',
        hints: [
          '10 less means one whole ten fewer. The ones stay the same.',
          '73 take away 10 is 63.',
          'Buoy at 63, and 63 is nearest to 60.',
        ],
        success: 'Splash! 10 less than 73 is 63. Only the tens digit changed.',
        support:
          'Jump back one big ten-step on the line. Do not take lots of tiny one-steps.',
      },
      { target: 63, nearest: 60, trap: 72 },
      { position: 73, nearest: 70 },
      { position: 63, nearest: 60 },
    ),
    compare(
      {
        id: 'th-82-or-79',
        stage: 6,
        name: 'The ones try to trick you',
        story:
          'One boat has 82 crates and one has 79. The 9 looks big, but be careful!',
        task: 'Choose the boat with more crates. Then build that number.',
        hints: [
          'Tens first! 82 has 8 tens and 79 has 7 tens.',
          '8 tens already beats 7 tens, whatever the ones say.',
          '82 is bigger. Build 8 tens and 2 ones.',
        ],
        success:
          'You were not tricked! 82 beats 79 because 8 tens beat 7 tens.',
        support:
          'A big ones digit cannot beat a bigger tens digit. Tens are worth ten each.',
      },
      { left: 82, right: 79, bigger: 'left', tens: 8, ones: 2 },
      { bigger: 'right', tens: 0, ones: 0 },
      { bigger: 'left', tens: 8, ones: 2 },
    ),
    partition(
      {
        id: 'th-final-76',
        stage: 7,
        name: 'The lighthouse delivery',
        story: 'The lighthouse needs 76 crates, but only 5 ten-crates are dry.',
        task: 'Build 76 using only 5 ten-crates. Use one-crates for the rest.',
        hints: [
          '5 tens make 50. How many more make 76?',
          'From 50 to 76 is 26 more.',
          'Set 5 ten-crates and 26 one-crates.',
        ],
        success: 'The lighthouse is lit! 76 is 5 tens and 26 ones.',
        support:
          'Swap each missing ten-crate for 10 one-crates, then add the 6 ones.',
      },
      { target: 76, tens: 5, ones: 26 },
      { tens: 7, ones: 6 },
      { tens: 5, ones: 26 },
    ),
  ],
  reviews: [
    partition(
      {
        id: 'th-partition-review',
        stage: 4,
        name: 'Crates for the rowing boat',
        story: 'Let us build one more number together. This boat needs 62.',
        task: 'Build 62 with ten-crates and one-crates, any way you like.',
        hints: [
          'The first digit tells you the tens.',
          '6 tens make 60, then add the ones.',
          'Set 6 ten-crates and 2 one-crates.',
        ],
        success: '62 is 6 tens and 2 ones. Nicely stacked!',
        support: 'Sixty-two: sixty is 6 tens, two is 2 ones.',
      },
      { target: 62, tens: 6, ones: 2, anySplit: 1 },
      { tens: 2, ones: 6 },
      { tens: 6, ones: 2 },
    ),
    compare(
      {
        id: 'th-compare-review',
        stage: 4,
        name: 'Which boat carries more',
        story: 'One boat carries 38 crates. The other carries 83.',
        task: 'Choose the boat with more crates. Then build that number.',
        hints: [
          'Compare the tens first: 3 tens or 8 tens?',
          '8 tens is much more than 3 tens.',
          '83 is bigger. Build 8 tens and 3 ones.',
        ],
        success: '83 wins! Its 8 tens beat the 3 tens in 38.',
        support: 'The digits swapped places. The tens digit is worth more.',
      },
      { left: 38, right: 83, bigger: 'right', tens: 8, ones: 3 },
      { bigger: 'left', tens: 0, ones: 0 },
      { bigger: 'right', tens: 8, ones: 3 },
    ),
    line(
      {
        id: 'th-line-review',
        stage: 4,
        name: 'A buoy near the middle',
        story: 'A small buoy must sit at 48 on the jetty line.',
        task: 'Slide the buoy to 48. Then plant its nearest-ten flag.',
        hints: [
          'Find 40, then count on 8 ones.',
          '48 is only 2 steps from 50.',
          'Buoy at 48, flag at 50.',
        ],
        success: '48 is parked, and its nearest ten is 50.',
        support: 'Is 48 closer to 40 or to 50? Count the steps each way.',
      },
      { target: 48, nearest: 50, trap: -1 },
      { position: 20, nearest: 20 },
      { position: 48, nearest: 50 },
    ),
  ],
  bonus: partition(
    {
      id: 'th-bonus-89',
      stage: 8,
      name: 'The captain’s tall order',
      story: 'The captain wants 89 crates, but only 7 ten-crates fit on deck.',
      task: 'Build 89 using only 7 ten-crates. Use one-crates for the rest.',
      hints: [
        '7 tens make 70.',
        'From 70 to 89 is 19 more.',
        'Set 7 ten-crates and 19 one-crates.',
      ],
      success: 'Ahoy! 89 is 7 tens and 19 ones. The captain is pleased.',
      support:
        'Two missing tens become 20 ones, then take away the 1 you do not need.',
    },
    { target: 89, tens: 7, ones: 19 },
    { tens: 8, ones: 9 },
    { tens: 7, ones: 19 },
  ),
  misconceptions: {
    'digit-swap':
      'The digits swapped places! The first digit is the tens. Check which digit is which.',
    'too-few':
      'That is not enough crates yet. Count the tens first, then the ones.',
    'too-many':
      'That is too many crates. Take some away until the total matches.',
    'wrong-split':
      'The total is right, but the split is not the one I asked for. Check how many ten-crates to use.',
    'ones-first':
      'You looked at the ones first. Compare the tens first — they are worth ten each.',
    'ones-ignored':
      'The tens are the same, so now the ones decide which number is bigger.',
    'build-mismatch':
      'You chose the bigger boat, but the crates do not build that number yet.',
    'ten-more-one':
      'That moved by only 1. Ten less means one whole ten fewer, so the tens digit changes.',
    'line-miscount':
      'The buoy is not in the right place. Find the ten below, then count on in ones.',
    'nearest-ten':
      'The buoy is right, but the flag is not on its nearest ten. Which ten is it closest to?',
  },
  badges: {
    finish: 'Harbour Helper',
    bounceBack: 'Brave Buoy',
    secure: 'Tens Captain',
  },
  collectible: 'shiny shell',
  recap: [
    'A two-digit number splits into tens and ones, like 47 = 4 tens + 7 ones.',
    'To compare numbers, look at the tens first, then the ones.',
    'On a number line, 10 more or less changes the tens digit only.',
  ],
  sceneNotes:
    'A harbour with stacked ten-crates and single one-crates, two cargo boats for comparing, and a jetty number line with a buoy and nearest-ten flag.',
  controls: (level) => {
    const all: Record<string, Control> = {
      tens: range('tens', 'Ten-crates (10 each)', 0, 9, 1, ''),
      ones: range(
        'ones',
        'One-crates',
        0,
        level.mode === 'partition' ? 29 : 9,
        1,
        '',
      ),
      bigger: choice('bigger', 'Bigger cargo', {
        left: `${level.goal.left} crates`,
        right: `${level.goal.right} crates`,
      }),
      position: range('position', 'Buoy position', 0, 100, 1, ''),
      nearest: range('nearest', 'Nearest-ten flag', 0, 100, 10, ''),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const goal = level.goal;
    if (level.mode === 'partition') {
      const tens = Number(setup.tens);
      const ones = Number(setup.ones);
      if (tens === goal.tens && ones === goal.ones) return yes;
      if (tens === goal.ones && ones === goal.tens) return no('digit-swap');
      const total = tens * 10 + ones;
      if (total === goal.target) return goal.anySplit ? yes : no('wrong-split');
      return no(total < Number(goal.target) ? 'too-few' : 'too-many');
    }
    if (level.mode === 'compare') {
      if (setup.bigger !== goal.bigger) {
        const left = Number(goal.left);
        const right = Number(goal.right);
        return no(
          Math.floor(left / 10) === Math.floor(right / 10)
            ? 'ones-ignored'
            : 'ones-first',
        );
      }
      if (Number(setup.tens) === goal.tens && Number(setup.ones) === goal.ones)
        return yes;
      if (Number(setup.tens) === goal.ones && Number(setup.ones) === goal.tens)
        return no('digit-swap');
      return no('build-mismatch');
    }
    if (Number(setup.position) !== goal.target) {
      if (Number(setup.position) === goal.trap) return no('ten-more-one');
      return no('line-miscount');
    }
    return Number(setup.nearest) === goal.nearest ? yes : no('nearest-ten');
  },
  describe: (level, setup) => {
    if (level.mode === 'partition')
      return `The ferry needs ${level.goal.target} crates. You have stacked ${setup.tens} ten-crates and ${setup.ones} one-crates.`;
    if (level.mode === 'compare')
      return `Two boats carry ${level.goal.left} and ${level.goal.right} crates. You chose the boat on the ${setup.bigger} and built ${setup.tens} tens and ${setup.ones} ones.`;
    return `The jetty line runs from 0 to 100. Your buoy sits at ${setup.position} and your flag is at ${setup.nearest}.`;
  },
};
