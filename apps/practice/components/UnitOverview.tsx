'use client';

import React from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FlaskConical,
  PlayCircle,
} from 'lucide-react';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import type { Unit } from '@/lib/curriculum/types';
import { useProgress } from '@/hooks/use-progress';

export function UnitOverview({ unit }: { unit: Unit }) {
  const { hydrated, state: progressState } = useProgress();
  const strand = curriculumManifest.strands.find((s) => s.id === unit.strandId);
  const lessons = unit.lessonIds
    .map((id) => curriculumManifest.lessons.find((l) => l.id === id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));

  return (
    <div className="study-essential-controls space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Link
                to="/"
                className="text-sky-700 hover:underline font-semibold"
              >
                Curriculum
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span>{strand?.title}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-mono font-bold text-slate-900">
                {unit.id}
              </span>
            </div>
            <h1 className="text-[1.75rem] sm:text-4xl font-bold text-slate-950 font-display">
              {unit.title}
            </h1>
            {unit.prerequisiteUnitIds.length > 0 && (
              <p className="text-xs text-slate-600">
                Builds on:{' '}
                {unit.prerequisiteUnitIds.map((pid, idx) => (
                  <React.Fragment key={pid}>
                    {idx > 0 ? ', ' : ''}
                    <Link
                      to="/unit/$unitId"
                      params={{ unitId: pid }}
                      className="font-mono text-sky-700 hover:underline"
                    >
                      {pid}
                    </Link>
                  </React.Fragment>
                ))}
              </p>
            )}
          </div>

          <Link
            to="/assessment/$unitId"
            params={{ unitId: unit.id }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
          >
            <ClipboardCheck className="w-4 h-4" />
            Take Unit Assessment
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {lessons.map((lesson, idx) => {
          const masteredCount = hydrated
            ? lesson.objectiveIds.filter(
                (oid) => progressState.objectives[oid]?.status === 'mastered',
              ).length
            : 0;
          const minutes = Math.max(
            1,
            Math.round(lesson.instructionalMs / 60_000),
          );

          return (
            <article
              key={lesson.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                    Lesson {idx + 1} · {lesson.id}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {minutes} min video · {lesson.practiceMinutes} min practice
                  </span>
                  {hydrated && (
                    <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-900 font-medium">
                      {masteredCount}/{lesson.objectiveIds.length} mastered
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-950 font-display">
                  {lesson.title}
                </h2>
                <p className="text-base leading-relaxed text-slate-600">
                  {lesson.shortDescription}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {lesson.objectiveIds.map((oid) => (
                    <span
                      key={oid}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700"
                    >
                      {oid}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to="/lesson/$lessonId"
                  params={{ lessonId: lesson.id }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold"
                >
                  <PlayCircle className="w-4 h-4" />
                  Watch Lesson
                </Link>
                <Link
                  to="/practice/$lessonId"
                  params={{ lessonId: lesson.id }}
                  aria-label={`Practice ${lesson.id}: ${lesson.title}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-sm font-semibold"
                >
                  <FlaskConical className="w-4 h-4" />
                  Practice
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {(() => {
        const unitIndex = curriculumManifest.units.findIndex(
          (entry) => entry.id === unit.id,
        );
        const previousUnit =
          unitIndex > 0 ? curriculumManifest.units[unitIndex - 1] : undefined;
        const nextUnit =
          unitIndex >= 0 && unitIndex < curriculumManifest.units.length - 1
            ? curriculumManifest.units[unitIndex + 1]
            : undefined;
        const strandUnits = strand
          ? curriculumManifest.units.filter(
              (entry) => entry.strandId === strand.id && entry.id !== unit.id,
            )
          : [];
        return (
          <nav
            aria-label="Unit navigation"
            className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              {previousUnit ? (
                <Link
                  to="/unit/$unitId"
                  params={{ unitId: previousUnit.id }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline"
                >
                  <span>&larr;</span>
                  <span>
                    Previous Unit: {previousUnit.id} {previousUnit.title}
                  </span>
                </Link>
              ) : (
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline"
                >
                  <span>&larr;</span>
                  <span>All Year 5 Maths Units</span>
                </Link>
              )}
              {nextUnit && (
                <Link
                  to="/unit/$unitId"
                  params={{ unitId: nextUnit.id }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline"
                >
                  <span>
                    Next Unit: {nextUnit.id} {nextUnit.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
            {strandUnits.length > 0 && strand && (
              <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  More in {strand.title}:
                </span>
                {strandUnits.map((peer) => (
                  <Link
                    key={peer.id}
                    to="/unit/$unitId"
                    params={{ unitId: peer.id }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:border-sky-300 hover:text-sky-800"
                  >
                    {peer.id}: {peer.title}
                  </Link>
                ))}
              </div>
            )}
          </nav>
        );
      })()}
    </div>
  );
}
