import type {
  AttemptRecord,
  Difficulty,
  GradeResult,
  LearningMode,
  LessonDefinition,
  PracticeSession,
  QuestionItem,
} from '../curriculum/types';
import { grade } from './grade';
import { parseResponse } from './parse-response';
import { generateQuestion } from './registry';

const DEMAND_CYCLE = [
  'fluency',
  'application',
  'reasoning',
  'fluency',
] as const;

export function difficultyForMode(
  mode: Exclude<LearningMode, 'assessment'>,
): Difficulty {
  if (mode === 'guided') return 'foundation';
  if (mode === 'mastery') return 'challenge';
  return 'standard';
}

/**
 * Creates a deterministic 12-question PracticeSession round-robin over the lesson's objective IDs.
 */
export function createPracticeSession(
  lesson: LessonDefinition,
  seed: number,
  mode: Exclude<LearningMode, 'assessment'>,
  options: {
    sessionId?: string;
    nowIso?: string;
    count?: number;
    mix?: LessonDefinition;
  } = {},
): PracticeSession {
  const objectives = lesson.objectives;
  if (objectives.length === 0) {
    throw new RangeError(`Lesson ${lesson.id} has no objectives.`);
  }
  const questions: QuestionItem[] = [];
  const totalQuestions = options.count ?? 12;
  const difficulty = difficultyForMode(mode);

  for (let i = 0; i < totalQuestions; i += 1) {
    const source = options.mix && i % 2 === 1 ? options.mix : lesson;
    const obj =
      source.objectives[
        (options.mix ? Math.floor(i / 2) : i) % source.objectives.length
      ];
    const cycle = Math.floor(i / objectives.length);
    const demand =
      difficulty === 'challenge'
        ? 'reasoning'
        : DEMAND_CYCLE[cycle % DEMAND_CYCLE.length];
    const q = generateQuestion(obj.generatorId, {
      seed,
      index: i + 1,
      contentVersion: source.contentVersion,
      mode,
      difficulty,
      demand,
    });
    questions.push(q);
  }

  return {
    id: options.sessionId ?? crypto.randomUUID(),
    lessonId: lesson.id,
    seed,
    mode,
    state: 'answering',
    questions,
    currentIndex: 0,
    drafts: {},
    responses: {},
    attemptIds: [],
    submittedQuestionIds: [],
    hintsUsed: {},
    revealedQuestionIds: [],
    startedAt: options.nowIso ?? new Date().toISOString(),
    completedAt: null,
  };
}

export function updatePracticeDraft(
  session: PracticeSession,
  questionId: string,
  rawResponse: string,
): PracticeSession {
  if (session.state === 'completed') return session;
  return {
    ...session,
    drafts: {
      ...session.drafts,
      [questionId]: rawResponse,
    },
  };
}

/** The first guided clue is visible before the learner asks for help. */
export function visibleHintCount(session: PracticeSession, questionId: string) {
  return Math.max(
    session.mode === 'guided' ? 1 : 0,
    session.hintsUsed[questionId] ?? 0,
  );
}

export function requestPracticeHint(
  session: PracticeSession,
  questionId: string,
): PracticeSession {
  if (session.state === 'completed') return session;
  const prev = visibleHintCount(session, questionId);
  const nextCount = Math.min(2, prev + 1);
  return {
    ...session,
    hintsUsed: {
      ...session.hintsUsed,
      [questionId]: nextCount,
    },
  };
}

export function revealPracticeSolution(
  session: PracticeSession,
  questionId: string,
): PracticeSession {
  if (session.state === 'completed') return session;
  const revealedQuestionIds = session.revealedQuestionIds.includes(questionId)
    ? session.revealedQuestionIds
    : [...session.revealedQuestionIds, questionId];
  return {
    ...session,
    state: 'feedback',
    revealedQuestionIds,
  };
}

