import { createFileRoute } from '@tanstack/react-router';
import { absoluteUrl } from '@/lib/seo/metadata';
import { learningRepository } from '@/src/server/learning-catalogue.server';
import {
  publicIndex,
  resourceText,
  markdown,
} from '@/src/server/resources.server';
export const Route = createFileRoute('/resources/$slug')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { byUrl } = await publicIndex(await learningRepository.load());
        const entry =
          /^[a-z0-9-]+$/.test(params.slug) &&
          byUrl.get(absoluteUrl('/discover/' + params.slug));
        return entry
          ? markdown(resourceText(entry), 200, entry.url)
          : markdown('Activity not found.\n', 404);
      },
    },
  },
});
