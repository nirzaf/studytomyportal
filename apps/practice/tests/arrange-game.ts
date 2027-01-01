import { expect, type Locator } from '@playwright/test';
import type { GameDefinition, Level, Setup } from '../lib/games/types';

export async function arrange(
  viewer: Locator,
  game: GameDefinition,
  level: Level,
  setup: Setup,
  initial: Setup = level.start,
  locked: readonly string[] = [],
) {
  // Some labels follow earlier choices, so read each control as it now stands.
  let current: Setup = initial;
  for (const { key } of game.controls(level, level.start)) {
    if (locked.includes(key)) continue;
    const control = game
      .controls(level, current)
      .find((item) => item.key === key);
    if (!control) throw new Error(`No control ${key}`);
    const value = setup[control.key];
    current = { ...current, [key]: value };
    if (control.kind === 'range') {
      const slider = viewer.getByRole('slider', {
        name: control.label,
        exact: true,
      });
      await slider.fill(String(value));
      await expect(slider).toHaveValue(String(value));
    } else {
      const option = control.options.find((item) => item.value === value);
      if (!option) throw new Error(`No option for ${control.label}: ${value}`);
      const button = viewer
        .getByRole('group', { name: control.label, exact: true })
        .getByRole('button', { name: option.label, exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
    }
  }
}
