import {
  no,
  yes,
  type Control,
  type Level,
  type Setup,
  type Verdict,
} from './types';

export type LevelText = Pick<
  Level,
  'id' | 'stage' | 'name' | 'story' | 'task' | 'hints' | 'success' | 'support'
>;

/** Makes levels that share a skill and a kind of apparatus. */
export const levelsFor =
  (skill: string, mode: string) =>
  (text: LevelText, goal: Setup, start: Setup, solution: Setup): Level => ({
    ...text,
    skill,
    mode,
    goal,
    start,
    solution,
  });

/** The controls named by a level’s starting setup, in that order. */
export const controlsFor = (
  level: Level,
  all: Readonly<Record<string, Control>>,
): Control[] => Object.keys(level.start).map((key) => all[key]);

/** Splits a list that is kept as text in a level’s goal. */
export const items = (value: unknown): string[] =>
  typeof value === 'string' && value ? value.split(',') : [];

/** Picks named options, keeping the order of the list. */
export const pickOptions = (
  names: Readonly<Record<string, string>>,
  wanted: readonly string[],
): Record<string, string> =>
  Object.fromEntries(wanted.map((key) => [key, names[key]]));

/** The first control that differs from the expected setup decides the feedback. */
export function firstDifference(
  setup: Setup,
  expected: Setup,
  feedback: Readonly<Record<string, string>> | string,
): Verdict {
  for (const [key, value] of Object.entries(expected))
    if (setup[key] !== value)
      return no(typeof feedback === 'string' ? feedback : feedback[key]);
  return yes;
}
