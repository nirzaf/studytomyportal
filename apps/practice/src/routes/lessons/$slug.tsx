import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from '@tanstack/react-router';
import { LessonStudio } from '@/components/LessonStudio';
import { TopicPracticeLab } from '@/components/TopicPracticeLab';
import { VideoLessonPlayer } from '@/components/VideoLessonPlayer';
import { LESSON_CATALOG } from '@/lib/lesson-library';
import { getLesson, getLessonSummary } from '@/lib/curriculum/registry';
import { curriculumManifest, isLessonId } from '@/lib/curriculum/manifest';
import {
  parseLessonSearch,
  parsePracticeSearch,
  resolveLegacySlug,
} from '@/lib/routes';
import type { LessonDefinition, LessonId } from '@/lib/curriculum/types';
import { seo } from '@/lib/seo/metadata';

function resolveLessonId(slug: string): LessonId | null {
  if (isLessonId(slug)) return slug;
  return curriculumManifest.legacyAliases[slug] ?? null;
}

export const Route = createFileRoute('/lessons/$slug')({
  validateSearch: (search: Record<string, unknown>) => ({
    ...(typeof search.scene === 'string' || typeof search.scene === 'number'
      ? { scene: String(search.scene) }
      : {}),
    ...(typeof search.view === 'string' ? { view: search.view } : {}),
    ...(typeof search.autostart === 'string' ||
    typeof search.autostart === 'number' ||
    typeof search.autostart === 'boolean'
      ? { autostart: String(search.autostart) }
      : {}),
    ...(typeof search.mode === 'string' ? { mode: search.mode } : {}),
  }),
  beforeLoad: ({ params, search }) => {
    const lessonId = resolveLegacySlug(params.slug);
    if (!lessonId) {
      if (!isLessonId(params.slug.toUpperCase())) {
        throw notFound();
      }
      throw redirect({
        to: '/lesson/$lessonId',
        params: { lessonId: params.slug.toUpperCase() },
        statusCode: 301,
      });
    }

    const searchRecord = search as Record<string, unknown>;
    const parsed = parseLessonSearch(searchRecord);

    if (parsed.view === 'practice') {
      const mode =
        typeof searchRecord.mode === 'string'
          ? parsePracticeSearch(searchRecord).mode
          : undefined;
      throw redirect({
        to: '/practice/$lessonId',
        params: { lessonId },
        search: mode ? { mode } : {},
        statusCode: 301,
      });
    }

    const hasScene =
      typeof searchRecord.scene === 'string' ||
      typeof searchRecord.scene === 'number';
    throw redirect({
      to: '/lesson/$lessonId',
      params: { lessonId },
      search: {
        ...(hasScene ? { scene: parsed.scene } : {}),
        ...(parsed.autostart ? { autostart: 1 } : {}),
      },
      statusCode: 301,
    });
  },
  loader: async ({ params }) => {
    const lessonId = resolveLessonId(params.slug);
    if (!lessonId) return { lesson: null };
    try {
      return { lesson: await getLesson(lessonId) };
    } catch {
      // The summary remains discoverable while content modules are authored.
      return { lesson: null };
    }
  },
  head: ({ params }) => {
    const lessonId = resolveLessonId(params.slug);
    const summary = lessonId ? getLessonSummary(lessonId) : null;
    const legacy = LESSON_CATALOG.find((entry) => entry.slug === params.slug);
    const title = summary?.title ?? legacy?.title;
    return seo({
      title: title
        ? `${title} – Year 5 Maths | Studytomy`
        : 'Lesson Not Found | Studytomy',
      description:
        summary?.shortDescription ??
        'Browse Year 5 Maths lessons and practice on Studytomy.',
      path: `/lessons/${params.slug}`,
      noindex: true,
    });
  },
  component: LessonRoutePage,
});

function LessonRoutePage() {
  const { slug } = Route.useParams();
  const params = Route.useSearch();
  const { lesson } = Route.useLoaderData() as {
    lesson: LessonDefinition | null;
  };

  if (lesson) {
    const sceneNum = Number(params.scene);
    const initialBaseTimeMs =
      Number.isInteger(sceneNum) && sceneNum >= 1 && sceneNum <= 9
        ? lesson.scenes[sceneNum - 1].startMs + 500
        : 0;
    return (
      <LessonStudio
        lesson={lesson}
        initialBaseTimeMs={initialBaseTimeMs}
        autoStart={params.autostart === '1'}
      />
    );
  }

  const legacy = LESSON_CATALOG.find((entry) => entry.slug === slug);
  if (legacy?.kind === 'video') {
    return (
      <>
        <VideoLessonPlayer lesson={legacy} />
        <TopicPracticeLab lesson={legacy} />
      </>
    );
  }

  const summary = (() => {
    const id = resolveLessonId(slug);
    return id ? getLessonSummary(id) : null;
  })();
  if (summary) {
    return <LessonUnavailable title={summary.title} />;
  }

  return <MissingLesson />;
}

function LessonUnavailable({ title }: { title: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700">
          Lesson content in progress
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This lesson is part of the Grade 5 curriculum and will be available as
          its guided video and Practice Lab are completed.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-2"
        >
          Browse lessons
        </Link>
      </div>
    </main>
  );
}

function MissingLesson() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700">
          404 · Lesson not found
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold">
          Let’s find another topic.
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This lesson may have moved. Browse the Grade 5 lesson library to
          choose another one.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-2"
        >
          Browse all lessons
        </Link>
      </div>
    </main>
  );
}
