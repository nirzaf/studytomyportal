import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from '@studytomy/learning-types';

const boards = (level: Level) => ({
  short: Number(level.goal.short),
  long: Number(level.goal.long),
});

export function plankLength(level: Level, setup: Setup): number {
  const board =
    setup.board === 'long' ? boards(level).long : boards(level).short;
  return (board * Number(setup.take)) / Number(level.goal.parts);
}

const slots = (level: Level) =>
  Object.keys(level.start).filter((key) => key.startsWith('slot'));

const order = (
  level: Pick<
    Level,
    'id' | 'stage' | 'name' | 'story' | 'task' | 'hints' | 'success' | 'support'
  >,
  parts: number,
  numerators: readonly number[],
  direction: 'up' | 'down',
): Level => {
  const sorted = [...numerators].sort((a, b) =>
    direction === 'up' ? a - b : b - a,
  );
  const fill = (values: readonly number[]) =>
    Object.fromEntries(
      values.map((value, index) => [`slot${index + 1}`, String(value)]),
    );
  return {
    ...level,
    skill: 'order',
    mode: 'order',
    goal: { parts, direction, pieces: numerators.join(',') },
    start: fill(numerators),
    solution: fill(sorted),
  };
};

const orderNames = ['First', 'Second', 'Third', 'Fourth'];

