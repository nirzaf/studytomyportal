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

export const SCALES: Readonly<Record<string, string>> = {
  '2': '1 picture or square = 2 books',
  '5': '1 picture or square = 5 books',
  '10': '1 picture or square = 10 books',
};
export const DAYS: Readonly<Record<string, string>> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
};
export const KINDS: Readonly<Record<string, string>> = {
  story: 'Story books',
  comics: 'Comics',
  poems: 'Poem books',
  fact: 'Fact books',
};

const chart = levelsFor('charts', 'chart');
const table = levelsFor('tables', 'table');
const interpret = levelsFor('interpret', 'interpret');

export const libraryDataDesk: GameDefinition = {
  id: 'library-data-desk',
  title: 'The Library Data Desk',
  genre: 'Library lending puzzle',
  setting:
    'A cosy library desk with lending slips, a pictogram board, bar charts and a big returns trolley.',
  role: 'Library data helper',
  guide: {
    name: 'Bertie',
    description:
      'a badger librarian with round glasses, a bow tie and a date stamp',
  },
  intro: [
    'Good morning. I am Bertie the badger, head librarian. Mind the returns trolley.',
    'Every book we lend gets counted. Then we draw pictograms and bar charts so everyone can see the story.',
    'Help me use the scale on each chart, finish the lending tables, and work out which books are borrowed most.',
  ],
  invitation: 'Take your seat at the data desk',
  mission:
    'Finish Bertie’s lending charts and tables for the library noticeboard.',
  testLabel: 'Check the chart',
  skills: [
    {
      id: 'charts',
      label: 'Build scaled pictograms and bar charts',
      objective:
        'Build pictograms and bar charts where one picture or square stands for 2, 5 or 10 books.',
      mechanic:
        'Stack book pictures or bar squares using the scale in the key or on the axis.',
      evidence:
        'Stacks the right number of pictures or squares for the scale and chooses the correct scale.',
    },
    {
      id: 'tables',
      label: 'Complete lending tables',
      objective:
        'Complete tables of lending data, find missing values and work out totals.',
      mechanic:
        'Fill in the table cells and add rows together to find subtotals and totals.',
      evidence:
        'Enters correct table values, finds a missing value from a total, and adds accurately.',
    },
    {
      id: 'interpret',
      label: 'Interpret charts and tables',
      objective:
        'Say which is most and least, find differences between amounts, and find totals from charts and tables.',
      mechanic:
        'Read the scaled chart, then build the difference and the total.',
      evidence:
        'Compares amounts using the scale and works out differences and totals.',
    },
  ],
  levels: [
    chart(
      {
        id: 'library-data-desk-l1',
        stage: 2,
        name: 'Pictures worth two books',
        story:
          'Bertie stamps the slips. “On Saturday we lent 12 story books and 8 comics. Our pictogram key says 1 picture = 2 books.”',
        task: 'Build the pictogram. Stack the right pictures for story books and comics, and choose the scale.',
        hints: [
          'Each picture stands for 2 books, so we need fewer pictures than books.',
          'Count in twos to 12: 2, 4, 6, 8, 10, 12. That is six pictures.',
          'Six story pictures and four comic pictures, with 1 picture = 2 books.',
        ],
        success:
          '“Six and four pictures,” says Bertie. “Standing for 12 and 8 books. Splendid.”',
        support:
          'Always read the key first. It tells you what one picture stands for.',
      },
      {
        labelA: 'Story books',
        labelB: 'Comics',
        booksA: 12,
        booksB: 8,
        kind: 'pictogram',
      },
      { picsA: 8, picsB: 8, scale: '5' },
      { picsA: 6, picsB: 4, scale: '2' },
    ),
    table(
      {
        id: 'library-data-desk-l2',
        stage: 3,
        name: 'Monday and Tuesday slips',
        story:
          '“The lending slips say 10 books on Monday and 15 books on Tuesday,” says Bertie. “Into the table they go.”',
        task: 'Fill in the table for Monday and Tuesday, then give the total for the two days.',
        hints: [
          'Copy each day’s number into its own row of the table.',
          'Add Monday and Tuesday together: 10 + 15.',
          'Monday 10, Tuesday 15, and 25 books in total.',
        ],
        success:
          '“Ten and fifteen make twenty-five,” says Bertie, stamping the table.',
        support:
          'A table keeps each day in its own row. The total adds all the rows together.',
      },
      { labelA: 'Monday', labelB: 'Tuesday' },
      { monday: 15, tuesday: 10, total: 30 },
      { monday: 10, tuesday: 15, total: 25 },
    ),
    interpret(
      {
        id: 'library-data-desk-l3',
        stage: 4,
        name: 'Which shelf emptied fastest?',
        story:
          'The bar chart shows 30 story books, 20 comics and 10 poem books lent this week. “Which kind was borrowed most?” asks Bertie.',
        task: 'Choose the kind borrowed most and least, say how many more story books than poem books were lent, and give the total.',
        hints: [
          'The tallest bar was borrowed most. The shortest bar was borrowed least.',
          'Count on from 10 to 30 to find how many more story books there were.',
          'Story books most, poem books least, 20 more story books, and 60 books in total.',
        ],
        success:
          '“Story books win,” says Bertie. “Twenty more than poems, and 60 books in all.”',
        support:
          'How many more means take the smaller amount away from the bigger amount.',
      },
      {
        labelA: 'Story books',
        labelB: 'Comics',
        labelC: 'Poem books',
        booksA: 30,
        booksB: 20,
        booksC: 10,
        scale: 10,
        kind: 'bar',
        pairSum: 40,
        totalStep: 10,
        diffStep: 5,
        mostOptions: 'story,comics,poems',
      },
      { most: 'comics', least: 'story', difference: 10, total: 50 },
      { most: 'story', least: 'poems', difference: 20, total: 60 },
    ),
    chart(
      {
        id: 'library-data-desk-l4',
        stage: 4,
        name: 'Bars that count in fives',
        story:
          '“Fact books are popular: 25 lent. Poem books: 15 lent,” says Bertie. “This bar chart axis counts in fives.”',
        task: 'Build the bar chart. Set the bar squares for fact books and poem books, and choose the scale.',
        hints: [
          'Each square on the axis stands for 5 books.',
          'Count in fives to 25: 5, 10, 15, 20, 25. That is five squares.',
          'Five fact squares and three poem squares, with 1 square = 5 books.',
        ],
        success:
          '“Five squares and three squares,” says Bertie. “The axis does the counting in fives.”',
        support:
          'Read the numbers up the side of a bar chart. They tell you what each square is worth.',
      },
      {
        labelA: 'Fact books',
        labelB: 'Poem books',
        booksA: 25,
        booksB: 15,
        kind: 'bar',
      },
      { picsA: 8, picsB: 8, scale: '2' },
      { picsA: 5, picsB: 3, scale: '5' },
    ),
    table(
      {
        id: 'library-data-desk-l5',
        stage: 4,
        name: 'The missing Tuesday',
        story:
          'Bertie frowns at the table. “Monday 20 books, Wednesday 10 books, and 45 books in total. Tuesday’s number has smudged!”',
        task: 'Work out Tuesday’s missing number, give Monday and Tuesday together, and choose the busiest day.',
        hints: [
          'Monday and Wednesday together make 30 books.',
          'The total is 45, so Tuesday is 45 take away 30.',
          'Tuesday is 15, Monday and Tuesday together make 35, and Monday was busiest.',
        ],
        success:
          '“Tuesday was 15,” says Bertie. “The total helped us find the missing number.”',
        support:
          'A missing table value can be found from the total: add the known rows, then take away from the total.',
      },
      { labelA: 'Monday', labelB: 'Tuesday', labelC: 'Wednesday' },
      { missing: 10, subtotal: 30, most: 'tuesday' },
      { missing: 15, subtotal: 35, most: 'monday' },
    ),
    interpret(
      {
        id: 'library-data-desk-l6',
        stage: 5,
        name: 'Ten books in every picture',
        story:
          'The pictogram key says 1 picture = 10 books. Story books have 4 pictures, comics have 3 and poem books have 1.',
        task: 'Choose the kind borrowed most and least, say how many more story books than comics were lent, and give the total number of books.',
        hints: [
          'Use the key first: each picture is 10 books, not 1 book.',
          'Story books are 4 pictures, so 40 books. Comics are 3 pictures, so 30 books.',
          'Story books most, poem books least, 10 more story books than comics, and 80 books in total.',
        ],
        success:
          '“Eighty books hiding in eight pictures,” chuckles Bertie. “You read the key.”',
        support:
          'Do not just count pictures. Multiply each row by the key: count in tens.',
      },
      {
        labelA: 'Story books',
        labelB: 'Comics',
        labelC: 'Poem books',
        booksA: 40,
        booksB: 30,
        booksC: 10,
        picsA: 4,
        picsB: 3,
        picsC: 1,
        scale: 10,
        kind: 'pictogram',
        pairSum: 70,
        totalStep: 10,
        diffStep: 5,
        mostOptions: 'story,comics,poems',
      },
      { most: 'comics', least: 'poems', difference: 30, total: 40 },
      { most: 'story', least: 'poems', difference: 10, total: 80 },
    ),
    chart(
      {
        id: 'library-data-desk-l7',
        stage: 6,
        name: 'A whole week in tens',
        story:
          '“A busy week!” says Bertie. “Monday 40 books, Tuesday 70 books and Wednesday 30 books. The key says 1 picture = 10 books.”',
        task: 'Build the pictogram for all three days, and choose the scale.',
        hints: [
          'Each picture stands for 10 books.',
          'Count in tens for Tuesday: 10, 20, 30, 40, 50, 60, 70. That is seven pictures.',
          'Four Monday pictures, seven Tuesday pictures and three Wednesday pictures, with 1 picture = 10 books.',
        ],
        success:
          '“Four, seven and three pictures,” says Bertie. “A whole busy week on one chart.”',
        support: 'Work one row at a time, counting in tens for each day.',
      },
      {
        labelA: 'Monday',
        labelB: 'Tuesday',
        labelC: 'Wednesday',
        booksA: 40,
        booksB: 70,
        booksC: 30,
        kind: 'pictogram',
      },
      { picsA: 8, picsB: 8, picsC: 8, scale: '5' },
      { picsA: 4, picsB: 7, picsC: 3, scale: '10' },
    ),
    {
      id: 'library-data-desk-l8',
      stage: 7,
      skill: 'tables',
      mode: 'finale-table',
      name: 'Two weeks, same story',
      story:
        '“For the noticeboard I need a week with 60 books in total,” says Bertie. “Monday must lend 20 more books than Wednesday, every day at least 10, and Monday busiest. Predict: is there more than one week that fits?”',
      task: 'Build a week in the table: 60 books in total, Monday 20 more than Wednesday, at least 10 books each day. Choose the busiest day.',
      goal: { total: 60, difference: 20 },
      start: { monday: 20, tuesday: 20, wednesday: 20, most: 'monday' },
      solution: { monday: 30, tuesday: 20, wednesday: 10, most: 'monday' },
      hints: [
        'Pick Wednesday first. Monday is always 20 more than Wednesday.',
        'Try Wednesday 10. Then Monday is 30, and Tuesday must make the total 60.',
        'Monday 30, Tuesday 20 and Wednesday 10 works — and there is another week that fits too.',
      ],
      success: 'A steady week: 30, 20, 10. Sixty books in total.',
      support:
        'Wednesday and Monday move together, 20 apart. Tuesday fills whatever is left of the 60.',
    },
  ],
  reviews: [
    chart(
      {
        id: 'library-data-desk-r1',
        stage: 4,
        name: 'Saturday fives',
        story:
          '“Saturday lending: 20 story books and 10 comics,” says Bertie. “The key says 1 picture = 5 books.”',
        task: 'Build the pictogram. Stack the right pictures for story books and comics, and choose the scale.',
        hints: [
          'Each picture stands for 5 books.',
          'Count in fives to 20: 5, 10, 15, 20. That is four pictures.',
          'Four story pictures and two comic pictures, with 1 picture = 5 books.',
        ],
        success:
          '“Four and two pictures,” says Bertie. “Saturday, sorted in fives.”',
        support: 'Read the key before you stack a single picture.',
      },
      {
        labelA: 'Story books',
        labelB: 'Comics',
        booksA: 20,
        booksB: 10,
        kind: 'pictogram',
      },
      { picsA: 8, picsB: 8, scale: '2' },
      { picsA: 4, picsB: 2, scale: '5' },
    ),
    table(
      {
        id: 'library-data-desk-r2',
        stage: 4,
        name: 'Smudge on the second row',
        story:
          '“Monday 15 books, Wednesday 25 books, 55 books in total,” says Bertie. “Tuesday has smudged again.”',
        task: 'Work out Tuesday’s missing number, give Tuesday and Wednesday together, and choose the busiest day.',
        hints: [
          'Monday and Wednesday together make 40 books.',
          'Tuesday is 55 take away 40.',
          'Tuesday is 15, Tuesday and Wednesday together make 40, and Wednesday was busiest.',
        ],
        success:
          '“Tuesday was 15, and Wednesday was busiest,” says Bertie, rewriting the row.',
        support:
          'Add the known rows first, then take that away from the total to find the missing row.',
      },
      { labelA: 'Monday', labelB: 'Tuesday', labelC: 'Wednesday' },
      { missing: 25, subtotal: 50, most: 'tuesday' },
      { missing: 15, subtotal: 40, most: 'wednesday' },
    ),
    interpret(
      {
        id: 'library-data-desk-r3',
        stage: 4,
        name: 'Comics take the lead',
        story:
          'The chart shows 25 comics, 15 story books and 5 poem books lent. “A comics week!” laughs Bertie.',
        task: 'Choose the kind borrowed most and least, say how many more comics than poem books were lent, and give the total.',
        hints: [
          'The biggest amount was borrowed most. The smallest amount was borrowed least.',
          'Count on from 5 to 25 to find how many more comics there were.',
          'Comics most, poem books least, 20 more comics, and 45 books in total.',
        ],
        success:
          '“Comics most, poems least,” says Bertie. “Twenty more comics, 45 in all.”',
        support:
          'Most means the biggest number, wherever it sits on the chart.',
      },
      {
        labelA: 'Comics',
        labelB: 'Story books',
        labelC: 'Poem books',
        booksA: 25,
        booksB: 15,
        booksC: 5,
        scale: 5,
        kind: 'bar',
        pairSum: 30,
        totalStep: 5,
        diffStep: 5,
        mostOptions: 'story,comics,poems',
      },
      { most: 'story', least: 'comics', difference: 10, total: 35 },
      { most: 'comics', least: 'poems', difference: 20, total: 45 },
    ),
  ],
  bonus: interpret(
    {
      id: 'library-data-desk-bonus',
      stage: 8,
      name: 'The record-breaking week',
      story:
        'Bertie polishes his glasses. “Monday 60 books, Tuesday 30 books and Wednesday 50 books. Our busiest week ever!”',
      task: 'Choose the busiest and quietest days, say how many more books Monday lent than Tuesday, and give the total for the three days.',
      hints: [
        'The biggest number is the busiest day. The smallest number is the quietest.',
        'Count on from 30 to 60 to find how many more books Monday lent.',
        'Monday busiest, Tuesday quietest, 30 more books on Monday, and 140 books in total.',
      ],
      success:
        '“One hundred and forty books!” cheers Bertie. “A record week, perfectly charted.”',
      support: 'Add in parts: 60 + 50 = 110, then add the 30 from Tuesday.',
    },
    {
      labelA: 'Monday',
      labelB: 'Tuesday',
      labelC: 'Wednesday',
      booksA: 60,
      booksB: 30,
      booksC: 50,
      scale: 10,
      kind: 'bar',
      pairSum: 90,
      totalStep: 10,
      diffStep: 10,
      mostOptions: 'monday,tuesday,wednesday',
    },
    { most: 'wednesday', least: 'monday', difference: 60, total: 100 },
    { most: 'monday', least: 'tuesday', difference: 30, total: 140 },
  ),
  badges: {
    finish: 'Data Desk Finisher',
    bounceBack: 'Check-the-Key Star',
    secure: 'Chief Chart Reader',
  },
  collectible: 'golden date stamp',
  recap: [
    'Read the key or axis first. One picture or square can stand for 2, 5 or 10 books.',
    'In a table, a missing value can be found from the total: add the known rows, then take away.',
    'Most is the biggest amount and least is the smallest. How many more means take the smaller amount from the bigger amount.',
  ],
  sceneNotes:
    'Book pictures and bar squares stack on the noticeboard chart, lending tables fill in row by row, and Bertie watches from the returns trolley.',
  controls: (level) => {
    const dayOrKind = String(
      level.goal.mostOptions ?? 'monday,tuesday,wednesday',
    )
      .split(',')
      .filter(Boolean);
    const mostOptions = Object.fromEntries(
      dayOrKind.map((key) => [key, DAYS[key] ?? KINDS[key] ?? key]),
    );
    const all: Record<string, Control> = {
      picsA: range(
        'picsA',
        `${level.goal.labelA ?? 'First row'} pictures or squares`,
        0,
        8,
      ),
      picsB: range(
        'picsB',
        `${level.goal.labelB ?? 'Second row'} pictures or squares`,
        0,
        8,
      ),
      picsC: range(
        'picsC',
        `${level.goal.labelC ?? 'Third row'} pictures or squares`,
        0,
        8,
      ),
      scale: choice('scale', 'Chart scale (key or axis)', SCALES),
      monday: range('monday', 'Monday books', 0, 40, 5),
      tuesday: range('tuesday', 'Tuesday books', 0, 40, 5),
      wednesday: range('wednesday', 'Wednesday books', 0, 40, 5),
      missing: range('missing', 'Tuesday books (missing value)', 0, 40, 5),
      subtotal: range('subtotal', 'Two days together', 0, 60, 5),
      total:
        level.mode === 'interpret'
          ? range(
              'total',
              'Total books',
              0,
              level.stage === 8 ? 160 : 100,
              Number(level.goal.totalStep) || 5,
            )
          : range('total', 'Total books', 0, 50, 5),
      most: choice(
        'most',
        level.mode === 'interpret' && dayOrKind[0] === 'story'
          ? 'Borrowed most'
          : 'Busiest day',
        mostOptions,
      ),
      least: choice(
        'least',
        dayOrKind[0] === 'story' ? 'Borrowed least' : 'Quietest day',
        mostOptions,
      ),
      difference: range(
        'difference',
        'How many more?',
        0,
        level.stage === 8 ? 90 : 40,
        Number(level.goal.diffStep) || 5,
      ),
    };
    return Object.keys(level.start).map((key) => all[key]);
  },
  evaluate: (level, setup) => {
    const want = level.solution;
    if (level.mode === 'design-chart') {
      const scale = Number(setup.scale) || 0;
      const booksA = Number(setup.picsA) * scale;
      const booksB = Number(setup.picsB) * scale;
      if (Number(setup.picsA) === 0 || Number(setup.picsB) === 0)
        return no('design-empty-row');
      if (booksA + booksB !== 60) return no('design-total');
      if (booksA - booksB !== 20) return no('design-difference');
      return yes;
    }
    if (level.mode === 'finale-table') {
      const monday = Number(setup.monday);
      const tuesday = Number(setup.tuesday);
      const wednesday = Number(setup.wednesday);
      if (monday < 10 || tuesday < 10 || wednesday < 10)
        return no('finale-each-day');
      if (monday + tuesday + wednesday !== 60) return no('finale-total');
      if (monday - wednesday !== 20) return no('finale-difference');
      if (setup.most !== 'monday') return no('most-count');
      return yes;
    }
    if (level.mode === 'chart') {
      for (const key of ['picsA', 'picsB', 'picsC']) {
        if (!(key in want) || setup[key] === want[key]) continue;
        return no(level.goal.kind === 'bar' ? 'bar-height' : 'chart-count');
      }
      if (setup.scale !== want.scale) return no('scale-key');
      return yes;
    }
    if (level.mode === 'table') {
      for (const key of Object.keys(want)) {
        if (setup[key] === want[key]) continue;
        if (key === 'most') return no('most-count');
        if (key === 'total' || key === 'subtotal') return no('table-total');
        return no('table-entry');
      }
      return yes;
    }
    if (setup.most !== want.most) return no('most-count');
    if ('least' in want && setup.least !== want.least) return no('least-count');
    if (setup.difference !== want.difference)
      return no(
        Number(setup.difference) === Number(level.goal.pairSum)
          ? 'adding-instead'
          : 'data-difference',
      );
    if (setup.total !== want.total) return no('data-total');
    return yes;
  },
  describe: (level, setup) => {
    const g = level.goal;
    if (level.mode === 'chart' || level.mode === 'design-chart') {
      const third =
        'picsC' in setup
          ? ` and ${setup.picsC} for ${g.labelC ?? 'the third row'}`
          : '';
      return `Your ${g.kind === 'bar' ? 'bar chart' : 'pictogram'} shows ${setup.picsA} ${g.kind === 'bar' ? 'squares' : 'pictures'} for ${g.labelA ?? 'story books'} and ${setup.picsB} for ${g.labelB ?? 'comics'}${third}. The scale says ${mid(SCALES[String(setup.scale)] ?? 'one picture is some books')}.`;
    }
    if (level.mode === 'finale-table')
      return `Your lending table shows Monday ${setup.monday} books, Tuesday ${setup.tuesday} books and Wednesday ${setup.wednesday} books. You say ${DAYS[String(setup.most)] ?? 'one day'} was busiest.`;
    if (level.mode === 'table') {
      const parts = Object.entries(setup).map(([key, value]) =>
        key === 'most'
          ? `busiest day ${DAYS[String(value)] ?? value}`
          : key === 'missing'
            ? `the missing number ${value}`
            : key === 'subtotal'
              ? `two days together ${value}`
              : `${DAYS[key] ?? key} ${value}`,
      );
      return `Your lending table shows ${parts.join(', ')}. Bertie’s slips are on the desk beside it.`;
    }
    return `The chart shows ${g.labelA} ${g.booksA} books, ${g.labelB} ${g.booksB} books and ${g.labelC} ${g.booksC} books, with a scale of ${g.scale}. You say most is ${DAYS[String(setup.most)] ?? KINDS[String(setup.most)] ?? setup.most}, least is ${DAYS[String(setup.least)] ?? KINDS[String(setup.least)] ?? setup.least}, the difference is ${setup.difference} and the total is ${setup.total}.`;
  },
  misconceptions: {
    'chart-count':
      '“Count the pictures again, using the key,” says Bertie. “Each picture stands for more than one book.”',
    'bar-height':
      '“Check the bar against the axis numbers,” says Bertie. “Each square is worth more than one book.”',
    'scale-key':
      '“The pictures are right, but the scale is wrong,” says Bertie. “Read the key or the axis numbers again.”',
    'table-entry':
      '“That row of the table is not right,” says Bertie. “Check the lending slips, and use the total to find a missing value.”',
    'table-total':
      '“Add the rows together again,” says Bertie. “Count in fives or tens to help.”',
    'most-count':
      '“Most means the biggest amount,” says Bertie. “Look for the tallest bar or the biggest number.”',
    'least-count':
      '“Least means the smallest amount,” says Bertie. “Look for the shortest bar or the smallest number.”',
    'adding-instead':
      '“You added the two amounts,” says Bertie. “How many more means take the smaller amount away from the bigger amount.”',
    'data-difference':
      '“Count on from the smaller amount to the bigger amount,” says Bertie. “That gap is how many more.”',
    'data-total':
      '“Add every row together,” says Bertie. “Read each amount carefully first, using the key or the scale if there is one.”',
    'finale-total':
      '“The three days must add to exactly 60 books,” says Bertie. “Add Monday, Tuesday and Wednesday again.”',
    'finale-difference':
      '“Monday must lend exactly 20 more books than Wednesday,” says Bertie. “Check those two rows.”',
    'finale-each-day':
      '“Every day must lend at least 10 books,” says Bertie. “No quiet day below ten in this week.”',
  },
  successLine: (level, setup) =>
    level.mode === 'finale-table' &&
    Number(setup.tuesday) < Number(setup.wednesday)
      ? 'A dip on Tuesday, then Wednesday climbs again. Sixty books in total.'
      : level.success,
  compareEndings: {
    buttonLabel: 'Build the other week',
    prompt:
      'Predict first: can Tuesday lend fewer books than Wednesday and still fit every rule? Then build that different week.',
    reflection:
      'Both weeks total 60 and Monday beats Wednesday by 20. What changed, and what stayed the same?',
    isDifferent: (first, second) =>
      Number(first.tuesday) > Number(first.wednesday) !==
      Number(second.tuesday) > Number(second.wednesday),
    initialSetup: (first) => ({ ...first }),
    describeEnding: (_level, setup) =>
      Number(setup.tuesday) > Number(setup.wednesday)
        ? `Steady week · Mon ${setup.monday}, Tue ${setup.tuesday}, Wed ${setup.wednesday}`
        : `Tuesday dip week · Mon ${setup.monday}, Tue ${setup.tuesday}, Wed ${setup.wednesday}`,
  },
  design: {
    id: 'library-data-desk-design',
    stage: 7,
    skill: 'charts',
    mode: 'design-chart',
    name: 'Design your own pictogram',
    story:
      '“Design a pictogram for the noticeboard,” says Bertie. “Story books and comics, 60 books in total, with 20 more story books than comics. You choose the scale.”',
    task: 'Choose a scale and stack pictures so story books and comics total 60 books, with 20 more story books than comics. Both rows need at least one picture.',
    goal: { labelA: 'Story books', labelB: 'Comics', kind: 'pictogram' },
    start: { picsA: 4, picsB: 4, scale: '5' },
    solution: { picsA: 8, picsB: 4, scale: '5' },
    hints: [
      'First work out the books: 60 in total and 20 more story books means 40 story books and 20 comics.',
      'With 1 picture = 5 books, count in fives to 40 and to 20.',
      'Eight story pictures and four comic pictures at 1 picture = 5 books — or try a bigger scale.',
    ],
    success:
      '“Your own pictogram, and the scale does the heavy lifting,” says Bertie. “Noticeboard ready.”',
    support:
      'The same 40 and 20 books can be drawn with different scales. Bigger scales need fewer pictures.',
  },
  designMisconceptions: {
    'design-empty-row':
      '“Both rows need at least one picture,” says Bertie. “An empty row tells no story.”',
    'design-total':
      '“Use your scale to turn pictures into books,” says Bertie. “The two rows must total exactly 60 books.”',
    'design-difference':
      '“The total is right,” says Bertie. “Now make story books exactly 20 more than comics.”',
  },
};
