import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { registerGenerators } from '../registry';
import { validateQuestion } from '../validate';
import { validateLessonDefinition } from '../../curriculum/validate';
import { generators as u01Gens } from './u01';
import { generators as u02Gens } from './u02';
import { generators as u03Gens } from './u03';
import { generators as u04Gens } from './u04';
import { lessons as u01Lessons } from '../../curriculum/lessons/u01';
import { lessons as u02Lessons } from '../../curriculum/lessons/u02';
import { lessons as u03Lessons } from '../../curriculum/lessons/u03';
import { lessons as u04Lessons } from '../../curriculum/lessons/u04';

const ALL_GENS = [...u01Gens, ...u02Gens, ...u03Gens, ...u04Gens];
const ALL_LESSONS = [
  ...u01Lessons,
  ...u02Lessons,
  ...u03Lessons,
  ...u04Lessons,
];

registerGenerators(ALL_GENS);

test(
  'U01-U04 generators pass fixtures and 100 deterministic seeds across demands',
  () => {
    for (const gen of ALL_GENS) {
      assert.ok(gen.fixtures.length >= 2);
      const demands = ['fluency', 'application', 'reasoning'] as const;
      for (let seed = 1; seed <= 100; seed += 1) {
        const ctx = {
          seed,
          index: seed % 7,
          contentVersion: '1.0.0',
          mode: 'independent' as const,
          difficulty: (['foundation', 'standard', 'challenge'] as const)[
            seed % 3
          ],
          demand: demands[seed % 3],
        };
        const a = gen.generate(ctx);
        const b = gen.generate(ctx);
        assert.equal(a.fingerprint, b.fingerprint);
        const issues = [...gen.validate(a), ...validateQuestion(a)];
        assert.deepEqual(issues, [], `${gen.id} seed ${seed}`);
      }
    }
  },
  { timeout: 30_000 },
);

test('U01-U04 lessons validate structurally with registered generators', () => {
  assert.equal(ALL_LESSONS.length, 10);
  for (const lesson of ALL_LESSONS) {
    const issues = validateLessonDefinition(lesson, { checkGenerators: true });
    assert.deepEqual(issues, [], `${lesson.id} validation issues`);
  }
});
