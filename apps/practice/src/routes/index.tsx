import { createFileRoute, redirect } from '@tanstack/react-router';
import { Playground } from '@/components/Playground';
import { resolveLegacyHomeRedirect } from '@/lib/routes';
import { itemListJsonLd } from '@/lib/seo/jsonld';
import { seo } from '@/lib/seo/metadata';
import { loadHomeTopics } from '@/src/server/home-topics.functions';

const homeTitle = 'Free Maths and Science Practice & Games | Studytomy';
const homeDescription =
  'Search Year 1, 2, 3, 4, 5 and Sri Lanka Grade 6, 7, 8, 9, 10, 11, 12 and 13 questions, practise maths, investigate science, explore English and play free educational games.';

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>) => ({
    ...Object.fromEntries(
      [
        'q',
        'subject',
        'year',
        'board',
        'topic',
        'type',
        'format',
        'difficulty',
        'duration',
      ].flatMap((k) =>
        search[k] ? [[k, String(search[k]).slice(0, 100)]] : [],
      ),
    ),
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
      path: '/',
      jsonLd: itemListJsonLd({
        idSuffix: 'collections',
        name: 'Free maths and science activities',
        description: homeDescription,
        path: '/',
        items: [
          { name: 'Maths practice sets', path: '/discover/type-practice' },
          {
            name: 'Maths and science questions',
            path: '/discover/type-questions',
          },
          { name: 'Games', path: '/discover/type-game' },
          {
            name: 'Year 5 maths assessments',
            path: '/discover/type-assessment',
          },
          { name: 'Games', path: '/games' },
          { name: 'Year 5 Maths Learning Studio', path: '/curriculum' },
        ],
      }),
    }),
  component: HomeRoutePage,
});

function HomeRoutePage() {
  const { libraryTopics } = Route.useLoaderData();
  return (
    <Playground libraryTopics={libraryTopics} initial={Route.useSearch()} />
  );
}
