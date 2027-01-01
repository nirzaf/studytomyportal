export const SITE_ORIGIN = 'https://practice.studytomy.com';
export const SITE_NAME = 'Studytomy';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/studytomy-logo.png`;
export const DEFAULT_LOCALE = 'en_GB';
export function serializeJsonLd(value: JsonLdObject) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

export function summarizeDescription(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 160) return clean;
  const short = clean.slice(0, 157);
  return (
    short.slice(0, short.lastIndexOf(' ') > 80 ? short.lastIndexOf(' ') : 157) +
    '…'
  );
}

export type JsonLdObject = Record<string, unknown>;

export interface SeoInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  markdown?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  nofollow?: boolean;
  jsonLd?: JsonLdObject | readonly JsonLdObject[];
}

export function normalizeCanonicalPath(path: string): string {
  const withoutHash = path.split('#')[0] ?? '/';
  const withoutQuery = withoutHash.split('?')[0] ?? '/';
  const withLeadingSlash = withoutQuery.startsWith('/')
    ? withoutQuery
    : `/${withoutQuery}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed || '/';
}

export function absoluteUrl(path: string): string {
  const normalized = normalizeCanonicalPath(path);
  return normalized === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${normalized}`;
}

export function seo({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  markdown,
  type = 'website',
  noindex = false,
  nofollow = false,
  jsonLd,
}: SeoInput) {
  const canonical = absoluteUrl(path);
  const robots = noindex
    ? nofollow
      ? 'noindex, nofollow'
      : 'noindex, follow'
    : 'index, follow';

  const jsonLdEntries = jsonLd
    ? Array.isArray(jsonLd)
      ? jsonLd
      : [jsonLd]
    : [];

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'robots', content: robots },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonical },
      { property: 'og:type', content: type },
      { property: 'og:image', content: image },
      { property: 'og:locale', content: DEFAULT_LOCALE },
      { property: 'og:site_name', content: SITE_NAME },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
    ],
    links: [
      { rel: 'canonical', href: canonical },
      ...(markdown
        ? [
            {
              rel: 'alternate',
              type: 'text/markdown',
              href: markdown,
              title: 'Learning objectives and key terms',
            },
          ]
        : []),
    ],
    ...(jsonLdEntries.length > 0
      ? {
          scripts: jsonLdEntries.map((entry) => ({
            type: 'application/ld+json',
            children: serializeJsonLd(entry),
          })),
        }
      : {}),
  };
}
