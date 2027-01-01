import { expect, test } from '@playwright/test';

const SITE_ORIGIN = 'https://practice.studytomy.com';

function extractJsonLdPayloads(html: string): unknown[] {
  const matches = [
    ...html.matchAll(
      /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ];
  return matches.map((match) => JSON.parse(match[1] ?? '{}'));
}

test('public routes serve unique titles, descriptions, canonicals, JSON-LD, and single H1 without user state in SSR', async ({
  request,
}) => {
  const publicRoutes = [
    '/',
    '/games',
    '/unit/U01',
    '/lesson/L01',
    '/lesson/L35',
    '/games/droplet-journey',
  ];

  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();

  for (const routePath of publicRoutes) {
    const response = await request.get(routePath);
    expect(response.status()).toBe(200);
    const html = await response.text();

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    expect(titleMatch?.[1]).toBeTruthy();
    const title = titleMatch![1].trim();
    expect(seenTitles.has(title)).toBe(false);
    seenTitles.add(title);

    const descMatch = html.match(
      /<meta[^>]+name="description"[^>]+content="([^"]+)"/i,
    );
    expect(descMatch?.[1]).toBeTruthy();
    const desc = descMatch![1].trim();
    expect(seenDescriptions.has(desc)).toBe(false);
    seenDescriptions.add(desc);

    const expectedCanonical =
      routePath === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${routePath}`;
    expect(html).toContain(`<link rel="canonical" href="${expectedCanonical}"`);
    expect(html).not.toContain('content="noindex, follow"');
    expect(html).not.toContain('content="noindex, nofollow"');

    const jsonLd = extractJsonLdPayloads(html);
    expect(jsonLd.length).toBeGreaterThanOrEqual(2);

    const h1Count = html.match(/<h1\b/gi)?.length ?? 0;
    expect(h1Count).toBe(1);
  }

  const homeHtml = await (await request.get('/')).text();
  expect(homeHtml).toContain('Year 5 Maths Learning Studio');
  expect(homeHtml).not.toMatch(/objectives mastered/i);
  expect(homeHtml).not.toMatch(/<progress\b/i);
  expect(homeHtml).toContain('html lang="en-GB"');

  const l35Html = await (await request.get('/lesson/L35')).text();
  expect(l35Html).toContain('<h1');
  expect(l35Html).not.toMatch(/migrated reference lesson/i);
});

test('non-indexable routes carry strict robots directives and exclude sitemap', async ({
  request,
}) => {
  const progressRes = await request.get('/progress');
  expect(progressRes.status()).toBe(200);
  const progressHtml = await progressRes.text();
  expect(progressHtml).toContain('name="robots" content="noindex, nofollow"');

  for (const noindexFollowPath of ['/practice/L01', '/assessment/diagnostic']) {
    const res = await request.get(noindexFollowPath);
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain('name="robots" content="noindex, follow"');
  }

  const sitemapRes = await request.get('/sitemap.xml');
  expect(sitemapRes.status()).toBe(200);
  const sitemapXml = await sitemapRes.text();
  expect(sitemapXml).toContain('<loc>https://practice.studytomy.com/</loc>');
  expect(sitemapXml).toContain(
    '<loc>https://practice.studytomy.com/unit/U01</loc>',
  );
  expect(sitemapXml).toContain(
    '<loc>https://practice.studytomy.com/lesson/L01</loc>',
  );
  expect(sitemapXml).toContain(
    '<loc>https://practice.studytomy.com/games</loc>',
  );
  expect(sitemapXml).not.toContain('/progress<');
  expect(sitemapXml).not.toContain('/practice/');
  expect(sitemapXml).not.toContain('/assessment/');
});

test('lowercase IDs 301-redirect to canonical uppercase IDs and missing IDs 404', async ({
  request,
}) => {
  const redirectCases: Array<[string, string]> = [
    ['/unit/u01', '/unit/U01'],
    ['/lesson/l01', '/lesson/L01'],
    ['/practice/l01', '/practice/L01'],
    ['/assessment/u01', '/assessment/U01'],
  ];

  for (const [sourcePath, expectedTargetSuffix] of redirectCases) {
    const res = await request.get(sourcePath, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    const location = res.headers()['location'] ?? '';
    expect(location.endsWith(expectedTargetSuffix)).toBe(true);
  }

  for (const missingPath of [
    '/lesson/L999',
    '/unit/U99',
    '/lessons/not-a-lesson',
  ]) {
    const res = await request.get(missingPath);
    expect(res.status()).toBe(404);
  }
});

test('robots.txt, llms.txt, and llms-full.txt are published and well-formed', async ({
  request,
}) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain('OAI-SearchBot');
  expect(robotsText).toContain('Claude-SearchBot');
  expect(robotsText).toContain('Disallow: /progress');
  expect(robotsText).toContain(
    'Sitemap: https://practice.studytomy.com/sitemap.xml',
  );

  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  const llmsText = await llms.text();
  expect(llmsText).toContain('# Studytomy');
  expect(llmsText).toContain(
    'https://practice.studytomy.com/search.md?q=fractions',
  );
  expect(llmsText).toContain('https://practice.studytomy.com/unit/U01');

  const llmsFull = await request.get('/llms-full.txt');
  expect(llmsFull.status()).toBe(200);
  const llmsFullText = await llmsFull.text();
  expect(llmsFullText).toContain('https://practice.studytomy.com/lesson/L01');
  expect(llmsFullText).toContain('https://practice.studytomy.com/lesson/L48');
});

test('interactive navigation has descriptive links and clean single H1 in browser', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(
    page.getByRole('heading', {
      name: 'Maths, science and English you can play.',
    }),
  ).toBeVisible();

  await page.goto('/lesson/L01');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(
    page.getByRole('heading', { name: /What you will learn/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Lesson navigation' }),
  ).toBeVisible();
});

test('homepage search finds Science and Maths topics across boards cleanly', async ({
  page,
}) => {
  await page.goto('/');
  const search = page.getByRole('combobox', {
    name: 'Search topics, games and objectives',
  });
  await expect(search).toBeEnabled();
  await search.fill('electricity');
  await expect(
    page.getByRole('heading', {
      name: /activit(y|ies) found/i,
    }),
  ).toBeVisible();
  const scienceMatch = page
    .locator('a[href^="/discover/"]')
    .filter({ hasText: /electricity|circuits/i })
    .first();
  await expect(scienceMatch).toBeVisible();

  await page
    .getByRole('button', { name: 'Clear search and filters', exact: true })
    .click();
  await expect(search).toHaveValue('');
  await expect(
    page.getByRole('link', {
      name: 'Year 5 Maths Learning Studio',
      exact: true,
    }),
  ).toBeVisible();
});
