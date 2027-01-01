import { expect, test } from './portal';

test.describe('study assistant', () => {
  test('answers a sample question, shows its source and offers follow-ups', async ({ portal }) => {
    await portal.open();
    await portal.go('AI Assistant');
    await expect(portal.stage).toContainText('Interactive preview · Sample responses');
    await expect(portal.stage).toContainText('Hi! What would you like to understand today?');
    await portal.ask(/2\/3 and 4\/6/);
    await expect(portal.stage.getByRole('log').locator('math').first()).toBeVisible();
    await portal.button('Explain more simply').click();
    await portal.button('Give me a question').click();
    await portal.button('Create flashcards').click();
    await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toHaveAttribute('href', 'https://lms.studytomy.com/');
    await portal.button('Clear conversation').click();
    await expect(portal.stage.locator('[data-entry]')).toHaveCount(0);
  });

  test('says so when it has no answer, and treats typed markup as text', async ({ portal, page }) => {
    await portal.open();
    await portal.go('AI Assistant');
    const box = portal.stage.getByRole('textbox', { name: 'Your question' });
    await box.fill('<img src=x onerror="window.broken = true"> who won the football?');
    await box.press('Enter');
    await expect(portal.stage.getByRole('log')).toContainText('<img src=x');
    await expect(portal.stage.locator('[data-entry]')).toHaveCount(2);
    expect(await page.evaluate(() => 'broken' in window)).toBe(false);
    expect(await portal.stage.getByRole('log').getByRole('button', { name: /plant cell/ }).count()).toBeGreaterThan(1);
  });

  test('leads from an explanation to the playground and on to the lab', async ({ portal }) => {
    await portal.open();
    await portal.go('AI Assistant');
    await portal.ask(/collide/);
    await portal.button('Try it in the Playground').click();
    await portal.set('Cart A mass', 4);
    await portal.set('Cart A velocity', 6);
    await portal.button('Run a Virtual Experiment').click();
    const cartA = portal.stage.getByRole('group', { name: 'Cart A' });
    await expect(cartA.getByRole('slider', { name: 'Mass' })).toHaveValue('4');
    await expect(cartA.getByRole('slider', { name: 'Velocity' })).toHaveValue('6');
    await portal.go('AI Assistant');
    await expect(portal.stage.locator('[data-entry]')).toHaveCount(2);
  });
});

test.describe('playground', () => {
  test('fractions: cutting every part keeps the amount, and 3/4 is 9/12', async ({ portal }) => {
    await portal.open();
    await portal.go('Playground');
    await portal.set('Cut each part into', 2);
    await expect(portal.stage.getByRole('img', { name: /^Two bars of the same length/ })).toHaveAttribute('aria-label', /4 sixths|4 over 6|4\/6|four sixths|4 out of 6/i);
    await portal.button('Try a challenge').click();
    await portal.set('Shaded parts', 8);
    await portal.button('Check').click();
    await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toHaveCount(0);
    await portal.set('Shaded parts', 9);
    await portal.button('Check').click();
    await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toBeVisible();
  });

  test('geometry: a 6 by 4 rectangle solves 24 cm² and 20 cm', async ({ portal }) => {
    await portal.open();
    await portal.go('Playground', 'Area and perimeter');
    await portal.button('Try a challenge').click();
    await portal.set('Width', 6);
    await portal.set('Height', 4);
    await expect(portal.stage).toContainText('24 cm²');
    await expect(portal.stage).toContainText('20 cm');
    await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toBeVisible();
  });

  test('graph: a = 0 gives a line, and the challenge accepts −x² + 4', async ({ portal }) => {
    await portal.open();
    await portal.go('Playground', 'Graph explorer');
    await portal.set('a, the coefficient of x²', 0);
    await expect(portal.stage.getByRole('img', { name: /^Graph of/ })).toHaveAttribute('aria-label', /line/i);
    await portal.button('Try a challenge').click();
    await portal.set('a, the coefficient of x²', -1);
    await portal.set('b, the gradient at x = 0', 0);
    await portal.set('c, the height at x = 0', 4);
    await portal.button('Next challenge').click();
    await portal.set('b, the gradient at x = 0', 0);
    await portal.set('c, the height at x = 0', 0);
    await expect(portal.stage).toContainText('one repeated root');
    await portal.button('Next challenge').click();
    await portal.set('a, the coefficient of x²', 0);
    await portal.set('b, the gradient at x = 0', -1);
    await portal.set('c, the height at x = 0', 0);
    await expect(portal.stage.getByRole('img', { name: /^Graph of y = −x\./ })).toBeVisible();
  });

  test('plant cell: the quiz accepts all five parts in order', async ({ portal }) => {
    await portal.open();
    await portal.go('Playground', 'Plant cell');
    await portal.useDiagram();
    await portal.button('Start the quiz').click();
    await expect(portal.stage).toContainText('Find the organelle responsible for photosynthesis.');
    const parts = portal.stage.getByRole('list', { name: 'Parts of the cell' });
    await parts.getByRole('button', { name: 'Vacuole' }).click();
    await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toHaveCount(0);
    await parts.getByRole('button', { name: 'Chloroplast' }).click();
    await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toBeVisible();
    for (const name of ['Mitochondrion', 'Large central vacuole', 'Nucleus', 'Cell membrane']) {
      await portal.button('Next question').click();
      await parts.getByRole('button', { name, exact: true }).click();
    }
    await portal.button('Finish the quiz').click();
    await expect(portal.button('Start the quiz')).toBeVisible();
  });
});

