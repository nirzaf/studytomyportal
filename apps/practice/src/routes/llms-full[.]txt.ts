import { createFileRoute } from '@tanstack/react-router';
import { buildLlmsFullTxt } from '@/lib/seo/llms';
import { learningRepository } from '@/src/server/learning-catalogue.server';

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () => {
        const catalogue = await learningRepository.load();
        return new Response(await buildLlmsFullTxt(catalogue), {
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
