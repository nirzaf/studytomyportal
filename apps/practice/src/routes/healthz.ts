import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/healthz')({
  server: {
    handlers: {
      GET: () =>
        new Response(import.meta.env.STUDYTOMY_BUILD_REVISION as string, {
          headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
        }),
    },
  },
});
