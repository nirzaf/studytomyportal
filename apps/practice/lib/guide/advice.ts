import type {
  GradeResult,
  PracticeSession,
  QuestionItem,
} from '../curriculum/types';
import type { tally } from '../progress/insights';

export interface Support {
  note?: string;
  steps?: readonly string[];
  lesson?: string;
  game?: 'bridge' | 'circuits';
  level?: 'guided' | 'independent' | 'mastery';
  daily?: boolean;
}
export function pattern(
  model: QuestionItem['model'],
  feedback: GradeResult | null,
) {
  if (
    !feedback ||
    feedback.outcome !== 'incorrect' ||
    feedback.normalized?.kind !== 'rational' ||
    model.solver !== 'equivalentFraction'
  )
    return;
  const { value, multiplier, query } = model.args;
  const submitted = feedback.normalized.value;
  if (
    submitted.d !== 1 ||
    multiplier <= 1 ||
    (query !== 'missing-denominator' && query !== 'missing-numerator')
  )
    return;
  const missingTop = query === 'missing-numerator';
  const same = missingTop ? value.n : value.d;
  const known = missingTop ? value.d : value.n;
  if (submitted.n === same)
    return 'Only one part has changed. What must happen to the other part to keep the shaded length the same?';
  if (submitted.n === same + known * (multiplier - 1))
    return 'It looks as if you added the same amount to both parts. Try scaling both parts by the same factor instead.';
}
export function advice(
  session: PracticeSession,
  score: ReturnType<typeof tally>,
  feedback: GradeResult | null,
  wrong: number,
): Support {
  const q =
    session.state === 'completed'
      ? undefined
      : session.questions[session.currentIndex];
  const lesson = q?.lessonId ?? score.mistakes[0]?.lessonId ?? session.lessonId;
  const game = /^L(1[7-9]|2[0-2])$/.test(lesson) ? 'bridge' : undefined;
  const steps =
    q &&
    session.state === 'feedback' &&
    session.submittedQuestionIds.includes(q.id) &&
    session.revealedQuestionIds.includes(q.id)
      ? q.solution.map((step) =>
          [step.text, step.equation].filter(Boolean).join(' '),
        )
      : undefined;
  const specific =
    q && session.state === 'feedback' ? pattern(q.model, feedback) : undefined;
  if (wrong >= 2 || (!q && score.mistakes.length))
    return {
      lesson,
      game,
      steps,
      level: 'guided',
      note:
        specific ??
        'Take a fresh look at the worked example in the lesson. Then try a short guided round.',
    };
  if (
    score.attempted >= 3 &&
    score.first === score.attempted &&
    !score.assisted &&
    session.mode !== 'mastery'
  )
    return {
      lesson,
      game,
      steps,
      level: session.mode === 'guided' ? 'independent' : 'mastery',
      note: 'You solved several on your first try. Ready for a little more challenge?',
    };
  return {
    lesson,
    game,
    steps,
    note:
      specific ??
      (wrong
        ? 'Try one small change. Compare your next step with the last clue.'
        : !q
          ? 'Revisit one example from this round or try the daily challenge.'
          : undefined),
  };
}
