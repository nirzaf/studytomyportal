import { describe } from '@/src/server/topics.server';
import { activities, groups } from '@/lib/discover';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import type { LearningCatalogue } from '@/lib/iprimary/catalogue';
import { publicGameUrls } from '@/lib/iprimary/discovery';
import { SITE_ORIGIN, absoluteUrl } from './metadata';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function allPublicIndexableUrls(catalogue: LearningCatalogue): string[] {
  const mathsUrls = [
    absoluteUrl('/'),
    absoluteUrl('/curriculum'),
    ...curriculumManifest.units.map((unit) => absoluteUrl(`/unit/${unit.id}`)),
    ...curriculumManifest.lessons.map((lesson) =>
      absoluteUrl(`/lesson/${lesson.id}`),
    ),
  ];

  const gameUrls = publicGameUrls(catalogue).map((url) =>
    url.startsWith('http') ? url : `${SITE_ORIGIN}${url}`,
  );

  const discovery = [...groups(activities(describe(catalogue))).keys()].map(
    (path) => absoluteUrl(path),
  );
  return [...new Set([...mathsUrls, ...gameUrls, ...discovery])];
}

export function buildSiteSitemap(catalogue: LearningCatalogue): string {
  const urls = allPublicIndexableUrls(catalogue);
  const items = urls
    .map((url) => `<url><loc>${escapeXml(url)}</loc></url>`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`;
}
