/**
 * Decides when Tomy, the site's guide, speaks up without being asked.
 *
 * Kept free of React and the DOM, so the rules can be tested on their own.
 * The guide never gives an answer: it nudges first, then offers the
 * activity's own clues one at a time, and only when the learner asks.
 */

export const GUIDE_TIMING = {
  /** Quiet time on an unsolved task before a gentle nudge. */
  nudgeAfterMs: 25_000,
  /** More quiet time after the nudge before a clue is offered. */
  clueAfterMs: 20_000,
  /** Unsuccessful tests in a row before a clue is offered. */
  wrongBeforeClue: 2,
  /** Least time between two messages nobody asked for. */
  quietGapMs: 15_000,
  /** How long to wait after typing or dragging before speaking. */
  busyGraceMs: 3_000,
  /** After this many closes on one task, Tomy waits to be asked. */
  maxDismissals: 2,
} as const;

/** What the guide offers to say. The wording lives in `copy.ts`. */
export type Prompt = 'nudge' | 'offer-clue' | 'praise';

/** The parts of an activity the rules need. */
export interface TaskView {
  readonly key: string;
  readonly solved: boolean;
  /** Unsuccessful tests or checks in a row on this task. */
  readonly wrongStreak: number;
  readonly cluesLeft: number;
}

export interface CoachState {
  readonly key: string | null;
  readonly solved: boolean;
  readonly lastInteraction: number;
  readonly lastPrompt: number;
  /** 0 nothing said, 1 nudged, 2 finished offering help for this pause. */
  readonly step: 0 | 1 | 2;
  readonly cluesLeft: number;
  /** Number of misses when a clue was last offered or opened. */
  readonly offeredAtWrong: number;
  readonly dismissals: number;
}

export type CoachEvent =
  | {
      readonly type: 'task';
      readonly task: TaskView | null;
      readonly at: number;
    }
  | { readonly type: 'interact'; readonly at: number }
  | { readonly type: 'dismiss'; readonly at: number }
  | {
      readonly type: 'tick';
      readonly at: number;
      readonly task: TaskView | null;
      /** The learner is typing or dragging. */
      readonly busy: boolean;
      /** The learner asked Tomy to stay quiet. */
      readonly quiet: boolean;
    };

export interface CoachResult {
  readonly state: CoachState;
  readonly prompt: Prompt | null;
}

export function startCoach(at: number): CoachState {
  return {
    key: null,
    solved: false,
    lastInteraction: at,
    lastPrompt: Number.NEGATIVE_INFINITY,
    step: 0,
    cluesLeft: 0,
    offeredAtWrong: 0,
    dismissals: 0,
  };
}

const quiet = (state: CoachState): CoachResult => ({ state, prompt: null });

export function coach(state: CoachState, event: CoachEvent): CoachResult {
  switch (event.type) {
    case 'interact':
      return quiet({ ...state, lastInteraction: event.at });
    case 'dismiss':
      return quiet({
        ...state,
        dismissals: state.dismissals + 1,
        lastPrompt: event.at,
        lastInteraction: event.at,
      });
    case 'task': {
      const { task, at } = event;
      if (!task)
        return quiet({ ...startCoach(at), lastPrompt: state.lastPrompt });
      if (task.key !== state.key)
        return quiet({
          ...startCoach(at),
          key: task.key,
          solved: task.solved,
          cluesLeft: task.cluesLeft,
          lastPrompt: state.lastPrompt,
        });
      if (task.solved && !state.solved)
        return {
          state: {
            ...state,
            solved: true,
            lastPrompt: at,
            cluesLeft: task.cluesLeft,
          },
          prompt: 'praise',
        };
      // Reading a hint in the activity should cancel any pending offer
      // from those same attempts, just like opening the hint via Tomy.
      if (task.cluesLeft < state.cluesLeft)
        return quiet({
          ...state,
          solved: task.solved,
          cluesLeft: task.cluesLeft,
          lastInteraction: at,
          offeredAtWrong: task.wrongStreak,
          step: 2,
        });
      if (state.solved === task.solved && state.cluesLeft === task.cluesLeft)
        return quiet(state);
      return quiet({
        ...state,
        solved: task.solved,
        cluesLeft: task.cluesLeft,
      });
    }
    case 'tick':
      return tick(state, event);
  }
}

function tick(
  state: CoachState,
  event: Extract<CoachEvent, { type: 'tick' }>,
): CoachResult {
  const { task, at } = event;
  if (
    !task ||
    task.key !== state.key ||
    task.solved ||
    event.quiet ||
    event.busy ||
    state.dismissals >= GUIDE_TIMING.maxDismissals ||
    at - state.lastPrompt < GUIDE_TIMING.quietGapMs
  )
    return quiet(state);

  // A run of unsuccessful tests: offer a clue, once per two more mistakes.
  if (
    task.cluesLeft > 0 &&
    task.wrongStreak >= GUIDE_TIMING.wrongBeforeClue &&
    task.wrongStreak >= state.offeredAtWrong + GUIDE_TIMING.wrongBeforeClue
  )
    return {
      state: {
        ...state,
        offeredAtWrong: task.wrongStreak,
        step: 2,
        lastPrompt: at,
      },
      prompt: 'offer-clue',
    };

  const still = at - Math.max(state.lastInteraction, state.lastPrompt);
  if (state.step === 0 && still >= GUIDE_TIMING.nudgeAfterMs)
    return { state: { ...state, step: 1, lastPrompt: at }, prompt: 'nudge' };
  if (state.step === 1 && still >= GUIDE_TIMING.clueAfterMs) {
    if (task.cluesLeft === 0) return quiet({ ...state, step: 2 });
    return {
      state: { ...state, step: 2, lastPrompt: at },
      prompt: 'offer-clue',
    };
  }
  return quiet(state);
}
