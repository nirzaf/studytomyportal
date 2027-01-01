import { createFileRoute } from '@tanstack/react-router';
import { buildLlmsTxt } from '@/lib/seo/llms';
import { learningRepository } from '@/src/server/learning-catalogue.server';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const catalogue = await learningRepository.load();
        return new Response(buildLlmsTxt(catalogue), {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      },
    },
  },
});
