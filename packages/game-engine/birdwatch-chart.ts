import { mid } from './words';
import { levelsFor } from './level';
import {
  choice,
  no,
  range,
  yes,
  type Control,
  type GameDefinition,
} from './types';

export const SPECIES: Readonly<Record<string, string>> = {
  robins: 'Robins',
  sparrows: 'Sparrows',
  blackbirds: 'Blackbirds',
};
const SCALES: Readonly<Record<string, string>> = {
  '1': '1 picture = 1 bird',
  '2': '1 picture = 2 birds',
};

const tally = levelsFor('tally', 'tally');
const chart = levelsFor('chart', 'chart');
const compare = levelsFor('compare', 'compare');

export const birdwatchChart: GameDefinition = {
  id: 'birdwatch-chart',
  title: 'The Birdwatch Chart',
  genre: 'Birdwatching data hide',
  setting: 'A wooden birdwatch hide looking out on branches full of birds.',
  role: 'Birdwatch helper',
  guide: {
    name: 'Fern',
    description: 'a quiet fox with binoculars who counts every bird',
  },
  intro: [
    'Shh… hello. I am Fern the fox. I watch birds from this hide every morning.',
    'There are too many birds to remember, so I make tally marks and charts.',
    'Help me count the robins, sparrows and blackbirds, and build our chart.',
  ],
  mission: 'Count the birds and finish Fern’s birdwatch chart.',
  testLabel: 'Check the chart',
  skills: [
    {
      id: 'tally',
      label: 'Make tally marks',
      objective:
        'Count with tally marks in fives and read a total from a tally.',
      mechanic: 'Build bundles of five tally marks and single marks.',
      evidence: 'Groups tallies in fives and gives the right total.',
    },
    {
      id: 'chart',
      label: 'Build pictograms and block charts',
      objective:
        'Build a pictogram or block chart where one picture stands for 1, then for 2 birds.',
      mechanic: 'Stack picture blocks to match the birds Fern counted.',
      evidence: 'Stacks the right number of pictures for the scale.',
    },
    {
      id: 'compare',
      label: 'Compare the chart',
      objective:
        'Say which is most and least, how many more, and find the total.',
      mechanic: 'Read the bars and build the difference between them.',
      evidence: 'Compares bars using the scale and works out more and total.',
    },
  ],
  levels: [
    tally(
      {
        id: 'y2st-seven-robins',
        stage: 2,
        name: 'Seven robins on the branch',
        story:
          'Fern whispers, “Seven robins! Let us tally them before they fly away.”',
        task: 'Make tally marks for 7 robins. Use a bundle of five first, then singles, and give the total.',
        hints: [
          'Four straight marks and one across make a bundle of five.',
          'After one bundle of five, count on: 6, 7.',
          'One bundle of five and two singles make 7.',
        ],
        success:
          '“One bundle and two singles,” says Fern. “Seven robins tallied.”',
        support: 'Tally marks are like counting on your fingers, in fives.',
      },
      { count: 7, species: 'robins' },
      { bundles: 0, singles: 4, total: 4 },
      { bundles: 1, singles: 2, total: 7 },
    ),
    chart(
      {
        id: 'y2st-first-pictogram',
        stage: 3,
        name: 'Fern’s first pictogram',
        story:
          'Fern counted 5 robins and 3 sparrows. “One picture stands for one bird.”',
        task: 'Build the pictogram. Stack the right pictures for robins and sparrows, and choose the scale.',
        hints: [
          'Each picture is one bird on this chart.',
          'Robins need five pictures.',
          'Five robin pictures and three sparrow pictures, with 1 picture = 1 bird.',
        ],
        success:
          '“Our pictogram is growing,” says Fern. “Five robins, three sparrows.”',
        support:
          'A pictogram is a picture chart. Count the pictures in each row.',
      },
      { robins: 5, sparrows: 3, kind: 'pictogram' },
      { robinPics: 3, sparrowPics: 5, scale: '2' },
      { robinPics: 5, sparrowPics: 3, scale: '1' },
    ),
    compare(
      {
        id: 'y2st-most-birds',
        stage: 4,
        name: 'Which bird visited most?',
        story:
          'The chart shows 9 robins, 5 sparrows and 3 blackbirds. “Which bird came most?” asks Fern.',
        task: 'Choose the bird that visited most, say how many more robins than sparrows there were, and give the total.',
        hints: [
          'The longest bar visited most.',
          'Count on from 5 to 9 to find how many more robins there were.',
          'Robins came most. 9 take away 5 is 4 more, and 9 + 5 + 3 = 17 birds in all.',
        ],
        success:
          '“Robins win!” says Fern. “Four more than sparrows, and 17 birds in all.”',
        support:
          'Line the two bars up in your mind. The extra part is how many more.',
      },
      { robins: 9, sparrows: 5, blackbirds: 3, scale: 1 },
      { most: 'blackbirds', more: 9, total: 14 },
      { most: 'robins', more: 4, total: 17 },
    ),
    tally(
      {
        id: 'y2st-sparrow-flurry',
        stage: 4,
        name: 'A flurry of sparrows',
        story:
          'Sparrows burst from the hedge. Fern counts quickly: “Fourteen sparrows!”',
        task: 'Make tally marks for 14 sparrows, in bundles of five and singles, and give the total.',
        hints: [
          'Count in fives first: 5, 10…',
          'After two bundles you are at 10. Count on to 14.',
          'Two bundles of five and four singles make 14.',
        ],
        success:
          '“Two bundles and four singles,” pants Fern. “Fourteen sparrows.”',
        support:
          'Each bundle is worth five, even though it has five marks in a gate shape.',
      },
      { count: 14, species: 'sparrows' },
      { bundles: 3, singles: 0, total: 12 },
      { bundles: 2, singles: 4, total: 14 },
    ),
    chart(
      {
        id: 'y2st-block-chart',
        stage: 4,
        name: 'Blocks on the chart board',
        story:
          'Fern counted 7 robins and 4 sparrows. “Let us use blocks this time. One block is one bird.”',
        task: 'Build the block chart. Stack the right blocks for robins and sparrows, and choose the scale.',
        hints: [
          'One block stands for one bird.',
          'The robin tower needs seven blocks.',
          'Seven robin blocks and four sparrow blocks, with 1 block = 1 bird.',
        ],
        success: '“Seven and four,” says Fern. “The robin tower is taller.”',
        support: 'Block charts use towers. Taller towers mean more birds.',
      },
      { robins: 7, sparrows: 4, kind: 'blocks' },
      { robinPics: 4, sparrowPics: 7, scale: '1' },
      { robinPics: 7, sparrowPics: 4, scale: '1' },
    ),
    tally(
      {
        id: 'y2st-blackbird-evening',
        stage: 5,
        name: 'Blackbirds at teatime',
        story:
          'At teatime the blackbirds arrive. Fern counts 17 of them on the fence.',
        task: 'Make tally marks for 17 blackbirds, in bundles of five and singles, and give the total.',
        hints: [
          'Count in fives: 5, 10, 15…',
          'Three bundles make 15. Count on two more.',
          'Three bundles of five and two singles make 17.',
        ],
        success:
          '“Three bundles and two singles,” says Fern. “Seventeen blackbirds.”',
        support:
          'The slanted fifth mark closes the gate. A whole gate is worth five.',
      },
      { count: 17, species: 'blackbirds' },
      { bundles: 2, singles: 4, total: 14 },
      { bundles: 3, singles: 2, total: 17 },
    ),
    chart(
      {
        id: 'y2st-pictures-of-two',
        stage: 6,
        name: 'Each picture is two birds',
        story:
          'So many birds! Fern counted 10 robins and 6 sparrows. “Now one picture stands for two birds.”',
        task: 'Build the pictogram with the new scale. Stack the right pictures for robins and sparrows.',
        hints: [
          'Each picture now stands for two birds, so we need fewer pictures.',
          'Count in twos for robins: 2, 4, 6, 8, 10.',
          'Five pictures make 10 robins, and three pictures make 6 sparrows.',
        ],
        success:
          '“Five and three pictures,” says Fern. “But they stand for 10 and 6 birds.”',
        support:
          'Always read the key first. It tells you what one picture stands for.',
      },
      { robins: 10, sparrows: 6, kind: 'pictogram' },
      { robinPics: 10, sparrowPics: 6, scale: '1' },
      { robinPics: 5, sparrowPics: 3, scale: '2' },
    ),
    compare(
      {
        id: 'y2st-big-chart-day',
        stage: 7,
        name: 'The biggest bird day',
        story:
          'The pictogram key says 1 picture = 2 birds. Robins have 5 pictures, sparrows 3 and blackbirds 2.',
        task: 'Choose the bird that visited most, say how many more robins than sparrows there were, and give the total number of birds.',
        hints: [
          'Use the key first: each picture is two birds.',
          'Robins are 5 pictures, so 10 birds. Sparrows are 3 pictures, so 6 birds.',
          'Robins came most, with 4 more than sparrows, and 10 + 6 + 4 = 20 birds in all.',
        ],
        success:
          '“Twenty birds!” cheers Fern. “You read the key like a real birdwatcher.”',
        support:
          'Do not just count pictures. Multiply each row by the key: count in twos.',
      },
      { robins: 10, sparrows: 6, blackbirds: 4, scale: 2 },
      { most: 'sparrows', more: 2, total: 10 },
      { most: 'robins', more: 4, total: 20 },
    ),
  ],
  reviews: [
    tally(
      {
        id: 'y2st-tally-review',
        stage: 4,
        name: 'Twelve robins return',
        story: 'The robins are back. Fern counts 12 of them in the apple tree.',
        task: 'Make tally marks for 12 robins, in bundles of five and singles, and give the total.',
        hints: [
          'Count in fives: 5, 10…',
          'Two bundles make 10. Count on two more.',
          'Two bundles of five and two singles make 12.',
        ],
        success: '“Two bundles and two singles,” says Fern. “Twelve robins.”',
        support: 'A bundle with its gate mark is always worth five.',
      },
      { count: 12, species: 'robins' },
      { bundles: 1, singles: 4, total: 9 },
      { bundles: 2, singles: 2, total: 12 },
    ),
    chart(
      {
        id: 'y2st-chart-review',
        stage: 4,
        name: 'A quiet morning chart',
        story:
          'A quiet morning: 6 robins and 2 sparrows. The key says 1 picture = 2 birds.',
        task: 'Build the pictogram with this scale. Stack the right pictures for robins and sparrows.',
        hints: [
          'Each picture stands for two birds.',
          'Count in twos to 6: 2, 4, 6.',
          'Three pictures make 6 robins, and one picture makes 2 sparrows.',
        ],
        success:
          '“Three pictures and one picture,” says Fern. “A quiet, tidy chart.”',
        support: 'Read the key before you stack a single picture.',
      },
      { robins: 6, sparrows: 2, kind: 'pictogram' },
      { robinPics: 6, sparrowPics: 2, scale: '1' },
      { robinPics: 3, sparrowPics: 1, scale: '2' },
    ),
    compare(
      {
        id: 'y2st-compare-review',
        stage: 4,
        name: 'Most and least at the feeder',
        story:
          'The chart shows 8 robins, 6 sparrows and 2 blackbirds at the feeder.',
        task: 'Choose the bird that visited most and the bird that visited least, then say how many more robins than blackbirds there were.',
        hints: [
          'The longest bar visited most. The shortest bar visited least.',
          'Robins have the longest bar. Blackbirds have the shortest.',
          '8 take away 2 is 6, so there were 6 more robins than blackbirds.',
        ],
        success:
          '“Robins most, blackbirds least,” says Fern. “Six more robins.”',
        support:
          'Most means the biggest number, not the last one on the chart.',
      },
      { robins: 8, sparrows: 6, blackbirds: 2, scale: 1 },
      { most: 'blackbirds', least: 'robins', more: 8 },
      { most: 'robins', least: 'blackbirds', more: 6 },
    ),
  ],
  bonus: chart(
    {
      id: 'y2st-bonus',
      stage: 8,
      name: 'The whole flock chart',
      story:
        'Fern counts the whole flock: 8 robins, 6 sparrows and 4 blackbirds. The key says 1 picture = 2 birds.',
      task: 'Build the whole pictogram. Stack pictures for robins, sparrows and blackbirds, and choose the scale.',
      hints: [
        'Each picture stands for two birds.',
        'Count in twos for each bird: 8, then 6, then 4.',
        'Four robin pictures, three sparrow pictures and two blackbird pictures.',
      ],
      success:
        '“The whole flock on one chart!” says Fern. “You are a birdwatch star.”',
      support: 'Work one row at a time, counting in twos.',
    },
    { robins: 8, sparrows: 6, blackbirds: 4, kind: 'pictogram' },
    { robinPics: 8, sparrowPics: 6, blackbirdPics: 4, scale: '1' },
    { robinPics: 4, sparrowPics: 3, blackbirdPics: 2, scale: '2' },
  ),
  misconceptions: {
    'tally-bundles':
      '“Count in fives first,” says Fern. “How many whole bundles of five fit in the count?”',
    'tally-singles':
      '“After the bundles, count the single marks,” says Fern. “There are never more than four singles.”',
    'gate-is-five':
      '“The gate mark counts too,” says Fern. “A whole bundle is worth five, not four.”',
    'tally-total':
      '“Add the bundles and singles again,” says Fern. “Count in fives, then count on.”',
    'picture-is-two':
      '“Read the key!” says Fern. “Each picture stands for two birds, so we need half as many pictures.”',
    'chart-count':
      '“Count that bird again,” says Fern. “Match them to the birds I counted.”',
    'chart-scale':
      '“Check the key under the chart,” says Fern. “It tells us what one picture stands for.”',
    'most-not-last':
      '“Most does not mean last on the chart,” says Fern. “Look for the longest bar.”',
    'most-count':
      '“Compare the bar lengths again,” says Fern. “The longest bar visited most.”',
    'least-count':
      '“Least means the smallest number,” says Fern. “Look for the shortest bar.”',
    'how-many-more':
      '“Line the bars up,” says Fern. “Count on from the smaller number to the bigger one.”',
    'chart-total':
      '“Add every row together,” says Fern. “Use the key to turn pictures into birds first.”',
  },
  badges: {
    finish: 'Birdwatch Finisher',
    bounceBack: 'Quiet-and-Try-Again Star',
    secure: 'Chart Reading Expert',
  },
  collectible: 'feather bookmark',
  recap: [
    'Tally marks go in bundles of five: four straight marks and one across the gate.',
    'Read the key on a pictogram. One picture might stand for 1 bird or for 2 birds.',
    'The longest bar is the most. Count on from the smaller number to find how many more.',
  ],
  sceneNotes:
    'Birds sit on branches while tally gates build on the board, picture rows stack on the pictogram grid, and bars show the chart to compare.',
  controls: (level) => {
    const piece = level.goal.kind === 'blocks' ? 'block' : 'picture';
    const all: Record<string, Control> = {
      bundles: range('bundles', 'Bundles of five tally marks', 0, 4),
      singles: range('singles', 'Single tally marks', 0, 4),
      total: range('total', 'Total birds', 0, 24),
      robinPics: range('robinPics', `Robin ${piece}s`, 0, 10),
      sparrowPics: range('sparrowPics', `Sparrow ${piece}s`, 0, 10),
      blackbirdPics: range('blackbirdPics', 'Blackbird pictures', 0, 10),
      scale: choice(
        'scale',
        'Chart key',
        piece === 'block'
          ? { '1': '1 block = 1 bird', '2': '1 block = 2 birds' }
          : SCALES,
      ),
      most: choice('most', 'Which bird visited most?', SPECIES),
      least: choice('least', 'Which bird visited least?', SPECIES),
      more: range('more', 'How many more?', 0, 12),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const want = level.solution;
    if (level.mode === 'tally') {
      if (setup.bundles !== want.bundles) return no('tally-bundles');
      if (setup.singles !== want.singles) return no('tally-singles');
      if (setup.total !== want.total)
        return no(
          Number(setup.total) ===
            Number(setup.bundles) * 4 + Number(setup.singles)
            ? 'gate-is-five'
            : 'tally-total',
        );
      return yes;
    }
    if (level.mode === 'chart') {
      const rows: [string, string][] = [
        ['robinPics', 'robins'],
        ['sparrowPics', 'sparrows'],
        ['blackbirdPics', 'blackbirds'],
      ];
      for (const [key, species] of rows) {
        if (!(key in want) || setup[key] === want[key]) continue;
        return no(
          want.scale === '2' &&
            Number(setup[key]) === Number(level.goal[species])
            ? 'picture-is-two'
            : 'chart-count',
        );
      }
      if (setup.scale !== want.scale) return no('chart-scale');
      return yes;
    }
    if (setup.most !== want.most)
      return no(setup.most === 'blackbirds' ? 'most-not-last' : 'most-count');
    if ('least' in want && setup.least !== want.least) return no('least-count');
    if (setup.more !== want.more) return no('how-many-more');
    if ('total' in want && setup.total !== want.total) return no('chart-total');
    return yes;
  },
  describe: (level, setup) => {
    if (level.mode === 'tally')
      return `Fern counted ${level.goal.count} ${SPECIES[String(level.goal.species)]?.toLowerCase() ?? 'birds'}. Your tally board shows ${setup.bundles} bundles of five and ${setup.singles} single marks, and you give a total of ${setup.total}.`;
    if (level.mode === 'chart') {
      const blackbirds =
        'blackbirdPics' in setup
          ? ` and ${setup.blackbirdPics} blackbird pictures`
          : '';
      return `The ${level.goal.kind} shows ${setup.robinPics} robin pictures and ${setup.sparrowPics} sparrow pictures${blackbirds}. The key says ${mid(SCALES[String(setup.scale)] ?? 'one picture is one bird')}.`;
    }
    const least =
      'least' in setup
        ? ` You say ${mid(SPECIES[String(setup.least)] ?? 'some birds')} visited least.`
        : '';
    const total =
      'total' in setup ? ` You give a total of ${setup.total} birds.` : '';
    return `The chart shows ${level.goal.robins} robins, ${level.goal.sparrows} sparrows and ${level.goal.blackbirds} blackbirds. You say ${mid(SPECIES[String(setup.most)] ?? 'some birds')} visited most, with ${setup.more} more in the pair Fern asked about.${least}${total}`;
  },
};
