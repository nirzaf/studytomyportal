import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { registerGenerators } from '../registry';
import { validateQuestion } from '../validate';
import { validateLessonDefinition } from '../../curriculum/validate';
import { generators as u05Gens } from './u05';
import { generators as u06Gens } from './u06';
import { generators as u07Gens } from './u07';
import { generators as u08Gens } from './u08';
import { lessons as u05Lessons } from '../../curriculum/lessons/u05';
import { lessons as u06Lessons } from '../../curriculum/lessons/u06';
import { lessons as u07Lessons } from '../../curriculum/lessons/u07';
import { lessons as u08Lessons } from '../../curriculum/lessons/u08';

const ALL_GENS = [...u05Gens, ...u06Gens, ...u07Gens, ...u08Gens];
const ALL_LESSONS = [
  ...u05Lessons,
  ...u06Lessons,
  ...u07Lessons,
  ...u08Lessons,
];

registerGenerators(ALL_GENS);

test(
  'U05-U08 generators pass fixtures and 100 deterministic seeds across demands',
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

test('U05-U08 lessons validate structurally with registered generators', () => {
  assert.equal(ALL_LESSONS.length, 16);
  for (const lesson of ALL_LESSONS) {
    const issues = validateLessonDefinition(lesson, { checkGenerators: true });
    assert.deepEqual(issues, [], `${lesson.id} validation issues`);
  }
});
