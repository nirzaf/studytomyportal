'use client';

import React from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import type { LessonCatalogEntry } from '@/lib/lesson-library';

/**
 * @deprecated Legacy compatibility wrapper for pre-v2 lesson catalog entries.
 * New routes render `<LessonStudio lesson={...} />` directly.
 */
export function VideoLessonPlayer({ lesson }: { lesson: LessonCatalogEntry }) {
  const targetLessonId = curriculumManifest.legacyAliases[lesson.slug] ?? 'L35';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <div className="space-y-1">
        <span className="text-xs font-mono uppercase tracking-wide text-sky-700">
          Updated Lesson Studio
        </span>
        <h2 className="text-xl font-bold text-slate-900 font-display">
          {lesson.title}
        </h2>
        <p className="text-sm text-slate-600">{lesson.subtitle}</p>
      </div>
      <a
        href={`/lesson/${targetLessonId}`}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold"
      >
        <PlayCircle className="w-4 h-4" />
        Open in Lesson Studio ({targetLessonId})
        <ArrowRight className="w-4 h-4" />
      </a>
    </div>
  );
}
