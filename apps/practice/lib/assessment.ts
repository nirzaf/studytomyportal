import { buildAssessmentSpecsFor } from './curriculum/assessments-data';
import { curriculumManifest } from './curriculum/manifest';
import type {
  AssessmentSession,
  AssessmentSpec,
  AttemptRecord,
  QuestionItem,
} from './curriculum/types';
import { grade } from './practice/grade';
import { parseResponse } from './practice/parse-response';
import { generateQuestion } from './practice/registry';

export function buildAssessmentSpecs(): readonly AssessmentSpec[] {
  return buildAssessmentSpecsFor(
    curriculumManifest.units,
    curriculumManifest.lessons,
  );
}

export const ASSESSMENT_SPECS: readonly AssessmentSpec[] =
  curriculumManifest.assessments;

export function getAssessmentSpec(routeKeyOrId: string): AssessmentSpec | null {
  return (
    ASSESSMENT_SPECS.find(
      (s) => s.routeKey === routeKeyOrId || s.id === routeKeyOrId,
    ) ?? null
  );
}

export function createAssessmentSession(
  spec: AssessmentSpec,
  seed: number,
  options: {
    sessionId?: string;
    nowIso?: string;
    contentVersion?: string;
  } = {},
): AssessmentSession {
  const cv = options.contentVersion ?? '1.0.0';
  const questions: QuestionItem[] = spec.slots.map((slot, idx) =>
    generateQuestion(slot.generatorId, {
      seed,
      index: idx + 1,
      contentVersion: cv,
      mode: 'assessment',
      difficulty: slot.difficulty,
      demand: slot.demand,
    }),
  );

  return {
    id: options.sessionId ?? crypto.randomUUID(),
    assessmentId: spec.id,
    seed,
    state: 'in-progress',
    questions,
    responses: {},
    drafts: {},
    currentIndex: 0,
    startedAt: options.nowIso ?? new Date().toISOString(),
    submittedAt: null,
    earnedMarks: null,
  };
}

export function saveAssessmentResponse(
  session: AssessmentSession,
  questionId: string,
  rawResponse: string,
): AssessmentSession {
  if (session.state === 'submitted') return session;
  const question = session.questions.find((q) => q.id === questionId);
  const nextDrafts = { ...session.drafts, [questionId]: rawResponse };
  if (!question) {
    return { ...session, drafts: nextDrafts };
  }
  const parsed = parseResponse(rawResponse, question);
  const nextResponses = { ...session.responses };
  if (parsed.value !== null && parsed.error === null) {
    nextResponses[questionId] = parsed.value;
  } else {
    delete nextResponses[questionId];
  }
  return {
    ...session,
    drafts: nextDrafts,
    responses: nextResponses,
  };
}

export function submitAssessment(
  session: AssessmentSession,
  options: { nowIso?: string } = {},
): {
  session: AssessmentSession;
  attempts: readonly AttemptRecord[];
  breakdown: readonly {
    question: QuestionItem;
    outcome: AttemptRecord['outcome'];
    earnedMarks: number;
    feedback: string;
  }[];
} {
  const nowIso = options.nowIso ?? new Date().toISOString();
  if (session.state === 'submitted') {
    const breakdown = session.questions.map((q) => {
      const raw = session.drafts[q.id] ?? '';
      const res = grade(q, parseResponse(raw, q));
      return {
        question: q,
        outcome: res.outcome,
        earnedMarks: res.earnedMarks,
        feedback: res.feedback,
      };
    });
    return { session, attempts: [], breakdown };
  }

  let totalEarned = 0;
  const attempts: AttemptRecord[] = [];
  const breakdown: {
    question: QuestionItem;
    outcome: AttemptRecord['outcome'];
    earnedMarks: number;
    feedback: string;
  }[] = [];

  for (const q of session.questions) {
    const raw = session.drafts[q.id] ?? '';
    const parsed = parseResponse(raw, q);
    const res = grade(q, parsed);
    const marks = res.outcome === 'correct' ? 1 : 0;
    totalEarned += marks;
    breakdown.push({
      question: q,
      outcome: res.outcome,
      earnedMarks: marks,
      feedback: res.feedback,
    });
    attempts.push({
      id: `assess:${session.id}:${q.id}`,
      sessionId: session.id,
      recordedAt: nowIso,
      question: q,
      response: res.normalized,
      rawResponse: raw,
      outcome: res.outcome,
      earnedMarks: marks,
      hintsUsed: 0,
      solutionViewed: false,
      firstSubmission: true,
    });
  }

  const submittedSession: AssessmentSession = {
    ...session,
    state: 'submitted',
    submittedAt: nowIso,
    earnedMarks: totalEarned,
  };

  return { session: submittedSession, attempts, breakdown };
}
