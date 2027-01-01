import { createFileRoute, redirect } from '@tanstack/react-router';
import { resolveOldLibraryPath } from '@/src/server/game-pages.functions';

/**
 * Old library addresses: a lesson with a game goes to that game's page, and
 * everything else goes to the Games index.
 */
export const Route = createFileRoute('/learn/$')({
  beforeLoad: async ({ params }) => {
    const href = await resolveOldLibraryPath({ data: params._splat ?? '' });
    throw redirect({ href, statusCode: 301 });
  },
});
