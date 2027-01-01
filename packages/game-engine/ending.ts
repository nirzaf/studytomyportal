/**
 * The unscored ending comparison offered at recap by games that define
 * `ending`. Everything here is pure and works on its own small state, so a
 * practice copy of the finale can never touch the scored session, its XP,
 * badges, review queue or saved progress.
 */
import type { Session } from '@studytomy/game-engine';
import {
  validSetup,
  type GameDefinition,
  type Level,
  type Setup,
  type Value,
} from './types';

/** The final core level, whose solved setup is the learner’s ending. */
export function finaleOf(game: GameDefinition): Level {
  return game.levels[game.levels.length - 1];
}

/** The success line for a solved setup, resolved per outcome where a game can. */
export function successLine(
  game: GameDefinition,
  level: Level,
  setup: Setup,
): string {
  return (
    game.successFor?.(level, setup) ??
    game.successLine?.(level, setup) ??
    level.success
  );
}

/**
 * The learner’s actual ending, taken from a test that has just solved the
 * final core level in this run. Returns null for any other test, and for
 * games without an ending comparison.
 */
export function capturedEnding(
  game: GameDefinition,
  before: Session,
  after: Session,
): Setup | null {
  if (!game.ending || before.phase !== 'play') return null;
  if (before.outcome === 'solved' || after.outcome !== 'solved') return null;
  const id = before.queue[before.index];
  return id === finaleOf(game).id ? after.setup : null;
}

export interface Practice {
  readonly setup: Setup;
  readonly hints: number;
  readonly unsuccessful: number;
  readonly outcome: Session['outcome'];
  readonly misconception: string | null;
  readonly lastTested: string | null;
  /** Increases with each real test, so the scene can replay its animation. */
  readonly runs: number;
  /** The name of the learner's first ending, which the practice copy must differ from. */
  readonly first: string | null;
  /** True when a test rebuilt the first ending instead of finding another. */
  readonly sameEnding: boolean;
}

export type PracticeAction =
  | { readonly type: 'set'; readonly key: string; readonly value: Value }
  | { readonly type: 'test' }
  | { readonly type: 'hint' };

function fingerprint(setup: Setup): string {
  return JSON.stringify(
    Object.entries(setup).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
}

/** A fresh practice copy of the finale, starting from the other ending. */
export function startPractice(game: GameDefinition, solved: Setup): Practice {
  const finale = finaleOf(game);
  const start = game.ending ? game.ending.alternate(solved) : finale.start;
  return {
    setup: game.settle ? game.settle(finale, start) : start,
    hints: 0,
    unsuccessful: 0,
    outcome: 'none',
    misconception: null,
    lastTested: null,
    runs: 0,
    first: game.ending ? game.ending.name(finale, solved) : null,
    sameEnding: false,
  };
}

/** The same edit, hint and test rules as a scored level, without any scoring. */
export function reducePractice(
  game: GameDefinition,
  state: Practice,
  action: PracticeAction,
): Practice {
  const finale = finaleOf(game);
  const solved = state.outcome === 'solved';
  switch (action.type) {
    case 'set': {
      if (solved) return state;
      const changed = { ...state.setup, [action.key]: action.value };
      if (!validSetup(game.controls(finale, state.setup), changed))
        return state;
      return {
        ...state,
        setup: game.settle ? game.settle(finale, changed) : changed,
        outcome: 'none',
        sameEnding: false,
      };
    }
    case 'hint':
      return solved || state.hints >= finale.hints.length
        ? state
        : { ...state, hints: state.hints + 1 };
    case 'test': {
      if (
        solved ||
        !validSetup(game.controls(finale, finale.start), state.setup)
      )
        return state;
      const print = fingerprint(state.setup);
      if (print === state.lastTested) return { ...state, outcome: 'unchanged' };
      const verdict = game.evaluate(finale, state.setup);
      const tested = {
        ...state,
        lastTested: print,
        runs: state.runs + 1,
        sameEnding: false,
      };
      if (
        verdict.ok &&
        state.first !== null &&
        game.ending?.name(finale, state.setup) === state.first
      )
        return {
          ...tested,
          outcome: 'try-again',
          misconception: null,
          sameEnding: true,
        };
      return verdict.ok
        ? { ...tested, outcome: 'solved', misconception: null }
        : {
            ...tested,
            outcome: 'try-again',
            unsuccessful: state.unsuccessful + 1,
            misconception: verdict.misconception,
          };
    }
  }
}
