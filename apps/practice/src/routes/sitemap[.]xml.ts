import { createFileRoute } from '@tanstack/react-router';
import { buildSiteSitemap } from '@/lib/seo/sitemap';
import { learningRepository } from '@/src/server/learning-catalogue.server';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const catalogue = await learningRepository.load();
        return new Response(buildSiteSitemap(catalogue), {
          status: 200,
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      },
    },
  },
});