test.describe('virtual labs', () => {
  test('momentum: runs to the end, reports conservation and keeps the run to compare', async ({ portal }) => {
    await portal.open();
    await portal.useDiagram();
    // Exercise the unchanged default speed and real visible experiment
    // clock independently of the full guide's supported 2× demonstration.
    const speed = portal.stage.getByRole('slider', { name: /^Playback speed(?:\s|$)/ });
    await expect(speed).toHaveValue('0.5');
    await portal.button('Stick together').click();
    const timer = portal.stage.locator('p').filter({ hasText: /^Time \d+\.\d+ s$/ });
    await expect(timer).toHaveText('Time 0.00 s');
    await portal.button('Start').click();
    await expect.poll(async () => Number((await timer.textContent())?.match(/Time (\d+\.\d+) s/)?.[1] ?? NaN),
      { timeout: 5000 }).toBeGreaterThan(0);
    await expect(portal.stage).toContainText('The carts stuck and moved together at 2 m/s. Total momentum stayed at 10 kg m/s, but 15 J', { timeout: 15_000 });
    await expect(portal.stage.getByRole('table')).toBeVisible();
    await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toBeVisible();
  });

  test('momentum: the still picture gives way as soon as its values are no longer true', async ({ portal }) => {
    await portal.open();
    const has3d = await portal.canDraw();
    const still = portal.stage.locator('img[src="/demos/momentum.webp"]');
    if (has3d) await expect(still).toBeVisible();
    else {
      await expect(portal.stage).toContainText('This browser can’t draw in 3D');
      await expect(still).toHaveCount(0);
    }
    await portal.stage.getByRole('group', { name: 'Cart A' }).getByRole('slider', { name: 'Velocity' }).fill('2');
    await expect(still).toHaveCount(0);
    await portal.button('Reset').first().click();
    if (has3d) await expect(still).toBeVisible();
    else {
      await expect(portal.stage).toContainText('This browser can’t draw in 3D');
      await expect(still).toHaveCount(0);
    }
  });

  test('momentum: a prediction is tested against the calculation', async ({ portal }) => {
    await portal.open();
    await portal.useDiagram();
    await portal.button('Predict, then test').click();
    await expect(portal.button('Test my prediction')).toBeDisabled();
    await portal.stage.getByText('Cart A bounces back and Cart B rolls forward').click();
    await portal.button('Test my prediction').click();
    await expect(portal.stage).toContainText('Cart A ends at −1 m/s and Cart B at 2 m/s.', { timeout: 15_000 });
    await portal.button('Swap the masses').click();
    await portal.stage.getByText('Cart A keeps going and Cart B shoots ahead', { exact: true }).click();
    await portal.button('Test my prediction').click();
    await expect(portal.stage).toContainText('Cart A ends at 1 m/s and Cart B at 4 m/s.', { timeout: 15_000 });
    await portal.button('Change the values myself').click();
    await expect(portal.button('Stick together')).toBeVisible();
  });

  test('circuit: 12 V with no added resistance gives 1.2 A, and opening the switch stops it', async ({ portal }) => {
    await portal.open();
    await portal.go('Electric circuit');
    await portal.useDiagram();
    await portal.set('Battery voltage', 12);
    await portal.set('Resistor', 0);
    await expect(portal.stage.locator('dd').filter({ hasText: /^1\.2 A$/ })).toBeVisible();
    await expect(portal.stage.getByText('14.4 W', { exact: true })).toBeVisible();
    await portal.stage.getByText('Switch closed', { exact: true }).click();
    await expect(portal.stage.getByRole('switch', { name: 'Switch open' })).not.toBeChecked();
    await expect(portal.stage.getByRole('img', { name: /Open circuit.*0 A at every voltage/ })).toBeVisible();
    await expect(portal.stage).toContainText('∞ Ω');
    await expect(portal.stage).toContainText('potential difference across the gap is 12 V');
    await portal.set('Battery voltage', 0);
    await expect(portal.stage).toContainText('no current flows at any voltage');
    await portal.stage.getByText('Switch open', { exact: true }).click();
    await portal.button('Try a challenge').click();
    await portal.set('Battery voltage', 9);
    await portal.set('Resistor', 20);
    await expect(portal.stage).toContainText('0.3 A = 30 Ω');
  });

  test('refraction: air to glass bends to 28.1°, and glass to air at 50° reflects it all', async ({ portal }) => {
    await portal.open();
    await portal.go('Light and refraction');
    await portal.useDiagram();
    await portal.set('Angle of incidence', 45);
    await expect(portal.stage.locator('dd').filter({ hasText: '28.1°' })).toBeVisible();
    await portal.button('Swap the materials').click();
    await portal.set('Angle of incidence', 50);
    await expect(portal.stage).toContainText('No ray');
    await expect(portal.stage.locator('dd').filter({ hasText: '41.8°' })).toBeVisible();
    await portal.set('Refractive index, n₂', 1.5);
    await expect(portal.stage).toContainText('matching indices');
    await expect(portal.stage).toContainText('θ₂ ≈ 50°');
    await portal.button('Try a challenge').click();
    await expect(portal.stage).toContainText('Choose different materials');
  });

  test('switching previews and coming back keeps the settings, and reset clears them', async ({ portal }) => {
    await portal.open();
    await portal.go('Electric circuit');
    await portal.useDiagram();
    await portal.set('Battery voltage', 9);
    await portal.go('AI Assistant', 'Playground', 'Virtual Labs');
    const voltage = portal.stage.getByRole('slider', { name: 'Battery voltage' });
    await expect(voltage).toHaveValue('9');
    await portal.button('Reset').first().click();
    await expect(voltage).toHaveValue('6');
  });
});
