import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { registerGenerators } from '../registry';
import { validateQuestion } from '../validate';
import { validateLessonDefinition } from '../../curriculum/validate';
import { generators as u13Gens } from './u13';
import { generators as u14Gens } from './u14';
import { generators as u15Gens } from './u15';
import { generators as u16Gens } from './u16';
import { lessons as u13Lessons } from '../../curriculum/lessons/u13';
import { lessons as u14Lessons } from '../../curriculum/lessons/u14';
import { lessons as u15Lessons } from '../../curriculum/lessons/u15';
import { lessons as u16Lessons } from '../../curriculum/lessons/u16';

const ALL_GENS = [...u13Gens, ...u14Gens, ...u15Gens, ...u16Gens];
const ALL_LESSONS = [
  ...u13Lessons,
  ...u14Lessons,
  ...u15Lessons,
  ...u16Lessons,
];

registerGenerators(ALL_GENS);

test('U13-U16 generators pass fixtures and 100 deterministic seeds across demands', () => {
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
});

test('U13-U16 lessons validate cleanly', () => {
  assert.equal(ALL_LESSONS.length, 8);
  for (const lesson of ALL_LESSONS) {
    const issues = validateLessonDefinition(lesson, { checkGenerators: true });
    assert.deepEqual(issues, [], `${lesson.id} validation issues`);
  }
});
