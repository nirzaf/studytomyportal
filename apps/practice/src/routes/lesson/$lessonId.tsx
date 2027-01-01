import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from '@tanstack/react-router';
import { LessonStudio } from '@/components/LessonStudio';
import { curriculumManifest, isLessonId } from '@/lib/curriculum/manifest';
import { createCurriculumRegistry } from '@/lib/curriculum/registry';
import { getSceneByNumber } from '@/lib/player/timeline';
import { ensureUnitGenerators } from '@/lib/practice/registry';
import { parseLessonSearch } from '@/lib/routes';
import { breadcrumbJsonLd, learningResourceJsonLd } from '@/lib/seo/jsonld';
import { seo } from '@/lib/seo/metadata';

const registry = createCurriculumRegistry();

export const Route = createFileRoute('/lesson/$lessonId')({
  validateSearch: (search: Record<string, unknown>) => {
    const hasScene =
      typeof search.scene === 'string' || typeof search.scene === 'number';
    const parsed = parseLessonSearch(search);
    return {
      ...(hasScene ? { scene: parsed.scene } : {}),
      ...(typeof search.view === 'string' ? { view: search.view } : {}),
      ...(parsed.autostart ? { autostart: 1 } : {}),
    };
  },
  beforeLoad: ({ params, search }) => {
    const rawSearch = search as Record<string, unknown>;
    const parsed = parseLessonSearch(rawSearch);
    const hasScene =
      typeof rawSearch.scene === 'string' ||
      typeof rawSearch.scene === 'number';
    const hasView = typeof rawSearch.view === 'string';
    const upper = params.lessonId.toUpperCase();
    if (params.lessonId !== upper && isLessonId(upper)) {
      throw redirect({
        to: '/lesson/$lessonId',
        params: { lessonId: upper },
        search: {
          ...(hasScene ? { scene: parsed.scene } : {}),
          ...(hasView ? { view: parsed.view } : {}),
          ...(parsed.autostart ? { autostart: 1 } : {}),
        },
        statusCode: 301,
      });
    }
    if (!isLessonId(params.lessonId)) {
      throw notFound();
    }
    if (parsed.view === 'practice') {
      throw redirect({
        to: '/practice/$lessonId',
        params: { lessonId: params.lessonId },
        replace: true,
      });
    }
  },
  loader: async ({ params }) => {
    if (!isLessonId(params.lessonId)) {
      throw notFound();
    }
    const summary = registry.getLessonSummary(params.lessonId);
    if (!summary) {
      throw notFound();
    }
    const unit = curriculumManifest.units.find((u) => u.id === summary.unitId);
    try {
      const lesson = await registry.getLesson(params.lessonId);
      await ensureUnitGenerators(lesson.unitId);
      return { lesson, summary, unit };
    } catch {
      return { lesson: null, summary, unit };
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.summary) {
      return seo({
        title: 'Lesson – Year 5 Maths | Studytomy',
        description: 'Explore Year 5 Maths lessons and practice on Studytomy.',
        path: '/',
        noindex: true,
      });
    }
    const { lesson, summary, unit } = loaderData;
    const description =
      summary.shortDescription.length <= 155
        ? summary.shortDescription
        : `${summary.shortDescription.slice(0, 152)}...`;
    const unitPath = unit ? `/unit/${unit.id}` : '/';
    const unitName = unit ? `${unit.id}: ${unit.title}` : 'Year 5 Maths';
    const teaches = lesson
      ? lesson.objectives.map((objective) => objective.text)
      : [summary.shortDescription];

    return seo({
      title: `${summary.title} – Year 5 Maths Lesson | Studytomy`,
      description,
      path: `/lesson/${summary.id}`,
      jsonLd: [
        breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Year 5 Maths', path: '/curriculum' },
          { name: unitName, path: unitPath },
          {
            name: `${summary.id}: ${summary.title}`,
            path: `/lesson/${summary.id}`,
          },
        ]),
        learningResourceJsonLd({
          title: summary.title,
          description,
          path: `/lesson/${summary.id}`,
          educationalLevel: 'Year 5 (Grade 5) Primary Maths',
          teaches,
          learningResourceType: 'Lesson',
          partOfName: unitName,
          partOfPath: unitPath,
        }),
      ],
    });
  },
  component: LessonIdRoutePage,
});

function LessonIdRoutePage() {
  const { lesson, summary } = Route.useLoaderData();
  const search = Route.useSearch();
  const parsed = parseLessonSearch(search);

  if (!lesson) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
        <h1 className="text-xl font-bold text-slate-950 font-display">
          {summary ? `${summary.id}: ${summary.title}` : 'Lesson Not Loaded'}
        </h1>
        <p className="text-sm text-amber-900">
          This lesson definition is not yet published in its unit module.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold"
        >
          Back to Curriculum
        </Link>
      </div>
    );
  }

  const initialScene = getSceneByNumber(lesson, parsed.scene);

  return (
    <LessonStudio
      lesson={lesson}
      initialBaseTimeMs={initialScene.startMs}
      autoStart={parsed.autostart}
    />
  );
}
