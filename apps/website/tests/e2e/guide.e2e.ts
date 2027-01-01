import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './portal';

const remote = (page: Page) => page.getByRole('group', { name: /^Guide/ });
const step = (page: Page, index: number) => expect(remote(page)).toHaveAccessibleName(new RegExp(`^Guide, step ${index} of`), { timeout: 15_000 });

/** Lets the guide do every step, and waits for the ones that are only to be watched. */
async function play(page: Page) {
  const guide = remote(page);
  let missed = false;
  await expect(async () => {
    const act = guide.getByRole('button', { name: /^(Do this step for me|Go to this step)$/ });
    if (await guide.locator('.lucide-eye').count() === 0 && await act.isVisible()) {
      // The guide is an absolutely positioned floating control. Playwright's
      // scroll-into-view action can scroll the demo itself, changing Perform
      // into Bring or withholding the click. A real visitor only clicks the
      // currently visible, hit-tested control; do not scroll it implicitly.
      const point = await act.evaluate(async el => {
        const sample = () => {
          const box = el.getBoundingClientRect();
          const x = box.left + box.width / 2, y = box.top + box.height / 2;
          const hit = document.elementFromPoint(x, y);
          return hit && el.contains(hit) && box.width > 0 && box.height > 0
            ? { x, y, scrollX, scrollY, label: el.getAttribute('aria-label') }
            : null;
        };
        let previous = sample();
        if (!previous) return null;
        for (let i = 0; i < 2; i++) {
          await new Promise(requestAnimationFrame);
          const next = sample();
          if (!next || Math.hypot(next.x - previous.x, next.y - previous.y) > 0.25 ||
              next.scrollX !== previous.scrollX || next.scrollY !== previous.scrollY || next.label !== previous.label) return null;
          previous = next;
        }
        document.documentElement.dataset.guidePressProof = 'waiting';
        document.addEventListener('pointerdown', event => {
          document.documentElement.dataset.guidePressProof =
            event.isTrusted && event.target instanceof Node && el.contains(event.target) ? 'hit' : 'miss';
        }, { once: true, capture: true });
        return previous;
      });
      if (point) {
        await page.mouse.click(point.x, point.y);
        missed ||= await page.evaluate(() => document.documentElement.dataset.guidePressProof !== 'hit');
      }
    }
    await expect(guide).toHaveAccessibleName('Guide finished', { timeout: 600 });
  }).toPass({ timeout: 50_000, intervals: [100] });
  expect(missed, 'Every performed action must hit the actual guide control with a trusted pointer').toBe(false);
}

/** After the end, "Show me again" starts from the first step, with its control on the page. */
async function replay(page: Page) {
  // For a moment after its last step, the guide ignores this button, in case of a double press.
  await page.waitForTimeout(1200);
  await remote(page).getByRole('button', { name: 'Show me again' }).click();
  await expect(remote(page)).toHaveAccessibleName(/^Guide, step 1 of/, { timeout: 1200 });
  await expect(page.locator('[data-guide-hand]')).toBeAttached();
}

