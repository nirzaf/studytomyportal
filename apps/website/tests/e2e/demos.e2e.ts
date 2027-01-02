import type { Locator } from '@playwright/test';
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

  for (const width of [390, 1440]) {
    test(`plant cell: the completed guide leaves changing quiz controls usable at ${width}px`, async ({ page, portal, browserName }, testInfo) => {
      const height = width < 640 ? 844 : 900;
      const initialWidth = width < 640 ? 1440 : 390;
      await page.setViewportSize({ width: initialWidth, height: initialWidth < 640 ? 844 : 900 });
      await page.clock.install();
      await portal.open();
      await portal.go('Playground', 'Plant cell');
      await portal.useDiagram();
      await portal.button('Show me').click();
      const guide = page.getByRole('group', { name: /^Guide/ });
      await expect(guide).toHaveAccessibleName(/^Guide, step 1 of/);
      const parts = portal.stage.getByRole('list', { name: 'Parts of the cell' });

      // Reproduce the real overlap: the learner moves ahead to the quiz
      // while the guide is waiting to catch up. Pause only the scheduling
      // clock so the 380ms catch-up cannot finish between these real, trusted
      // pointer actions. Never send synthetic or forced control clicks.
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 400));
      type Aim = { x: number; y: number; width: number; height: number; scrollX: number; scrollY: number; hit: boolean };
      type Input = { type: string; trusted: boolean; hit: boolean };
      type ProofWindow = Window & { quizInputProof?: { rows: Input[]; dispose: () => void } };
      const stableAim = async (control: Locator): Promise<Aim> => {
        let previous: Aim | null = null, latest: Aim | null = null, steady = 0;
        // The guide's native compositor smooth scroll is independent of the
        // paused JavaScript clock. Sample real wall-time geometry rather than
        // assuming runFor(24) has settled the scroll. Keep the guide catch-up
        // clock paused throughout; this is not a retry of a learner action.
        await expect.poll(async () => {
          const aim = await control.evaluate(el => {
            const box = el.getBoundingClientRect();
            const x = box.left + box.width / 2, y = box.top + box.height / 2;
            const hit = document.elementFromPoint(x, y);
            return { x, y, width: box.width, height: box.height, scrollX, scrollY, hit: !!hit && el.contains(hit) };
          });
          const before = previous;
          const stable = !!before && before.hit && aim.hit &&
            (['x', 'y', 'width', 'height', 'scrollX', 'scrollY'] as const)
              .every(key => Math.abs(aim[key] - before[key]) <= 0.01);
          steady = stable ? steady + 1 : 0;
          previous = aim;
          if (steady >= 3) latest = aim;
          return steady;
        }, { timeout: 1_500, intervals: [20, 24, 32, 32] }).toBeGreaterThanOrEqual(3);
        if (!latest) throw Error('No settled, actual learner-control hit target');
        return latest;
      };
      const clickWhileWaiting = async (control: Locator) => {
        await control.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.clock.runFor(24);
        const before = await stableAim(control);
        await page.mouse.move(before.x, before.y);
        // Real pointer motion can change hover/scroll geometry too.
        const aim = await stableAim(control);
        expect(aim.hit, 'The actual learner control must be hit-testable').toBe(true);
        await control.evaluate(el => {
          const rows: Input[] = [];
          const record = (event: Event) => rows.push({
            type: event.type, trusted: event.isTrusted,
            hit: event.target instanceof Node && el.contains(event.target),
          });
          const types = ['pointerdown', 'pointerup', 'click'];
          for (const type of types) document.addEventListener(type, record, { capture: true, once: true });
          (window as ProofWindow).quizInputProof = {
            rows, dispose: () => {
              for (const type of types) document.removeEventListener(type, record, true);
            },
          };
        });
        let receipt: Input[] = [];
        try {
          await page.mouse.click(aim.x, aim.y);
        } finally {
          receipt = await page.evaluate(() => {
            const w = window as ProofWindow;
            const proof = w.quizInputProof;
            proof?.dispose();
            delete w.quizInputProof;
            return proof?.rows ?? [];
          });
        }
        expect(receipt, 'The trusted input must actually reach the intended learner control').toEqual(
          ['pointerdown', 'pointerup', 'click'].map(type => ({ type, trusted: true, hit: true })),
        );
        await page.clock.runFor(24);
      };
      try {
        await clickWhileWaiting(portal.button('Start the quiz'));
        await expect(portal.stage).toContainText('Question 1 of 5');
        await clickWhileWaiting(parts.getByRole('button', { name: 'Vacuole' }));
        await expect(portal.stage.getByRole('link', { name: 'Open Studytomy Portal' })).toHaveCount(0);
        await clickWhileWaiting(parts.getByRole('button', { name: 'Chloroplast', exact: true }));
        await clickWhileWaiting(portal.button('Next question'));
        await expect(portal.stage).toContainText('Question 2 of 5');
        await clickWhileWaiting(parts.getByRole('button', { name: 'Mitochondrion', exact: true }));
        await expect(portal.stage).toContainText('The mitochondrion.');
        await page.clock.runFor(600);
      } finally {
        await page.clock.resume();
      }
      await expect(guide).toHaveAccessibleName('Guide finished');
      const completed = await guide.elementHandle();
      const next = portal.button('Next question');
      // The completed remote must remain usable after actual viewport/layout
      // changes, but its buttons must never sit on the learner's next action.
      await page.setViewportSize({ width, height });
      await next.scrollIntoViewIfNeeded();
      const sameCompletedGuide = async () => {
        await expect(guide).toHaveAccessibleName('Guide finished');
        await expect(guide).toBeInViewport({ ratio: 1 });
        expect(await guide.evaluate((el, original) => el === original, completed)).toBe(true);
        await expect(guide.getByRole('button', { name: 'Next: Mass and velocity' })).toBeVisible();
        await expect(guide.getByRole('button', { name: 'Show me again' })).toBeVisible();
        await expect(guide.getByRole('button', { name: 'Close the guide' })).toBeVisible();
        await expect.poll(() => guide.evaluate(el => Array.from(el.querySelectorAll('button')).every(button => {
          const box = button.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return !!hit && button.contains(hit);
        }))).toBe(true);
        await expect.poll(() => next.evaluate(el => {
          const box = el.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return !!hit && el.contains(hit);
        })).toBe(true);
      };
      await sameCompletedGuide();
      if (width >= 640) {
        // A phone-to-desktop reflow can briefly expose an entirely different
        // demo even though the learner returns to the same quiz. Exercise
        // that real ownership handoff, rather than rely on browser scroll
        // anchoring to keep the current demo in the viewport.
        const assistant = page.getByRole('region', { name: 'Meet your personal study assistant.' });
        await page.clock.runFor(1500); // Let the already-completed guide's original explicit ask hold expire.
        await assistant.getByRole('button', { name: /^Two forces balance/ }).evaluate(el =>
          el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(assistant.getByRole('group', { name: /^Guide, step/ })).toBeVisible();
        await expect(guide).toHaveCount(1);
        expect(await completed!.evaluate(el => {
          const layer = el.closest('[data-guide-layer]');
          const button = el.querySelector('button');
          button?.focus({ preventScroll: true });
          return {
            connected: el.isConnected, inert: !!layer?.hasAttribute('inert'),
            display: layer ? getComputedStyle(layer).display : null,
            width: el.getBoundingClientRect().width, focused: el.contains(document.activeElement),
          };
        })).toEqual({ connected: true, inert: true, display: 'none', width: 0, focused: false });
        await page.screenshot({ path: testInfo.outputPath('plant-guide-other-owner.png') });
        // Return to the exact same learner control, then exercise both
        // viewport directions again while keeping its completed guide.
        await next.scrollIntoViewIfNeeded();
        await sameCompletedGuide();
        for (const [w, h] of [[390, 844], [1440, 900]]) {
          await page.setViewportSize({ width: w, height: h });
          await next.scrollIntoViewIfNeeded();
          await sameCompletedGuide();
        }
      }
      if (width >= 640) {
        // Every completed action remains keyboard-focusable. Exercise real
        // Tab order where the browser's defaults include buttons; WebKit's
        // native default may skip buttons, but explicit focus still works.
        for (const [i, name] of ['Show me again', 'Next: Mass and velocity', 'Close the guide'].entries()) {
          const action = guide.getByRole('button', { name });
          expect(await action.evaluate(el => (el as HTMLButtonElement).tabIndex)).toBe(0);
          if (i === 0 || browserName === 'webkit') await action.focus();
          else await page.keyboard.press('Tab');
          await expect(action).toBeFocused();
        }
      }
      await page.screenshot({ path: testInfo.outputPath(`plant-finished-guide-${width}.png`) });
      for (const name of ['Large central vacuole', 'Nucleus', 'Cell membrane']) {
        await portal.button('Next question').click();
        // A real learner action dismisses the finished remote, as before.
        await expect(portal.stage.getByRole('group', { name: 'Guide finished' })).toHaveCount(0);
        await parts.getByRole('button', { name, exact: true }).click();
      }
      await portal.button('Finish the quiz').click();
      await expect(portal.button('Start the quiz')).toBeVisible();
    });
  }

  test('plant cell: completed guide actions work by keyboard with reduced motion', async ({ page, portal }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await portal.open();
    await portal.go('Playground', 'Plant cell');
    // Reduced motion already selects the accessible diagram (or the
    // browser's no-WebGL fallback), even if a WebGL probe succeeds.
    await expect(portal.stage).toContainText(/Showing the diagram because your device asks for less motion|This browser can’t draw in 3D, so here is the diagram/);
    const guide = page.getByRole('group', { name: /^Guide/ });
    const finishByMovingAhead = async () => {
      await expect(guide).toHaveAccessibleName(/^Guide, step 1 of/);
      await portal.button('Start the quiz').click();
      await expect(guide).toHaveAccessibleName('Guide finished');
    };
    const activate = async (name: string) => {
      const button = guide.getByRole('button', { name, exact: true });
      await button.focus();
      await expect(button).toBeFocused();
      await page.keyboard.press('Enter');
    };

    await portal.button('Show me').click();
    await finishByMovingAhead();
    const first = await guide.elementHandle();
    await activate('Show me again');
    await finishByMovingAhead();
    expect(await first!.evaluate(el => el.isConnected)).toBe(false);
    const second = await guide.elementHandle();
    await activate('Close the guide');
    await expect(guide).toHaveCount(0);
    expect(await second!.evaluate(el => el.isConnected)).toBe(false);
    await expect(portal.button('Show me')).toBeFocused();
    const assistant = page.getByRole('region', { name: 'Meet your personal study assistant.' });
    await assistant.getByRole('button', { name: /^Two forces balance/ }).evaluate(el =>
      el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await portal.button('Show me').scrollIntoViewIfNeeded();
    await expect(guide).toHaveCount(0);
    await portal.button('Show me').click();
    await finishByMovingAhead();
    await activate('Next: Mass and velocity');
    await expect(portal.stage.getByRole('heading', { name: 'Mass and velocity', exact: true })).toBeVisible();
    await expect(guide).toHaveAccessibleName(/^Guide, step 1 of/);
  });

  test('plant cell: only the most recently completed hint remains parked', async ({ page, portal }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install();
    await portal.open();
    await portal.go('Playground', 'Plant cell');
    await portal.button('Show me').click();
    const guide = page.getByRole('group', { name: /^Guide/ });
    await expect(guide).toHaveAccessibleName(/^Guide, step 1 of/);
    await portal.button('Start the quiz').click();
    await expect(guide).toHaveAccessibleName('Guide finished');
    const first = await guide.elementHandle();
    await page.clock.runFor(1500);
    const sentence = page.getByRole('group', { name: 'Move the comma' });
    await sentence.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const comma = sentence.getByRole('button', { name: /^Comma, not in the sentence/ });
    await comma.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const hint = sentence.getByRole('group', { name: /^Guide/ });
    await expect(hint).toHaveAccessibleName('Guide, step 1 of 2');
    // Use the real punctuation control, not Show me (which explicitly
    // replaces the previous guide). A different hint can complete itself.
    await sentence.locator('[data-guide="comma-gap"]').click();
    await expect(sentence.getByRole('status', { name: 'Comma feedback' })).toContainText('Correct!');
    await expect(hint).toHaveAccessibleName('Guide, step 2 of 2');
    await sentence.getByRole('button', { name: 'Next sentence' }).click();
    await expect(hint).toHaveAccessibleName('Guide finished');
    expect(await first!.evaluate(el => el.isConnected)).toBe(false);
    const second = await hint.elementHandle();
    await portal.button('Leave the quiz').scrollIntoViewIfNeeded();
    await expect(portal.stage.getByRole('group', { name: 'Guide finished' })).toHaveCount(0);
    expect(await second!.evaluate(el => el.isConnected)).toBe(true);
    await portal.button('Show me').click();
    await expect(portal.stage.getByRole('group', { name: /^Guide/ })).toHaveAccessibleName(/^Guide, step 1 of/);
    expect(await second!.evaluate(el => el.isConnected)).toBe(false);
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
