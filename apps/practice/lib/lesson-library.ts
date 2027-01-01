import { curriculumManifest } from './curriculum/manifest';
import type { LessonId } from './curriculum/types';

export type LessonStrand = 'Number' | 'Algebra' | 'Geometry' | 'Statistics';

export interface LessonSlide {
  eyebrow: string;
  title: string;
  explanation: string;
  spotlight: string;
  prompt?: string;
  answer?: string;
}

export interface LessonPracticeQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface LessonCatalogEntry {
  slug: string;
  lessonId: LessonId;
  unitId: string;
  title: string;
  subtitle: string;
  strand: LessonStrand;
  duration: string;
  kind: 'video' | 'interactive';
  curriculumRefs: string[];
  keywords: string[];
  color: 'sky' | 'violet' | 'emerald' | 'amber' | 'rose' | 'teal';
  slides?: LessonSlide[];
  practice?: LessonPracticeQuestion[];
}

export const LESSON_STRANDS: readonly LessonStrand[] = [
  'Number',
  'Algebra',
  'Geometry',
  'Statistics',
];

const COLORS: readonly LessonCatalogEntry['color'][] = [
  'sky',
  'violet',
  'emerald',
  'amber',
  'rose',
  'teal',
];

function mapStrand(unitId: string): LessonStrand {
  const unit = curriculumManifest.units.find((u) => u.id === unitId);
  const strand = curriculumManifest.strands.find(
    (s) => s.id === unit?.strandId,
  );
  if (strand?.officialStrand === 'Geometry and Measure') return 'Geometry';
  if (strand?.officialStrand === 'Statistics') return 'Statistics';
  if (strand?.id === 'S1' && unitId === 'U02') return 'Algebra';
  return 'Number';
}

export const LESSON_CATALOG: LessonCatalogEntry[] =
  curriculumManifest.lessons.map((lesson, idx) => {
    const minutes = Math.max(1, Math.round(lesson.instructionalMs / 60_000));
    const aliasEntry = Object.entries(curriculumManifest.legacyAliases).find(
      ([, target]) => target === lesson.id,
    );
    return {
      slug: aliasEntry ? aliasEntry[0] : lesson.id,
      lessonId: lesson.id,
      unitId: lesson.unitId,
      title: lesson.title,
      subtitle: lesson.shortDescription,
      strand: mapStrand(lesson.unitId),
      duration: `${minutes} min`,
      kind: 'interactive',
      curriculumRefs: lesson.references.flatMap((r) => [...r.officialCodes]),
      keywords: [lesson.id, lesson.unitId, ...lesson.objectiveIds],
      color: COLORS[idx % COLORS.length],
    };
  });

export function getLessonBySlug(slug: string): LessonCatalogEntry | undefined {
  const aliasTarget = curriculumManifest.legacyAliases[slug];
  return LESSON_CATALOG.find(
    (entry) =>
      entry.slug === slug ||
      entry.lessonId === slug ||
      (aliasTarget !== undefined && entry.lessonId === aliasTarget),
  );
}
