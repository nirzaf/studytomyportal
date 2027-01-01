import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { UnitOverview } from '@/components/UnitOverview';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import { breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo/jsonld';
import { seo } from '@/lib/seo/metadata';

export const Route = createFileRoute('/unit/$unitId')({
  beforeLoad: ({ params }) => {
    const upper = params.unitId.toUpperCase();
    if (
      params.unitId !== upper &&
      curriculumManifest.units.some((u) => u.id === upper)
    ) {
      throw redirect({
        to: '/unit/$unitId',
        params: { unitId: upper },
        statusCode: 301,
      });
    }
  },
  loader: ({ params }) => {
    const unit = curriculumManifest.units.find((u) => u.id === params.unitId);
    if (!unit) {
      throw notFound();
    }
    const strand = curriculumManifest.strands.find(
      (s) => s.id === unit.strandId,
    );
    const lessons = unit.lessonIds
      .map((id) => curriculumManifest.lessons.find((l) => l.id === id))
      .filter((l): l is NonNullable<typeof l> => Boolean(l));
    return { unit, strand, lessons };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return seo({
        title: 'Unit – Year 5 Maths | Studytomy',
        description: 'Browse Year 5 Maths units and lessons on Studytomy.',
        path: '/',
        noindex: true,
      });
    }
    const { unit, strand, lessons } = loaderData;
    const lessonNames = lessons.map((l) => l.title).join(', ');
    const description = `Year 5 Maths ${unit.id}: ${unit.title}${strand ? ` (${strand.title})` : ''}. ${lessons.length} lessons covering ${lessonNames}.`;
    return seo({
      title: `${unit.title} – Year 5 Maths Unit | Studytomy`,
      description:
        description.length <= 155
          ? description
          : `${description.slice(0, 152)}...`,
      path: `/unit/${unit.id}`,
      jsonLd: [
        breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Year 5 Maths', path: '/curriculum' },
          { name: `${unit.id}: ${unit.title}`, path: `/unit/${unit.id}` },
        ]),
        itemListJsonLd({
          idSuffix: 'lessons',
          name: `${unit.id}: ${unit.title}`,
          description,
          path: `/unit/${unit.id}`,
          items: lessons.map((lesson) => ({
            name: `${lesson.id}: ${lesson.title}`,
            path: `/lesson/${lesson.id}`,
            description: lesson.shortDescription,
          })),
        }),
      ],
    });
  },
  component: UnitRoutePage,
});

function UnitRoutePage() {
  const { unit } = Route.useLoaderData();
  return <UnitOverview unit={unit} />;
}
