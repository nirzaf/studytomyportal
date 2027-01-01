import { expect, test } from 'bun:test';
import { allLevels } from './engine';
import {
  digitLiftDepot as game,
  journey,
} from '@studytomy/game-engine/digit-lift-depot';
import { everySetup } from '../../tests/game-settings';
import { fileLearningRepository } from '../iprimary/files';
const columns = [
  'ones',
  'tens',
  'hundreds',
  'thousands',
  'ten-thousands',
  'hundred-thousands',
];
test('all 432 switchyard settings match independent label and marked-place arithmetic', () => {
  let checked = 0;
  for (const l of [...allLevels(game), game.design!]) {
    const n = Number(l.goal.start),
      dest = Number(l.goal.end),
      from = Number(l.goal.fromBay);
    const marked = String(n).at(-1 - from);
    expect(marked).toBeDefined();
    expect(marked).not.toBe('0');
    expect(game.evaluate(l, l.start).ok).toBe(false);
    const settings = everySetup(game, l);
    expect(settings.length).toBe(36);
    for (const s of settings) {
      const stops = s.track === 'one' ? 1 : 2;
      const multiplier = s.side === 'left' ? 10 ** stops : 1 / 10 ** stops;
      const result =
        s.side === 'left'
          ? n * (stops === 2 ? 100 : 10)
          : n / (stops === 2 ? 100 : 10);
      const tag = columns[from + (s.side === 'left' ? stops : -stops)];
      expect(game.evaluate(l, s).ok).toBe(result === dest && s.tag === tag);
      const j = journey(l, s);
      expect(j.result).toBe(result);
      if (j.via !== null)
        expect(j.via).toBe(s.side === 'left' ? n * 10 : n / 10);
      if (result === dest) {
        expect(String(dest).at(-1 - columns.indexOf(tag))).toBe(marked);
        expect(n * multiplier).toBeCloseTo(dest);
      }
      checked++;
    }
  }
  expect(checked).toBe(432);
});
test('valid alternative uses two truly different dispatches, with an observable intermediate label', () => {
  const l = game.levels.at(-1)!;
  const direct = l.solution;
  const via = { ...direct, track: 'relay' };
  expect(game.evaluate(l, via).ok).toBe(true);
  expect(game.compareEndings!.isDifferent(direct, via)).toBe(true);
  expect(game.describe(l, via)).not.toContain('Actual result');
  expect(game.describe(l, via, true)).toContain('Intermediate label: 4,060.');
  expect(game.describe(l, direct, true)).not.toContain('Intermediate label');
  const small = game.levels[0];
  expect(
    game.describe(
      small,
      { side: 'right', track: 'express', tag: 'ones' },
      true,
    ),
  ).toContain('0.53');
  expect(
    game.describe(
      small,
      { side: 'right', track: 'express', tag: 'ones' },
      true,
    ),
  ).toContain('beyond whole-number bays');
});
test('Cambridge Stage 4 lesson is source-specific, reachable, unendorsed and includes six original checks', async () => {
  const c = await fileLearningRepository('content/iprimary', 'public').load();
  const e = c.allLessons().find((r) => r.lesson.id === 'cam4-digit-lift');
  expect(e?.boards).toEqual(['cambridge-primary']);
  expect(e?.gradeLevel).toBe(4);
  expect(e?.objectiveCodes).toEqual(['4Np.02']);
  expect(e?.lesson.mapping).toBe('needs_review');
  expect(e?.lesson.requiredChecks).toHaveLength(6);
  expect(e?.lesson.curriculumRef?.sourceLocator).toContain(
    'blog.cambridgeinternational.org/',
  );
});
