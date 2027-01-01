import { expect, test } from 'bun:test';
import year6 from '../../content/iprimary/year-6-science.json';
import { subjectDecoder } from './schema';
import { projectLessonViewer } from './viewer';
import { scorePractice, getDistractorFeedback } from './scoring';

test('Slipstream maps only the Pearson Year 6 source-linked topic and validates eight independent original answer keys', () => {
  const s = subjectDecoder({
    value: year6,
    file: 'year-6-science',
    field: '$',
  });
  const lesson = s.units
    .flatMap((u) => u.lessons)
    .find((l) => l.id === 'y6-slipstream-station')!;
  expect(lesson.mapping).toBe('needs_review');
  expect(lesson.gradeLevel).toBe(6);
  expect(lesson.boards).toEqual(['edexcel-iprimary']);
  expect(lesson.objectiveCodes).toEqual(
    Array.from({ length: 8 }, (_, i) => `16.${i + 1}`),
  );
  const qs = projectLessonViewer(lesson).practice.flatMap((b) => b.questions);
  const answers = [
    'gravity',
    'newtons',
    'steady',
    'oil',
    'drain',
    'both',
    'left',
    'shape',
  ];
  expect(qs.map((q) => q.id)).toEqual(
    Array.from({ length: 8 }, (_, i) => `ss-q${i + 1}`),
  );
  for (const [index, q] of qs.entries()) {
    if (q.kind !== 'multiple_choice') throw Error('Unexpected question type');
    expect(q.answerId).toBe(answers[index]);
    expect(scorePractice(q, q.answerId)).toBe('correct');
    for (const wrong of q.options.filter((o) => o.id !== q.answerId)) {
      expect(scorePractice(q, wrong.id)).toBe('incorrect');
      expect(getDistractorFeedback(q, wrong.id)).toBeTruthy();
    }
  }
});
