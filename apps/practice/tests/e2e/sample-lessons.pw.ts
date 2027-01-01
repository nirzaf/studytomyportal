import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const samples = [
  {
    route: '/games/plank-bridge',
    title: 'Plank Bridge Builders',
  },
  {
    route: '/games/droplet-journey',
    title: 'Dew’s Great Journey',
  },
  {
    route: '/games/beam-keeper',
    title: 'The Beam Keeper',
  },
  {
    route: '/games/greenhouse-rescue',
    title: 'Greenhouse Rescue',
  },
  {
    route: '/games/sliding-lab',
    title: 'The Sliding Lab',
  },
];

const sampleWidths = [320, 768, 1024, 1440, 390];

for (const [index, sample] of samples.entries()) {
  test(`published sample data supports all four modes: ${sample.title}`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: sampleWidths[index],
      height: 960,
    });
    expect((await page.goto(sample.route))?.status()).toBe(200);
    await expect(page.locator('[data-learning-ready]')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: sample.title, level: 1 }),
    ).toBeVisible();
    const viewer = page.getByRole('region', { name: 'Lesson viewer' });
    await expect(
      viewer.getByRole('heading', { name: 'Read the lesson' }),
    ).toBeVisible();
    const examples = viewer.locator('.ls-reading-block').filter({
      has: page.getByRole('button', { name: 'Show next step', exact: true }),
    });
    await expect(examples).toHaveCount(2);
    for (const example of await examples.all()) {
      await expect(example.getByRole('status')).toHaveText(
        /^0 of [2-9] steps shown\.$/,
      );
      await example.getByRole('button', { name: 'Show next step' }).click();
      await expect(example.getByRole('status')).toHaveText(
        /^1 of [2-9] steps shown\.$/,
      );
    }
    await expect(
      viewer.getByRole('heading', { name: 'Three things to remember' }),
    ).toBeVisible();
    await expect(viewer.getByRole('button', { name: 'Watch' })).toHaveCount(0);
    await viewer.getByRole('button', { name: 'Play', exact: true }).click();
    await expect(
      viewer.getByRole('button', { name: 'Start the game' }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(viewer.locator('video')).toHaveCount(0);
    await viewer.getByRole('button', { name: 'Listen' }).click();
    const audio = viewer.locator('audio');
    await expect(audio).toHaveJSProperty('paused', true);
    await viewer.getByRole('button', { name: 'Replay this section' }).click();
    await expect(audio).toHaveJSProperty('paused', false);
    await expect
      .poll(() =>
        audio.evaluate((item) =>
          item instanceof HTMLAudioElement ? item.currentTime : 0,
        ),
      )
      .toBeGreaterThan(0.2);
    await viewer.getByRole('button', { name: 'Practise' }).click();
    await expect(audio).toHaveJSProperty('paused', true);
    await expect(
      viewer.getByRole('button', { name: 'Check answer' }),
    ).toHaveCount(5);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(sampleWidths[index]);
    const scan = await new AxeBuilder({ page })
      .include('.ls-library')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(scan.violations).toEqual([]);
  });
}

test('a learner can open the same friction recap with saved progress after visiting plant adaptations', async ({
  page,
}) => {
  const key = 'studytomy.iprimary.progress.v1.lesson.y5-friction';
  const previous = {
    schemaVersion: 1,
    lessonId: 'y5-friction',
    contentVersion: 1,
    assessmentVersion: 1,
    state: 'in_progress',
    mode: 'practise',
    correctRequiredCheckIds: ['friction-direction'],
    checks: { 'friction-direction': { wrong: 1, last: 'correct' } },
    position: { videoMsByBlock: { watch: 6000 }, audioMs: 4000 },
  };
  await page.goto('/games');
  const card = page.locator('a[href="/games/greenhouse-rescue"]').first();
  await expect(card).toBeVisible();
  await page.evaluate(
    ({ key, previous }) => localStorage.setItem(key, JSON.stringify(previous)),
    { key, previous },
  );
  await card.click();
  await expect(
    page.getByRole('heading', {
      name: 'Greenhouse Rescue',
      level: 1,
    }),
  ).toBeVisible();
  await page.goto('/games/sliding-lab');
  await expect(
    page.getByRole('heading', {
      name: 'The Sliding Lab',
      level: 1,
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', {
      name: 'The Sliding Lab',
      level: 1,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? 'null'),
      key,
    ),
  ).toEqual(previous);
});
