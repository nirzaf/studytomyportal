import { expect, test } from 'bun:test';
import year6 from '../../content/iprimary/year-6-science.json';
import year5 from '../../content/iprimary/year-5-science.json';
import { subjectDecoder } from './schema';
import { projectLessonViewer } from './viewer';
import { scorePractice, getDistractorFeedback } from './scoring';

test('the Year 6 source-linked lesson has all five Topic 5 identifiers and eight independent answer keys', () => {
  const subject = subjectDecoder({
    value: year6,
    file: 'year-6-science',
    field: '$',
  });
  const lesson = subject.units
    .flatMap((u) => u.lessons)
    .find((l) => l.id === 'y6-microbe-commons')!;
  expect(lesson.mapping).toBe('needs_review');
  expect(lesson.gradeLevel).toBe(6);
  expect(lesson.objectiveCodes).toEqual(['5.1', '5.2', '5.3', '5.4', '5.5']);
  expect(lesson.boards).toEqual(['edexcel-iprimary']);
  const qs = projectLessonViewer(lesson).practice.flatMap((b) => b.questions);
  const answers: Record<string, string> = {
    'y6mc-q1': 'fungus',
    'y6mc-q2': 'varied',
    'y6mc-q3': 'multiply',
    'y6mc-q4': 'hygiene',
    'y6mc-q5': 'slow',
    'y6mc-q6': 'soil',
    'y6mc-q7': 'both',
    'y6mc-q8': 'virus',
  };
  expect(qs).toHaveLength(8);
  expect(lesson.requiredChecks).toEqual(Object.keys(answers));
  for (const q of qs) {
    expect(q.kind).toBe('multiple_choice');
    if (q.kind !== 'multiple_choice')
      throw Error('Expected original multiple-choice question');
    for (const option of q.options) {
      expect(scorePractice(q, option.id)).toBe(
        option.id === answers[q.id] ? 'correct' : 'incorrect',
      );
      if (option.id !== answers[q.id])
        expect(getDistractorFeedback(q, option.id)).toBeTruthy();
    }
  }
});

test('the same Year 5 lesson retains its vocabulary IDs while examples do not define every solute as solid', () => {
  const subject = subjectDecoder({
    value: year5,
    file: 'year-5-science',
    field: '$',
  });
  const lesson = subject.units
    .flatMap((u) => u.lessons)
    .find((l) => l.id === 'y5-edexcel-mixing-separating')!;
  const vocab = lesson.blocks.find((b) => b.kind === 'vocabulary');
  if (!vocab || vocab.kind !== 'vocabulary') throw Error('Missing vocabulary');
  expect(vocab.terms.find((t) => t.id === 'solute')?.definition).toBe(
    'A substance dissolved in a solvent; in our examples it is solid salt or sugar.',
  );
  expect(vocab.terms.find((t) => t.id === 'solvent')?.definition).toBe(
    'The substance in which a solute dissolves; water is the solvent in our examples.',
  );
  expect(lesson.assessmentVersion).toBe(1);
});
