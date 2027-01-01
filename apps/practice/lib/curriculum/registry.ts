import { generatedLessonSummaries } from './index.generated';
import { curriculumManifest, isLessonId } from './manifest';
import type {
  CurriculumManifest,
  LessonDefinition,
  LessonId,
  LessonSummary,
  UnitId,
} from './types';

export type UnitLoaderMap = Record<
  UnitId,
  () => Promise<{ lessons: readonly LessonDefinition[] }>
>;

export const unitLoaders: UnitLoaderMap = {
  U01: () => import('./lessons/u01'),
  U02: () => import('./lessons/u02'),
  U03: () => import('./lessons/u03'),
  U04: () => import('./lessons/u04'),
  U05: () => import('./lessons/u05'),
  U06: () => import('./lessons/u06'),
  U07: () => import('./lessons/u07'),
  U08: () => import('./lessons/u08'),
  U09: () => import('./lessons/u09'),
  U10: () => import('./lessons/u10'),
  U11: () => import('./lessons/u11'),
  U12: () => import('./lessons/u12'),
  U13: () => import('./lessons/u13'),
  U14: () => import('./lessons/u14'),
  U15: () => import('./lessons/u15'),
  U16: () => import('./lessons/u16'),
};

export interface CurriculumRegistry {
  getLesson(id: LessonId): Promise<LessonDefinition>;
  getLessonSummary(id: string): LessonSummary | null;
  getAllLessonSummaries(): readonly LessonSummary[];
}

export function createCurriculumRegistry(
  manifest: CurriculumManifest = curriculumManifest,
  loaders: UnitLoaderMap = unitLoaders,
  summaries: readonly LessonSummary[] = generatedLessonSummaries,
): CurriculumRegistry {
  const summaryById = new Map<string, LessonSummary>(
    (summaries.length > 0 ? summaries : manifest.lessons).map((s) => [s.id, s]),
  );
  const unitCache = new Map<
    UnitId,
    Promise<ReadonlyMap<LessonId, LessonDefinition>>
  >();

  async function loadUnit(
    unitId: UnitId,
  ): Promise<ReadonlyMap<LessonId, LessonDefinition>> {
    const existing = unitCache.get(unitId);
    if (existing) return existing;
    const loader = loaders[unitId];
    if (!loader) {
      throw new Error(`No unit loader registered for ${unitId}`);
    }
    const promise = loader().then((mod) => {
      const map = new Map<LessonId, LessonDefinition>();
      for (const lesson of mod.lessons) {
        map.set(lesson.id, lesson);
      }
      return map as ReadonlyMap<LessonId, LessonDefinition>;
    });
    unitCache.set(unitId, promise);
    return promise;
  }

  return {
    async getLesson(id: LessonId): Promise<LessonDefinition> {
      const summary = summaryById.get(id);
      if (!summary) {
        throw new RangeError(`Unknown lesson id: ${String(id)}`);
      }
      const unitLessons = await loadUnit(summary.unitId);
      const lesson = unitLessons.get(id);
      if (!lesson) {
        throw new Error(
          `Lesson ${id} is not exported by unit module ${summary.unitId}.`,
        );
      }
      return lesson;
    },

    getLessonSummary(id: string): LessonSummary | null {
      if (!isLessonId(id)) return null;
      return summaryById.get(id) ?? null;
    },

    getAllLessonSummaries(): readonly LessonSummary[] {
      return manifest.lessons.map(
        (lesson) => summaryById.get(lesson.id) ?? lesson,
      );
    },
  };
}

const defaultRegistry = createCurriculumRegistry();

export function getLesson(id: LessonId): Promise<LessonDefinition> {
  return defaultRegistry.getLesson(id);
}

export function getLessonSummary(id: string): LessonSummary | null {
  return defaultRegistry.getLessonSummary(id);
}
