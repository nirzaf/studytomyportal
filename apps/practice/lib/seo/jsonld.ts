import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_ORIGIN,
  absoluteUrl,
  type JsonLdObject,
} from './metadata';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface ItemListEntry {
  name: string;
  path: string;
  description?: string;
}

export function organizationJsonLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: DEFAULT_OG_IMAGE,
    },
  };
}

export function websiteJsonLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: 'Studytomy Practice',
    alternateName: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: SITE_ORIGIN + '/?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: 'en-GB',
    publisher: {
      '@id': `${SITE_ORIGIN}/#organization`,
    },
  };
}

export function breadcrumbJsonLd(
  items: readonly BreadcrumbItem[],
): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function itemListJsonLd(options: {
  idSuffix: string;
  name: string;
  description: string;
  path: string;
  items: readonly ItemListEntry[];
}): JsonLdObject {
  const url = absoluteUrl(options.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${url}#${options.idSuffix}`,
    name: options.name,
    description: options.description,
    url,
    numberOfItems: options.items.length,
    itemListElement: options.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function learningResourceJsonLd(options: {
  title: string;
  description: string;
  path: string;
  educationalLevel: string;
  teaches: readonly string[];
  learningResourceType?: string;
  partOfName?: string;
  partOfPath?: string;
}): JsonLdObject {
  const url = absoluteUrl(options.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    '@id': `${url}#learning-resource`,
    name: options.title,
    description: options.description,
    url,
    inLanguage: 'en-GB',
    isAccessibleForFree: true,
    learningResourceType: options.learningResourceType ?? 'Lesson',
    educationalLevel: options.educationalLevel,
    teaches: options.teaches,
    audience: {
      '@type': 'EducationalAudience',
      educationalRole: 'student',
    },
    provider: {
      '@id': `${SITE_ORIGIN}/#organization`,
    },
    ...(options.partOfName && options.partOfPath
      ? {
          isPartOf: {
            '@type': 'CreativeWorkSeries',
            name: options.partOfName,
            url: absoluteUrl(options.partOfPath),
          },
        }
      : {}),
  };
}
