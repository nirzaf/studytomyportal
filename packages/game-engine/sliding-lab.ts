import {
  choice,
  no,
  range,
  yes,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

/** Tenths of a centimetre per cm of ramp height. Use integers until rounding so e.g. 61.5 rounds to 62. */
const tenthsPerCm: Readonly<Record<string, number>> = {
  card: 41,
  cork: 27,
  felt: 19,
};
export const SURFACES: Readonly<Record<string, string>> = {
  card: 'Card',
  cork: 'Cork',
  felt: 'Felt',
};
export const BLOCK_LENGTH = 6;

/** A simple teaching model for this game, not a law about these materials. */
export function distance(surface: unknown, height: unknown): number {
  return Math.round(
    ((tenthsPerCm[String(surface)] ?? 0) * Number(height)) / 10,
  );
}

type LevelText = Pick<
  Level,
  'id' | 'stage' | 'name' | 'story' | 'task' | 'hints' | 'success' | 'support'
>;
type Direction = 'left' | 'right' | 'up' | 'down';
const opposite: Record<Direction, Direction> = {
  left: 'right',
  right: 'left',
  up: 'down',
  down: 'up',
};

const arrow = (text: LevelText, motion: Direction, start: Setup): Level => ({
  ...text,
  skill: 'direction',
  mode: 'arrow',
  goal: { motion },
  start,
  solution: { arrow: opposite[motion], where: 'touching' },
});
const fair = (
  text: LevelText,
  first: Setup,
  start: Setup,
  surface: string,
): Level => ({
  ...text,
  skill: 'fair-test',
  mode: 'fair',
  goal: first,
  start,
  solution: { ...first, surface },
});
const results = (
  text: LevelText,
  a: string,
  aTrials: readonly number[],
  b: string,
  bTrials: readonly number[],
  slower: string,
): Level => ({
  ...text,
  skill: 'results',
  mode: 'results',
  goal: {
    a,
    b,
    aTrials: aTrials.join(', '),
    bTrials: bTrials.join(', '),
    front: bTrials[bTrials.length - 1],
    slower,
  },
  start: { reading: 0, slower: slower === a ? b : a, claim: 'always' },
  solution: { reading: bTrials[bTrials.length - 1], slower, claim: 'tested' },
});

export const slidingLab: GameDefinition = {
  id: 'sliding-lab',
  title: 'The Sliding Lab',
  genre: 'Science investigation',
  setting:
    'A tidy puffin-sized laboratory with a low ramp, a long table and rolls of different surfaces.',
  role: 'Lab investigator',
  guide: {
    name: 'Professor Puffin',
    description: 'a puffin in round goggles who loves a fair test',
  },
  intro: [
    'Good day! I’m Professor Puffin. My wooden block keeps stopping in different places, and I don’t know why.',
    'Something is slowing it down. We can’t see it, but we can test it.',
    'Find out which way friction acts, plan fair tests and tell me what the results show.',
  ],
  mission: 'Solve the case of the stopping block with fair tests and evidence.',
  testLabel: 'Run the test',
  skills: [
    {
      id: 'direction',
      label: 'Show which way friction acts',
      objective: 'Show which way friction acts on a sliding object.',
      mechanic: 'Place a force arrow on a sliding block.',
      evidence: 'Chooses the direction and the touching surfaces together.',
    },
    {
      id: 'fair-test',
      label: 'Plan a fair test',
      objective:
        'Plan a fair test of two surfaces and describe what the results show.',
      mechanic: 'Set up a second trial, changing only the surface.',
      evidence: 'Changes the surface and matches everything else.',
    },
    {
      id: 'results',
      label: 'Read and explain results',
      objective:
        'Plan a fair test of two surfaces and describe what the results show.',
      mechanic: 'Measure where the block stops and write a careful conclusion.',
      evidence: 'Measures to the front of the block and does not over-claim.',
    },
  ],
  levels: [
    arrow(
      {
        id: 'sl-tutorial',
        stage: 2,
        name: 'The invisible brake',
        story:
          'I slid my block to the right and let go. It slowed down, even though nobody touched it!',
        task: 'The block is sliding right. Choose which way friction acts and where it acts.',
        hints: [
          'Friction slows the block down.',
          'It acts against the way the block is sliding.',
          'The block slides right, so friction on it acts to the left, where the surfaces touch.',
        ],
        success:
          'Yes! Friction acts to the left, against the slide, where the block touches the table.',
        support:
          'Slide your hand across your desk. Feel it drag? That drag is against the way your hand moves.',
      },
      'right',
      { arrow: 'right', where: 'above' },
    ),
    fair(
      {
        id: 'sl-guided',
        stage: 3,
        name: 'The second trial',
        story:
          'Trial 1 used card. For trial 2, I want to find out what happens on a different surface.',
        task: 'Set up trial 2 so only the surface is different from trial 1.',
        hints: [
          'Look at each part of trial 1, one at a time.',
          'The ramp height must match: 10 cm.',
          'Choose felt or cork, a 10 cm ramp and no push.',
        ],
        success:
          'That’s a fair test. If the distance changes, the surface made the difference.',
        support:
          'Think of a running race. Everyone starts at the same line, or you can’t tell who is fastest.',
      },
      { surface: 'card', height: 10, release: 'let-go' },
      { surface: 'card', height: 15, release: 'push' },
      'felt',
    ),
    arrow(
      {
        id: 'sl-direction-1',
        stage: 4,
        name: 'Back the other way',
        story:
          'Now the block is sliding to the left. Does friction still point the same way?',
        task: 'The block is sliding left. Choose which way friction acts and where it acts.',
        hints: [
          'Friction always acts against the slide.',
          'What is the opposite of left?',
          'Friction acts to the right, where the surfaces touch.',
        ],
        success:
          'It switched! The block slides left, so friction on it acts to the right.',
        support:
          'Walk one way while a friend gently holds your sleeve. The pull is always behind you.',
      },
      'left',
      { arrow: 'left', where: 'above' },
    ),
    fair(
      {
        id: 'sl-fair-1',
        stage: 4,
        name: 'The muddled notebook',
        story:
          'My notebook got splashed. Trial 1 was on felt, from an 8 cm ramp. I let go without pushing.',
        task: 'Set up trial 2 so it is a fair comparison with trial 1.',
        hints: [
          'Only one thing should change.',
          'We are testing surfaces, so everything else stays the same.',
          'Use a new surface, an 8 cm ramp and no push.',
        ],
        success: 'Excellent. New surface, same ramp height, same release.',
        support:
          'Put a tick beside each part that matches. You want ticks everywhere except the surface.',
      },
      { surface: 'felt', height: 8, release: 'let-go' },
      { surface: 'felt', height: 12, release: 'push' },
      'card',
    ),
    results(
      {
        id: 'sl-results-1',
        stage: 5,
        name: 'Card and felt',
        story:
          'We tested card and felt three times each. The last felt trial is still on the table. Please measure it!',
        task: 'Measure from the foot of the ramp to the front of the block. Then say which surface slowed it more.',
        hints: [
          'Read the ruler at the front of the block, not the back.',
          'The block that stopped sooner was slowed more.',
          'We only tested two surfaces, so our result is only about them.',
        ],
        success:
          '19 cm on felt, about 41 cm on card. For this block and these surfaces, felt slowed it more.',
        support:
          'Imagine two skaters. One stops quickly and one keeps gliding. Which one was slowed more?',
      },
      'card',
      [40, 42, 41],
      'felt',
      [18, 20, 19],
      'felt',
    ),
    arrow(
      {
        id: 'sl-direction-2',
        stage: 5,
        name: 'View from the ceiling',
        story:
          'I’m looking down from my perch. The block is sliding away from me, up the picture.',
        task: 'We are looking from above. The block slides up the picture. Choose which way friction acts and where.',
        hints: [
          'The view has changed, but the rule has not.',
          'Friction acts against the slide.',
          'The block slides up the picture, so friction acts down the picture.',
        ],
        success:
          'You kept the rule, even from up here. Friction acts down the picture, against the slide.',
        support:
          'Turn a piece of paper with an arrow on it. Friction’s arrow turns with it and still points the opposite way.',
      },
      'up',
      { arrow: 'up', where: 'air' },
    ),
    fair(
      {
        id: 'sl-fair-2',
        stage: 6,
        name: 'Spot every difference',
        story:
          'This time there are more things to check. Trial 1 used cork, a 12 cm ramp and the wooden block.',
        task: 'Set up trial 2 so only the surface is different from trial 1.',
        hints: [
          'Check the surface, ramp height, release and block.',
          'The block must be the same one, or it could change the result.',
          'Keep the wooden block, a 12 cm ramp and no push. Change the cork.',
        ],
        success:
          'Four things checked and only one changed. That is a very fair test.',
        support:
          'Cover the surface choice with your hand. Everything you can still see should match trial 1.',
      },
      { surface: 'cork', height: 12, release: 'let-go', block: 'wooden' },
      { surface: 'cork', height: 10, release: 'push', block: 'metal' },
      'card',
    ),
    results(
      {
        id: 'sl-results-2',
        stage: 7,
        name: 'The professor’s report',
        story:
          'Last job! We tested felt and cork. I need a conclusion that I can trust.',
        task: 'Measure where the block stopped on cork. Then finish the report.',
        hints: [
          'Measure to the front of the block.',
          'Compare the distances. A shorter distance means it was slowed more.',
          'Felt stopped the block sooner. We have only tested these surfaces.',
        ],
        success:
          '27 cm on cork, about 19 cm on felt. Felt slowed this block more. The evidence backs you up!',
        support:
          'Line up all six results from shortest to longest. Which surface has the shortest ones?',
      },
      'felt',
      [18, 20, 19],
      'cork',
      [26, 28, 27],
      'felt',
    ),
  ],
  reviews: [
    arrow(
      {
        id: 'sl-direction-review',
        stage: 6,
        name: 'Sliding towards us',
        story:
          'I’m on my perch again. This time the block slides down the picture.',
        task: 'We are looking from above. The block slides down the picture. Choose which way friction acts and where.',
        hints: [
          'First say which way the block slides.',
          'Now say the opposite.',
          'Friction acts up the picture, where the surfaces touch.',
        ],
        success:
          'Right again. Friction acts against the slide, whichever way it goes.',
        support:
          'Point one hand the way the block slides. Point the other hand the opposite way.',
      },
      'down',
      { arrow: 'down', where: 'above' },
    ),
    fair(
      {
        id: 'sl-fair-review',
        stage: 6,
        name: 'One more fair test',
        story:
          'Trial 1 was on card from an 11 cm ramp. I let go without a push.',
        task: 'Set up trial 2 so only the surface is different from trial 1.',
        hints: [
          'Change one thing and keep the rest.',
          'The ramp should be 11 cm.',
          'Pick felt or cork, an 11 cm ramp and no push.',
        ],
        success:
          'Only the surface changed. That’s how to find out what made the difference.',
        support:
          'When two things change at once, you can’t tell which one mattered.',
      },
      { surface: 'card', height: 11, release: 'let-go' },
      { surface: 'card', height: 15, release: 'push' },
      'felt',
    ),
    results(
      {
        id: 'sl-results-review',
        stage: 6,
        name: 'Cork and card',
        story: 'Here are three trials on cork and three on card.',
        task: 'Measure where the block stopped on card. Then say which surface slowed it more.',
        hints: [
          'Find the front of the block and read the ruler below it.',
          'Cork trials are all shorter than card trials.',
          'Keep your conclusion to the surfaces we tested.',
        ],
        success:
          '41 cm on card and about 27 cm on cork. Cork slowed this block more.',
        support:
          'Draw a bar for each result. The surface with shorter bars slowed the block more.',
      },
      'cork',
      [26, 28, 27],
      'card',
      [40, 42, 41],
      'cork',
    ),
  ],
  bonus: {
    id: 'sl-bonus',
    stage: 8,
    skill: 'fair-test',
    name: 'Ring the bell',
    story:
      'Just for fun! There’s a bell on the felt table. Can you change the ramp so the block reaches it?',
    task: 'The surface is felt. Set the ramp so the block stops between 35 cm and 39 cm.',
    mode: 'bell',
    goal: { surface: 'felt', min: 35, max: 39 },
    start: { height: 6 },
    solution: { height: 19 },
    hints: [
      'A higher ramp makes the block go further in this lab.',
      'From a 10 cm ramp, it travels 19 cm on felt.',
      'Try almost double that height.',
    ],
    success:
      'Ding! Changing the height changed the distance. That’s why a fair surface test keeps the height the same.',
    support:
      'Make a table. Write down each height and distance, then look for the pattern.',
  },
  misconceptions: {
    'with-motion':
      'That arrow points the same way as the slide, so it would not slow the block. Friction acts against sliding.',
    'sideways-arrow':
      'That arrow points across the slide. Friction acts straight against it.',
    'wrong-place':
      'The direction is right! Now think about where friction acts. Which two things are touching?',
    'same-surface':
      'Both trials use the same surface, so there is nothing to compare. Change the surface.',
    'changed-height':
      'The ramp height changed too. Then you can’t tell whether the ramp or the surface made the difference.',
    'added-push':
      'A push would also change the distance. Release the block the same way as in trial 1.',
    'changed-block':
      'That’s a different block. Keep the same one so the test is fair.',
    'back-of-block':
      'You measured to the back of the block. Read the ruler at the front.',
    'misread-ruler':
      'Check the ruler again. Start at the foot of the ramp and read to the front of the block.',
    'reversed-result':
      'A longer distance means the block was slowed less. Which surface stopped it sooner?',
    'over-claim':
      'Your results support that for these surfaces only. We have not tested every surface.',
    'bell-short': 'The block stopped before the bell. Try a higher ramp.',
    'bell-past': 'The block slid past the bell. Try a lower ramp.',
  },
  badges: {
    finish: 'Lab Investigator',
    bounceBack: 'Test Again',
    secure: 'Fair Test Champion',
  },
  collectible: 'lab star',
  recap: [
    'Friction is a force between touching surfaces. It acts against sliding.',
    'In a fair surface test, change only the surface. Keep the block, ramp and release the same.',
    'Measure the same way every time, and only claim what your results show.',
  ],
  sceneNotes:
    'A side view of a ramp and table with a ruler along the edge. Trial 1 stays on screen above trial 2. On a test the block slides and stops, with its distance worked out from the surface and the ramp height.',
  controls(level) {
    if (level.mode === 'arrow') {
      const above = level.goal.motion === 'up' || level.goal.motion === 'down';
      return [
        choice(
          'arrow',
          'Friction on the block acts',
          above
            ? {
                up: 'Up the picture',
                down: 'Down the picture',
                left: 'To the left',
                right: 'To the right',
              }
            : { left: 'To the left', right: 'To the right', up: 'Upwards' },
        ),
        choice('where', 'Friction acts', {
          above: 'On top of the block',
          touching: 'Where the block touches the table',
          air: 'In the air in front',
        }),
      ];
    }
    if (level.mode === 'fair')
      return [
        choice('surface', 'Surface', SURFACES),
        range('height', 'Ramp height', 6, 16, 1, ' cm'),
        choice('release', 'Release', {
          'let-go': 'Let go, no push',
          push: 'Give it a push',
        }),
        ...('block' in level.goal
          ? [
              choice('block', 'Block', {
                wooden: 'The wooden block',
                metal: 'A metal block',
              }),
            ]
          : []),
      ];
    if (level.mode === 'bell')
      return [range('height', 'Ramp height', 6, 24, 1, ' cm')];
    const a = String(level.goal.a);
    const b = String(level.goal.b);
    return [
      range('reading', 'Distance to the front of the block', 0, 50, 1, ' cm'),
      choice('slower', 'This surface slowed the block more', {
        [a]: SURFACES[a],
        [b]: SURFACES[b],
      }),
      choice('claim', 'My conclusion is about', {
        always: 'Every surface in the world',
        tested: 'This block on the surfaces we tested',
      }),
    ];
  },
  evaluate(level, setup) {
    const { goal } = level;
    if (level.mode === 'arrow') {
      const needed = level.solution.arrow;
      if (setup.arrow === goal.motion) return no('with-motion');
      if (setup.arrow !== needed) return no('sideways-arrow');
      return setup.where === 'touching' ? yes : no('wrong-place');
    }
    if (level.mode === 'fair') {
      if (setup.surface === goal.surface) return no('same-surface');
      if (setup.height !== goal.height) return no('changed-height');
      if (setup.release !== goal.release) return no('added-push');
      return setup.block === goal.block ? yes : no('changed-block');
    }
    if (level.mode === 'bell') {
      const reached = distance(goal.surface, setup.height);
      if (reached < Number(goal.min)) return no('bell-short');
      return reached > Number(goal.max) ? no('bell-past') : yes;
    }
    const reading = Number(setup.reading);
    if (reading === Number(goal.front) - BLOCK_LENGTH)
      return no('back-of-block');
    if (reading !== goal.front) return no('misread-ruler');
    if (setup.slower !== goal.slower) return no('reversed-result');
    return setup.claim === 'tested' ? yes : no('over-claim');
  },
  describe(level, setup) {
    const { goal } = level;
    if (level.mode === 'arrow')
      return `A block sliding ${goal.motion}. The friction arrow points ${setup.arrow}.`;
    if (level.mode === 'fair')
      return `Trial 1: ${goal.surface}, ${goal.height} cm ramp${'block' in goal ? `, ${goal.block} block` : ''}, no push. Trial 2: ${setup.surface}, ${setup.height} cm ramp${'block' in setup ? `, ${setup.block} block` : ''}, ${setup.release === 'push' ? 'with a push' : 'no push'}.`;
    if (level.mode === 'bell')
      return `A felt table with a bell between ${goal.min} cm and ${goal.max} cm. The ramp is ${setup.height} cm high.`;
    return `${SURFACES[String(goal.a)]} trials: ${goal.aTrials} cm. ${SURFACES[String(goal.b)]} trials: the first two were ${String(goal.bTrials).split(', ').slice(0, 2).join(' and ')} cm. In the third, the front of the block is level with ${goal.front} cm on the ruler.`;
  },
};
