import { createFileRoute } from '@tanstack/react-router';
import { learningRepository } from '@/src/server/learning-catalogue.server';
import { searchText } from '@/src/server/resources.server';
export const Route = createFileRoute('/search.md')({
  server: {
    handlers: {
      GET: async ({ request }) =>
        searchText(
          await learningRepository.load(),
          new URL(request.url).searchParams.get('q') ?? '',
        ),
    },
  },
});
