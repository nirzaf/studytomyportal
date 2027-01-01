import { createServerFn } from '@tanstack/react-start';
import { absoluteUrl } from '@/lib/seo/metadata';
import { learningRepository } from './learning-catalogue.server';
import { publicIndex } from './resources.server';
export const loadDiscovery = createServerFn({ method: 'GET' })
  .validator((value: unknown) =>
    typeof value === 'string' && /^[a-z0-9-]{1,160}$/.test(value)
      ? value
      : null,
  )
  .handler(async ({ data }) => {
    if (!data) return null;
    const path = '/discover/' + data;
    const { pages, byUrl, entries } = await publicIndex(
      await learningRepository.load(),
    );
    const page = pages.get(path);
    if (!page) return null;
    const detail = byUrl.get(absoluteUrl(path));
    const related = detail
      ? entries
          .filter(
            (r) =>
              r.url !== detail.url &&
              r.subject === detail.subject &&
              r.topic === detail.topic,
          )
          .slice(0, 4)
          .map(({ title, url, type }) => ({ title, url, type }))
      : [];
    return { ...page, path, detail, related };
  });
