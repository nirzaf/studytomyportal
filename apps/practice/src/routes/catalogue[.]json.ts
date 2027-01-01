import { createFileRoute } from '@tanstack/react-router';
import { learningRepository } from '@/src/server/learning-catalogue.server';
import { publicIndex } from '@/src/server/resources.server';
import { SITE_ORIGIN } from '@/lib/seo/metadata';
export const Route = createFileRoute('/catalogue.json')({
  server: {
    handlers: {
      GET: async () => {
        const { entries } = await publicIndex(await learningRepository.load());
        return Response.json(
          {
            version: 1,
            language: 'en-GB',
            site: SITE_ORIGIN + '/',
            search: SITE_ORIGIN + '/search.md?q={query}',
            resources: entries,
          },
          {
            headers: {
              'Cache-Control': 'public, max-age=900',
              'X-Robots-Tag': 'noindex, follow',
              'X-Content-Type-Options': 'nosniff',
            },
          },
        );
      },
    },
  },
});