test.describe('every guide can be played to the end, and again', () => {
  test.setTimeout(70_000);

  for (const [menu, name] of [
    ['Virtual Labs', 'Momentum'], ['Virtual Labs', 'Electric circuit'], ['Virtual Labs', 'Light and refraction'],
    ['Playground', 'Equivalent fractions'], ['Playground', 'Area and perimeter'], ['Playground', 'Graph explorer'],
    ['Playground', 'Plant cell'], ['Playground', 'Mass and velocity'], ['AI Assistant', ''],
  ] as const) {
    test(name || menu, async ({ page, portal }) => {
      await portal.open();
      await portal.go(menu, ...(name ? [name] : []));
      await portal.button('Show me').click();
      await play(page);
      await expect(remote(page).getByRole('button', { name: /^Next: / })).toBeVisible();
      await replay(page);
    });
  }

  for (const id of ['assistant', 'activities', 'balance', 'labs', 'practice', 'assignments', 'paths', 'lesson']) {
    test(`#${id}, on a phone`, async ({ page, portal }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await portal.open();
      await page.locator('#' + id).getByRole('button', { name: 'Show me' }).first().click();
      await play(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await replay(page);
    });
  }
});

test('the guide follows what the visitor does, without written steps', async ({ page, portal }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await expect(page.getByText('Guided walkthrough')).toHaveCount(0);
  await portal.button('Show me').click();
  await step(page, 1);
  await expect(page.locator('[data-guide-hand]')).toHaveAttribute('data-guide-hand', 'predict');
  // Nothing is written on the page: the words are there for screen readers only.
  await expect(remote(page)).toHaveText('');
  await expect(portal.stage.getByRole('status').filter({ hasText: 'Predict, then test' })).toHaveClass('sr-only');

  await portal.button('Predict, then test').click();
  await step(page, 2);
  await portal.stage.getByRole('radio').nth(1).check();
  await step(page, 3);
  await portal.button('Test my prediction').click();
  await step(page, 5);
  await portal.button('Change the values myself').click();
  await step(page, 6);
  const bounce = portal.stage.getByRole('slider', { name: 'Bounciness (restitution)' });
  await bounce.focus();
  await page.keyboard.press('ArrowLeft');
  await step(page, 6);
  await page.keyboard.press('Home');
  await step(page, 7);
  await portal.button('Start').click();
  await expect(remote(page)).toHaveAccessibleName('Guide finished', { timeout: 15_000 });

  // The next activity is one press away, and its guide carries straight on.
  await remote(page).getByRole('button', { name: 'Next: Electric circuit' }).click();
  await expect(portal.stage.getByRole('heading', { name: 'Electric circuit' })).toBeVisible();
  await expect(remote(page)).toHaveAccessibleName('Guide, step 1 of 6');
});

test('dragging the light and the comma moves the guide on', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const drag = async (from: { x: number; y: number }, to: { x: number; y: number }) => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 4 });
    await page.mouse.move(to.x, to.y, { steps: 4 });
    await page.mouse.up();
  };
  await portal.go('Virtual Labs', 'Light and refraction');
  await portal.button('Show me').click();
  await step(page, 1);
  const light = page.locator('[data-guide="light"]');
  await expect(page.locator('[data-guide-hand="light"]')).toBeVisible();
  const box = (await light.boundingBox())!;
  await drag({ x: box.x + box.width * 0.25, y: box.y + box.height * 0.2 }, { x: box.x + box.width * 0.42, y: box.y + box.height * 0.1 });
  await step(page, 2);

  const sentence = page.locator('#activities');
  await sentence.getByRole('button', { name: 'Show me' }).first().click();
  await step(page, 1);
  await expect(page.locator('[data-guide-hand="comma"]')).toBeVisible();
  const comma = (await page.locator('[data-guide="comma"]').boundingBox())!;
  const gap = (await page.locator('[data-guide="comma-gap"]').boundingBox())!;
  await drag({ x: comma.x + comma.width / 2, y: comma.y + comma.height / 2 }, { x: gap.x + gap.width / 2, y: gap.y + gap.height / 2 });
  await step(page, 2);
});

test('a guide only hints until it is used, steps aside, and stays closed once closed', async ({ page, portal }) => {
  await portal.open();
  await portal.stage.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
  await step(page, 1);
  // A hint doesn't darken the page, speak to screen readers or press itself.
  await expect(page.locator('.guide-sweep')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Show me', pressed: true })).toHaveCount(0);
  await portal.button('Predict, then test').click();
  await step(page, 2);
  await expect(page.locator('.guide-sweep')).toHaveCount(0);

  // It gets out of the way of someone who does something else.
  await portal.button('Slow motion').click();
  await expect(remote(page)).toBeHidden();
  await portal.button('Show me').click();
  await expect(remote(page)).toBeVisible();
  await remote(page).getByRole('button', { name: 'Close the guide' }).click();
  await expect(remote(page)).toHaveCount(0);

  for (const id of ['assistant', 'activities', 'labs', 'practice', 'paths', 'lesson']) {
    await page.locator('#' + id).scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect(remote(page)).toHaveCount(0);
  }
  // Being shown a demo is not the same as trying it.
  await expect(page.locator('#progress').getByRole('status')).toHaveText('0 of 7 finished');
});

test('the guide drags for a visitor who prefers no movement', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await page.locator('#activities').getByRole('button', { name: 'Show me' }).first().click();
  await play(page);

  for (const [menu, name, slider] of [['Virtual Labs', 'Light and refraction', /^Angle of incidence/], ['Playground', 'Area and perimeter', /^Width/]] as const) {
    await portal.go(menu, name);
    const value = portal.stage.getByRole('slider', { name: slider });
    const before = await value.inputValue();
    await portal.button('Show me').click();
    await step(page, 1);
    await remote(page).getByRole('button', { name: 'Do this step for me' }).click();
    await step(page, 2);
    await expect(value).not.toHaveValue(before);
  }
});

