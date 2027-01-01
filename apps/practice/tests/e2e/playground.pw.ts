import { expect, test } from '@playwright/test';
import { GAME_IDS } from '../../lib/games/ids';
import { GRADE_LEVELS } from '../../lib/iprimary/schema';
test('public discovery combines filters and plays a game with no login', async ({
  page,
}) => {
  await page.goto('/?q=electricity&subject=Science');
  await expect(
    page.getByRole('heading', { name: /activit(y|ies) found/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Clear search and filters' }).click();
  const box = page.getByRole('combobox', { name: /Search topics/ });
  await box.fill('fractiOns');
  await box.press('ArrowDown');
  await expect(box).toHaveAttribute('aria-activedescendant', 'option-0');
  await box.press('Escape');
  await expect(page.locator('.activity').first()).toBeVisible();
  await page.goto('/discover/type-game');
  await expect(page.getByRole('link', { name: 'Play now' })).toHaveCount(
    GAME_IDS.length,
  );
  await page.getByRole('link', { name: 'Play now' }).first().click();
  await expect(
    page.getByRole('button', { name: 'Play', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});
test('daily guest challenge is unlimited, with feedback and no persistent learner ID', async ({
  page,
}) => {
  await page.goto('/daily');
  for (let i = 0; i < 5; i++) {
    await expect(
      page.getByText('Question ' + (i + 1) + ' of 5', { exact: false }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Hint', exact: true }).click();
    await page.locator('.play-panel button[aria-pressed]').first().click();
    await page
      .getByRole('button', { name: i === 4 ? 'See results' : 'Next question' })
      .click();
  }
  await expect(page.getByText(/Great work!/)).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Practise again' }),
  ).toHaveAttribute('href', '/daily');
  await page.reload();
  await expect(page.getByText(/Great work!/)).toBeVisible();
  await page.getByRole('link', { name: 'Practise again' }).click();
  await expect(page.getByText(/Question 1 of 5/)).toBeVisible();
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => /studytomy|just-maths/.test(k)),
    ),
  ).toEqual([]);
});
test('guest dashboard is private and narrow screens do not overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/progress');
  await expect(page.getByText(/preview only/i)).toBeVisible();
  for (const path of [
    '/',
    '/daily',
    '/discover/type-game',
    '/practice/L01?round=quick',
  ]) {
    await page.goto(path);
    await expect(page.locator('main h1').first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  }
});
test('search understands years, spelling slips and filters that can be removed', async ({
  page,
}) => {
  await page.goto('/');
  const box = page.getByRole('combobox', { name: /Search topics/ });
  await expect(box).toBeEnabled();
  await page.locator('body').press('/');
  await expect(box).toBeFocused();
  await box.fill('year 1 lighthuose');
  const options = page.getByRole('listbox', { name: 'Suggested activities' });
  await expect(options.getByRole('option').first()).toContainText(
    'The Lighthouse Letter',
  );
  await expect(options.getByRole('option').first()).toContainText('Year 1');
  // The list is white, inside a hero with white text.
  await expect(options).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(options.getByRole('option').first().locator('span')).toHaveCSS(
    'color',
    'rgb(1, 48, 76)',
  );
  await box.press('Escape');
  await expect(
    page.locator('.activity').filter({ hasText: 'Year 4' }),
  ).toHaveCount(0);

  await box.fill('elektrisiti');
  await expect(
    page.getByRole('heading', { name: '0 activities found' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'electricity', exact: true }).click();
  await expect(box).toHaveValue('electricity');
  await expect(page.locator('.activity').first()).toBeVisible();

  await page.goto('/?q=plants&year=Year%201');
  await expect(box).toBeEnabled();
  const chip = page.getByRole('button', { name: 'Remove filter Year: Year 1' });
  await expect(chip).toBeVisible();
  await expect(
    page.locator('.activity').filter({ hasText: 'Year 4' }),
  ).toHaveCount(0);
  await expect(chip).toBeEnabled();
  await chip.click();
  await expect(chip).toHaveCount(0);
  await expect(page).not.toHaveURL(/year=/);
});
test('the home page leads to the newest games and every year group', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#games li a').first()).toHaveAttribute(
    'href',
    '/games/' + GAME_IDS[GAME_IDS.length - 1] + '#play',
  );
  const years = page.getByRole('navigation', { name: 'Years' });
  for (const year of GRADE_LEVELS.map((grade) => 'Year ' + grade))
    await expect(
      years.getByRole('link', { name: year, exact: true }),
    ).toBeVisible();
  await years.getByRole('link', { name: 'Year 1', exact: true }).click();
  await expect(page).toHaveURL(/\/discover\/year-1$/);
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.goto('/');
  await years.getByRole('link', { name: 'Year 11', exact: true }).click();
  await expect(page).toHaveURL(/\/discover\/year-11$/);
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Play now' })).toHaveCount(9);
  await page.goto('/');
  await years.getByRole('link', { name: 'Year 12', exact: true }).click();
  await expect(page).toHaveURL(/\/discover\/year-12$/);
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Play now' })).toHaveCount(10);
  await page.goto('/');
  await years.getByRole('link', { name: 'Year 13', exact: true }).click();
  await expect(page).toHaveURL(/\/discover\/year-13$/);
  await expect(page.getByRole('link', { name: 'Play now' })).toHaveCount(1);
  // The games page has its own search, so the bar offers one from other pages.
  await page.goto('/games/toy-parade');
  const search = page.getByRole('banner').getByRole('searchbox', {
    name: 'Search lessons and games',
  });
  await search.fill('plants');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/\?q=plants$/);
  await expect(
    page.getByRole('heading', { name: /activit(y|ies) found/ }),
  ).toBeVisible();
});
for (const width of [1280, 390]) {
  test(`the home page shows games for the year a learner picks at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const years = page.getByRole('group', { name: 'Pick your year' });
    const stage = page.getByRole('group', { name: 'Featured game' });
    const play = stage.getByRole('link', { name: /^Play now/ });
    await expect(
      years.getByRole('button', { name: 'All years' }),
    ).toBeEnabled();
    await expect(years.getByRole('button')).toHaveCount(
      GRADE_LEVELS.length + 1,
    );

    const five = years.getByRole('button', { name: 'Year 5', exact: true });
    await five.click();
    await expect(five).toHaveAttribute('aria-pressed', 'true');
    await expect(stage.getByText(/· Year 5$/)).toBeVisible();
    const more = stage.getByRole('group', { name: 'More games' });
    const second = more.getByRole('button').nth(1);
    const title = await second.getAttribute('aria-label');
    await second.click();
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(
      stage.getByRole('heading', { name: title!, exact: true }),
    ).toBeVisible();
    await expect(play).toHaveAccessibleName('Play now: ' + title);
    await expect(play).toHaveAttribute('href', /^\/games\/[a-z-]+#play$/);
    await expect(
      page.getByRole('heading', { name: 'Practise for Year 5' }),
    ).toBeVisible();

    // The games row follows the year, without repeating the stage above it.
    const row = page.locator('#games');
    await expect(
      row.getByRole('heading', { name: 'Games for Year 5' }),
    ).toBeVisible();
    await expect(row.locator('li')).toHaveCount(4);
    await expect(row.locator('li small')).toHaveText(
      Array.from({ length: 4 }, () => /· Year 5$/),
    );
    const shown = await more
      .getByRole('button')
      .evaluateAll((all) => all.map((b) => b.getAttribute('aria-label')));
    for (const name of await row.locator('li strong').allTextContents())
      expect(shown).not.toContain(name);
    await expect(row.getByRole('link', { name: /games for/ })).toHaveAttribute(
      'href',
      '/games?year=5',
    );

    // The choice is remembered, and search results take the place of the games.
    await page.reload();
    await expect(five).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('combobox', { name: /Search topics/ }).fill('forces');
    await expect(stage).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: /activit(y|ies) found/ }),
    ).toBeFocused();
    await page
      .getByRole('button', { name: 'Clear search and filters' })
      .click();
    await years.getByRole('button', { name: 'All years' }).click();
    await expect(stage).toBeVisible();
    expect(
      await page.evaluate(() => localStorage.getItem('studytomy.year.v1')),
    ).toBeNull();
  });
}
test('Tomy leaves every year free to tap on a small phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const years = page
    .getByRole('group', { name: 'Pick your year' })
    .getByRole('button');
  await expect(page.locator('.tg-avatar')).toBeVisible();
  await expect(years.last()).toBeEnabled();
  await expect
    .poll(() =>
      years.evaluateAll((buttons) =>
        buttons
          .filter((button) => {
            const { x, y, width, height } = button.getBoundingClientRect();
            const top = document.elementFromPoint(
              x + width / 2,
              y + height / 2,
            );
            return !button.contains(top);
          })
          .map((button) => button.textContent),
      ),
    )
    .toEqual([]);
});
for (const width of [1280, 390]) {
  test(`every top navigation link leads somewhere at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    const toggle = page.getByRole('button', { name: 'Toggle navigation' });
    const open = async (path: string) => {
      await page.goto(path);
      await expect(page.locator('main h1').first()).toBeVisible();
      if (width < 960)
        await expect(async () => {
          if ((await toggle.getAttribute('aria-expanded')) !== 'true')
            await toggle.click();
          await expect(toggle).toHaveAttribute('aria-expanded', 'true', {
            timeout: 1000,
          });
        }).toPass();
    };
    await open('/');
    await expect(nav.getByRole('link', { name: 'Explore' })).toHaveCount(0);
    for (const [name, url] of [
      ['Games', /\/games$/],
      ['My progress', /\/progress$/],
    ] as const) {
      await open('/');
      await nav.getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(url);
      await expect(page.locator('main h1').first()).toBeVisible();
      // On a phone the closed menu hides its links, so look them up by their markup.
      await expect(page.locator('#play-nav a[aria-current="page"]')).toHaveText(
        name,
      );
    }
    for (const [name, id] of [
      ['Subjects', 'subjects'],
      ['Challenges', 'challenges'],
    ] as const) {
      await open('/games');
      await nav.getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp('/#' + id + '$'));
      await expect(page.locator('#' + id)).toBeInViewport();
      if (width < 960)
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    }
  });
}
test('the top bar searches from any page, and the logo reads Studytomy', async ({
  page,
}) => {
  const header = page.getByRole('banner');
  await page.goto('/');
  await expect(header.getByRole('link', { name: 'Studytomy home' })).toHaveText(
    'Studytomy',
  );
  await expect(header).not.toContainText('Practice');
  // The home page has its own search box, so the bar leaves search to it.
  await expect(header.getByRole('search')).toHaveCount(0);

  const lesson = '/games/toy-parade';
  await page.goto(lesson);
  await expect(page.locator('main h1').first()).toBeVisible();
  const box = header.getByRole('searchbox', {
    name: 'Search lessons and games',
  });
  await expect(async () => {
    await page.locator('body').press('/');
    await expect(box).toBeFocused({ timeout: 1000 });
  }).toPass();
  await box.fill('plants');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/\?q=plants$/);
  await expect(
    page.getByRole('heading', { name: /activit(y|ies) found/ }),
  ).toBeVisible();
  await expect(page.locator('.activity').first()).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/discover/type-game');
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(box).toBeHidden();
  const open = header.locator('button[aria-controls="play-head-search"]');
  await expect(async () => {
    if ((await open.getAttribute('aria-expanded')) !== 'true')
      await open.click();
    await expect(box).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(box).toBeFocused();
  await box.fill('light');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/\?q=light$/);
  await expect(page.locator('.activity').first()).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
