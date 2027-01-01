import {
  publicIndex,
  searchText,
  resourceText,
} from '@/src/server/resources.server';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'bun:test';
import { curriculumManifest } from '../curriculum/manifest';
import { fileLearningRepository } from '../iprimary/files';
import {
  breadcrumbJsonLd,
  itemListJsonLd,
  learningResourceJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from './jsonld';
import { buildLlmsFullTxt, buildLlmsTxt } from './llms';
import {
  serializeJsonLd,
  SITE_ORIGIN,
  absoluteUrl,
  normalizeCanonicalPath,
  seo,
} from './metadata';
import { allPublicIndexableUrls, buildSiteSitemap } from './sitemap';

test('canonical URL helper normalizes paths safely', () => {
  assert.equal(normalizeCanonicalPath('/'), '/');
  assert.equal(normalizeCanonicalPath('/unit/U01/'), '/unit/U01');
  assert.equal(normalizeCanonicalPath('lesson/L01?scene=2#top'), '/lesson/L01');
  assert.equal(absoluteUrl('/'), `${SITE_ORIGIN}/`);
  assert.equal(absoluteUrl('/unit/U01/'), `${SITE_ORIGIN}/unit/U01`);
});

test('seo helper emits meta tags, canonical link, robots, and JSON-LD scripts', () => {
  const payload = seo({
    title: 'Whole numbers – Year 5 Maths Unit | Studytomy',
    description: 'Year 5 Maths U01: Whole numbers with 3 lessons.',
    path: '/unit/U01',
    jsonLd: [
      breadcrumbJsonLd([
        { name: 'Year 5 Maths', path: '/' },
        { name: 'U01: Whole numbers', path: '/unit/U01' },
      ]),
    ],
  });

  assert.equal(payload.links[0]?.rel, 'canonical');
  assert.equal(payload.links[0]?.href, `${SITE_ORIGIN}/unit/U01`);
  assert.ok(
    payload.meta.some(
      (tag) =>
        'name' in tag &&
        tag.name === 'robots' &&
        tag.content === 'index, follow',
    ),
  );
  assert.ok(
    payload.meta.some(
      (tag) =>
        'property' in tag &&
        tag.property === 'og:url' &&
        tag.content === `${SITE_ORIGIN}/unit/U01`,
    ),
  );
  assert.equal(payload.scripts?.length, 1);
  const parsed = JSON.parse(String(payload.scripts?.[0]?.children ?? '{}'));
  assert.equal(parsed['@type'], 'BreadcrumbList');
  assert.equal(parsed['@context'], 'https://schema.org');
});

test('Year 5 Maths units and lessons have clean unique titles without leftover labels', () => {
  const unitTitles = curriculumManifest.units.map((u) => u.title);
  assert.equal(new Set(unitTitles).size, curriculumManifest.units.length);

  const lessonTitles = curriculumManifest.lessons.map((l) => l.title);
  assert.equal(new Set(lessonTitles).size, curriculumManifest.lessons.length);

  const l35 = curriculumManifest.lessons.find((l) => l.id === 'L35');
  assert.equal(l35?.title, 'Angles');
  assert.ok(
    curriculumManifest.lessons.every(
      (l) =>
        !/migrated reference lesson/i.test(`${l.title} ${l.shortDescription}`),
    ),
  );
});

test('combined sitemap includes Maths and game URLs and excludes noindex paths', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const urls = allPublicIndexableUrls(catalogue);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes(`${SITE_ORIGIN}/`));
  assert.ok(urls.includes(`${SITE_ORIGIN}/unit/U01`));
  assert.ok(urls.includes(`${SITE_ORIGIN}/lesson/L01`));
  assert.ok(urls.includes(`${SITE_ORIGIN}/games`));
  assert.ok(urls.includes(`${SITE_ORIGIN}/games/toy-parade`));
  assert.ok(urls.every((url) => !url.includes('/learn')));
  assert.ok(
    urls.every(
      (url) =>
        !/\/(?:progress|practice|assessment|api)(?:\/|$)/.test(
          new URL(url).pathname,
        ),
    ),
  );

  const xml = buildSiteSitemap(catalogue);
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(urls.includes(SITE_ORIGIN + '/curriculum'));
  assert.ok(!xml.includes('<lastmod>'), 'Omit invented shared dates');
  assert.equal(xml.match(/<loc>/g)?.length, urls.length);
});

