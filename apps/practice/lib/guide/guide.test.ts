import assert from 'node:assert/strict';
import { test } from 'bun:test';
import {
  GUIDE_TIMING,
  coach,
  startCoach,
  type CoachEvent,
  type CoachState,
  type Prompt,
  type TaskView,
} from '@studytomy/tomy/coach';
import {
  audienceFor,
  buttonLabels,
  clueTitle,
  createDialogue,
  greetLine,
  noCluesLine,
  nudgeLine,
  offerClueLine,
} from './copy';
import {
  decodePrefs,
  defaultPrefs,
  loadPrefs,
  storePrefs,
} from '@studytomy/tomy/prefs';
import {
  easePose,
  poseAt,
  restingPose,
  type GuideMood,
} from '@studytomy/tomy/pose';

const task = (over: Partial<TaskView> = {}): TaskView => ({
  key: 'level-1',
  solved: false,
  wrongStreak: 0,
  cluesLeft: 3,
  ...over,
});

/** Runs events in order and collects what Tomy said. */
function run(events: readonly CoachEvent[], from = startCoach(0)) {
  let state: CoachState = from;
  const said: (Prompt | null)[] = [];
  for (const event of events) {
    const result = coach(state, event);
    state = result.state;
    said.push(result.prompt);
  }
  return { state, said: said.filter(Boolean) };
}

const tick = (at: number, view: TaskView | null = task(), extra = {}) =>
  ({
    type: 'tick',
    at,
    task: view,
    busy: false,
    quiet: false,
    ...extra,
  }) as const;

test('a quiet learner gets a nudge first, then the offer of a clue', () => {
  const { said } = run([
    { type: 'task', task: task(), at: 0 },
    tick(GUIDE_TIMING.nudgeAfterMs - 1),
    tick(GUIDE_TIMING.nudgeAfterMs),
    tick(GUIDE_TIMING.nudgeAfterMs + GUIDE_TIMING.clueAfterMs - 1),
    tick(GUIDE_TIMING.nudgeAfterMs + GUIDE_TIMING.clueAfterMs),
    tick(10 * GUIDE_TIMING.nudgeAfterMs),
  ]);
  assert.deepEqual(said, ['nudge', 'offer-clue']);
});

test('working on the task holds the nudge back', () => {
  const { said } = run([
    { type: 'task', task: task(), at: 0 },
    { type: 'interact', at: 20_000 },
    tick(GUIDE_TIMING.nudgeAfterMs),
    tick(20_000 + GUIDE_TIMING.nudgeAfterMs),
  ]);
  assert.deepEqual(said, ['nudge']);
});

test('typing, dragging and quiet mode never get interrupted', () => {
  const late = 5 * GUIDE_TIMING.nudgeAfterMs;
  const { said } = run([
    { type: 'task', task: task(), at: 0 },
    tick(late, task(), { busy: true }),
    tick(late + 1, task(), { quiet: true }),
    tick(late + 2, task({ wrongStreak: 4 }), { busy: true }),
  ]);
  assert.deepEqual(said, []);
});

test('two unsuccessful tests offer a clue straight away, then every two more', () => {
  const { said } = run([
    { type: 'task', task: task(), at: 0 },
    tick(1_000, task({ wrongStreak: 1 })),
    tick(2_000, task({ wrongStreak: 2 })),
    tick(2_000 + GUIDE_TIMING.quietGapMs, task({ wrongStreak: 3 })),
    tick(4_000 + GUIDE_TIMING.quietGapMs, task({ wrongStreak: 4 })),
  ]);
  assert.deepEqual(said, ['offer-clue', 'offer-clue']);
});

test('a clue offer after mistakes does not restart the idle prompts', () => {
  const missed = task({ wrongStreak: 2 });
  const { said } = run([
    { type: 'task', task: missed, at: 0 },
    tick(1_000, missed),
    tick(60_000, missed),
    tick(90_000, missed),
    tick(100_000, task({ wrongStreak: 4 })),
  ]);
  assert.deepEqual(said, ['offer-clue', 'offer-clue']);
});

