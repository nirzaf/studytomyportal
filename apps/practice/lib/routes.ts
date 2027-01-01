import { curriculumManifest, isLessonId } from './curriculum/manifest';
import type { LessonId, UnitId } from './curriculum/types';

export interface ParsedLessonSearch {
  scene: number;
  view: 'lesson' | 'practice';
  autostart: boolean;
}

export interface ParsedPracticeSearch {
  mode: 'guided' | 'independent' | 'mastery';
}

export interface LegacyHomeRedirect {
  to: '/lesson/$lessonId' | '/practice/$lessonId';
  lessonId: LessonId;
  search: { scene?: number; autostart?: number };
}

export function isUnitId(value: string): value is UnitId {
  return curriculumManifest.units.some((u) => u.id === value);
}

export function resolveLegacySlug(slug: string): LessonId | null {
  const mapped = curriculumManifest.legacyAliases[slug];
  if (mapped && isLessonId(mapped)) return mapped;
  if (isLessonId(slug)) return slug;
  return null;
}

export function parseLessonSearch(
  search: Record<string, unknown>,
): ParsedLessonSearch {
  const rawScene = Number(search.scene);
  const scene =
    Number.isInteger(rawScene) && rawScene >= 1 && rawScene <= 9 ? rawScene : 1;

  const rawView =
    typeof search.view === 'string' ? search.view.toLowerCase() : 'lesson';
  const view: 'lesson' | 'practice' =
    rawView === 'practice' || rawView === 'lab' ? 'practice' : 'lesson';

  const autostart =
    search.autostart === '1' ||
    search.autostart === 1 ||
    search.autostart === true ||
    search.autostart === 'true';
  return { scene, view, autostart };
}

export function parsePracticeSearch(
  search: Record<string, unknown>,
): ParsedPracticeSearch {
  const rawMode =
    typeof search.mode === 'string' ? search.mode.toLowerCase() : 'guided';
  if (
    rawMode === 'guided' ||
    rawMode === 'independent' ||
    rawMode === 'mastery'
  ) {
    return { mode: rawMode };
  }
  return { mode: 'guided' };
}

export function resolveLegacyHomeRedirect(
  search: Record<string, unknown>,
): LegacyHomeRedirect | null {
  const hasLessonParam = typeof search.lesson === 'string';
  const hasSceneParam =
    typeof search.scene === 'string' || typeof search.scene === 'number';
  const hasAutostartParam =
    typeof search.autostart === 'string' ||
    typeof search.autostart === 'number' ||
    typeof search.autostart === 'boolean';
  const hasLegacyQuery =
    hasLessonParam ||
    hasSceneParam ||
    typeof search.view === 'string' ||
    hasAutostartParam;

  if (!hasLegacyQuery) return null;

  const slug = typeof search.lesson === 'string' ? search.lesson : 'angles';
  const resolved = resolveLegacySlug(slug) ?? 'L35';
  const parsed = parseLessonSearch(search);

  return {
    to:
      parsed.view === 'practice' ? '/practice/$lessonId' : '/lesson/$lessonId',
    lessonId: resolved,
    search: {
      ...(hasSceneParam ? { scene: parsed.scene } : {}),
      ...(parsed.autostart ? { autostart: 1 } : {}),
    },
  };
}
