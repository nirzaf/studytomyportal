/** Everything Tomy says, in two reading levels. */

export type Audience = 'young' | 'older';
export type ActivityKind = 'game' | 'question';

/** Years 1 and 2 get the simplest wording; everyone else the standard one. */
export function audienceFor(gradeLevel?: number): Audience {
  return gradeLevel !== undefined && gradeLevel <= 2 ? 'young' : 'older';
}

/** The Year 1 and Year 2 games, which get the simplest wording wherever they live. */
const YOUNG_GAMES: ReadonlySet<string> = new Set([
  'garden-of-discovery',
  'travelling-workshop',
  'lighthouse-letter',
  'toy-parade',
  'tens-harbour',
  'market-change',
  'array-orchard',
  'picnic-sharing',
  'quilt-quarters',
  'workshop-measures',
  'turning-tile-yard',
  'birdwatch-chart',
  'rainbow-lunchbox',
  'healthy-habits',
  'growing-up-hollow',
  'twin-sample-studio',
  'texture-trail',
  'raincoat-workshop',
  'hedgerow-homes',
  'sprout-station',
  'season-wheel',
]);

export function audienceForGame(gameId: string): Audience {
  return YOUNG_GAMES.has(gameId) ? 'young' : 'older';
}

export const GUIDE_NAME = 'Tomy';

interface Context {
  readonly audience: Audience;
  readonly kind: ActivityKind;
  /** The button that tests or checks an idea, such as "Test the bridge". */
  readonly action: string;
  /** True after a test or check that did not work. */
  readonly afterMistake: boolean;
}

/** Names a button the way it reads on screen. */
const press = (action: string) => `press “${action}”`;

export function nudgeLine({ audience, kind, action, afterMistake }: Context) {
  if (kind === 'game') {
    if (audience === 'young')
      return afterMistake
        ? `Look at the picture again. Change one thing. Then ${press(action)}.`
        : `Look at the picture. Try one thing. Then ${press(action)}.`;
    return afterMistake
      ? `Your last test told you something useful. Change one thing, then ${press(action)} again.`
      : `Take your time. Read the task again, change one thing, then ${press(action)}.`;
  }
  if (audience === 'young')
    return afterMistake
      ? 'That’s OK! Look again and try a new answer.'
      : 'Read it again slowly. Look at each answer.';
  return afterMistake
    ? 'Read the feedback again. What could you change?'
    : 'Read the question slowly. Which words tell you what to do?';
}

export function offerClueLine(audience: Audience, stuckAfterMistakes: boolean) {
  if (audience === 'young') return 'Want a clue?';
  return stuckAfterMistakes
    ? 'Tricky one! Mistakes help us learn. Want a small clue?'
    : 'Thinking hard? Want a small clue?';
}

export function noCluesLine(
  audience: Audience,
  action: string,
  kind: ActivityKind = 'game',
) {
  const then = kind === 'game' ? press(action) : 'check your answer';
  return audience === 'young'
    ? `Try a new idea. Then ${then}.`
    : `You’ve seen all my clues for this one. Try a new idea, then ${then}.`;
}

export function greetLine(audience: Audience) {
  return audience === 'young'
    ? `Hi! I’m ${GUIDE_NAME}. Tap me for help.`
    : `Hi, I’m ${GUIDE_NAME}! If you get stuck, tap me for a clue.`;
}

/** Said when the learner taps Tomy away from any activity. */
export const idleHelpLine =
  'Pick a lesson and press Play or Practise. I’ll be here if you get stuck.';

// Save the sillier lines for a celebration or a tap away from the task.
const help = [
  idleHelpLine,
  'Why did the pencil take a nap? It was worn out! Pick a game when you’re ready.',
  'Choose a lesson. You bring the questions, I’ll bring the clues.',
];
const dailyReview = [
  'What surprised you in the explanation?',
  'Which detail would you look for next time?',
];

