import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { AssessmentPlayer } from '@/components/AssessmentPlayer';
import { createAssessmentSession, getAssessmentSpec } from '@/lib/assessment';
import { ensureUnitGenerators } from '@/lib/practice/registry';
import { seo } from '@/lib/seo/metadata';

export const Route = createFileRoute('/assessment/$unitId')({
  beforeLoad: ({ params }) => {
    if (!getAssessmentSpec(params.unitId)) {
      const normalized = /^u\d{2}$/i.test(params.unitId)
        ? params.unitId.toUpperCase()
        : params.unitId.toLowerCase();
      if (normalized !== params.unitId && getAssessmentSpec(normalized)) {
        throw redirect({
          to: '/assessment/$unitId',
          params: { unitId: normalized },
          statusCode: 301,
        });
      }
      throw notFound();
    }
  },
  loader: async ({ params }) => {
    const spec = getAssessmentSpec(params.unitId);
    if (!spec) {
      throw notFound();
    }
    await Promise.all(spec.unitIds.map(ensureUnitGenerators));
    const initialSession = createAssessmentSession(spec, 20261206);
    return { spec, initialSession };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return seo({
        title: 'Assessment – Year 5 Maths | Studytomy',
        description:
          'Year 5 Maths unit and diagnostic assessments on Studytomy.',
        path: '/assessment/diagnostic',
        noindex: true,
      });
    }
    const { spec } = loaderData;
    const normalizedTitle = spec.title.replace(/Grade 5/g, 'Year 5');
    return seo({
      title: `${normalizedTitle} – Year 5 Maths Assessment | Studytomy`,
      description: `${normalizedTitle} (${spec.slots.length} questions) on Studytomy.`,
      path: `/assessment/${spec.routeKey}`,
      noindex: true,
    });
  },
  component: AssessmentRoutePage,
});

function AssessmentRoutePage() {
  const { spec, initialSession } = Route.useLoaderData();
  return <AssessmentPlayer spec={spec} initialSession={initialSession} />;
}
