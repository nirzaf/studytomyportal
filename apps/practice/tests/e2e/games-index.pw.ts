import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { GAME_IDS } from '../../lib/games/ids';

function expectedCover(name: string) {
  const path = '/game-covers/' + name + '.webp';
  const bytes = readFileSync('public' + path);
  return (
    path + '?v=' + createHash('sha256').update(bytes).digest('hex').slice(0, 12)
  );
}

test('featured game and backdrop use the matching artwork versions', async ({
  page,
}) => {
  await page.goto('/');
  const stage = page.locator('.home-screen');
  const currentGame = async () => {
    const href = await stage.getAttribute('href');
    const id = href?.match(/^\/games\/([a-z0-9-]+)/)?.[1];
    if (!id) throw new Error('Missing featured game link');
    await expect(stage.locator('img')).toHaveAttribute(
      'src',
      expectedCover(id),
    );
    await expect(page.locator('.home-glow')).toHaveAttribute(
      'src',
      expectedCover(id + '-480'),
    );
    return id;
  };
  const initial = await currentGame();
  const next = page.locator('.home-reel button[aria-pressed="false"]').first();
  await next.click();
  await expect(stage).not.toHaveAttribute(
    'href',
    '/games/' + initial + '#play',
  );
  expect(await currentGame()).not.toBe(initial);
});

test('game covers fit phone search results before styles load', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(/\.css(?:\?|$)/, (route) => route.abort());
  await page.goto('/?q=light');
  await expect(page.locator('.activity .game-cover img').first()).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test('each catalogue title links its own illustration to the game and its sharing preview', async ({
  page,
}) => {
  await page.goto('/games');
  const cards = page.locator('main article[data-kind="Game"]');
  await expect(cards).toHaveCount(GAME_IDS.length);
  const covers = Object.fromEntries(
    GAME_IDS.map((id) => [id, [expectedCover(id + '-480'), expectedCover(id)]]),
  );
  const ids = await cards.evaluateAll(
    async (list, expected) =>
      Promise.all(
        list.map(async (card) => {
          const link = card.querySelector('h3 a');
          const id = link?.getAttribute('href')?.split('/').at(-1);
          const image = link?.querySelector('img');
          if (
            !image ||
            !id ||
            image.getAttribute('src') !== expected[id][1] ||
            image.loading !== 'lazy'
          )
            return null;
          // Decode both assets without mutating the hydrating catalogue.
          const sizes = image.srcset
            .split(',')
            .map((entry) => entry.trim().split(' '));
          if (sizes.length !== 2) return null;
          for (const [index, width] of [480, 960].entries()) {
            const [url, descriptor] = sizes[index];
            if (url !== expected[id][index] || descriptor !== width + 'w')
              return null;
            const probe = new Image();
            probe.src = url;
            await probe.decode();
            if (
              probe.naturalWidth !== width ||
              probe.naturalHeight !== (width * 9) / 16
            )
              return null;
          }
          return id;
        }),
      ),
    covers,
  );
  expect(ids.sort()).toEqual([...GAME_IDS].sort());
  await cards.locator('h3 a[href="/games/garden-of-discovery"] img').click();
  await expect(page).toHaveURL(/\/games\/garden-of-discovery$/);
  await expect(page.locator('.ls-library-hero img')).toHaveAttribute(
    'src',
    expectedCover('garden-of-discovery'),
  );
  for (const tag of [
    'meta[property="og:image"]',
    'meta[name="twitter:image"]',
  ]) {
    await expect(page.locator(tag)).toHaveAttribute(
      'content',
      'https://practice.studytomy.com' + expectedCover('garden-of-discovery'),
    );
  }
});

test('Tomy leaves the mission and play controls readable on a small phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/games');
  const avatar = page.locator('.tg-avatar');
  await expect(avatar).toBeVisible();
  const card = page.locator('main article[data-kind="Game"]').first();
  await card.evaluate(async (article) => {
    await document.fonts.ready;
    const text = article.querySelector('p')!.getBoundingClientRect();
    // The dock keeps its size when Tomy shrinks into the margin.
    const dock = document.querySelector('.tg-dock')!.getBoundingClientRect();
    window.scrollBy({ top: text.top - dock.top - 5, behavior: 'instant' });
  });
  await expect(card.locator('p')).toBeInViewport({ ratio: 1 });
  await expect
    .poll(() =>
      card.evaluate((article) => {
        const dock = document
          .querySelector('.tg-avatar')!
          .getBoundingClientRect();
        return Array.from(
          article.querySelectorAll('h3 a > span:last-child,strong,p,ul,footer'),
        )
          .filter((item) => {
            const box = item.getBoundingClientRect();
            return (
              box.bottom > dock.top &&
              box.top < dock.bottom &&
              box.right > dock.left &&
              box.left < dock.right
            );
          })
          .map((item) => item.tagName);
      }),
    )
    .toEqual([]);
});

