import { expect, test } from './portal';

test('walkthroughs follow the preview, keep answers hidden and leave inputs alone', async ({ portal, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const guide = portal.stage.locator('details').filter({ hasText: 'Guided walkthrough' });
  const summary = guide.locator('summary').first();
  await expect(guide.getByRole('listitem')).toHaveCount(3);
  await expect(guide.locator('details p')).toBeHidden();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(guide.getByRole('listitem')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(guide.getByRole('listitem')).toHaveCount(3);
  await guide.getByText('Check your result').click();
  await expect(guide.getByText(/joined carts move/)).toBeVisible();

  await portal.go('AI Assistant');
  await expect(summary).toContainText('AI Assistant');
  await expect(guide.locator('details')).not.toHaveAttribute('open', '');
  for (const [question, title] of [
    [/plant cell/, 'Inside a plant cell'], [/form bonds/, 'Why atoms bond'],
    [/collide/, 'Momentum and collisions'], [/2\/3 and 4\/6/, 'Why fractions match'], [/difference between/, 'Choosing am'],
  ] as const) {
    await portal.ask(question);
    await expect(summary).toContainText(title);
    await expect(guide.getByRole('listitem')).toHaveCount(3);
  }

  await portal.go('Playground');
  for (const name of ['Equivalent fractions', 'Area and perimeter', 'Graph explorer', 'Plant cell', 'Mass and velocity']) {
    await portal.go(name);
    await expect(summary).toContainText(name);
    await expect(guide.getByRole('listitem')).toHaveCount(3);
  }
  await portal.set('Cart A velocity', 3);
  await summary.click();
  await expect(portal.stage.getByRole('slider', { name: 'Cart A velocity' })).toHaveValue('3');
  await portal.button('Run a Virtual Experiment').click();
  await expect(summary).toContainText('Momentum');
  await expect(guide.getByRole('listitem')).toHaveCount(3);
  await expect(portal.stage.getByRole('group', { name: 'Cart A' }).getByRole('slider', { name: 'Velocity' })).toHaveValue('3');
  for (const name of ['Electric circuit', 'Light and refraction']) {
    await portal.go(name);
    await expect(summary).toContainText(name);
    await expect(guide.getByRole('listitem')).toHaveCount(3);
  }
});

test('all tour guides and the sample lesson work at phone width without recording visits', async ({ page, portal }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  for (const id of ['assistant', 'activities', 'balance', 'labs', 'practice', 'assignments', 'paths', 'progress', 'lesson']) {
    const guide = page.locator('#' + id).locator('details').filter({ hasText: 'Guided walkthrough' }).first();
    const summary = guide.locator('summary').first();
    await expect(guide.locator('details p')).toBeHidden();
    await expect(guide.getByRole('listitem')).toHaveCount(3);
    await guide.getByText('Check your result').click();
    await expect(guide.locator('details p')).toBeVisible();
    expect(await guide.evaluate((node) => node.scrollWidth <= node.clientWidth + 1), id).toBe(true);
    await summary.click();
    await expect(guide.getByRole('listitem')).toHaveCount(0);
    await summary.click();
    await expect(guide.getByRole('listitem')).toHaveCount(3);
  }
  await expect(page.locator('#progress').getByRole('status')).toHaveText('0 of 7 finished');
});

test('the assistant walkthrough matches the electron transfer, source, study cards and grammar checks', async ({ portal, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await portal.go('AI Assistant');
  const log = portal.stage.getByRole('log');
  await portal.ask(/form bonds/);
  await portal.button('Move the electron').click();
  await expect(log.getByRole('img', { name: /Each ion has eight outer electrons/ })).toBeVisible();
  await portal.button('Show another example').click();
  await expect(log.locator('math').last()).toHaveAttribute('aria-label', /two water molecules/);
  await portal.ask(/plant cell/);
  await log.getByText('From the sample lesson “Inside a plant cell”', { exact: true }).click();
  await expect(log.getByText(/Chlorophyll in chloroplasts absorbs light/)).toBeVisible();
  await portal.button('Work through it in steps').click();
  for (let i = 0; i < 3; i++) await portal.button('Show the next step').click();
  await expect(log.getByText(/Say why the cell needs it/)).toBeVisible();
  await portal.button('Create flashcards').click();
  await log.getByText('Tap to see the answer').click();
  await portal.button('Next').click();
  await expect(log.getByText('Card 2 of 4')).toBeVisible();
  await portal.ask(/difference between/);
  await portal.button('You').click();
  await expect(log.locator('p[aria-live]').filter({ hasText: 'You are early.' })).toBeVisible();
  for (const answer of ['are', 'is']) {
    await portal.button('Give me a question').click();
    await log.getByRole('button', { name: answer, exact: true }).last().click();
    await expect(log.getByRole('status').last()).toContainText('Correct.');
  }
});
