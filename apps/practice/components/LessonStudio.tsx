'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Eye,
  Film,
  FlaskConical,
  HelpCircle,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AnswerValue,
  AttemptRecord,
  LearnerPreferences,
  LessonBlock,
  LessonDefinition,
  PauseGate,
  QuestionItem,
  Rational,
} from '@/lib/curriculum/types';
import { useLessonPlayer } from '@/hooks/use-lesson-player';
import { useProgress } from '@/hooks/use-progress';
import {
  formatTimecodeMs,
  getSceneAtBaseTime,
  getSceneByNumber,
} from '@/lib/player/timeline';
import {
  ensureUnitGenerators,
  generateQuestion,
} from '@/lib/practice/registry';
import { parseResponse } from '@/lib/practice/parse-response';
import { grade } from '@/lib/practice/grade';
import { HyperFramesStage } from '@/components/scenes/HyperFramesStage';
import { FullscreenVideoModal } from '@/components/FullscreenVideoModal';
import { VideoExportModal } from '@/components/VideoExportModal';
import { ManipulativeSvg } from '@/components/manipulatives/registry';

const SPEEDS: readonly LearnerPreferences['speed'][] = [0.95, 1];
const VOICES: readonly { id: LearnerPreferences['voice']; label: string }[] = [
  { id: 'cedar', label: 'Cedar' },
  { id: 'marin', label: 'Marin' },
];

export interface LessonStudioProps {
  lesson: LessonDefinition;
  initialBaseTimeMs?: number;
  autoStart?: boolean;
}

function formatRationalBrief(r: Rational): string {
  return r.d === 1 ? `${r.n}` : `${r.n}/${r.d}`;
}

export function formatAnswerBrief(e: AnswerValue): string {
  switch (e.kind) {
    case 'rational':
      return `${formatRationalBrief(e.value)}${e.unit !== 'none' ? ` ${e.unit}` : ''}`;
    case 'text':
      return e.value;
    case 'relation':
      return e.value;
    case 'boolean':
      return e.value ? 'True' : 'False';
    case 'angle':
      return `${e.degrees}°`;
    case 'list':
      return e.values.map(formatRationalBrief).join(', ');
    case 'pairs':
      return e.values
        .map(
          ([a, b]) => `(${formatRationalBrief(a)}, ${formatRationalBrief(b)})`,
        )
        .join(', ');
    case 'tuple':
      return e.values.map(formatAnswerBrief).join(', ');
    case 'points':
      return e.values.map((pt) => `(${pt.x}, ${pt.y})`).join(', ');
    case 'choice':
      return e.ids.join(', ');
    case 'table':
      return e.cells
        .map((row) => row.map(formatRationalBrief).join(' '))
        .join('; ');
  }
}