test('a missing cover leaves the guide and game link usable', async ({
  page,
}) => {
  await page.route(
    /\/game-covers\/garden-of-discovery(-480)?\.webp(\?|$)/,
    (route) => route.abort(),
  );
  await page.goto('/games');
  const game = page.locator('h3 a[href="/games/garden-of-discovery"]');
  await game.scrollIntoViewIfNeeded();
  await expect(game.locator('.game-cover svg')).toBeVisible();
  await expect(game).toHaveAccessibleName('The Garden of Discovery');
  await game.press('Enter');
  await expect(page).toHaveURL(/\/games\/garden-of-discovery$/);
});

test('the games page lists every game by year and opens one with the keyboard', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link', { name: 'Games', exact: true })
    .click();
  await expect(page).toHaveURL(/\/games$/);
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', {
      name: 'Science, maths and English games',
      level: 1,
    }),
  ).toBeVisible();
  for (const group of [
    ...[1, 2, 3, 4, 5, 6].map((year) => `Year ${year}`),
    ...[6, 7, 8, 9, 10, 11, 12, 13].map(
      (grade) => `Sri Lanka · Grade ${grade}`,
    ),
  ])
    await expect(
      main.getByRole('heading', { name: group, level: 2, exact: true }),
    ).toBeVisible();
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(113);
  const play = main.getByRole('link', {
    name: 'Play now: Pip’s Moving Toy Parade',
  });
  await play.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/games\/toy-parade#play$/);
  await expect(
    main.getByRole('heading', { name: 'Pip’s Moving Toy Parade', level: 1 }),
  ).toBeVisible();
  await expect(
    main.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', {
      name: 'Year 1 Science',
    }),
  ).toHaveAttribute('href', '/games#year-1-science');
});

test('old library addresses move to the games, and unknown games return a 404', async ({
  page,
  request,
}) => {
  const moved = await request.get(
    '/learn/year-1/science/pushes-pulls/y1-toy-parade',
    { maxRedirects: 0 },
  );
  expect(moved.status()).toBe(301);
  expect(moved.headers().location).toMatch(/\/games\/toy-parade$/);
  const library = await request.get('/learn/year-4/science', {
    maxRedirects: 0,
  });
  expect(library.status()).toBe(301);
  expect(library.headers().location).toMatch(/\/games$/);
  // The old library's front page says where the games went.
  const front = await page.goto('/learn');
  expect(front?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: 'The Learning Library has moved' }),
  ).toBeVisible();
  expect(
    await page.locator('meta[name="robots"]').getAttribute('content'),
  ).toContain('noindex');
  const response = await page.goto('/games/not-a-game');
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'See all games' }).click();
  await expect(
    page.getByRole('heading', { name: 'Science, maths and English games' }),
  ).toBeVisible();
  expect((await page.goto('/unit/U01'))?.status()).toBe(200);
  expect((await page.goto('/lesson/L01'))?.status()).toBe(200);
});

