import { test, expect } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Scene } from '@studytomy/game-player/scenes/undo-machine.tsx';
import { everySetup } from '../../tests/game-settings';
import { allLevels } from './engine';
import { undoMachine as game } from '@studytomy/game-engine/undo-machine';
import { type Level, type Setup } from './types';

const picture = (level: Level, setup: Setup, tested: boolean) =>
  renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level,
        setup,
        outcome: tested ? 'try-again' : 'none',
        onSet: () => {},
        misconception: null,
      }),
    ),
  );

test('every reachable chemistry test describes the same observation as the picture, only after checking', () => {
  let count = 0;
  for (const level of allLevels(game)) {
    if (level.mode === 'pair') continue;
    for (const setup of everySetup(game, level)) {
      const actions: Record<string, string> = {
        ice: 'cool',
        salt: 'evaporate',
        butter: 'warm',
        toast: 'none',
        chocolate: 'cool',
      };
      const right = actions[String(level.goal.change)];
      const label =
        level.mode === 'undo'
          ? right === setup.action && right !== 'none'
            ? 'Undone!'
            : right === 'none' && setup.action !== 'none'
              ? 'Jammed!'
              : setup.action === 'none'
                ? 'Stopped'
                : 'Not reversed'
          : level.mode === 'mix'
            ? setup.liquid === 'vinegar' && setup.powder === 'bicarb'
              ? 'New gas!'
              : setup.liquid === 'oil' || setup.powder === 'sand'
                ? 'No visible change'
                : 'It dissolved'
            : (
                  level.goal.protect
                    ? setup.coat !== 'paint'
                    : setup.metal === 'iron' &&
                      setup.water === 'wet' &&
                      setup.air === 'open'
                )
              ? 'Rust!'
              : 'No rust';
      expect(game.describe(level, setup, false)).not.toContain('Observed:');
      expect(picture(level, setup, false)).not.toContain('data-observation=');
      expect(game.describe(level, setup, true)).toContain('Observed: ' + label);
      expect(picture(level, setup, true)).toContain(
        `data-observation="${label}"`,
      );
      count++;
    }
  }
  expect(count).toBe(80);
});
