'use client';

import React from 'react';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import type { LessonCatalogEntry } from '@/lib/lesson-library';

/**
 * @deprecated Legacy compatibility wrapper for pre-v2 practice routes.
 * New routes render `<PracticeLab lesson={...} />` directly.
 */
export function TopicPracticeLab({ lesson }: { lesson: LessonCatalogEntry }) {
  const targetLessonId = curriculumManifest.legacyAliases[lesson.slug] ?? 'L35';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <div className="space-y-1">
        <span className="text-xs font-mono uppercase tracking-wide text-emerald-700">
          Updated Practice Lab
        </span>
        <h2 className="text-xl font-bold text-slate-900 font-display">
          {lesson.title}
        </h2>
        <p className="text-sm text-slate-600">{lesson.subtitle}</p>
      </div>
      <a
        href={`/practice/${targetLessonId}`}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold"
      >
        <FlaskConical className="w-4 h-4" />
        Open Practice Lab ({targetLessonId})
        <ArrowRight className="w-4 h-4" />
      </a>
    </div>
  );
}