test('learners can add Edexcel, Cambridge, or Sri Lankan National Syllabus to filter games and persist the choice', async ({
  page,
}) => {
  await page.goto('/games');
  const main = page.getByRole('main');
  const syllabus = main.getByRole('group', { name: 'Syllabus options' });

  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(113);
  await main.getByText('Syllabus: All').click();
  await expect(
    syllabus.getByRole('button', { name: /All syllabuses/ }),
  ).toHaveAttribute('aria-pressed', 'true');

  const slButton = syllabus.getByRole('button', {
    name: /Sri Lankan National Syllabus/,
  });
  await slButton.click();
  await expect(slButton).toHaveAttribute('aria-pressed', 'true');
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(103);
  await expect(
    main.getByRole('link', { name: 'Play now: The Key Keepers' }),
  ).toHaveCount(0);

  // Saved syllabus persists across reloads and also filters the homepage.
  await page.reload();
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(103);
  await main.getByText('Syllabus: Sri Lanka').click();
  await expect(slButton).toHaveAttribute('aria-pressed', 'true');

  // Adding Cambridge alongside Sri Lankan National Syllabus widens the games shown.
  const cambridgeButton = syllabus.getByRole('button', { name: /Cambridge/ });
  await cambridgeButton.click();
  await expect(cambridgeButton).toHaveAttribute('aria-pressed', 'true');
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(108);

  await page.goto('/');
  await expect(
    page
      .getByRole('group', { name: 'Syllabus options' })
      .getByRole('button', { name: /Sri Lankan National Syllabus/ }),
  ).toHaveAttribute('aria-pressed', 'true');

  // Clearing returns to all syllabuses and removes saved localStorage state.
  await page
    .getByRole('group', { name: 'Syllabus options' })
    .getByRole('button', { name: /All syllabuses/ })
    .click();
  await expect(
    page
      .getByRole('group', { name: 'Syllabus options' })
      .getByRole('button', { name: /All syllabuses/ }),
  ).toHaveAttribute('aria-pressed', 'true');
  expect(
    await page.evaluate(() => localStorage.getItem('studytomy.syllabuses.v1')),
  ).toBeNull();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`games page layout and axe at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/games');
    await expect(
      page.getByRole('heading', { name: 'Science, maths and English games' }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    for (const anchor of await page.getByRole('main').getByRole('link').all())
      expect((await anchor.boundingBox())?.height).toBeGreaterThanOrEqual(24);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

const plays = (page: Page) =>
  page.getByRole('main').getByRole('link', { name: /^Play / });

test('subject, year and search narrow the games, and the address keeps them', async ({
  page,
}) => {
  await page.goto('/games');
  const form = page.getByRole('search', { name: 'Find a game' });
  await form.getByRole('button', { name: /^Maths, \d+ games$/ }).click();
  await expect(page).toHaveURL(/\/games\?subject=maths$/);
  await form.getByRole('button', { name: /^Year 3, \d+ games$/ }).click();
  await expect(page).toHaveURL(/\/games\?subject=maths&year=3$/);
  // The address changes a moment before the list, so wait for the summary.
  const summary = page.getByRole('main').getByRole('status');
  await expect(summary).toHaveText(/^\d+ Year 3 maths games$/);
  const count = await plays(page).count();
  expect(count).toBeGreaterThan(0);
  await expect(summary).toHaveText(`${count} Year 3 maths games`);
  await expect(
    page.getByRole('main').getByRole('heading', { level: 2 }),
  ).toHaveText([/^Year 3/]);

  await form.getByRole('searchbox').fill('fractions');
  await expect(page).toHaveURL(/\/games\?q=fractions&subject=maths&year=3$/);
  await expect(plays(page).first()).toHaveAccessibleName(
    'Play now: Potion Measures',
  );
  const narrowed = await plays(page).count();
  expect(narrowed).toBeLessThan(count);

  // A shared or reloaded address shows the same games, also before scripts run.
  await page.reload();
  await expect(form.getByRole('searchbox')).toHaveValue('fractions');
  await expect(plays(page)).toHaveCount(narrowed);

  // Coming back from a game keeps the filters.
  await page
    .getByRole('link', { name: 'Potion Measures', exact: true })
    .click();
  await expect(page).toHaveURL(/\/games\/potion-measures$/);
  await page.goBack();
  await expect(plays(page)).toHaveCount(narrowed);
  await expect(form.getByRole('button', { name: /^Year 3, / })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(plays(page)).toHaveCount(GAME_IDS.length);
  await expect(form.getByRole('searchbox')).toBeFocused();
});

test('a search with no games offers one change that finds some', async ({
  page,
}) => {
  await page.goto('/games?q=magnets&year=3');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: /no games/i })).toBeVisible();
  await expect(plays(page)).toHaveCount(0);
  await main
    .getByRole('button', { name: /^\d+ games? for “magnets”$/ })
    .click();
  await expect(page).toHaveURL(/\/games\?q=magnets$/);
  expect(await plays(page).count()).toBeGreaterThan(0);
});

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1024, 600],
  [1440, 900],
])
  test(`the filters are one tap away down the whole list at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/games?subject=science');
    const main = page.getByRole('main');
    const back = main.getByRole('button', { name: 'Filters', exact: true });
    const year = main.getByRole('button', { name: /^Year 3, / });
    await expect(back).toHaveCount(0);
    await plays(page).last().scrollIntoViewIfNeeded();
    if (width >= 1000 && height >= 720) {
      // There is room for the filters themselves.
      await expect(back).toBeHidden();
    } else {
      await expect(main.getByRole('status')).toBeInViewport({ ratio: 1 });
      await back.click();
      await expect(
        main.getByRole('button', { name: 'All years' }),
      ).toBeFocused();
    }
    await expect(year).toBeInViewport({ ratio: 1 });
    await year.click();
    await expect(page).toHaveURL(/subject=science&year=3/);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });

test('Tomy leaves the message about an empty search readable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/games?q=zzzz');
  const message = page.getByText(/^Check the spelling/);
  await expect(message).toBeVisible();
  await expect
    .poll(async () => {
      const tomy = (await page.locator('.tg-avatar').boundingBox())!;
      // Each line of words, without the empty space at its end.
      const lines = await message.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return Array.from(
          range.getClientRects(),
          ({ x, y, right, bottom }) => ({
            x,
            y,
            right,
            bottom,
          }),
        );
      });
      return lines.some(
        (line) =>
          tomy.x < line.right &&
          tomy.x + tomy.width > line.x &&
          tomy.y < line.bottom &&
          tomy.y + tomy.height > line.y,
      );
    })
    .toBe(false);
});

test('the slash key starts a search, and unknown filters are ignored', async ({
  page,
}) => {
  await page.goto('/games?subject=cooking&year=99&syllabus=none');
  await expect(plays(page)).toHaveCount(GAME_IDS.length);
  // The server-rendered list is complete before the page hydrates; the “/”
  // listener exists only after hydration, so wait for it before pressing.
  await expect(page.locator('[data-learning-ready]')).toBeVisible();
  await page.getByRole('heading', { level: 1 }).focus();
  await page.keyboard.press('/');
  const box = page.getByRole('searchbox', { name: 'Search games' });
  await expect(box).toBeFocused();
  await expect(box).toHaveValue('');
});

for (const width of [320, 1440]) {
  test(`filtered games page passes axe at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/games?subject=science&year=2&q=light');
    await page.getByRole('main').getByText('Syllabus: All').click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
