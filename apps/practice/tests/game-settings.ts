import type { GameDefinition, Level, Setup } from '../lib/games/types';
/** Every setup a learner can reach with the controls. */
export function everySetup(game: GameDefinition, level: Level): Setup[] {
  let setups: Setup[] = [level.start];
  for (const control of game.controls(level, level.start)) {
    const values =
      control.kind === 'choice'
        ? control.options.map(({ value }) => value)
        : Array.from(
            { length: (control.max - control.min) / control.step + 1 },
            (_, i) => control.min + i * control.step,
          );
    setups = setups.flatMap((setup) =>
      values.map((value) => ({ ...setup, [control.key]: value })),
    );
  }
  return setups.map((setup) => game.settle?.(level, setup) ?? setup);
}

/**
 * The same Cartesian product and settle operation as everySetup, streamed to
 * a synchronous consumer. Exhaustive feedback checks need not retain millions
 * of objects or delegate every leaf through a chain of generators.
 */
export function forEachSetup(
  game: GameDefinition,
  level: Level,
  visit: (setup: Setup) => void,
): number {
  const controls = game.controls(level, level.start).map((control) => ({
    key: control.key,
    values:
      control.kind === 'choice'
        ? control.options.map((o) => o.value)
        : Array.from(
            { length: (control.max - control.min) / control.step + 1 },
            (_, i) => control.min + i * control.step,
          ),
  }));
  const setup = { ...level.start };
  let count = 0;
  function walk(index: number): void {
    if (index === controls.length) {
      const value = { ...setup };
      visit(game.settle?.(level, value) ?? value);
      count++;
      return;
    }
    const { key, values } = controls[index];
    for (const v of values) {
      setup[key] = v;
      walk(index + 1);
    }
  }
  walk(0);
  return count;
}
