import { expect, test } from 'bun:test';
import { GAME_IDS, isGameId } from '@studytomy/game-engine/ids';
import { games as definitions } from '@studytomy/game-engine/games';
import { loadGame } from '@studytomy/game-player/load';
import { games } from './index';

test('every Practice game uses the shared rules and its own lazy interactive scene', async () => {
  expect(GAME_IDS).toHaveLength(113);
  expect(new Set(GAME_IDS).size).toBe(GAME_IDS.length);
  expect(Object.keys(definitions).sort()).toEqual([...GAME_IDS].sort());
  for (const id of GAME_IDS) {
    const loaded = await loadGame(id);
    expect(loaded.game).toBe(games[id]);
    expect(loaded.game).toBe(definitions[id]);
    expect(loaded.game.id).toBe(id);
    expect(typeof loaded.Scene).toBe('function');
    expect(loaded.game.levels).toHaveLength(8);
  }
});

test('anonymous input can only select a registered game', async () => {
  for (const id of [
    'constructor',
    '__proto__',
    'toString',
    '../games',
    '',
    'missing-game',
  ]) {
    expect(isGameId(id)).toBe(false);
    await expect(loadGame(id)).rejects.toThrow('Unknown game');
  }
});

import { catalogue } from '@studytomy/game-engine/catalogue';
import { experiment, newExperiment } from '@studytomy/game-engine/lab';
import { buildGameCards } from '../../scripts/game-cards';

test('Portal gallery matches every Practice lesson, subject and illustration', async () => {
  expect(catalogue).toEqual(await buildGameCards());
  expect(catalogue.map((card) => card.id).sort()).toEqual([...GAME_IDS].sort());
});

test('each core scenario supports repeatable, ungraded lab experiments', () => {
  for (const game of Object.values(definitions)) {
    for (const level of game.levels) {
      const initial = newExperiment(level);
      expect(
        experiment(game, initial, { type: 'set', key: '__invalid', value: 1 }),
      ).toBe(initial);
      const first = experiment(game, initial, { type: 'test' });
      expect(first.runs).toBe(1);
      expect(first.latest?.description).toBe(
        game.describe(level, level.start, true),
      );
      expect(first.latest?.feedback).toBeTruthy();
      expect(experiment(game, first, { type: 'test' }).runs).toBe(1);
      const solved = experiment(
        game,
        { ...first, setup: level.solution },
        { type: 'test' },
      );
      expect(solved.latest?.misconception).toBeNull();
      expect(solved.previous).toBe(first.latest);
      expect(solved.runs).toBe(2);
      expect(solved).not.toHaveProperty('results');
      const changed = experiment(
        game,
        { ...solved, setup: level.start },
        { type: 'test' },
      );
      expect(changed.runs).toBe(3);
      expect(changed.previous).toBe(solved.latest);
      expect(changed.latest).toEqual(first.latest);
    }
  }
});