export const plankBridge: GameDefinition<'plank-bridge'> = {
  id: 'plank-bridge',
  title: 'Plank Bridge Builders',
  genre: 'Construction puzzle',
  setting:
    'Mosswick Gorge, a mossy valley where small wooden footbridges join the treehouses.',
  role: 'Apprentice bridge builder',
  guide: {
    name: 'Pip',
    description:
      'a careful otter engineer with a tool belt and a folding ruler',
  },
  intro: [
    'Welcome to Mosswick Gorge! I’m Pip. Last night’s storm washed our footbridges away.',
    'We have plenty of boards, but each gap needs the right length. Too short and it drops in the stream. Too long and it blocks the path.',
    'Cut boards into equal pieces, compare the fractions and help everyone get home.',
  ],
  mission: 'Rebuild the bridges by cutting, comparing and ordering fractions.',
  testLabel: 'Test the bridge',
  skills: [
    {
      id: 'compare',
      label: 'Compare fractions with the same denominator',
      objective:
        'I can compare fractions of equal-sized wholes when the denominators are the same.',
      mechanic:
        'Cut a board into equal pieces and lay a plank between two limits.',
      evidence: 'Chooses both the cut and the number of pieces without a hint.',
    },
    {
      id: 'order',
      label: 'Order fractions with the same denominator',
      objective:
        'I can put fractions with the same denominator in order, from smallest to greatest.',
      mechanic: 'Arrange planks as steps up or down the bank.',
      evidence: 'Places every plank in the direction asked for.',
    },
    {
      id: 'wholes',
      label: 'Check the size of the whole',
      objective:
        'I can compare fractions of equal-sized wholes when the denominators are the same.',
      mechanic: 'Choose between a short and a long board before cutting.',
      evidence: 'Chooses a board and a fraction that give the length needed.',
    },
  ],
  levels: [
    {
      id: 'pb-tutorial',
      stage: 2,
      skill: 'compare',
      name: 'Pip’s first plank',
      story:
        'Let’s practise on dry land. This board is one whole. The cut tells us how many equal pieces it makes.',
      task: 'Cut the board into 4 equal pieces. Lay 3 of them to make a 3/4 plank.',
      mode: 'build',
      goal: { parts: 4, above: 2, below: 4 },
      start: { cut: 2, take: 1 },
      solution: { cut: 4, take: 3 },
      hints: [
        'The bottom number tells you how many equal pieces to cut.',
        'Set the cut to 4. Each piece is now one quarter.',
        'Lay 3 of the 4 pieces.',
      ],
      success: 'Three of four equal pieces is 3/4. You’ve got the hang of it!',
      support:
        'Think of a chocolate bar with 4 equal chunks. Taking 3 chunks takes 3/4 of the bar.',
    },
    {
      id: 'pb-guided',
      stage: 3,
      skill: 'compare',
      name: 'The rabbit crossing',
      story:
        'The rabbits tried a 3/8 plank and it fell short. A 5/8 plank was too long. What is in between?',
      task: 'Cut eighths. Build a plank longer than 3/8 and shorter than 5/8.',
      mode: 'build',
      goal: { parts: 8, above: 3, below: 5 },
      start: { cut: 4, take: 1 },
      solution: { cut: 8, take: 4 },
      hints: [
        'Keep the pieces the same size as the rabbits’ pieces, so cut eighths.',
        'All the pieces are eighths, so you only need to compare how many.',
        'Which whole number is more than 3 and less than 5?',
      ],
      success:
        '4/8 is more than 3/8 and less than 5/8. The pieces match, so more pieces means a longer plank.',
      support:
        'Count along the ruler in eighths: 1/8, 2/8, 3/8, then one more piece, then 5/8.',
    },
    {
      id: 'pb-compare-1',
      stage: 4,
      skill: 'compare',
      name: 'Hedgehog Hollow',
      story:
        'Hazel the hedgehog’s 4/6 plank is a little short. A whole board is too long to fit.',
      task: 'Build a plank in sixths that is longer than 4/6 but less than one whole.',
      mode: 'build',
      goal: { parts: 6, above: 4, below: 6 },
      start: { cut: 3, take: 1 },
      solution: { cut: 6, take: 5 },
      hints: [
        'One whole board is 6/6.',
        'You need more than 4 sixths and fewer than 6 sixths.',
        'Cut 6 pieces and lay 5.',
      ],
      success:
        '5/6 is greater than 4/6, and it is one piece less than a whole.',
      support:
        'Imagine 6 stepping stones. Hazel has 4. Add one, and there is still one stone left over.',
    },
    order(
      {
        id: 'pb-order-1',
        stage: 4,
        name: 'Steps up the bank',
        story:
          'These planks make steps. Little legs need to start on the smallest one.',
        task: 'Put the planks in order from smallest to greatest.',
        hints: [
          'Check the denominators first. They are all eighths.',
          'The pieces are the same size, so order the top numbers.',
          'Count the pieces: 1, then 4, then 7.',
        ],
        success: '1/8 < 4/8 < 7/8. Each step has more eighths than the last.',
        support:
          'Stand the planks side by side, starting from the same line. The shortest one goes first.',
      },
      8,
      [7, 1, 4],
      'up',
    ),
    {
      id: 'pb-wholes-1',
      stage: 5,
      skill: 'wholes',
      name: 'Two different boards',
      story:
        'Careful! One board is 40 cm and the other is 80 cm. A quarter of each is not the same length.',
      task: 'The gap is 50 cm. Choose a board and make the shortest plank that reaches across.',
      mode: 'wholes',
      goal: { parts: 4, short: 40, long: 80, gap: 50 },
      start: { board: 'short', take: 1 },
      solution: { board: 'long', take: 3 },
      hints: [
        'Work out one quarter of each board. A quarter of 80 cm is 20 cm.',
        'All of the 40 cm board is still shorter than 50 cm.',
        'Use the 80 cm board. Count in 20s until you pass 50.',
      ],
      success:
        '3/4 of the 80 cm board is 60 cm. Even the whole 40 cm board would not reach.',
      support:
        'Half of a big pizza is more than half of a small pizza. The fraction matches, but the wholes do not.',
    },
    {
      id: 'pb-compare-2',
      stage: 5,
      skill: 'compare',
      name: 'The narrow jetty',
      story:
        'The ducks need a plank in tenths. 6/10 slips off, and 8/10 bumps into the reeds.',
      task: 'Build a plank in tenths that is longer than 6/10 and shorter than 8/10.',
      mode: 'build',
      goal: { parts: 10, above: 6, below: 8 },
      start: { cut: 5, take: 2 },
      solution: { cut: 10, take: 7 },
      hints: [
        'Match the ducks’ pieces: cut tenths.',
        'You need more than 6 pieces and fewer than 8.',
        'Cut 10 pieces and lay 7.',
      ],
      success: '6/10 < 7/10 < 8/10. The jetty fits perfectly.',
      support:
        'Think of a 10-square strip. Colour 6 squares, then find the only number before 8.',
    },
    order(
      {
        id: 'pb-order-2',
        stage: 6,
        name: 'Steps down to the stream',
        story:
          'This time the steps go down. Read the sign before you start building!',
        task: 'Put the four planks in order from greatest to smallest.',
        hints: [
          'This order starts with the greatest plank.',
          'They are all ninths, so look for the greatest top number.',
          'Start with 8/9, then 6/9.',
        ],
        success: '8/9 > 6/9 > 5/9 > 2/9. You went from greatest to smallest.',
        support:
          'Picture a slide. The tallest plank is at the top and the shortest is by the water.',
      },
      9,
      [2, 8, 5, 6],
      'down',
    ),
    {
      id: 'pb-wholes-2',
      stage: 7,
      skill: 'wholes',
      name: 'Pip’s puzzle',
      story:
        'I have 3/4 of the 40 cm board. Can you beat my plank using only two quarters?',
      task: 'Use exactly 2 quarters to make a plank longer than 3/4 of the 40 cm board.',
      mode: 'beat',
      goal: { parts: 4, short: 40, long: 80, beat: 30, exact: 2 },
      start: { board: 'short', take: 1 },
      solution: { board: 'long', take: 2 },
      hints: [
        'First find the length of Pip’s plank. A quarter of 40 cm is 10 cm.',
        'Pip’s plank is 30 cm. How long are 2 quarters of each board?',
        'Two quarters of the 80 cm board is 40 cm.',
      ],
      success:
        '2/4 of 80 cm is 40 cm, and 3/4 of 40 cm is 30 cm. Always check that the wholes match!',
      support:
        'Two slices of a huge cake can be more than three slices of a tiny one.',
    },
  ],
  reviews: [
    {
      id: 'pb-compare-review',
      stage: 5,
      skill: 'compare',
      name: 'Mole’s back door',
      story:
        'Mole has a spare board. Let’s use what you just learned on some smaller pieces.',
      task: 'Build a plank in twelfths that is longer than 7/12 and shorter than 9/12.',
      mode: 'build',
      goal: { parts: 12, above: 7, below: 9 },
      start: { cut: 6, take: 3 },
      solution: { cut: 12, take: 8 },
      hints: [
        'The bottom number is 12, so cut 12 equal pieces.',
        'You need more than 7 pieces and fewer than 9.',
        'Cut 12 pieces and lay 8.',
      ],
      success: '7/12 < 8/12 < 9/12. Same-sized pieces make comparing easy.',
      support: 'Use a clock face. Twelve equal parts, and you want the eighth.',
    },
    order(
      {
        id: 'pb-order-review',
        stage: 6,
        name: 'Squirrel’s ladder',
        story: 'Squirrel wants a ladder that gets longer as she climbs.',
        task: 'Put the planks in order from smallest to greatest.',
        hints: [
          'All the planks are fifths.',
          'Compare the top numbers: 3, 1 and 4.',
          'Start with 1/5.',
        ],
        success: '1/5 < 3/5 < 4/5. Up you go, Squirrel!',
        support:
          'Hold up fingers for each top number. Fewest fingers first, most fingers last.',
      },
      5,
      [3, 4, 1],
      'up',
    ),
    {
      id: 'pb-wholes-review',
      stage: 6,
      skill: 'wholes',
      name: 'The beaver dam',
      story: 'These boards are 30 cm and 60 cm. We’re cutting thirds today.',
      task: 'The gap is 35 cm. Choose a board and make the shortest plank that reaches across.',
      mode: 'wholes',
      goal: { parts: 3, short: 30, long: 60, gap: 35 },
      start: { board: 'short', take: 1 },
      solution: { board: 'long', take: 2 },
      hints: [
        'A third of 60 cm is 20 cm. A third of 30 cm is 10 cm.',
        'The whole 30 cm board cannot reach 35 cm.',
        'Use the 60 cm board and count in 20s.',
      ],
      success: '2/3 of 60 cm is 40 cm, so it reaches across the 35 cm gap.',
      support:
        'Draw both boards starting at the same line. A third of the longer one goes further.',
    },
  ],
  bonus: {
    id: 'pb-bonus',
    stage: 8,
    skill: 'compare',
    name: 'The secret waterfall',
    story:
      'You’ve found the hidden path! This bridge needs an even number of pieces.',
    task: 'Cut twelfths. Build a plank longer than 5/12 and shorter than 8/12, using an even number of pieces.',
    mode: 'build',
    goal: { parts: 12, above: 5, below: 8, even: 1 },
    start: { cut: 6, take: 1 },
    solution: { cut: 12, take: 6 },
    hints: [
      'Find all the numbers more than 5 and less than 8.',
      'That leaves 6 and 7.',
      'Only one of them is even.',
    ],
    success: '6/12 fits, and it is exactly half of the board!',
    support:
      'Pair up the pieces. An even number leaves nobody without a partner.',
  },
  misconceptions: {
    'wrong-cut':
      'Those pieces are a different size from the ones we need. The bottom number tells you how many equal pieces to cut.',
    'too-short':
      'Splash! That plank is too short. With same-sized pieces, more pieces make a longer plank.',
    'too-long':
      'That plank is too long. Look at the plank it has to be shorter than.',
    'not-even': 'That length fits, but the number of pieces is not even.',
    'repeated-plank':
      'One plank is in two places. Use each plank once so every step is there.',
    'reversed-order':
      'You’ve put them in order, but in the other direction. Read which one goes first.',
    'mixed-order':
      'Some steps are out of order. The pieces are the same size, so compare the top numbers.',
    'ignored-whole':
      'That board is too small for this job. Check the size of the whole before you compare fractions.',
    'wasted-pieces': 'It reaches, but a shorter plank would reach too.',
    'wrong-count': 'Pip’s puzzle needs exactly 2 quarters.',
  },
  badges: {
    finish: 'Bridge Builder',
    bounceBack: 'Measure Again',
    secure: 'Fraction Engineer',
  },
  collectible: 'lantern',
  recap: [
    'The denominator tells you how many equal parts make one whole.',
    'When the denominators match, the greater numerator is the greater fraction.',
    'To compare real lengths, check that the wholes are the same size.',
  ],
  sceneNotes:
    'Two grassy banks with a stream between them. The board shows its cut lines, and laid pieces are filled. On a test the plank lowers into place, and Pip crosses when it fits.',
  controls(level) {
    if (level.mode === 'build')
      return [
        range('cut', 'Equal pieces to cut', 2, 12),
        range('take', 'Pieces to lay', 0, 12),
      ];
    if (level.mode === 'order') {
      const pieces = String(level.goal.pieces).split(',');
      return slots(level).map((key, index) =>
        choice(
          key,
          `${orderNames[index]} step`,
          Object.fromEntries(
            pieces.map((value) => [value, `${value}/${level.goal.parts}`]),
          ),
        ),
      );
    }
    const { short, long } = boards(level);
    return [
      choice('board', 'Board', {
        short: `${short} cm board`,
        long: `${long} cm board`,
      }),
      range(
        'take',
        level.goal.parts === 3 ? 'Thirds to lay' : 'Quarters to lay',
        0,
        Number(level.goal.parts),
      ),
    ];
  },
  settle(level, setup) {
    if (level.mode !== 'build') return setup;
    return {
      ...setup,
      take: Math.min(Number(setup.take), Number(setup.cut)),
    };
  },
  evaluate(level, setup) {
    const { goal } = level;
    if (level.mode === 'build') {
      if (setup.cut !== goal.parts) return no('wrong-cut');
      const take = Number(setup.take);
      if (take <= Number(goal.above)) return no('too-short');
      if (take >= Number(goal.below)) return no('too-long');
      return goal.even && take % 2 ? no('not-even') : yes;
    }
    if (level.mode === 'order') {
      const placed = slots(level).map((key) => Number(setup[key]));
      if (new Set(placed).size !== placed.length) return no('repeated-plank');
      const up = placed.every((v, i) => i === 0 || v > placed[i - 1]);
      const down = placed.every((v, i) => i === 0 || v < placed[i - 1]);
      if (goal.direction === 'up' ? up : down) return yes;
      return no(up || down ? 'reversed-order' : 'mixed-order');
    }
    const length = plankLength(level, setup);
    if (level.mode === 'beat') {
      if (setup.take !== goal.exact) return no('wrong-count');
      return length > Number(goal.beat) ? yes : no('ignored-whole');
    }
    if (length < Number(goal.gap))
      return no(setup.board === 'short' ? 'ignored-whole' : 'too-short');
    const step = boards(level).long / Number(goal.parts);
    return length - step >= Number(goal.gap) ? no('wasted-pieces') : yes;
  },
  describe(level, setup) {
    if (level.mode === 'build')
      return `A board cut into ${setup.cut} equal pieces, with ${setup.take} laid across the stream: ${setup.take}/${setup.cut} of the board.`;
    if (level.mode === 'order')
      return `Steps in this order: ${slots(level)
        .map((key) => `${setup[key]}/${level.goal.parts}`)
        .join(', ')}.`;
    const { short, long } = boards(level);
    return `A ${short} cm board and a ${long} cm board, each cut into ${level.goal.parts} equal pieces. The part laid out is ${setup.take} pieces of the ${setup.board} board: ${plankLength(level, setup)} cm.`;
  },
};
