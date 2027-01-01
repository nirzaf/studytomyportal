import { useMemo } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { GamesIndex } from '@/components/learning/games-index';
import { parseCurriculumBoards } from '@/lib/iprimary/boards';
import { parseGameFilters } from '@/lib/iprimary/game-filter';
import { gameHref } from '@/lib/iprimary/game-pages';
import { itemListJsonLd } from '@/lib/seo/jsonld';
import { seo } from '@/lib/seo/metadata';
import { loadGamePages } from '@/src/server/game-pages.functions';

export const Route = createFileRoute('/games/')({
  validateSearch: (search: Record<string, unknown>) => {
    const { q, subject, year } = parseGameFilters(search);
    return {
      ...(q ? { q } : {}),
      ...(subject ? { subject } : {}),
      ...(year ? { year } : {}),
      ...(typeof search.syllabus === 'string' && search.syllabus
        ? { syllabus: search.syllabus.slice(0, 120) }
        : {}),
      ...(typeof search.board === 'string' && search.board
        ? { board: search.board.slice(0, 120) }
        : {}),
    };
  },
  // The list is the same for every filter, so changing one never fetches it again.
  staleTime: Infinity,
  loader: async () => ({ pages: await loadGamePages() }),
  head: ({ loaderData }) =>
    seo({
      title: 'Free Science, Maths and English Learning Games | Studytomy',
      description:
        'Play free science, maths and English games for Years 1, 2, 3, 4 and 5 and Sri Lanka Grades 6, 7, 8, 9, 10, 11, 12 and 13, each with a story, levels and a bonus mission.',
      path: '/games',
      jsonLd: [
        itemListJsonLd({
          idSuffix: 'games',
          name: 'Science, maths and English games',
          description:
            'Free learning games for Years 1, 2, 3, 4 and 5 and Sri Lanka Grades 6, 7, 8, 9, 10, 11, 12 and 13.',
          path: '/games',
          items: (loaderData?.pages ?? []).map((page) => ({
            name: page.title,
            path: gameHref(page.gameId),
            description: page.mission,
          })),
        }),
      ],
    }),
  component: GamesRoute,
});

function GamesRoute() {
  const search = Route.useSearch();
  const filters = useMemo(
    () => ({
      ...parseGameFilters(search),
      boards: parseCurriculumBoards(search.syllabus ?? search.board),
    }),
    [search],
  );
  return <GamesIndex pages={Route.useLoaderData().pages} search={filters} />;
}
