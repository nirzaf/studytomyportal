import { createServerFn } from '@tanstack/react-start';
import {
  gameHref,
  gamePageForPath,
  gamePages,
  groupAnchor,
} from '@/lib/iprimary/game-pages';
import { isContentId } from '@/lib/iprimary/validation';
import { learningRepository } from './learning-catalogue.server';
import { navigationForPath } from './lesson-view.server';

/** Every game page, for the Games index. */
export const loadGamePages = createServerFn({ method: 'GET' }).handler(
  async () => gamePages(await learningRepository.load()),
);

/** One game's page: its lesson view, with links that stay inside Games. */
export const loadGamePage = createServerFn({ method: 'GET' })
  .validator((value: unknown) =>
    typeof value === 'string' && isContentId(value) ? value : null,
  )
  .handler(async ({ data }) => {
    if (data === null) return null;
    const catalogue = await learningRepository.load();
    const pages = gamePages(catalogue);
    const index = pages.findIndex((page) => page.gameId === data);
    const page = pages[index];
    if (!page) return null;
    const view = navigationForPath(catalogue, { path: page.path });
    if (!view) return null;
    const near = (offset: number) => {
      const other = pages[index + offset];
      return other && other.group === page.group
        ? { path: gameHref(other.gameId), label: other.title }
        : undefined;
    };
    return {
      ...view,
      // Learner records are kept by the lesson's content address, so it stays the same.
      lessonPath: page.path,
      gameId: page.gameId,
      gameTitle: page.title,
      eyebrow: page.group,
      title: page.title,
      introduction: `This game practises ${page.lessonTitle}.`,
      breadcrumbs: [
        { path: '/games', label: 'Games' },
        {
          path: '/games#' + groupAnchor(page.group),
          label: page.group,
        },
        { path: gameHref(page.gameId), label: page.title },
      ],
      previous: near(-1),
      next: near(1),
    };
  });

/** Where an old library address now lives: its game page, or the Games index. */
export const resolveOldLibraryPath = createServerFn({ method: 'GET' })
  .validator((value: unknown) =>
    typeof value === 'string' && value.length < 300 ? value : '',
  )
  .handler(async ({ data }) => {
    const page = gamePageForPath(await learningRepository.load(), data);
    return page ? gameHref(page.gameId) : '/games';
  });
