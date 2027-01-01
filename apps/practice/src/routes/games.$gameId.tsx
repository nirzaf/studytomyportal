import { createFileRoute, notFound } from '@tanstack/react-router';
import {
  GameLessonPage,
  LearningNavError,
  LearningNavLoading,
} from '@/components/learning/navigation';
import { GameMissing } from '@/components/learning/games-index';
import { gameCover } from '@/components/learning/games/game-cover';
import { breadcrumbJsonLd, learningResourceJsonLd } from '@/lib/seo/jsonld';
import { seo, SITE_ORIGIN, summarizeDescription } from '@/lib/seo/metadata';
import { loadGamePage } from '@/src/server/game-pages.functions';

export const Route = createFileRoute('/games/$gameId')({
  loader: async ({ params }) => {
    const view = await loadGamePage({ data: params.gameId });
    if (!view) throw notFound();
    return view;
  },
  head: ({ loaderData, params }) => {
    const path = '/games/' + params.gameId;
    if (!loaderData)
      return seo({
        title: 'Game not found | Studytomy',
        description: 'This game could not be found.',
        path,
        noindex: true,
      });
    const description = summarizeDescription(
      `${loaderData.gameTitle}: a free ${loaderData.eyebrow} game. ${(loaderData.objectives ?? []).join(' ')}`,
    );
    return seo({
      title: `Play ${loaderData.gameTitle} – free ${loaderData.eyebrow} game | Studytomy`,
      image: SITE_ORIGIN + gameCover(loaderData.gameId),
      description,
      path,
      jsonLd: [
        breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          ...loaderData.breadcrumbs.map((crumb) => ({
            name: crumb.label,
            path: crumb.path.split('#')[0],
          })),
        ]),
        learningResourceJsonLd({
          title: loaderData.gameTitle,
          description,
          path,
          educationalLevel: loaderData.eyebrow,
          teaches: loaderData.objectives ?? [],
          learningResourceType: 'Game',
          partOfName: 'Games',
          partOfPath: '/games',
        }),
      ],
    });
  },
  pendingComponent: LearningNavLoading,
  notFoundComponent: GameMissing,
  errorComponent: LearningNavError,
  component: GameRoute,
});

function GameRoute() {
  return <GameLessonPage view={Route.useLoaderData()} />;
}
