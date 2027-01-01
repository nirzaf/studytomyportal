import { expect, test } from '@playwright/test';

const origin = 'https://practice.studytomy.com';
const sample = '/games/droplet-journey';

test('public search discovery works without running client JavaScript', async ({
  request,
}) => {
  test.setTimeout(180_000);
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('Sitemap: ' + origin + '/sitemap.xml');

  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('application/xml');
  const xml = await response.text();
  const urls = Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>/g),
    (match) => match[1],
  );
  expect(urls).toContain(origin + '/games');
  expect(urls).toContain(origin + sample);
  expect(urls).toContain(origin + '/games/sliding-lab');
  expect(urls.some((url) => new URL(url).pathname.startsWith('/learn'))).toBe(
    false,
  );
  expect(new Set(urls).size).toBe(urls.length);

  let sawMathsUrl = false;
  let sawGameUrl = false;
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const url of urls) {
    expect(new URL(url).origin).toBe(origin);
    const path = new URL(url).pathname;
    if (
      /^\/(?:unit|lesson)\//.test(path) ||
      path === '/' ||
      path === '/curriculum'
    ) {
      sawMathsUrl = true;
    } else if (/^\/games(?:\/|$)/.test(path)) {
      sawGameUrl = true;
    } else {
      expect(path).toMatch(/^\/discover\/[a-z0-9-]+$/);
    }
    expect(path).not.toMatch(/^\/(?:progress|practice|assessment|api)(?:\/|$)/);
    const page = await request.get(path);
    expect(page.status()).toBe(200);
    const html = await page.text();
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '';
    const description =
      html.match(/name="description" content="([^"]+)"/i)?.[1] ?? '';
    expect(title, url).toBeTruthy();
    expect(description, url).toBeTruthy();
    expect(titles.has(title), 'Repeated title on ' + url + ' ' + title).toBe(
      false,
    );
    expect(
      descriptions.has(description),
      'Repeated description on ' + url + ' ' + description,
    ).toBe(false);
    titles.add(title);
    descriptions.add(description);
    expect(html).toContain('rel="canonical" href="' + url + '"');
    expect(html).not.toContain('content="noindex, follow"');
    expect(html).not.toContain('content="noindex, nofollow"');
  }
  expect(sawMathsUrl).toBe(true);
  expect(sawGameUrl).toBe(true);
  const lesson = await request.get(sample + '?ref=sample');
  const html = await lesson.text();
  expect(html).toMatch(/<h1[^>]*>Dew’s Great Journey<\/h1>/);
  expect(html).toContain('rel="canonical" href="' + origin + sample + '"');
  expect(html).toContain('property="og:url" content="' + origin + sample + '"');
  expect(html).toContain('What you will learn');
});

test('progress and formal checks are not search landing pages', async ({
  request,
}) => {
  const diagResponse = await request.get('/assessment/diagnostic');
  expect(diagResponse.ok()).toBe(true);
  expect(await diagResponse.text()).toContain(
    'name="robots" content="noindex, follow"',
  );
  const progressResponse = await request.get('/progress');
  expect(progressResponse.ok()).toBe(true);
  expect(await progressResponse.text()).toContain(
    'name="robots" content="noindex, nofollow"',
  );
  expect((await request.get('/games/not-a-game')).status()).toBe(404);
});

test('AI search and guides link to crawlable HTML and have no guest data', async ({
  request,
}) => {
  const index = await request.get('/catalogue.json');
  expect(index.ok()).toBeTruthy();
  const { resources } = await index.json();
  expect(resources.length).toBeGreaterThan(100);
  const entry = resources.find((r: { url: string }) =>
    r.url.endsWith('/game-orbit-station'),
  );
  const page = await request.get(new URL(entry.url).pathname);
  const source = await page.text();
  expect(source).toContain('type="text/markdown"');
  expect(source).toContain(entry.markdown);
  expect(source).toContain('What you will practise');
  expect(source).toContain('Key terms');
  expect(source).toContain('"@type":"LearningResource"');
  const guide = await request.get(new URL(entry.markdown).pathname);
  expect(guide.headers()['content-type']).toContain('text/markdown');
  expect(guide.headers().link).toContain('<' + entry.url + '>');
  expect(await guide.text()).toContain(entry.objectives[0]);
  const search = await request.get('/search.md?q=orbit%20station');
  expect(search.headers()['x-robots-tag']).toContain('noindex');
  expect(await search.text()).toContain(entry.url);
  expect((await request.get('/resources/not-an-activity')).status()).toBe(404);
  expect((await request.get('/search.md?q=')).status()).toBe(400);
});