test('robots.txt allows search and AI crawlers while blocking /progress and /api/', async () => {
  const robots = await readFile('public/robots.txt', 'utf8');
  for (const agent of [
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'GPTBot',
    'Claude-SearchBot',
    'Claude-User',
    'ClaudeBot',
    'PerplexityBot',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot',
  ]) {
    assert.ok(
      robots.includes(`User-agent: ${agent}`),
      `Expected ${agent} in robots.txt`,
    );
  }
  assert.ok(robots.includes('Disallow: /progress'));
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
});

test('JSON-LD builders emit valid Schema.org payloads without fabricated claims', () => {
  const org = organizationJsonLd();
  const site = websiteJsonLd();
  const list = itemListJsonLd({
    idSuffix: 'units',
    name: 'Units',
    description: 'Unit list',
    path: '/',
    items: [{ name: 'Whole numbers', path: '/unit/U01' }],
  });
  const resource = learningResourceJsonLd({
    title: 'Whole numbers',
    description: 'Read, write, and compare numbers up to 1,000,000.',
    path: '/lesson/L01',
    educationalLevel: 'Year 5 (Grade 5) Primary Maths',
    teaches: ['Read and write numbers up to 1,000,000'],
    partOfName: 'U01: Whole numbers',
    partOfPath: '/unit/U01',
  });

  for (const doc of [org, site, list, resource]) {
    assert.equal(doc['@context'], 'https://schema.org');
    assert.ok(doc['@type']);
    assert.ok(doc['@id']);
    assert.equal('aggregateRating' in doc, false);
    assert.equal('email' in doc, false);
    assert.equal('telephone' in doc, false);
  }
});

test('llms.txt and llms-full.txt expose AI discovery index, strands, units, and lessons', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const concise = buildLlmsTxt(catalogue);
  assert.ok(concise.includes('# Studytomy'));
  assert.ok(concise.includes(SITE_ORIGIN + '/search.md?q=fractions'));
  assert.ok(!concise.includes('.well-known/search'));
  assert.ok(concise.includes(SITE_ORIGIN + '/catalogue.json'));
  assert.ok(concise.includes(`${SITE_ORIGIN}/sitemap.xml`));
  assert.ok(concise.includes(`${SITE_ORIGIN}/unit/U01`));
  assert.ok(concise.includes(`${SITE_ORIGIN}/games/toy-parade`));
  assert.ok(!concise.includes('/learn'));

  const full = await buildLlmsFullTxt(catalogue);
  assert.ok(full.includes(`${SITE_ORIGIN}/lesson/L01`));
  assert.ok(full.includes(`${SITE_ORIGIN}/lesson/L35`));
  assert.ok(full.includes('Angles'));
  assert.ok(full.includes('1,000,000 in numerals'));
  assert.ok(full.includes('/discover/game-'));
  assert.ok(!full.includes('migrated reference lesson'));
  assert.ok(!full.includes('/learn'));
});

test('JSON-LD stays inside its script even when a title contains HTML', () => {
  const obj = { name: 'A </script><script> tag' };
  const encoded = serializeJsonLd(obj);
  assert.ok(!encoded.includes('<'));
  assert.deepEqual(JSON.parse(encoded), obj);
});

test('public guides cite unique canonical pages and exclude responses, keys and private pages', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const { entries, byUrl } = await publicIndex(catalogue);
  const urls = new Set(allPublicIndexableUrls(catalogue));
  assert.equal(entries.length, byUrl.size);
  assert.ok(entries.length >= 48);
  for (const r of entries) {
    assert.ok(urls.has(r.url), r.url);
    assert.ok(r.objectives.length);
    assert.ok(r.lessons.length);
    for (const l of r.lessons) assert.ok(urls.has(l.url), l.url);
    assert.ok(resourceText(r).includes('](' + r.url + ')'));
  }
  assert.doesNotMatch(
    JSON.stringify(entries),
    /"(?:answerId|workedSolution|attempts|choices|sessionId|correctAnswer|answer|draft)":|\/(?:progress|api|assessment|practice)\//,
  );
  const result = await searchText(catalogue, 'fractions');
  assert.equal(result.status, 200);
  assert.match(await result.text(), /\/discover\/.*fraction/i);
  assert.equal((await searchText(catalogue, 'x'.repeat(101))).status, 400);
  assert.equal((await searchText(catalogue, '  ')).status, 400);
});