test('opening a hint in the activity cancels an offer based on the same attempts', () => {
  const opened = task({ wrongStreak: 2, cluesLeft: 2 });
  const { said } = run([
    { type: 'task', task: task(), at: 0 },
    { type: 'task', task: opened, at: 500 },
    tick(4_000, opened),
    tick(60_000, opened),
    tick(90_000, { ...opened, wrongStreak: 3 }),
  ]);
  assert.deepEqual(said, []);
  const { said: next } = run([
    { type: 'task', task: task(), at: 0 },
    { type: 'task', task: opened, at: 500 },
    tick(5_000, { ...opened, wrongStreak: 4 }),
  ]);
  assert.deepEqual(next, ['offer-clue']);
});

test('no clue is offered when the activity has none left', () => {
  const { said } = run([
    { type: 'task', task: task({ cluesLeft: 0 }), at: 0 },
    tick(1_000, task({ cluesLeft: 0, wrongStreak: 3 })),
    tick(GUIDE_TIMING.nudgeAfterMs, task({ cluesLeft: 0 })),
    tick(10 * GUIDE_TIMING.nudgeAfterMs, task({ cluesLeft: 0 })),
  ]);
  assert.deepEqual(said, ['nudge']);
});

test('closing Tomy twice keeps it quiet on that task, until the next one', () => {
  const late = 10 * GUIDE_TIMING.nudgeAfterMs;
  const { said } = run([
    { type: 'task', task: task(), at: 0 },
    { type: 'dismiss', at: 1 },
    { type: 'dismiss', at: 2 },
    tick(late),
    { type: 'task', task: task({ key: 'level-2' }), at: late },
    tick(late + GUIDE_TIMING.nudgeAfterMs, task({ key: 'level-2' })),
  ]);
  assert.deepEqual(said, ['nudge']);
});

test('solving a task earns one cheer, and a solved task gets no nudges', () => {
  const { said } = run([
    { type: 'task', task: task(), at: 0 },
    { type: 'task', task: task({ solved: true }), at: 1_000 },
    { type: 'task', task: task({ solved: true }), at: 2_000 },
    tick(10 * GUIDE_TIMING.nudgeAfterMs, task({ solved: true })),
  ]);
  assert.deepEqual(said, ['praise']);
});

const game = {
  kind: 'game',
  audience: 'older',
  action: 'Test',
  afterMistake: false,
  wrongStreak: 0,
  cluesShown: 0,
} as const;

test('the guide varies replies per visit and preserves the first nudge', () => {
  const dialogue = createDialogue();
  const first = dialogue.nudge(game);
  assert.equal(first, nudgeLine(game));
  assert.notEqual(dialogue.nudge(game), first);
  assert.equal(createDialogue().nudge(game), first);
  for (const reply of [
    () => dialogue.help(),
    () => dialogue.offer(game),
    () => dialogue.noClues(game),
    () => dialogue.praise(game),
    () => dialogue.nudge({ ...game, wrongStreak: 1 }),
  ]) {
    const turns = Array.from({ length: 8 }, reply);
    for (let i = 1; i < turns.length; i++)
      assert.notEqual(turns[i], turns[i - 1]);
  }
});

test('replies recognise experiments, persistence and clues without assuming a first try', () => {
  const dialogue = createDialogue();
  const retried = { ...game, wrongStreak: 2 };
  assert.match(dialogue.nudge(retried), /last test/);
  assert.match(dialogue.offer(retried), /small clue/);
  assert.match(dialogue.praise(retried), /changed/);
  assert.match(dialogue.praise({ ...retried, kind: 'question' }), /tricky/);
  assert.match(dialogue.praise({ ...game, cluesShown: 1 }), /clue/);
  assert.match(
    dialogue.noClues({
      ...retried,
      kind: 'question',
      support: { daily: true },
    }),
    /explanation/,
  );
});

