import { useProfile } from '@/lib/progress/account';
import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from '@tanstack/react-router';
import { PracticeLab } from '@/components/PracticeLab';
import { isLessonId } from '@/lib/curriculum/manifest';
import { createCurriculumRegistry } from '@/lib/curriculum/registry';
import { ensureUnitGenerators } from '@/lib/practice/registry';
import { createPracticeSession } from '@/lib/practice/session';
import { parsePracticeSearch } from '@/lib/routes';
import { seo } from '@/lib/seo/metadata';

const registry = createCurriculumRegistry();

export const Route = createFileRoute('/practice/$lessonId')({
  validateSearch: (search: Record<string, unknown>) => ({
    ...(typeof search.round === 'string' ? { round: search.round } : {}),
    ...(typeof search.mix === 'string' && isLessonId(search.mix)
      ? { mix: search.mix }
      : {}),
    ...(typeof search.resume === 'string' ? { resume: search.resume } : {}),
    ...(typeof search.mode === 'string' ? { mode: search.mode } : {}),
  }),
  beforeLoad: ({ params, search }) => {
    const upper = params.lessonId.toUpperCase();
    if (params.lessonId !== upper && isLessonId(upper)) {
      const searchRecord = search as Record<string, unknown>;
      const mode =
        typeof searchRecord.mode === 'string'
          ? parsePracticeSearch(searchRecord).mode
          : undefined;
      throw redirect({
        to: '/practice/$lessonId',
        params: { lessonId: upper },
        search: mode ? { mode } : {},
        statusCode: 301,
      });
    }
    if (!isLessonId(params.lessonId)) {
      throw notFound();
    }
  },
  loaderDeps: ({ search }) => ({
    mix: search.mix,
    round: search.round,
    mode: parsePracticeSearch(search).mode,
  }),
  loader: async ({ params, deps }) => {
    if (!isLessonId(params.lessonId)) {
      throw notFound();
    }
    const summary = registry.getLessonSummary(params.lessonId);
    try {
      const lesson = await registry.getLesson(params.lessonId);
      await ensureUnitGenerators(lesson.unitId);
      const mix = deps.mix ? await registry.getLesson(deps.mix) : undefined;
      if (mix) await ensureUnitGenerators(mix.unitId);
      const count =
        deps.round === 'quick' ? 5 : deps.round === 'standard' || mix ? 10 : 12;
      const initialSession = createPracticeSession(lesson, 101, deps.mode, {
        count,
        mix,
      });
      return { lesson, summary, initialSession, mix, count };
    } catch {
      return { lesson: null, summary, initialSession: undefined };
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.summary) {
      return seo({
        title: 'Practice Questions – Year 5 Maths | Studytomy',
        description: 'Interactive Year 5 Maths practice lab on Studytomy.',
        path: '/',
        noindex: true,
      });
    }
    const { summary } = loaderData;
    return seo({
      title: `${summary.title} Practice Questions – Year 5 Maths | Studytomy`,
      description: `Interactive Year 5 Maths practice questions for ${summary.title}: ${summary.shortDescription}`,
      path: `/practice/${summary.id}`,
      noindex: true,
    });
  },
  component: PracticeIdRoutePage,
});

function PracticeIdRoutePage() {
  const profile = useProfile();
  const { lesson, summary, initialSession, mix, count } = Route.useLoaderData();
  const search = Route.useSearch();
  const { mode } = parsePracticeSearch(search);

  if (!lesson) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
        <h1 className="text-xl font-bold text-slate-950 font-display">
          Practice Lab: {summary?.id ?? ''} {summary?.title ?? ''}
        </h1>
        <p className="text-sm text-amber-900">
          This unit’s lesson module is not yet populated.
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

  const saved = profile.rows.find(
    (r) =>
      r.kind === 'practice' &&
      r.id === search.resume &&
      r.data.lessonId === lesson.id,
  );
  if (search.resume && !saved)
    return (
      <p className="play-panel">
        Checking saved activity… <a href="/progress">Return to My progress</a>
      </p>
    );
  const selected = saved ? parsePracticeSearch(saved.data).mode : mode;
  return (
    <PracticeLab
      lesson={lesson}
      key={[lesson.id, selected, search.round, search.mix, search.resume].join(
        ':',
      )}
      mode={selected}
      mix={mix}
      count={count}
      round={search.round}
      resume={saved}
      initialSeed={Number(saved?.data.seed ?? 101)}
      initialSession={saved ? undefined : initialSession}
    />
  );
}
