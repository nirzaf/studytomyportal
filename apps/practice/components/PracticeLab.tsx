'use client';

import { advice } from '@/lib/guide/advice';
import { tally } from '@/lib/progress/insights';
import type { SavedRow } from '@/lib/progress/account';
import { Completion } from './Completion';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  HelpCircle,
  Lightbulb,
  PlayCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import type {
  GradeResult,
  LearningMode,
  LessonDefinition,
  PracticeSession,
} from '@/lib/curriculum/types';
import { useProgress } from '@/hooks/use-progress';
import { ensureUnitGenerators } from '@/lib/practice/registry';
import {
  advancePracticeSession,
  createPracticeSession,
  requestPracticeHint,
  visibleHintCount,
  revealPracticeSolution,
  submitPracticeAnswer,
  setPracticeExplorationMode,
  updatePracticeDraft,
} from '@/lib/practice/session';
import { QuestionView } from '@/components/practice/QuestionView';
import { formatAnswerBrief } from '@/components/LessonStudio';
import { playProceduralSfx } from '@/lib/audio-engine';
import { useGuideTask } from '@/components/guide/guide-provider';

export type PracticeMode = Exclude<LearningMode, 'assessment'>;

export interface PracticeLabProps {
  lesson: LessonDefinition;
  mode?: PracticeMode;
  initialSeed?: number;
  initialSession?: PracticeSession;
  count?: number;
  mix?: LessonDefinition;
  round?: string;
  resume?: SavedRow;
}

const MODE_LABELS: Readonly<Record<PracticeMode, string>> = {
  guided: 'Guided Practice',
  independent: 'Independent Practice',
  mastery: 'Mastery Challenge',
};

function tryCreateSession(
  lesson: LessonDefinition,
  seed: number,
  mode: PracticeMode,
  count: number,
  mix?: LessonDefinition,
): { session: PracticeSession | null; error: string | null } {
  try {
    return {
      session: createPracticeSession(lesson, seed, mode, { count, mix }),
      error: null,
    };
  } catch (err) {
    return {
      session: null,
      error:
        err instanceof Error ? err.message : 'Practice generator unavailable.',
    };
  }
}