test('a guide asked for at the end of a demo starts the demo again', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const paths = page.locator('#paths');
  await paths.scrollIntoViewIfNeeded();
  await remote(page).getByRole('button', { name: 'Close the guide' }).click();
  for (const name of ['Finish this course', 'Finish this course', 'Light', 'Finish this course']) await paths.getByRole('button', { name, exact: true }).click();
  await expect(paths.getByText('Sample certificate')).toBeVisible();
  await paths.getByRole('button', { name: 'Show me' }).click();
  await step(page, 1);
  await expect(paths.getByRole('button', { name: 'Finish this course' })).toBeVisible();

  // Unfinished work stays. The guide picks up from what is there.
  const lesson = page.locator('#lesson');
  await lesson.locator('[data-guide="lesson-next"]').click();
  await lesson.getByRole('button', { name: 'Show me' }).click();
  await step(page, 2);
});

test('the guide catches up with someone who goes ahead of it', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await portal.go('Playground', 'Equivalent fractions');
  await portal.button('Show me').click();
  await step(page, 1);
  await page.locator('[data-guide="row-6"]').click();
  await step(page, 4);
});

test('pressing anything while the guide turns the 3D picture does no harm', async ({ page, portal }) => {
  await portal.open();
  test.skip(!(await portal.canDraw()), 'This browser can’t draw in 3D here');
  await portal.go('Playground', 'Plant cell');
  await portal.button('Show me').click();
  const canvas = portal.stage.locator('canvas');
  for (const at of [1, 2, 3, 4]) {
    await step(page, at);
    // Following a guide scrolls the page. Wait for that to finish, so that the button does the step.
    await expect(async () => {
      const before = await canvas.boundingBox();
      await page.waitForTimeout(500);
      expect(await canvas.boundingBox()).toEqual(before);
    }).toPass();
    if (at === 4) {
      // Inject a second pointer during the actual synthetic grab. Waiting for
      // Playwright's next round trip can miss the whole drag on a slow GPU.
      await canvas.evaluate(el => {
        el.addEventListener('pointerdown', () => {
          const other = new PointerEvent('pointerup', { bubbles: true, pointerId: 99, pointerType: 'mouse' });
          let leaked = false;
          const observe = () => { leaked = true; };
          document.body.addEventListener('pointerup', observe);
          document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 99, pointerType: 'mouse' }));
          document.body.dispatchEvent(other);
          document.body.removeEventListener('pointerup', observe);
          el.dataset.interruptedAt = leaked ? 'leaked' : document.querySelector('[aria-label^="Guide, step"]')?.getAttribute('aria-label') ?? '';
        }, { once: true });
      });
    }
    await remote(page).getByRole('button', { name: 'Do this step for me' }).click();
  }
  await expect(canvas).toHaveAttribute('data-interrupted-at', 'Guide, step 4 of 5');
  await step(page, 5);
});

test('Reset takes the guide back to a step that is there', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await portal.button('Show me').click();
  await portal.button('Predict, then test').click();
  await portal.stage.getByRole('radio').first().check();
  await step(page, 3);
  await portal.stage.locator('header').getByRole('button', { name: 'Reset' }).click();
  await step(page, 1);
});

test('the guide works with the keyboard and in full screen, and passes the accessibility rules', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await portal.go('Playground', 'Graph explorer');
  await portal.button('Full screen').click();
  await portal.button('Show me').focus();
  await page.keyboard.press('Enter');
  await step(page, 1);
  await expect(remote(page).getByRole('button', { name: 'Do this step for me' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(portal.stage.getByRole('slider', { name: /^a, / })).toHaveValue('-2');
  await step(page, 2);
  const { violations } = await new AxeBuilder({ page }).include('#try-studytomy').analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
  await remote(page).getByRole('button', { name: 'Close the guide' }).focus();
  await page.keyboard.press('Enter');
  await expect(remote(page)).toHaveCount(0);
  await expect(portal.button('Show me')).toBeFocused();
});

test('the assistant shows the electron transfer, source, study cards and grammar checks', async ({ portal, page }) => {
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
