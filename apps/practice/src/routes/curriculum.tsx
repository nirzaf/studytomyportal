import { createFileRoute, redirect } from '@tanstack/react-router';
import { ExploreLibrary } from '@/components/ExploreLibrary';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import { resolveLegacyHomeRedirect } from '@/lib/routes';
import { itemListJsonLd } from '@/lib/seo/jsonld';
import { seo } from '@/lib/seo/metadata';
import { loadHomeTopics } from '@/src/server/home-topics.functions';

const homeTitle = 'Year 5 Maths Learning Studio | Studytomy';
const homeDescription =
  'Explore 16 Year 5 Maths units, 48 interactive lessons, and practice across 8 primary strands on Studytomy.';

export const Route = createFileRoute('/curriculum')({
  validateSearch: (search: Record<string, unknown>) => ({
    ...(typeof search.lesson === 'string' ? { lesson: search.lesson } : {}),
    ...(typeof search.scene === 'string' || typeof search.scene === 'number'
      ? { scene: String(search.scene) }
      : {}),
    ...(typeof search.view === 'string' ? { view: search.view } : {}),
    ...(typeof search.autostart === 'string' ||
    typeof search.autostart === 'number' ||
    typeof search.autostart === 'boolean'
      ? { autostart: String(search.autostart) }
      : {}),
  }),
  beforeLoad: ({ search }) => {
    const legacy = resolveLegacyHomeRedirect(search);
    if (legacy) {
      throw redirect({
        to: legacy.to,
        params: { lessonId: legacy.lessonId },
        search: legacy.search,
        replace: true,
      });
    }
  },
  loader: async () => {
    const libraryTopics = await loadHomeTopics();
    return { libraryTopics };
  },
  head: () =>
    seo({
      title: homeTitle,
      description: homeDescription,
      path: '/curriculum',
      jsonLd: itemListJsonLd({
        idSuffix: 'units',
        name: 'Year 5 Maths Units',
        description: homeDescription,
        path: '/curriculum',
        items: curriculumManifest.units.map((unit) => ({
          name: `${unit.id}: ${unit.title}`,
          path: `/unit/${unit.id}`,
        })),
      }),
    }),
  component: HomeRoutePage,
});

function HomeRoutePage() {
  const { libraryTopics } = Route.useLoaderData();
  return <ExploreLibrary libraryTopics={libraryTopics} />;
}