const replies = {
  young: {
    game: [
      'What do you see? Try one small change.',
      'Pick one thing to change. What might happen?',
    ],
    question: [
      'Take your time. What do you need to find?',
      'Can you say the question out loud?',
    ],
    experiment: [
      'You tried it! What changed?',
      'Try one small change. Watch what happens.',
    ],
    retry: ['What can you try next?', 'Let’s look again. What do you spot?'],
    offer: ['Shall we look for a clue?', 'Can I give you a little clue?'],
    stuck: [
      'It’s OK to try again. Want a clue?',
      'Shall we try a clue together?',
    ],
    noClues: ['Take it one step at a time.', 'What can you try another way?'],
    solved: [
      'Yay! You did it!',
      'Well done!',
      'High five! Oops, I missed!',
      'Super job!',
    ],
    tested: ['You changed it and it worked!', 'You tried again. You did it!'],
    persisted: ['You kept trying. You got it!', 'A new try did the trick!'],
    withClue: [
      'A clue, a think, and you got it!',
      'A little clue and a big cheer!',
    ],
  },
  older: {
    game: [
      'What do you predict will happen if you change just one thing?',
      'Take your time. Which part could you test first?',
    ],
    question: [
      'What do you know already? Start there.',
      'Try putting the question into your own words.',
    ],
    experiment: [
      'That test gave you evidence. What would you keep the same?',
      'Make a prediction, then test it. What changed?',
    ],
    retry: [
      'Which part of your idea still makes sense?',
      'Take a fresh look. What would you try differently?',
    ],
    offer: [
      'Need a starting point? I’ve got a clue.',
      'Ready for a little hint?',
    ],
    stuck: [
      'You’ve tried a few ideas. Want a small clue?',
      'Let’s take it one step at a time. Fancy a clue?',
    ],
    noClues: [
      'What’s one small step you could try next?',
      'Try explaining your idea out loud. What do you notice?',
    ],
    solved: [
      'You worked it out!',
      'Great thinking!',
      'You cracked it! I nearly dropped my thinking cap.',
      'How did you do it? I’m all ears. Well, mostly brain.',
    ],
    tested: [
      'You changed your approach and it worked!',
      'You kept testing ideas until one worked. That’s how experiments go!',
      'Brilliant testing!',
    ],
    persisted: [
      'You came back to a tricky one and solved it!',
      'You stuck with it. That new approach paid off!',
    ],
    withClue: [
      'I brought a clue. You did the thinking!',
      'You put the pieces together. Nicely solved!',
    ],
  },
} as const;

/** Include every fixed alternative in the same offline voice pack as the first lines. */
export function dialogueLines() {
  return [
    ...help,
    ...dailyReview,
    ...Object.values(replies).flatMap((group) => Object.values(group).flat()),
  ];
}

interface DialogueTask extends Context {
  readonly wrongStreak: number;
  readonly cluesShown: number;
  readonly support?: { daily?: boolean };
}

/** One rotation per provider. Only fixed sets of phrases are retained, never learner data. */
export function createDialogue() {
  const turns = new Map<readonly string[], number>();
  function next(lines: readonly string[], first?: string) {
    const turn = turns.get(lines) ?? 0;
    const offset = first === undefined ? 0 : 1;
    turns.set(lines, (turn + 1) % (lines.length + offset));
    return turn === 0 && first !== undefined ? first : lines[turn - offset];
  }
  return {
    help: () => next(help),
    nudge(task: DialogueTask) {
      const lines = replies[task.audience];
      if (task.wrongStreak || task.afterMistake)
        return next(
          task.kind === 'game' ? lines.experiment : lines.retry,
          nudgeLine({ ...task, afterMistake: true }),
        );
      return next(lines[task.kind], nudgeLine(task));
    },
    offer(task: DialogueTask) {
      const lines = replies[task.audience];
      const stuck = task.wrongStreak > 0 || task.afterMistake;
      if (stuck && task.audience === 'young') return next(lines.stuck);
      return next(
        stuck ? lines.stuck : lines.offer,
        offerClueLine(task.audience, stuck),
      );
    },
    noClues(task: DialogueTask) {
      if (task.support?.daily && task.wrongStreak) return next(dailyReview);
      return next(
        replies[task.audience].noClues,
        noCluesLine(task.audience, task.action, task.kind),
      );
    },
    praise(task: DialogueTask) {
      const lines = replies[task.audience];
      if (task.wrongStreak > 0)
        return next(task.kind === 'game' ? lines.tested : lines.persisted);
      return next(task.cluesShown > 0 ? lines.withClue : lines.solved);
    },
  };
}

export function clueTitle(audience: Audience, number: number, total: number) {
  return audience === 'young' ? `Clue ${number}` : `Clue ${number} of ${total}`;
}

export function buttonLabels(audience: Audience) {
  return audience === 'young'
    ? {
        showClue: 'Yes, a clue',
        nextClue: 'One more clue',
        close: 'OK',
        read: 'Read to me',
      }
    : {
        showClue: 'Show a clue',
        nextClue: 'Another clue',
        close: 'Close',
        read: 'Read to me',
      };
}
