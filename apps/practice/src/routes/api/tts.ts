import { createFileRoute } from '@tanstack/react-router';
import { handleTtsRequest } from '../../server/tts.server';

export const Route = createFileRoute('/api/tts')({
  server: {
    handlers: {
      POST: ({ request }) => handleTtsRequest(request),
    },
  },
});
