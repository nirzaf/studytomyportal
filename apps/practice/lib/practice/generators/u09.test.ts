import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { registerGenerators } from '../registry';
import { validateQuestion } from '../validate';
import { validateLessonDefinition } from '../../curriculum/validate';
import { generators as u09Gens } from './u09';
import { generators as u10Gens } from './u10';
import { generators as u11Gens } from './u11';
import { generators as u12Gens } from './u12';
import { lessons as u09Lessons } from '../../curriculum/lessons/u09';
import { lessons as u10Lessons } from '../../curriculum/lessons/u10';
import { lessons as u11Lessons } from '../../curriculum/lessons/u11';
import { lessons as u12Lessons } from '../../curriculum/lessons/u12';

const ALL_GENS = [...u09Gens, ...u10Gens, ...u11Gens, ...u12Gens];
const ALL_LESSONS = [
  ...u09Lessons,
  ...u10Lessons,
  ...u11Lessons,
  ...u12Lessons,
];

registerGenerators(ALL_GENS);

test(
  'U09-U12 generators pass fixtures and 100 deterministic seeds across demands',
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

test('U09-U12 lessons (including preserved L35 and finite-bank L40-A) validate cleanly', () => {
  assert.equal(ALL_LESSONS.length, 14);
  for (const lesson of ALL_LESSONS) {
    const issues = validateLessonDefinition(lesson, { checkGenerators: true });
    assert.deepEqual(issues, [], `${lesson.id} validation issues`);
  }
});
