'use client';

import type { GradeFilter } from '@/lib/iprimary/navigation';
import React, { useMemo, useState } from 'react';
import { RecordSettings } from './RecordSettings';
import { Link } from '@tanstack/react-router';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import type { MasteryStatus } from '@/lib/curriculum/types';
import {
  CURRICULUM_BOARDS,
  type CurriculumBoard,
  type ScienceStrand,
} from '@/lib/iprimary/schema';
import { BOARD_LABELS } from '@/lib/iprimary/navigation';
import {
  exportUnifiedProgressJson,
  getCanonicalTopicMastery,
  importUnifiedProgressJson,
} from '@/lib/progress/unified';
import { useProgress } from '@/hooks/use-progress';
import {
  crossBoardMastery,
  useCrossBoardMastery,
} from './learning/use-progress';

const STATUS_BADGES: Readonly<Record<MasteryStatus, string>> = {
  'not-started': 'bg-slate-100 text-slate-600',
  learning: 'bg-sky-100 text-sky-900',
  practising: 'bg-amber-100 text-amber-900',
  mastered: 'bg-emerald-100 text-emerald-900',
  review: 'bg-rose-100 text-rose-900',
};

const STRAND_OPTIONS: readonly {
  value: ScienceStrand | 'all';
  label: string;
}[] = [
  { value: 'all', label: 'All Strands' },
  { value: 'biology', label: 'Biology' },
  { value: 'chemistry', label: 'Chemistry' },
  { value: 'physics', label: 'Physics' },
  { value: 'earth-and-space', label: 'Earth & Space' },
  { value: 'scientific-enquiry', label: 'Scientific Enquiry' },
  { value: 'science-in-context', label: 'Science in Context' },
];

