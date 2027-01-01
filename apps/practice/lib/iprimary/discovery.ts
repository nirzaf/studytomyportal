import type { LearningCatalogue } from './catalogue';
import { gameHref, gamePages } from './game-pages';

export const PRACTICE_ORIGIN = 'https://practice.studytomy.com';

/** Public addresses for the Games index and every game page. */
export function publicGameUrls(catalogue: LearningCatalogue): string[] {
  return [
    PRACTICE_ORIGIN + '/games',
    ...gamePages(catalogue).map(
      (page) => PRACTICE_ORIGIN + gameHref(page.gameId),
    ),
  ];
}
