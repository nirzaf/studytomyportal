import { expect, test } from 'bun:test';
import year6 from '../../content/iprimary/year-6-science.json';
import { subjectDecoder } from './schema';
import { projectLessonViewer } from './viewer';
import { scorePractice, getDistractorFeedback } from './scoring';

test('Aurora has independent answer keys for eight original Year 6 assessment items and restricted mapping', () => {
  const subject = subjectDecoder({
    value: year6,
    file: 'year-6-science',
    field: '$',
  });
  const lesson = subject.units
    .flatMap((u) => u.lessons)
    .find((l) => l.id === 'y6-aurora-switchworks')!;
  expect(lesson.mapping).toBe('needs_review');
  expect(lesson.gradeLevel).toBe(6);
  expect(lesson.boards).toEqual(['edexcel-iprimary']);
  expect(lesson.objectiveCodes).toEqual(['14.1', '14.2']);
  const qs = projectLessonViewer(lesson).practice.flatMap((b) => b.questions);
  const answers = [
    'lamp',
    'switch',
    'm',
    'both',
    'brighter',
    'slower',
    'one',
    'equal',
  ];
  expect(qs).toHaveLength(answers.length);
  expect(lesson.requiredChecks).toEqual(answers.map((_, i) => `as-q${i + 1}`));
  for (const [i, q] of qs.entries()) {
    if (q.kind !== 'multiple_choice')
      throw Error('Expected original assessment question');
    for (const o of q.options) {
      expect(scorePractice(q, o.id)).toBe(
        o.id === answers[i] ? 'correct' : 'incorrect',
      );
      if (o.id !== answers[i])
        expect(getDistractorFeedback(q, o.id)).toBeTruthy();
    }
  }
});