export function ProgressDashboard() {
  const {
    hydrated,
    state: progressState,
    storageMode,
    notice,
    importJson,
    resetAll,
  } = useProgress();
  const { ready: masteryReady, mastery } = useCrossBoardMastery();

  const [boardFilter, setBoardFilter] = useState<CurriculumBoard | 'all'>(
    'all',
  );
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<
    'all' | 'maths' | 'science' | 'english'
  >('all');
  const [strandFilter, setStrandFilter] = useState<ScienceStrand | 'all'>(
    'all',
  );

  const [importDraft, setImportDraft] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const showMaths =
    (subjectFilter === 'all' || subjectFilter === 'maths') &&
    (gradeFilter === 'all' || gradeFilter === '5') &&
    (boardFilter === 'all' || boardFilter === 'edexcel-iprimary') &&
    strandFilter === 'all';

  const showScience =
    subjectFilter === 'all' ||
    subjectFilter === 'science' ||
    subjectFilter === 'english';

  const filteredScienceRecords = useMemo(() => {
    if (!masteryReady) return [];
    return Object.values(mastery.records).filter((record) => {
      if (boardFilter !== 'all' && record.board !== boardFilter) return false;
      if (
        gradeFilter !== 'all' &&
        record.gradeLevel !== undefined &&
        String(record.gradeLevel) !== gradeFilter
      ) {
        return false;
      }
      if (subjectFilter === 'maths' && record.subjectId !== 'maths')
        return false;
      if (subjectFilter === 'science' && record.subjectId !== 'science')
        return false;
      if (subjectFilter === 'english' && record.subjectId !== 'english')
        return false;
      if (strandFilter !== 'all' && record.strand !== strandFilter)
        return false;
      return true;
    });
  }, [
    masteryReady,
    mastery.records,
    boardFilter,
    gradeFilter,
    subjectFilter,
    strandFilter,
  ]);

  const canonicalTopics = useMemo(() => {
    const map = new Map<
      string,
      {
        canonicalTopicId: string;
        targetBoard: CurriculumBoard;
        requiredObjectiveCodes: string[];
      }
    >();
    for (const record of filteredScienceRecords) {
      if (!record.canonicalTopicId) continue;
      const existing = map.get(record.canonicalTopicId);
      const targetBoard: CurriculumBoard =
        boardFilter === 'all' ? record.board : boardFilter;
      if (!existing) {
        map.set(record.canonicalTopicId, {
          canonicalTopicId: record.canonicalTopicId,
          targetBoard,
          requiredObjectiveCodes: [...record.objectiveCodes],
        });
      } else {
        existing.requiredObjectiveCodes = Array.from(
          new Set([
            ...existing.requiredObjectiveCodes,
            ...record.objectiveCodes,
          ]),
        );
      }
    }
    return [...map.values()].map((item) =>
      getCanonicalTopicMastery(
        mastery,
        item.canonicalTopicId,
        item.targetBoard,
        item.requiredObjectiveCodes,
      ),
    );
  }, [filteredScienceRecords, mastery, boardFilter]);

  const objectiveRows = useMemo(() => {
    return curriculumManifest.lessons.flatMap((lesson) =>
      lesson.objectiveIds.map((objectiveId) => ({
        lesson,
        objectiveId,
        progress: hydrated ? progressState.objectives[objectiveId] : undefined,
      })),
    );
  }, [hydrated, progressState.objectives]);

  const counts = useMemo(() => {
    const out: Record<MasteryStatus, number> = {
      'not-started': 0,
      learning: 0,
      practising: 0,
      mastered: 0,
      review: 0,
    };
    for (const row of objectiveRows) {
      const status = row.progress?.status ?? 'not-started';
      out[status] += 1;
    }
    return out;
  }, [objectiveRows]);

  const unitProgress = useMemo(() => {
    const totals = new Map<string, { mastered: number; total: number }>();
    for (const { lesson, progress } of objectiveRows) {
      const tally = totals.get(lesson.unitId) ?? { mastered: 0, total: 0 };
      tally.total += 1;
      if (progress?.status === 'mastered') tally.mastered += 1;
      totals.set(lesson.unitId, tally);
    }
    return totals;
  }, [objectiveRows]);

  const handleDownloadBackup = () => {
    const json = exportUnifiedProgressJson(progressState, mastery);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'studytomy-progress-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const applyImport = (raw: string) => {
    const res = importUnifiedProgressJson(raw);
    if (res.ok) {
      importJson(JSON.stringify(res.state));
      if (res.crossBoardMastery) {
        crossBoardMastery.replace(res.crossBoardMastery);
      }
    }
    return res;
  };

  const handleImportSubmit = () => {
    const res = applyImport(importDraft);
    if (res.ok) {
      setImportStatus('Progress restored cleanly from JSON.');
      setImportDraft('');
    } else {
      setImportStatus(`Import failed: ${res.error}`);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = applyImport(text);
    setImportStatus(
      res.ok
        ? 'Progress file imported cleanly.'
        : `Import failed: ${res.error}`,
    );
  };

  return (
    <div className="study-essential-controls space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-display">
            Mastery & Progress Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track Year 5 Maths mastery alongside Grade 1, 2, 3, 4, 5, 6, 7, 8,
            9, 10 11, 12 &amp; 13 multi-board Maths, Science and English
            (Pearson Edexcel iPrimary, Cambridge Primary &amp; Sri Lankan
            National Syllabus).
          </p>
        </div>
      </div>

      <RecordSettings />
      <section
        aria-label="Filter progress by board, grade, subject, and strand"
        className="rounded-2xl border border-slate-200 bg-white p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
          <span>Board</span>
          <select
            value={boardFilter}
            onChange={(e) =>
              setBoardFilter(e.currentTarget.value as CurriculumBoard | 'all')
            }
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-900"
          >
            <option value="all">All Boards</option>
            {CURRICULUM_BOARDS.map((board) => (
              <option key={board} value={board}>
                {BOARD_LABELS[board]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
          <span>Grade</span>
          <select
            value={gradeFilter}
            onChange={(e) =>
              setGradeFilter(e.currentTarget.value as GradeFilter)
            }
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-900"
          >
            <option value="all">All Grades</option>
            <option value="1">Grade 1 (Year 1)</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Grade 4 (Year 4 / Stage 4)</option>
            <option value="5">Grade 5 (Year 5 / Stage 5)</option>
            <option value="6">Grade 6 (Sri Lanka)</option>
            <option value="7">Grade 7 (Sri Lanka)</option>
            <option value="8">Grade 8 (Sri Lanka)</option>
            <option value="9">Grade 9 (Sri Lanka)</option>
            <option value="10">Grade 10 (Sri Lanka)</option>
            <option value="11">Grade 11 (Sri Lanka)</option>
            <option value="12">Grade 12 (Sri Lanka)</option>
            <option value="13">Grade 13 (Sri Lanka)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
          <span>Subject</span>
          <select
            value={subjectFilter}
            onChange={(e) =>
              setSubjectFilter(
                e.currentTarget.value as
                  'all' | 'maths' | 'science' | 'english',
              )
            }
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-900"
          >
            <option value="all">All Subjects</option>
            <option value="maths">Maths</option>
            <option value="science">Science</option>
            <option value="english">English</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
          <span>Science Strand</span>
          <select
            value={strandFilter}
            onChange={(e) =>
              setStrandFilter(e.currentTarget.value as ScienceStrand | 'all')
            }
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-900"
          >
            {STRAND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      {(notice || storageMode !== 'persisted') && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Storage mode: <strong>{storageMode}</strong>. {notice ?? ''}
          </span>
        </div>
      )}

      {showScience && (
        <section
          className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
          aria-label="Multi-board lessons and cross-board concept mastery"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-950">
                Multi-board lesson mastery
              </h2>
              <p className="text-sm text-slate-600">
                Completed lessons sync shared canonical concepts across Pearson
                Edexcel iPrimary, Cambridge Primary and the Sri Lanka National
                Curriculum.
              </p>
            </div>
            <Link
              to="/games"
              className="inline-flex min-h-11 items-center text-brand-accent underline underline-offset-4 text-sm font-semibold"
            >
              See all games
            </Link>
          </div>
          {filteredScienceRecords.length === 0 ? (
            <p className="text-sm text-slate-600">
              No Science or Learning Library lessons started yet for this
              filter.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {filteredScienceRecords.map((record) => (
                <li
                  key={record.lessonId}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {record.lessonId}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      {record.state}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {BOARD_LABELS[record.board]}
                    {record.gradeLevel ? ` · Grade ${record.gradeLevel}` : ''}
                    {record.strand ? ` · ${record.strand}` : ''}
                  </p>
                  {record.objectiveCodes.length > 0 && (
                    <p className="text-xs font-mono text-slate-700">
                      Codes: {record.objectiveCodes.join(', ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {canonicalTopics.length > 0 && (
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Cross-board canonical concepts
              </h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {canonicalTopics.map((topic) => (
                  <li
                    key={topic.canonicalTopicId}
                    className="rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                  >
                    <div className="font-mono font-semibold text-slate-900">
                      {topic.canonicalTopicId}
                    </div>
                    <div className="text-slate-600">
                      {topic.sharedConceptMastered
                        ? `Shared concept mastered (${topic.completedBoards.map((b) => BOARD_LABELS[b]).join(', ')})`
                        : 'In progress'}
                    </div>
                    {topic.pendingObjectiveCodes.length > 0 && (
                      <div className="text-amber-800">
                        Pending board codes:{' '}
                        {topic.pendingObjectiveCodes.join(', ')}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {showMaths && (
        <>
          <section
            className="rounded-2xl border border-slate-200 bg-white p-5"
            aria-label="Maths mastery overview"
          >
            <h2 className="font-display text-2xl font-semibold text-slate-950">
              Maths mastery
            </h2>
            <p className="mt-1 text-slate-600">
              {counts.mastered} of {objectiveRows.length} objectives mastered
            </p>
            <progress
              className="mt-3 h-3 w-full study-progress"
              aria-label="Maths mastery"
              value={counts.mastered}
              max={objectiveRows.length}
            />
            <Link
              to="/"
              className="mt-2 inline-flex min-h-12 items-center text-brand-accent underline underline-offset-4"
            >
              Choose a Maths topic
            </Link>
          </section>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {(
              [
                ['mastered', 'Mastered'],
                ['practising', 'Practising'],
                ['learning', 'Learning'],
                ['review', 'Needs Review'],
                ['not-started', 'Not Started'],
              ] as const
            ).map(([status, label]) => (
              <div
                key={status}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1 shadow-xs"
              >
                <div className="text-xs font-medium text-slate-600">
                  {label}
                </div>
                <div className="text-2xl font-bold font-mono text-slate-950">
                  {counts[status]}
                </div>
              </div>
            ))}
          </div>

          <section
            className="rounded-2xl border border-slate-200 bg-white p-5"
            aria-labelledby="progress-by-topic"
          >
            <h2
              id="progress-by-topic"
              className="mb-3 font-display text-2xl font-semibold text-slate-950"
            >
              Progress by topic
            </h2>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              {curriculumManifest.strands.map((strand) => {
                const units = curriculumManifest.units.filter(
                  (unit) => unit.strandId === strand.id,
                );
                const total = units.reduce(
                  (sum, unit) => sum + (unitProgress.get(unit.id)?.total ?? 0),
                  0,
                );
                const mastered = units.reduce(
                  (sum, unit) =>
                    sum + (unitProgress.get(unit.id)?.mastered ?? 0),
                  0,
                );
                return (
                  <details
                    key={strand.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3"
                  >
                    <summary className="min-h-12 cursor-pointer py-3 text-slate-900">
                      <span className="font-semibold">{strand.title}</span>
                      <span className="block pl-4 text-sm text-slate-600">
                        {mastered} of {total} mastered
                      </span>
                    </summary>
                    <ul className="mb-2">
                      {units.map((unit) => {
                        const tally = unitProgress.get(unit.id);
                        return (
                          <li
                            key={unit.id}
                            className="border-t border-slate-200"
                          >
                            <Link
                              to="/unit/$unitId"
                              params={{ unitId: unit.id }}
                              className="flex min-h-12 flex-wrap items-center justify-between gap-x-2 py-2 text-brand-accent underline underline-offset-4"
                            >
                              <span>{unit.title}</span>
                              <span className="text-sm text-slate-600">
                                {tally?.mastered ?? 0} of {tally?.total ?? 0}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                );
              })}
            </div>
          </section>
        </>
      )}

      <details className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
        <summary className="min-h-12 cursor-pointer py-2 text-base font-bold text-slate-950">
          Manage progress on this device
        </summary>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  crossBoardMastery.reset();
                  setConfirmReset(false);
                }}
                className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer">
            <Upload className="w-4 h-4" />
            Upload JSON File
            <input
              type="file"
              accept="application/json"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
          <span className="text-xs text-slate-600">
            or paste an exported backup payload below:
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <textarea
            aria-label="Paste progress JSON backup"
            rows={2}
            value={importDraft}
            onChange={(e) => setImportDraft(e.target.value)}
            placeholder='{"schemaVersion":2,...}'
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900"
          />
          <button
            type="button"
            disabled={!importDraft.trim()}
            onClick={handleImportSubmit}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer self-start"
          >
            Import JSON
          </button>
        </div>
        {importStatus && (
          <div className="text-xs font-medium text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2">
            {importStatus}
          </div>
        )}
      </details>

      {showMaths && (
        <details className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <summary className="min-h-12 cursor-pointer px-5 py-4 font-semibold text-slate-950">
            All {objectiveRows.length} learning objectives
          </summary>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Objective</th>
                  <th className="px-4 py-2.5 font-semibold">Lesson</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Evidence</th>
                  <th className="px-4 py-2.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {objectiveRows.map(({ lesson, objectiveId, progress }) => {
                  const status: MasteryStatus =
                    progress?.status ?? 'not-started';
                  return (
                    <tr key={objectiveId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                        {objectiveId}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">
                        {lesson.id} · {lesson.title}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold capitalize ${STATUS_BADGES[status]}`}
                        >
                          {status === 'mastered' && (
                            <CheckCircle2 className="w-3 h-3" />
                          )}
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">
                        {progress
                          ? `${progress.correct}/${progress.eligible}`
                          : '0/0'}
                      </td>
                      <td className="px-4 py-2.5 space-x-2 whitespace-nowrap">
                        <Link
                          to="/lesson/$lessonId"
                          params={{ lessonId: lesson.id }}
                          className="text-sky-700 hover:underline font-medium"
                        >
                          Lesson
                        </Link>
                        <Link
                          to="/practice/$lessonId"
                          params={{ lessonId: lesson.id }}
                          className="text-emerald-700 hover:underline font-medium"
                        >
                          Practice
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