/** Records model exploration without mutating the authored question snapshot. */
export function markPracticeModelExplored(
  session: PracticeSession,
  questionId: string,
): PracticeSession {
  if (session.state === 'completed') return session;
  const exploredQuestionIds = session.exploredQuestionIds ?? [];
  if (exploredQuestionIds.includes(questionId)) {
    return session.activeExploreQuestionId === questionId
      ? session
      : { ...session, activeExploreQuestionId: questionId };
  }
  return {
    ...session,
    exploredQuestionIds: [...exploredQuestionIds, questionId],
    activeExploreQuestionId: questionId,
  };
}

export function setPracticeExplorationMode(
  session: PracticeSession,
  questionId: string,
  exploring: boolean,
): PracticeSession {
  if (session.state === 'completed') return session;
  if (exploring) return markPracticeModelExplored(session, questionId);
  if (session.activeExploreQuestionId !== questionId) return session;
  return { ...session, activeExploreQuestionId: null };
}

export interface SubmitPracticeResult {
  session: PracticeSession;
  attempt: AttemptRecord | null;
  result: GradeResult;
}

export function submitPracticeAnswer(
  session: PracticeSession,
  rawResponse: string,
  options: { attemptId?: string; nowIso?: string } = {},
): SubmitPracticeResult {
  const question = session.questions[session.currentIndex];
  if (!question || session.state === 'completed') {
    return {
      session,
      attempt: null,
      result: {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Session is already complete.',
      },
    };
  }

  if (session.activeExploreQuestionId === question.id) {
    return {
      session,
      attempt: null,
      result: {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Switch to Answer mode before submitting this response.',
      },
    };
  }

  const parsed = parseResponse(rawResponse, question);
  const result = grade(question, parsed);

  if (result.outcome === 'invalid') {
    return {
      session: updatePracticeDraft(session, question.id, rawResponse),
      attempt: null,
      result,
    };
  }

  const alreadySubmitted = session.submittedQuestionIds.includes(question.id);
  const isRetry = alreadySubmitted && session.state === 'feedback';

  // Idempotent guard if called twice while already transitioning or for identical state
  if (alreadySubmitted && session.state === 'answering') {
    return {
      session: { ...session, state: 'feedback' },
      attempt: null,
      result,
    };
  }

  const attemptId = options.attemptId ?? crypto.randomUUID();
  const hintsCount = visibleHintCount(session, question.id);
  const solutionViewed = session.revealedQuestionIds.includes(question.id);
  const exploredModel =
    session.exploredQuestionIds?.includes(question.id) ?? false;

  const attempt: AttemptRecord = {
    id: attemptId,
    sessionId: session.id,
    recordedAt: options.nowIso ?? new Date().toISOString(),
    question,
    response: result.normalized,
    rawResponse,
    outcome: result.outcome,
    earnedMarks: result.earnedMarks,
    hintsUsed: hintsCount,
    solutionViewed,
    firstSubmission: !isRetry && !alreadySubmitted,
    exploredModel,
  };

  const nextSubmitted = alreadySubmitted
    ? session.submittedQuestionIds
    : [...session.submittedQuestionIds, question.id];

  const nextSession: PracticeSession = {
    ...session,
    state: 'feedback',
    drafts: {
      ...session.drafts,
      [question.id]: rawResponse,
    },
    responses: result.normalized
      ? { ...session.responses, [question.id]: result.normalized }
      : session.responses,
    attemptIds: [...session.attemptIds, attempt.id],
    submittedQuestionIds: nextSubmitted,
  };

  return { session: nextSession, attempt, result };
}

export function advancePracticeSession(
  session: PracticeSession,
  nowIso?: string,
): PracticeSession {
  if (session.state !== 'feedback') return session;
  const nextIndex = session.currentIndex + 1;
  if (nextIndex >= session.questions.length) {
    return {
      ...session,
      state: 'completed',
      completedAt: nowIso ?? new Date().toISOString(),
    };
  }
  return {
    ...session,
    state: 'answering',
    currentIndex: nextIndex,
  };
}
