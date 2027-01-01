import { changeSetup, fingerprint } from './index';
import { successLine } from './ending';
import {
  validSetup,
  type Action,
  type GameDefinition,
  type Level,
  type Setup,
} from './types';

interface Observation {
  readonly setup: Setup;
  readonly description: string;
  readonly feedback: string;
  readonly misconception: string | null;
}

/** Experiments never contain a scored session or enter the progress store. */
export interface Experiment {
  readonly level: Level;
  readonly setup: Setup;
  readonly runs: number;
  readonly latest?: Observation;
  readonly previous?: Observation;
}

export function newExperiment(level: Level): Experiment {
  return { level, setup: level.start, runs: 0 };
}

export function experiment(
  game: GameDefinition,
  state: Experiment,
  action: Extract<Action, { type: 'set' | 'test' }>,
): Experiment {
  const { level, setup, latest } = state;
  if (action.type === 'set') {
    const next = changeSetup(game, level, setup, action.key, action.value);
    return next === setup ? state : { ...state, setup: next };
  }
  if (!validSetup(game.controls(level, level.start), setup)) return state;
  if (latest && fingerprint(latest.setup) === fingerprint(setup))
    return { ...state, setup: latest.setup };
  const verdict = game.evaluate(level, setup);
  return {
    level,
    setup,
    runs: state.runs + 1,
    previous: latest,
    latest: {
      setup,
      description: game.describe(level, setup, true),
      feedback: verdict.ok
        ? successLine(game, level, setup)
        : (game.feedback?.(level, setup, verdict.misconception) ??
          game.misconceptions[verdict.misconception]),
      misconception: verdict.ok ? null : verdict.misconception,
    },
  };
}
