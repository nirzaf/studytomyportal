'use client';

import { Completion } from './Completion';
import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import type {
  AssessmentSession,
  AssessmentSpec,
  AttemptRecord,
  LessonId,
  ObjectiveId,
  QuestionItem,
} from '@/lib/curriculum/types';
import { useProgress } from '@/hooks/use-progress';
import { ensureUnitGenerators } from '@/lib/practice/registry';
import {
  createAssessmentSession,
  saveAssessmentResponse,
  submitAssessment,
} from '@/lib/assessment';
import { QuestionView } from '@/components/practice/QuestionView';
import { formatAnswerBrief } from '@/components/LessonStudio';

export interface AssessmentPlayerProps {
  spec: AssessmentSpec;
  seed?: number;
  initialSession?: AssessmentSession;
}

function tryCreateAssessment(
  spec: AssessmentSpec,
  seed: number,
): { session: AssessmentSession | null; error: string | null } {
  try {
    return {
      session: createAssessmentSession(spec, seed),
      error: null,
    };
  } catch (err) {
    return {
      session: null,
      error:
        err instanceof Error
          ? err.message
          : 'Assessment questions unavailable.',
    };
  }
}

export function AssessmentPlayer({
  spec,
  seed = 20261206,
  initialSession,
}: AssessmentPlayerProps) {
  const {
    hydrated,
    state: progressState,
    addAttempt,
    saveAssessmentSession,
  } = useProgress();

  const [sessionState, setSessionState] = useState<{
    session: AssessmentSession | null;
    error: string | null;
  }>(() =>
    initialSession && initialSession.assessmentId === spec.id
      ? { session: initialSession, error: null }
      : tryCreateAssessment(spec, seed),
  );
  const [breakdown, setBreakdown] = useState<
    readonly {
      question: QuestionItem;
      outcome: AttemptRecord['outcome'];
      earnedMarks: number;
      feedback: string;
    }[]
  >([]);
  const [hydratedSpecId, setHydratedSpecId] = useState('');

  useEffect(() => {
    void Promise.all(spec.unitIds.map(ensureUnitGenerators)).then(() => {
      setSessionState((prev) =>
        prev.session ? prev : tryCreateAssessment(spec, seed),
      );
    });
  }, [spec, seed]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    if (hydratedSpecId === spec.id) return;
    setHydratedSpecId(spec.id);
    const saved = progressState.assessments.find(
      (a) => a.assessmentId === spec.id,
    );
    const cur = sessionRef.current;
    const curDirty =
      cur && (Object.keys(cur.drafts).length > 0 || cur.state === 'submitted');
    if (curDirty && cur) {
      saveAssessmentSession(cur);
    } else if (saved) {
      setSessionState({ session: saved, error: null });
      if (saved.state === 'submitted') {
        const res = submitAssessment(saved);
        setBreakdown(res.breakdown);
      }
    } else if (initialSession && initialSession.assessmentId === spec.id) {
      const target = cur ?? initialSession;
      if (!cur) {
        setSessionState({ session: initialSession, error: null });
      }
      saveAssessmentSession(target);
    } else {
      void Promise.all(spec.unitIds.map(ensureUnitGenerators)).then(() => {
        const created = tryCreateAssessment(spec, seed);
        setSessionState(created);
        if (created.session) {
          saveAssessmentSession(created.session);
        }
      });
    }
  }, [
    hydrated,
    hydratedSpecId,
    spec,
    seed,
    initialSession,
    progressState.assessments,
    saveAssessmentSession,
  ]);

  const { session, error } = sessionState;
  const sessionRef = useRef(session);
  sessionRef.current = session;

  if (error || !session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
        <h1 className="text-xl font-bold text-slate-950 font-display">
          {spec.title}
        </h1>
        <p className="text-sm text-amber-900">
          {error ?? 'This assessment is not ready yet.'}
        </p>
        <a
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold"
        >
          Back to Curriculum Map
        </a>
      </div>
    );
  }

  const currentQuestion = session.questions[session.currentIndex];
  const isSubmitted = session.state === 'submitted';

  const handleDraftChange = (questionId: string, raw: string) => {
    const next = saveAssessmentResponse(session, questionId, raw);
    setSessionState({ session: next, error: null });
    if (hydrated) {
      saveAssessmentSession(next);
    }
  };

  const handleSelectIndex = (idx: number) => {
    const next: AssessmentSession = { ...session, currentIndex: idx };
    setSessionState({ session: next, error: null });
  };

  const handleSubmitAll = () => {
    const res = submitAssessment(session);
    setSessionState({ session: res.session, error: null });
    setBreakdown(res.breakdown);
    if (hydrated) {
      saveAssessmentSession(res.session);
      for (const att of res.attempts) {
        addAttempt(att);
      }
    }
  };

  const handleRetake = () => {
    const fresh = tryCreateAssessment(spec, seed + 1);
    setSessionState(fresh);
    setBreakdown([]);
    if (fresh.session && hydrated) {
      saveAssessmentSession(fresh.session);
    }
  };

  const answeredCount = session.questions.filter(
    (q) => (session.drafts[q.id] ?? '').trim().length > 0,
  ).length;

  const groupedByObjective = breakdown.reduce<
    Map<ObjectiveId, { lessonId: LessonId; correct: number; total: number }>
  >((acc, item) => {
    const prev = acc.get(item.question.objectiveId) ?? {
      lessonId: item.question.lessonId,
      correct: 0,
      total: 0,
    };
    acc.set(item.question.objectiveId, {
      lessonId: item.question.lessonId,
      correct: prev.correct + (item.outcome === 'correct' ? 1 : 0),
      total: prev.total + 1,
    });
    return acc;
  }, new Map());

  return (
    <div className="study-essential-controls space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-600 font-mono">
            <span className="uppercase bg-slate-100 px-2 py-0.5 rounded text-slate-800">
              {spec.kind}
            </span>
            <span>
              {session.questions.length} marks · No hints · Answers revealed
              after submit
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-950 font-display">
            {spec.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isSubmitted ? (
            <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-sm">
              Score: {session.earnedMarks ?? 0} / {session.questions.length}
            </div>
          ) : (
            <div className="text-xs font-medium text-slate-600">
              <p>
                Answered {answeredCount} / {session.questions.length}
              </p>
              <progress
                aria-label="Questions answered"
                className="mt-1 max-w-full study-progress"
                value={answeredCount}
                max={session.questions.length}
              />
            </div>
          )}
        </div>
      </div>

      {isSubmitted && breakdown.length > 0 && (
        <section
          aria-label="Assessment breakdown"
          data-testid="assessment-results"
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ClipboardCheck className="w-6 h-6 text-sky-600" />
              <h2 className="text-lg font-bold text-slate-950 font-display">
                Results and revision
              </h2>
            </div>
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              New Attempt
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...groupedByObjective.entries()].map(([objId, stats]) => (
              <div
                key={objId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {objId}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      stats.correct === stats.total
                        ? 'text-emerald-700'
                        : 'text-amber-800'
                    }`}
                  >
                    {stats.correct} / {stats.total}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <a
                    href={`/lesson/${stats.lessonId}`}
                    className="text-sky-700 hover:underline font-medium"
                  >
                    Lesson {stats.lessonId}
                  </a>
                  <span className="text-slate-300">·</span>
                  <a
                    href={`/practice/${stats.lessonId}`}
                    className="text-emerald-700 hover:underline font-medium"
                  >
                    Practice {stats.lessonId}
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {breakdown.map((item, idx) => (
              <div
                key={item.question.id}
                className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                  item.outcome === 'correct'
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-rose-200 bg-rose-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                    {item.outcome === 'correct' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                    Q{idx + 1} ({item.question.objectiveId}):{' '}
                    {item.question.prompt}
                  </span>
                  <span className="font-mono font-bold">
                    {item.earnedMarks}/1
                  </span>
                </div>
                <div className="text-slate-700">
                  Your answer:{' '}
                  <span className="font-mono">
                    {session.drafts[item.question.id] || '—'}
                  </span>{' '}
                  · Expected:{' '}
                  <span className="font-mono font-semibold">
                    {formatAnswerBrief(item.question.expected)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {isSubmitted && <Completion id={session.id} title={spec.title} />}
      {!isSubmitted && currentQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-600 border-b border-slate-100 pb-3">
              <span className="font-bold text-slate-900">
                Question {session.currentIndex + 1} of{' '}
                {session.questions.length}
              </span>
              <span className="font-mono">{currentQuestion.objectiveId}</span>
            </div>

            <QuestionView
              key={currentQuestion.id}
              question={currentQuestion}
              allowExploration={false}
              rawDraft={session.drafts[currentQuestion.id] ?? ''}
              onChangeDraft={(nextRaw) =>
                handleDraftChange(currentQuestion.id, nextRaw)
              }
              disabled={false}
              idPrefix={`assess-${session.id}-${currentQuestion.id}`}
              reducedMotion={progressState.preferences.reducedMotion === 'on'}
            />

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={session.currentIndex <= 0}
                onClick={() => handleSelectIndex(session.currentIndex - 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {session.currentIndex + 1 < session.questions.length ? (
                <button
                  type="button"
                  onClick={() => handleSelectIndex(session.currentIndex + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitAll}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Submit Assessment
                </button>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 font-display">
              Question Navigator
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {session.questions.map((q, idx) => {
                const isCurrent = idx === session.currentIndex;
                const hasAnswer =
                  (session.drafts[q.id] ?? '').trim().length > 0;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleSelectIndex(idx)}
                    className={`h-10 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                      isCurrent
                        ? 'bg-sky-700 text-white border-sky-700'
                        : hasAnswer
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleSubmitAll}
              className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold cursor-pointer"
            >
              Submit Assessment ({answeredCount}/{session.questions.length})
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