export function PracticeLab({
  lesson,
  mode: initialMode = 'guided',
  initialSeed = 101,
  initialSession,
  count = 12,
  mix,
  round,
  resume,
}: PracticeLabProps) {
  const {
    hydrated,
    state: progressState,
    addAttempt,
    setPreferences,
    savePracticeSession,
  } = useProgress();

  const [mode, setMode] = useState<PracticeMode>(initialMode);
  const [seed, setSeed] = useState(initialSeed);
  const [sessionState, setSessionState] = useState<{
    session: PracticeSession | null;
    error: string | null;
  }>(() =>
    initialSession &&
    initialSession.lessonId === lesson.id &&
    initialSession.mode === initialMode
      ? { session: initialSession, error: null }
      : tryCreateSession(lesson, initialSeed, initialMode, count, mix),
  );
  const [lastFeedback, setLastFeedback] = useState<GradeResult | null>(null);
  const [isExploring, setIsExploring] = useState(false);
  const [hydratedKey, setHydratedKey] = useState<string>('');
  const restoringKey = useRef('');
  // Progress storage loading and the selected activity being restored are
  // separate milestones. Never expose a provisional SSR question as ready.
  const sessionReady = hydrated && hydratedKey === `${lesson.id}:${mode}`;
  const readyRef = useRef(sessionReady);
  readyRef.current = sessionReady;
  const feedbackAudioContext = useRef<AudioContext | null>(null);

  const { session, error } = sessionState;
  // Tomy, the site's guide, nudges and offers this question's own hints when
  // the learner seems stuck. It never reveals the solution.
  const [wrong, setWrong] = useState({ id: '', count: 0 });
  const questionRef = useRef<HTMLDivElement>(null);
  const askHint = useRef<() => void>(() => {});
  const guideQuestion =
    session && session.state !== 'completed'
      ? session.questions[session.currentIndex]
      : undefined;
  const guideHints =
    session && guideQuestion ? visibleHintCount(session, guideQuestion.id) : 0;
  const guideSolved =
    session?.state === 'feedback' && lastFeedback?.outcome === 'correct';
  const guideWrong =
    guideQuestion && wrong.id === guideQuestion.id ? wrong.count : 0;
  const guideTask = useMemo(
    () =>
      session && session.state === 'completed'
        ? {
            key: session.id + ':end',
            kind: 'question' as const,
            audience: 'older' as const,
            action: 'Review',
            solved: true,
            wrongStreak: 0,
            afterMistake: false,
            clues: [],
            cluesShown: 0,
            showClue: () => {},
            support: advice(
              session,
              tally(session, progressState.attempts),
              null,
              0,
            ),
          }
        : session && guideQuestion
          ? {
              key: `${session.id}:${guideQuestion.id}`,
              kind: 'question' as const,
              audience: 'older' as const,
              action: 'Check Answer',
              solved: guideSolved,
              wrongStreak: guideWrong,
              afterMistake: guideWrong > 0 && !guideSolved,
              // The session records two hints at most.
              clues: guideQuestion.hints.slice(0, 2),
              cluesShown: Math.min(guideHints, 2),
              showClue: () => askHint.current(),
              anchor: questionRef,
              support: advice(
                session,
                tally(session, progressState.attempts),
                lastFeedback,
                guideSolved ? 0 : guideWrong,
              ),
            }
          : null,
    [
      session,
      guideQuestion,
      guideSolved,
      guideWrong,
      guideHints,
      lastFeedback,
      progressState.attempts,
    ],
  );
  useGuideTask(sessionReady ? guideTask : null);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const handleExplorationChange = useCallback(
    (exploring: boolean) => {
      if (!readyRef.current) return;
      setIsExploring(exploring);
      const current = sessionRef.current;
      const question = current?.questions[current.currentIndex];
      if (!current || !question) return;
      const next = setPracticeExplorationMode(current, question.id, exploring);
      if (next !== current) {
        setSessionState({ session: next, error: null });
        sessionRef.current = next;
        savePracticeSession(next);
      }
    },
    [savePracticeSession],
  );

  useEffect(
    () => () => {
      feedbackAudioContext.current?.close().catch(() => {});
    },
    [],
  );

  useEffect(() => {
    void Promise.all([
      ensureUnitGenerators(lesson.unitId),
      mix && ensureUnitGenerators(mix.unitId),
    ]).then(() => {
      setSessionState((prev) =>
        prev.session ? prev : tryCreateSession(lesson, seed, mode, count, mix),
      );
    });
  }, [lesson, seed, mode, count, mix]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const key = `${lesson.id}:${mode}`;
    if (!hydrated) {
      return;
    }
    // Record the request immediately, but publish readiness only when its
    // restored (or newly created) session has been selected.
    if (restoringKey.current === key) return;
    restoringKey.current = key;
    const existing = progressState.practiceSessions.find(
      (s) =>
        s.lessonId === lesson.id &&
        s.mode === mode &&
        s.questions.length === count &&
        s.questions.some((q) => q.lessonId !== lesson.id) === !!mix &&
        (!mix || s.questions.some((q) => q.lessonId === mix.id)) &&
        (resume
          ? s.id === resume.id
          : s.state !== 'completed' || location.hash === '#results'),
    );
    const cur = sessionRef.current;
    const curDirty =
      cur && (Object.keys(cur.drafts).length > 0 || cur.attemptIds.length > 0);
    if (curDirty && cur) {
      savePracticeSession(cur);
      setHydratedKey(key);
    } else if (existing) {
      setSessionState({ session: existing, error: null });
      setHydratedKey(key);
    } else if (
      initialSession &&
      initialSession.lessonId === lesson.id &&
      initialSession.mode === mode
    ) {
      const target = cur ?? initialSession;
      if (!cur) {
        setSessionState({ session: initialSession, error: null });
      }
      savePracticeSession(target);
      setHydratedKey(key);
    } else {
      void Promise.all([
        ensureUnitGenerators(lesson.unitId),
        mix && ensureUnitGenerators(mix.unitId),
      ]).then(() => {
        // A later activity selection/restart must not be overwritten by
        // this earlier asynchronous generator load.
        if (restoringKey.current !== key) return;
        const created = tryCreateSession(lesson, seed, mode, count, mix);
        if (resume && created.session) {
          const data = resume.data;
          created.session = {
            ...created.session,
            id: resume.id,
            currentIndex: Math.min(count - 1, Number(data.currentIndex ?? 0)),
            startedAt: String(data.startedAt),
            state: data.state === 'completed' ? 'completed' : 'answering',
            attemptIds: Array.isArray(data.attemptIds) ? data.attemptIds : [],
            revealedQuestionIds: Array.isArray(data.revealedQuestionIds)
              ? data.revealedQuestionIds
              : [],
            exploredQuestionIds: Array.isArray(data.exploredQuestionIds)
              ? data.exploredQuestionIds
              : [],
            submittedQuestionIds: Array.isArray(data.submittedQuestionIds)
              ? data.submittedQuestionIds
              : [],
          };
        }
        setSessionState(created);
        if (created.session) {
          savePracticeSession(created.session);
        }
        setHydratedKey(key);
      });
    }
  }, [
    hydrated,
    count,
    mix,
    resume,
    lesson,
    mode,
    seed,
    initialSession,
    progressState.practiceSessions,
    savePracticeSession,
  ]);

  const updateAndPersist = (next: PracticeSession) => {
    setSessionState({ session: next, error: null });
    if (hydrated) {
      savePracticeSession(next);
    }
  };

  const handleRestart = (nextMode: PracticeMode = mode) => {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    setMode(nextMode);
    setLastFeedback(null);
    setIsExploring(false);
    restoringKey.current = `${lesson.id}:${nextMode}`;
    setHydratedKey(restoringKey.current);
    const created = tryCreateSession(lesson, nextSeed, nextMode, count, mix);
    setSessionState(created);
    if (created.session && hydrated) {
      savePracticeSession(created.session);
    }
  };

  if (error || !session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 font-display">
          Practice Lab: {lesson.id} — {lesson.title}
        </h2>
        <p className="text-sm text-amber-900">
          {error ?? 'Practice questions for this lesson are not available yet.'}
        </p>
        <a
          href={`/lesson/${lesson.id}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold"
        >
          <PlayCircle className="w-4 h-4" />
          Back to Lesson Studio
        </a>
      </div>
    );
  }

  const currentQuestion = session.questions[session.currentIndex];
  const draft = currentQuestion
    ? (session.drafts[currentQuestion.id] ?? '')
    : '';
  const hintsRevealed = currentQuestion
    ? visibleHintCount(session, currentQuestion.id)
    : 0;
  const isSolutionRevealed = currentQuestion
    ? session.revealedQuestionIds.includes(currentQuestion.id)
    : false;

  const score = tally(session, progressState.attempts);
  const handleSubmit = () => {
    if (!currentQuestion || isExploring) return;
    const res = submitPracticeAnswer(session, draft);
    setLastFeedback(res.result);
    if (res.result.outcome === 'incorrect')
      setWrong((now) =>
        now.id === currentQuestion.id
          ? { id: now.id, count: now.count + 1 }
          : { id: currentQuestion.id, count: 1 },
      );
    if (progressState.preferences.soundEffects) {
      try {
        const AudioContextConstructor = window.AudioContext;
        if (AudioContextConstructor) {
          feedbackAudioContext.current ??= new AudioContextConstructor();
          if (feedbackAudioContext.current.state === 'suspended') {
            void feedbackAudioContext.current.resume();
          }
          playProceduralSfx(
            feedbackAudioContext.current,
            res.result.outcome === 'correct' ? 'complete' : 'error',
          );
        }
      } catch {
        // Feedback remains available visually when audio is blocked.
      }
    }
    if (res.attempt) {
      addAttempt(res.attempt);
    }
    updateAndPersist(res.session);
  };

  askHint.current = () => {
    if (currentQuestion)
      updateAndPersist(requestPracticeHint(session, currentQuestion.id));
  };

  const handleAdvance = () => {
    setLastFeedback(null);
    setIsExploring(false);
    const next = advancePracticeSession(session);
    updateAndPersist(next);
    if (round === 'unlimited' && next.state === 'completed')
      handleRestart(mode);
  };

  return (
    <div
      data-testid="practice-lab"
      data-hydrated={sessionReady ? 'true' : 'false'}
      aria-busy={!sessionReady}
      inert={!sessionReady}
      className="study-essential-controls space-y-5"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <a
              href={`/unit/${lesson.unitId}`}
              className="text-sky-700 hover:underline font-semibold"
            >
              {lesson.unitId}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <a
              href={`/lesson/${lesson.id}`}
              className="font-mono hover:underline text-slate-800"
            >
              {lesson.id}
            </a>
          </div>
          <h1 className="text-2xl font-bold text-slate-950 font-display">
            Practice Lab: {lesson.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['guided', 'independent', 'mastery'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => handleRestart(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                mode === m
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="play-actions">
        <strong aria-live="polite">★ {score.xp} session XP</strong>
        <a href={'/practice/' + lesson.id + '?mode=independent&round=quick'}>
          Quick 5
        </a>
        <a href={'/practice/' + lesson.id + '?mode=independent&round=standard'}>
          Standard 10
        </a>
        <a
          href={'/practice/' + lesson.id + '?mode=independent&round=unlimited'}
        >
          Unlimited
        </a>
        <button
          aria-pressed={progressState.preferences.soundEffects}
          onClick={() =>
            setPreferences({
              soundEffects: !progressState.preferences.soundEffects,
            })
          }
        >
          Sound {progressState.preferences.soundEffects ? 'on' : 'off'}
        </button>
        <button
          aria-pressed={progressState.preferences.reducedMotion === 'on'}
          onClick={() =>
            setPreferences({
              reducedMotion:
                progressState.preferences.reducedMotion === 'on'
                  ? 'system'
                  : 'on',
            })
          }
        >
          Reduce motion
        </button>
        <a href="/">Exit</a>
        {score.attempted > 0 && session.state !== 'completed' && (
          <button
            onClick={() =>
              updateAndPersist({
                ...session,
                state: 'completed',
                completedAt: new Date().toISOString(),
              })
            }
          >
            Finish now
          </button>
        )}
      </div>
      {session.state === 'completed' ? (
        <section
          aria-label="Practice session summary"
          data-testid="practice-summary"
          className="rounded-2xl border border-emerald-200 bg-white p-6 space-y-5 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            <div>
              <h2 className="text-xl font-bold text-slate-950 font-display">
                Practice Set Complete
              </h2>
              <p className="text-sm text-slate-600">
                Finished {score.attempted} questions in {MODE_LABELS[mode]}.
              </p>
            </div>
          </div>

          <div className="play-panel">
            <h3>
              {score.solved} solved · {score.xp} session XP
            </h3>
            <p>
              First try{' '}
              {Math.round((100 * score.first) / Math.max(score.attempted, 1))}%
              · {score.assisted} with help · {score.attempted - score.solved}{' '}
              still to solve
            </p>
            <div className="play-actions">
              {score.badges.map((b) => (
                <strong key={String(b)}>✦ {b}</strong>
              ))}
            </div>
            {session.questions
              .filter((q) => session.submittedQuestionIds.includes(q.id))
              .map((q) => (
                <details key={q.id}>
                  <summary>
                    {score.mistakes.includes(q) ? 'Review · ' : ''}
                    {q.prompt}
                  </summary>
                  {q.solution.map((step, i) => (
                    <p key={i}>
                      {step.text} {step.equation}
                    </p>
                  ))}
                </details>
              ))}
            <div className="play-actions">
              <button onClick={() => handleRestart()}>Practise again</button>
              {score.mistakes.length > 0 && (
                <button
                  onClick={() => {
                    const fresh = createPracticeSession(lesson, seed, mode);
                    setLastFeedback(null);
                    updateAndPersist({ ...fresh, questions: score.mistakes });
                  }}
                >
                  Review mistakes
                </button>
              )}
              <a href="/daily">Try another challenge</a>
              <a href="/">Explore more topics</a>
            </div>
            <Completion id={session.id} title={lesson.title} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {lesson.objectives.map((obj) => {
              const objProg = progressState.objectives[obj.id];
              return (
                <div
                  key={obj.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {obj.id}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-100 text-sky-900 capitalize">
                      {objProg?.status ?? 'learning'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{obj.text}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleRestart(mode)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              New Practice Set
            </button>
            <a
              href={`/lesson/${lesson.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
            >
              <PlayCircle className="w-4 h-4" />
              Review Lesson
            </a>
          </div>
        </section>
      ) : (
        currentQuestion && (
          <div
            data-tomy-avoid=""
            ref={questionRef}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-bold text-slate-900">
                  Question {session.currentIndex + 1} of{' '}
                  {session.questions.length}
                </span>
                <span className="font-mono text-sky-800 bg-sky-50 px-2 py-0.5 rounded">
                  {currentQuestion.objectiveId}
                </span>
                <span className="capitalize text-slate-600">
                  {currentQuestion.demand} · {currentQuestion.difficulty}
                </span>
              </div>

              <progress
                aria-label="Question progress"
                className="h-2.5 w-36 max-w-full study-progress"
                value={session.currentIndex + 1}
                max={session.questions.length}
              />
            </div>

            <QuestionView
              key={currentQuestion.id}
              question={currentQuestion}
              rawDraft={draft}
              onExplorationChange={handleExplorationChange}
              onChangeDraft={(nextRaw) =>
                updateAndPersist(
                  updatePracticeDraft(session, currentQuestion.id, nextRaw),
                )
              }
              disabled={false}
              idPrefix={`prac-${session.id}-${currentQuestion.id}`}
              reducedMotion={progressState.preferences.reducedMotion === 'on'}
              onSubmitEnter={handleSubmit}
              answerActions={
                <>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      data-testid="practice-submit"
                      disabled={isExploring}
                      aria-describedby={
                        isExploring ? 'explore-submit-help' : undefined
                      }
                      className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {session.state === 'feedback'
                        ? 'Try Again / Re-check'
                        : 'Check Answer'}
                    </button>
                    {isExploring && (
                      <span
                        id="explore-submit-help"
                        className="text-xs text-slate-600"
                      >
                        Switch to Answer mode to submit. Exploring does not
                        create a graded attempt.
                      </span>
                    )}

                    {hintsRevealed < currentQuestion.hints.length && (
                      <button
                        type="button"
                        onClick={() =>
                          updateAndPersist(
                            requestPracticeHint(session, currentQuestion.id),
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-500" />
                        Hint ({hintsRevealed}/{currentQuestion.hints.length})
                      </button>
                    )}

                    {!isSolutionRevealed && (
                      <button
                        type="button"
                        onClick={() =>
                          updateAndPersist(
                            revealPracticeSolution(session, currentQuestion.id),
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Reveal Solution
                      </button>
                    )}

                    {session.state === 'feedback' && (
                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                      >
                        {session.currentIndex + 1 >= session.questions.length
                          ? 'Finish Practice'
                          : 'Next Question'}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {hintsRevealed > 0 && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-1.5">
                      <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4" />
                        Hints
                      </div>
                      <ul className="list-disc pl-5 text-xs text-amber-950 space-y-1">
                        {currentQuestion.hints
                          .slice(0, hintsRevealed)
                          .map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                      </ul>
                    </div>
                  )}

                  {lastFeedback && (
                    <div
                      role="status"
                      className={`rounded-xl p-3.5 border text-sm flex items-start gap-2.5 ${
                        lastFeedback.outcome === 'correct'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : lastFeedback.outcome === 'invalid'
                            ? 'bg-amber-50 border-amber-200 text-amber-950'
                            : 'bg-rose-50 border-rose-200 text-rose-950'
                      }`}
                    >
                      {lastFeedback.outcome === 'correct' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold capitalize">
                          {lastFeedback.outcome}
                        </div>
                        <div className="text-xs mt-0.5">
                          {lastFeedback.feedback}
                        </div>
                      </div>
                    </div>
                  )}

                  {isSolutionRevealed && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                      <div className="text-xs font-bold text-slate-900">
                        Worked Solution · Answer:{' '}
                        <span className="font-mono">
                          {formatAnswerBrief(currentQuestion.expected)}
                        </span>
                      </div>
                      <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
                        {currentQuestion.solution.map((step, i) => (
                          <li key={i}>
                            {step.text}
                            {step.equation ? (
                              <span className="ml-1.5 font-mono text-slate-900">
                                ({step.equation})
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </>
              }
            />
          </div>
        )
      )}
    </div>
  );
}