function renderLessonBlocks(blocks: readonly LessonBlock[], keyPrefix: string) {
  return blocks.map((block, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (block.kind === 'paragraph') {
      return (
        <p key={key} className="text-sm text-slate-700 leading-relaxed">
          {block.text}
        </p>
      );
    }
    if (block.kind === 'equation') {
      return (
        <div
          key={key}
          className="rounded-lg bg-slate-900 text-sky-100 font-mono text-sm px-3.5 py-2 overflow-x-auto"
        >
          {block.text}
        </div>
      );
    }
    if (block.kind === 'list') {
      return (
        <ul
          key={key}
          className="list-disc pl-5 space-y-1 text-sm text-slate-700"
        >
          {block.items.map((item, j) => (
            <li key={`${key}-${j}`}>{item}</li>
          ))}
        </ul>
      );
    }
    return (
      <div
        key={key}
        className="overflow-x-auto rounded-lg border border-slate-200"
      >
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="px-3 py-2 font-semibold" />
              {block.data.columnLabels.map((col, ci) => (
                <th key={ci} className="px-3 py-2 font-semibold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.data.rowLabels.map((rowLabel, ri) => (
              <tr key={ri} className="border-t border-slate-100">
                <th className="px-3 py-1.5 font-medium text-slate-700">
                  {rowLabel}
                </th>
                {(block.data.cells[ri] ?? []).map((cell, ci) => (
                  <td key={ci} className="px-3 py-1.5 text-slate-800">
                    {cell === null ? '?' : formatRationalBrief(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  });
}

export function LessonStudio({
  lesson,
  initialBaseTimeMs,
  autoStart = false,
}: LessonStudioProps) {
  const {
    hydrated,
    state: progressState,
    addAttempt,
    markLessonVisit,
    setPreferences,
  } = useProgress();

  const savedVisit = hydrated ? progressState.lessons[lesson.id] : undefined;
  const resumeMs =
    initialBaseTimeMs !== undefined
      ? initialBaseTimeMs
      : savedVisit && savedVisit.contentVersion === lesson.contentVersion
        ? savedVisit.lastBaseTimeMs
        : 0;

  const [captionsEnabled, setCaptionsEnabled] = useState(
    progressState.preferences.captions,
  );
  const [reducedMotion, setReducedMotion] = useState(
    progressState.preferences.reducedMotion === 'on',
  );
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'examples' | 'vocabulary' | 'transcript' | 'misconceptions'
  >('examples');
  const [gateAnswers, setGateAnswers] = useState<Record<string, string>>({});
  const [gateFeedback, setGateFeedback] = useState<
    Record<string, { correct: boolean; message: string }>
  >({});
  const [gateAttemptIds, setGateAttemptIds] = useState<string[]>([]);
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<
    Record<number, string>
  >({});

  const fullscreenBtnRef = useRef<HTMLButtonElement | null>(null);
  const autoStartAppliedRef = useRef(false);

  const controller = useLessonPlayer(lesson, progressState.preferences, {
    resumeBaseTimeMs: resumeMs,
    completedGateIds: savedVisit?.completedGateIds,
    onProgressChange: (baseTimeMs, completedGateIds, sceneId) => {
      if (!hydrated) return;
      markLessonVisit({
        lessonId: lesson.id,
        contentVersion: lesson.contentVersion,
        lastBaseTimeMs: baseTimeMs,
        visitedSceneId: sceneId,
        completedGateIds,
      });
    },
  });

  useEffect(() => {
    void ensureUnitGenerators(lesson.unitId);
  }, [lesson.unitId]);

  useEffect(() => {
    setCaptionsEnabled(progressState.preferences.captions);
    setReducedMotion(progressState.preferences.reducedMotion === 'on');
  }, [
    progressState.preferences.captions,
    progressState.preferences.reducedMotion,
  ]);

  useEffect(() => {
    if (
      autoStart &&
      hydrated &&
      !autoStartAppliedRef.current &&
      progressState.preferences.voiceEngine === 'off'
    ) {
      autoStartAppliedRef.current = true;
      controller.play();
    }
  }, [autoStart, hydrated, progressState.preferences.voiceEngine, controller]);

  const { state: playerState } = controller;
  const activeScene = getSceneAtBaseTime(lesson, playerState.baseTimeMs);

  const activeGate: PauseGate | null = useMemo(() => {
    if (playerState.phase !== 'awaiting-input' || !playerState.activeGateId) {
      return null;
    }
    return lesson.gates.find((g) => g.id === playerState.activeGateId) ?? null;
  }, [lesson.gates, playerState.activeGateId, playerState.phase]);

  const activeGateQuestions = useMemo(() => {
    if (!activeGate) return [];
    const out: {
      specIndex: number;
      question: QuestionItem | null;
      error?: string;
    }[] = [];
    activeGate.questions.forEach((qSpec, idx) => {
      try {
        const question = generateQuestion(qSpec.generatorId, {
          seed: qSpec.seed,
          index: qSpec.index,
          difficulty: 'standard',
          demand: 'fluency',
          mode: 'guided',
          contentVersion: lesson.contentVersion,
        });
        out.push({ specIndex: idx, question });
      } catch (err) {
        out.push({
          specIndex: idx,
          question: null,
          error: err instanceof Error ? err.message : 'Question unavailable',
        });
      }
    });
    return out;
  }, [activeGate, lesson.contentVersion]);

  useEffect(() => {
    setGateAnswers({});
    setGateFeedback({});
    setGateAttemptIds([]);
  }, [playerState.activeGateId]);

  const handleSubmitGateQuestion = (q: QuestionItem) => {
    const raw = gateAnswers[q.id] ?? '';
    const parsed = parseResponse(raw, q);
    const result = grade(q, parsed);
    const attemptId = `gate-${lesson.id}-${activeGate?.id ?? 'g'}-${q.id}-${Date.now()}`;
    const isCorrect = result.outcome === 'correct';

    const attempt: AttemptRecord = {
      id: attemptId,
      sessionId: `gate-session-${lesson.id}`,
      recordedAt: new Date().toISOString(),
      question: q,
      response: result.normalized,
      rawResponse: raw,
      outcome: result.outcome,
      earnedMarks: result.earnedMarks,
      hintsUsed: 0,
      solutionViewed: false,
      firstSubmission: !gateFeedback[q.id],
    };
    addAttempt(attempt);
    setGateAttemptIds((prev) => [...prev, attemptId]);
    setGateFeedback((prev) => ({
      ...prev,
      [q.id]: {
        correct: isCorrect,
        message: isCorrect ? 'Correct! Ready to continue.' : result.feedback,
      },
    }));
  };

  const handleRevealGateQuestion = (q: QuestionItem) => {
    const attemptId = `gate-rev-${lesson.id}-${activeGate?.id ?? 'g'}-${q.id}-${Date.now()}`;
    addAttempt({
      id: attemptId,
      sessionId: `gate-session-${lesson.id}`,
      recordedAt: new Date().toISOString(),
      question: q,
      response: null,
      rawResponse: gateAnswers[q.id] ?? '',
      outcome: 'incorrect',
      earnedMarks: 0,
      hintsUsed: q.hints.length,
      solutionViewed: true,
      firstSubmission: true,
    });
    setGateAttemptIds((prev) => [...prev, attemptId]);
    const finalStep = q.solution[q.solution.length - 1]?.text ?? '';
    setGateFeedback((prev) => ({
      ...prev,
      [q.id]: {
        correct: true,
        message: `Answer revealed: ${formatAnswerBrief(q.expected)}. ${finalStep}`,
      },
    }));
  };

  const canCompleteGate =
    activeGate !== null &&
    (activeGateQuestions.every((item) => item.question === null) ||
      activeGateQuestions.every(
        (item) =>
          item.question === null || gateFeedback[item.question.id]?.correct,
      ));

  const toggleCaptions = () => {
    const next = !captionsEnabled;
    setCaptionsEnabled(next);
    setPreferences({ captions: next });
  };

  const handleSpeedChange = (sp: LearnerPreferences['speed']) => {
    controller.setSpeed(sp);
    setPreferences({ speed: sp });
  };

  const handleVoiceEngine = (engine: LearnerPreferences['voiceEngine']) => {
    controller.setAudio(engine, playerState.voice);
    setPreferences({ voiceEngine: engine });
  };

  const handleVoice = (voice: LearnerPreferences['voice']) => {
    controller.setAudio(playerState.requestedEngine, voice);
    setPreferences({ voice });
  };

  return (
    <div className="study-essential-controls space-y-5">
      {(() => {
        const currentUnit = curriculumManifest.units.find(
          (entry) => entry.id === lesson.unitId,
        );
        const prerequisites = lesson.prerequisiteLessonIds
          .map((id) =>
            curriculumManifest.lessons.find((entry) => entry.id === id),
          )
          .filter((entry): entry is NonNullable<typeof entry> =>
            Boolean(entry),
          );
        return (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <nav
                  aria-label="Breadcrumb"
                  className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600"
                >
                  <Link
                    to="/"
                    className="text-sky-700 hover:underline font-semibold"
                  >
                    Year 5 Maths
                  </Link>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <Link
                    to="/unit/$unitId"
                    params={{ unitId: lesson.unitId }}
                    className="inline-flex items-center gap-1 text-sky-700 hover:underline font-semibold"
                  >
                    {currentUnit
                      ? `${lesson.unitId}: ${currentUnit.title}`
                      : lesson.unitId}
                  </Link>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-800">
                    {lesson.id}
                  </span>
                  <span>
                    · {formatTimecodeMs(lesson.instructionalMs)} video
                  </span>
                  <span>· {lesson.practiceMinutes} min practice</span>
                </nav>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-display">
                  {lesson.title}
                </h1>
                <p className="text-sm text-slate-700 max-w-3xl leading-relaxed">
                  {lesson.shortDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/practice/$lessonId"
                  params={{ lessonId: lesson.id }}
                  aria-label={`Open Practice Lab for ${lesson.title}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold shadow-xs"
                >
                  <FlaskConical className="w-4 h-4" />
                  Practice Lab
                </Link>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">
                  What you will learn
                </h2>
                <ul className="list-disc pl-4 space-y-0.5">
                  {lesson.objectives.map((obj) => (
                    <li key={obj.id}>{obj.text}</li>
                  ))}
                </ul>
              </div>
              {prerequisites.length > 0 && (
                <div>
                  <h2 className="font-semibold text-slate-900 mb-1">
                    Builds on earlier lessons
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {prerequisites.map((prereq) => (
                      <li key={prereq.id}>
                        <Link
                          to="/lesson/$lessonId"
                          params={{ lessonId: prereq.id }}
                          className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-sky-700 hover:border-sky-300 hover:underline"
                        >
                          {prereq.id}: {prereq.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <HyperFramesStage
            lesson={lesson}
            baseTimeMs={playerState.baseTimeMs}
            mode="interactive"
            idPrefix={`inline-${lesson.id}`}
            captionsEnabled={captionsEnabled}
            narrationDisclosure={playerState.effectiveEngine === 'openai'}
            reducedMotion={reducedMotion}
            selectedQuizAnswers={selectedQuizAnswers}
            onSelectQuizAnswer={(qid, opt) =>
              setSelectedQuizAnswers((prev) => ({ ...prev, [qid]: opt }))
            }
          />

          {playerState.error && (
            <div
              role="status"
              className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>{playerState.error}</span>
            </div>
          )}

          {activeGate && (
            <section
              aria-label="Interactive pause gate"
              data-testid="lesson-gate-panel"
              className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-200 text-amber-950 text-xs font-bold uppercase">
                    Pause Gate · {activeGate.kind}
                  </span>
                  <h2 className="text-base font-bold text-slate-950 mt-1">
                    Complete before continuing
                  </h2>
                </div>
                {canCompleteGate && (
                  <button
                    type="button"
                    onClick={() =>
                      controller.completeGate(
                        activeGate.id,
                        gateAttemptIds.some((id) => id.includes('gate-rev-'))
                          ? 'revealed'
                          : 'submitted',
                        gateAttemptIds,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold cursor-pointer"
                  >
                    Continue Lesson
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {activeGateQuestions.map(({ specIndex, question, error }) => {
                  if (!question) {
                    return (
                      <div
                        key={`missing-${specIndex}`}
                        className="rounded-xl bg-white border border-slate-200 p-4 text-xs text-slate-700"
                      >
                        Practice gate question could not load ({error}). You may
                        continue the lesson.
                      </div>
                    );
                  }
                  const fb = gateFeedback[question.id];
                  return (
                    <div
                      key={question.id}
                      className="rounded-xl bg-white border border-slate-200 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                        <span className="font-mono">
                          {question.objectiveId}
                        </span>
                        <span>{question.grading.marks} mark</span>
                      </div>
                      <p className="text-sm font-medium text-slate-900">
                        {question.prompt}
                      </p>
                      {question.stimulus && (
                        <div className="max-w-md rounded-xl border border-slate-200 bg-slate-50 p-2">
                          <svg
                            viewBox="0 0 1280 720"
                            className="w-full h-auto"
                            role="img"
                            aria-label={question.stimulus.label}
                          >
                            <ManipulativeSvg
                              spec={question.stimulus}
                              response={null}
                              onChange={() => {}}
                              onSpecChange={() => {}}
                              disabled={true}
                              idPrefix={`gate-${question.id}`}
                              reducedMotion={reducedMotion}
                              renderMode="live"
                            />
                          </svg>
                        </div>
                      )}

                      {question.answerKind === 'choice' ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {question.choices.map((ch) => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() =>
                                setGateAnswers((prev) => ({
                                  ...prev,
                                  [question.id]: ch.id,
                                }))
                              }
                              className={`text-left px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                                gateAnswers[question.id] === ch.id
                                  ? 'border-sky-600 bg-sky-50 text-sky-950'
                                  : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                              }`}
                            >
                              {ch.label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={gateAnswers[question.id] ?? ''}
                          onChange={(e) =>
                            setGateAnswers((prev) => ({
                              ...prev,
                              [question.id]: e.target.value,
                            }))
                          }
                          placeholder="Type your answer..."
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                        />
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSubmitGateQuestion(question)}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                        >
                          Check Answer
                        </button>
                        {activeGate.allowReveal && (
                          <button
                            type="button"
                            onClick={() => handleRevealGateQuestion(question)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Reveal Answer
                          </button>
                        )}
                      </div>

                      {fb && (
                        <div
                          className={`rounded-lg px-3 py-2 text-xs ${
                            fb.correct
                              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                              : 'bg-rose-50 text-rose-900 border border-rose-200'
                          }`}
                        >
                          {fb.message}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono tabular-nums text-slate-600 w-11">
                {formatTimecodeMs(playerState.baseTimeMs)}
              </span>
              <input
                type="range"
                aria-label="Lesson timeline scrub"
                min={0}
                max={lesson.instructionalMs}
                step={500}
                value={playerState.baseTimeMs}
                onChange={(e) => controller.seek(Number(e.target.value))}
                className="flex-1 accent-sky-600 cursor-pointer"
              />
              <span className="text-xs font-mono tabular-nums text-slate-600 w-11 text-right">
                {formatTimecodeMs(lesson.instructionalMs)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    playerState.phase === 'playing'
                      ? controller.pause()
                      : controller.play()
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold cursor-pointer"
                >
                  {playerState.phase === 'playing' ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {playerState.phase === 'playing' ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => controller.seek(0)}
                  aria-label="Restart lesson"
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={activeScene.number <= 1}
                  onClick={() =>
                    controller.seek(
                      getSceneByNumber(lesson, activeScene.number - 1).startMs,
                    )
                  }
                  aria-label="Previous scene"
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={activeScene.number >= lesson.scenes.length}
                  onClick={() =>
                    controller.seek(
                      getSceneByNumber(lesson, activeScene.number + 1).startMs,
                    )
                  }
                  aria-label="Next scene"
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-xl bg-slate-100 p-0.5">
                  {SPEEDS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => handleSpeedChange(sp)}
                      className={`px-2 py-1 text-xs font-mono rounded-lg cursor-pointer ${
                        playerState.speed === sp
                          ? 'bg-white text-slate-950 font-bold shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleVoiceEngine(
                      playerState.requestedEngine === 'off' ? 'browser' : 'off',
                    )
                  }
                  aria-label={
                    playerState.requestedEngine === 'off'
                      ? 'Enable voice'
                      : 'Mute voice'
                  }
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  {playerState.requestedEngine === 'off' ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleCaptions}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                    captionsEnabled
                      ? 'border-sky-300 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <Subtitles className="w-4 h-4" />
                  CC
                </button>

                <button
                  ref={fullscreenBtnRef}
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  Fullscreen
                </button>
              </div>
              <details className="border-t border-slate-200 pt-2">
                <summary className="min-h-12 cursor-pointer py-3 text-sm font-semibold text-slate-950">
                  Narration and export settings
                </summary>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Narration engine"
                    value={playerState.requestedEngine}
                    onChange={(e) =>
                      handleVoiceEngine(
                        e.target.value as LearnerPreferences['voiceEngine'],
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    <option value="openai">OpenAI Voice</option>
                    <option value="browser">Browser Voice</option>
                    <option value="off">Voice Off</option>
                  </select>

                  <select
                    aria-label="Narration speaker"
                    value={playerState.voice}
                    onChange={(e) =>
                      handleVoice(e.target.value as LearnerPreferences['voice'])
                    }
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    {VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setExportOpen(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <Film className="w-4 h-4" />
                    Export WebM
                  </button>
                </div>
              </details>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
            <div
              role="tablist"
              aria-label="Lesson study sections"
              className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
            >
              {(
                [
                  { id: 'examples', label: 'Worked Examples', icon: Sparkles },
                  { id: 'vocabulary', label: 'Vocabulary', icon: BookOpen },
                  { id: 'transcript', label: 'Transcript', icon: Subtitles },
                  {
                    id: 'misconceptions',
                    label: 'Watch Out & Extension',
                    icon: HelpCircle,
                  },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={activeTab === id}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    activeTab === id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {activeTab === 'examples' && (
              <div className="space-y-4">
                {lesson.workedExamples.map((ex, idx) => (
                  <article
                    key={ex.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Worked Example {idx + 1} · {ex.objectiveId}
                      </span>
                      <span className="font-mono">
                        Answer: {formatAnswerBrief(ex.question.expected)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      {ex.question.prompt}
                    </p>
                    {ex.question.stimulus && (
                      <div className="max-w-md rounded-lg border border-slate-200 bg-white p-2">
                        <svg
                          viewBox="0 0 1280 720"
                          className="w-full h-auto"
                          role="img"
                          aria-label={ex.question.stimulus.label}
                        >
                          <ManipulativeSvg
                            spec={ex.question.stimulus}
                            response={null}
                            onChange={() => {}}
                            onSpecChange={() => {}}
                            disabled={true}
                            idPrefix={`ex-${ex.id}`}
                            reducedMotion={reducedMotion}
                            renderMode="live"
                          />
                        </svg>
                      </div>
                    )}
                    <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
                      {ex.question.solution.map((step, sIdx) => (
                        <li key={sIdx}>
                          {step.text}
                          {step.equation ? (
                            <span className="ml-1.5 font-mono text-slate-900">
                              ({step.equation})
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'vocabulary' && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {lesson.vocabulary.map((item) => (
                  <div
                    key={item.term}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <dt className="text-sm font-bold text-slate-900">
                      {item.term}
                    </dt>
                    <dd className="text-xs text-slate-700 mt-1 leading-relaxed">
                      {item.definition}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {activeTab === 'transcript' && (
              <div className="space-y-3">
                {renderLessonBlocks(lesson.transcript, `${lesson.id}-tr`)}
              </div>
            )}

            {activeTab === 'misconceptions' && (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900">
                    Common Misconceptions
                  </h3>
                  {lesson.misconceptions.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1"
                    >
                      <div className="font-semibold text-rose-800">
                        Pitfall ({m.objectiveId}): {m.wrongReasoning}
                      </div>
                      <div className="text-emerald-900">
                        Correction: {m.correction}
                      </div>
                    </div>
                  ))}
                </div>
                {lesson.extensionNotes.length > 0 && (
                  <div className="space-y-2 border-t border-slate-200 pt-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      Extension Notes
                    </h3>
                    {renderLessonBlocks(
                      lesson.extensionNotes,
                      `${lesson.id}-ext`,
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 font-display">
              9 Lesson Chapters
            </h2>
            <nav aria-label="Lesson chapters" className="space-y-1.5">
              {lesson.scenes.map((sc) => {
                const isCurrent = sc.id === activeScene.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => controller.seek(sc.startMs)}
                    className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-sky-50 border border-sky-200 text-sky-950 font-semibold'
                        : 'hover:bg-slate-50 border border-transparent text-slate-700'
                    }`}
                  >
                    <span className="truncate">
                      {sc.number}. {sc.title}
                    </span>
                    <span className="font-mono text-slate-700 shrink-0">
                      {formatTimecodeMs(sc.startMs)}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 font-display">
              Objectives Covered
            </h2>
            <ul className="space-y-2">
              {lesson.objectives.map((obj) => (
                <li
                  key={obj.id}
                  className="text-xs text-slate-700 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-mono font-semibold text-slate-900">
                      {obj.id}:
                    </span>{' '}
                    {obj.text}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {(() => {
        const idx = curriculumManifest.lessons.findIndex(
          (entry) => entry.id === lesson.id,
        );
        const previousLesson =
          idx > 0 ? curriculumManifest.lessons[idx - 1] : undefined;
        const nextLesson =
          idx >= 0 && idx < curriculumManifest.lessons.length - 1
            ? curriculumManifest.lessons[idx + 1]
            : undefined;
        return (
          <nav
            aria-label="Lesson navigation"
            className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
          >
            {previousLesson ? (
              <Link
                to="/lesson/$lessonId"
                params={{ lessonId: previousLesson.id }}
                className="font-semibold text-sky-700 hover:underline"
              >
                &larr; Previous: {previousLesson.id} {previousLesson.title}
              </Link>
            ) : (
              <Link
                to="/unit/$unitId"
                params={{ unitId: lesson.unitId }}
                className="font-semibold text-sky-700 hover:underline"
              >
                &larr; Back to {lesson.unitId}
              </Link>
            )}
            <Link
              to="/unit/$unitId"
              params={{ unitId: lesson.unitId }}
              className="font-medium text-slate-700 hover:text-slate-950 hover:underline"
            >
              All lessons in {lesson.unitId}
            </Link>
            {nextLesson && (
              <Link
                to="/lesson/$lessonId"
                params={{ lessonId: nextLesson.id }}
                className="font-semibold text-sky-700 hover:underline"
              >
                Next: {nextLesson.id} {nextLesson.title} &rarr;
              </Link>
            )}
          </nav>
        );
      })()}

      <FullscreenVideoModal
        lesson={lesson}
        controller={controller}
        open={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        triggerRef={fullscreenBtnRef}
        captionsEnabled={captionsEnabled}
        narrationDisclosure={playerState.effectiveEngine === 'openai'}
        onToggleCaptions={toggleCaptions}
        reducedMotion={reducedMotion}
        selectedQuizAnswers={selectedQuizAnswers}
        onSelectQuizAnswer={(qid, opt) =>
          setSelectedQuizAnswers((prev) => ({ ...prev, [qid]: opt }))
        }
      />

      <VideoExportModal
        lesson={lesson}
        activeScene={activeScene}
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        defaultVoice={playerState.voice}
        captionsDefault={captionsEnabled}
      />
    </div>
  );
}