test('Year 1 wording is short and simple', () => {
  assert.equal(audienceFor(1), 'young');
  assert.equal(audienceFor(2), 'young');
  assert.equal(audienceFor(4), 'older');
  assert.equal(audienceFor(undefined), 'older');
  const young = [
    nudgeLine({
      audience: 'young',
      kind: 'game',
      action: 'Test',
      afterMistake: false,
    }),
    nudgeLine({
      audience: 'young',
      kind: 'game',
      action: 'Test',
      afterMistake: true,
    }),
    nudgeLine({
      audience: 'young',
      kind: 'question',
      action: 'Check answer',
      afterMistake: false,
    }),
    offerClueLine('young', true),
    noCluesLine('young', 'Test'),
    greetLine('young'),
  ];
  const dialogue = createDialogue();
  for (const kind of ['game', 'question'] as const) {
    for (const wrongStreak of [0, 2]) {
      const current = {
        ...game,
        kind,
        audience: 'young' as const,
        wrongStreak,
      };
      for (let i = 0; i < 4; i++) {
        young.push(
          dialogue.nudge(current),
          dialogue.offer(current),
          dialogue.noClues(current),
          dialogue.praise(current),
          dialogue.praise({ ...current, cluesShown: 1 }),
        );
      }
    }
  }
  for (const line of young) {
    for (const sentence of line.split(/[.!?]\s*/).filter(Boolean))
      assert.ok(
        sentence.split(/\s+/).length <= 8,
        `"${sentence}" is too long for Year 1`,
      );
  }
  assert.equal(clueTitle('young', 2, 3), 'Clue 2');
  assert.equal(clueTitle('older', 2, 3), 'Clue 2 of 3');
  assert.equal(buttonLabels('young').showClue, 'Yes, a clue');
});

test('the guide settings survive bad storage', () => {
  assert.deepEqual(decodePrefs(null), defaultPrefs);
  assert.deepEqual(decodePrefs('not json'), defaultPrefs);
  assert.deepEqual(decodePrefs('{"quiet":true,"hidden":"yes"}'), {
    quiet: true,
    hidden: false,
    muted: false,
  });
  const memory = new Map<string, string>();
  const storage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => void memory.set(key, value),
  };
  assert.equal(
    storePrefs(storage, { quiet: false, hidden: true, muted: true }),
    true,
  );
  assert.deepEqual(loadPrefs(storage), {
    quiet: false,
    hidden: true,
    muted: true,
  });
  const broken = {
    getItem: () => {
      throw new Error('blocked');
    },
    setItem: () => {
      throw new Error('blocked');
    },
  };
  assert.deepEqual(loadPrefs(broken), defaultPrefs);
  assert.equal(storePrefs(broken, defaultPrefs), false);
});

const moods: readonly GuideMood[] = [
  'idle',
  'rest',
  'talk',
  'point',
  'move',
  'celebrate',
  'wave',
];

test('every mood gives a finite pose, and still poses do not move', () => {
  for (const mood of moods) {
    for (const t of [0, 0.5, 3.7, 120]) {
      const pose = poseAt(mood, t, { dir: -1 });
      for (const value of Object.values(pose))
        assert.ok(Number.isFinite(value), `${mood} at ${t}`);
      assert.ok(pose.blink >= 0 && pose.blink <= 1);
      assert.ok(pose.mouth >= 0 && pose.mouth <= 1);
    }
    assert.deepEqual(
      poseAt(mood, 0, { still: true }),
      poseAt(mood, 9, { still: true }),
    );
  }
  assert.ok(poseAt('celebrate', 1).armL > 1.7);
  assert.ok(poseAt('point', 1, { dir: -1 }).armL > 1.4);
  assert.ok(poseAt('point', 1, { dir: 1 }).armR > 1.4);
});

test('poses ease toward their target without overshooting', () => {
  const target = poseAt('celebrate', 0, { still: true });
  const halfway = easePose(restingPose, target, 0.05);
  assert.ok(halfway.armL > restingPose.armL && halfway.armL < target.armL);
  const there = easePose(restingPose, target, 10);
  assert.ok(Math.abs(there.armL - target.armL) < 1e-6);
});
