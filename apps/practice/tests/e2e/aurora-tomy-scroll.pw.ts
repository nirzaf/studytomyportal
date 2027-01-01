import { expect, test } from '@playwright/test';
import { join } from 'node:path';

test.use({ hasTouch: true });

for (const [gameId, gameName, evidenceName] of [
  ['aurora-switchworks', 'Aurora', 'aurora-tomy'],
  ['slipstream-station', 'Slipstream', 'slipstream-tomy'],
] as const) {
  // Use the real, continuously mounted guide, not an isolated mascot mock.
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`${gameName} Tomy scroll continuity · ${width}px`, async ({
      page,
    }, info) => {
      const height = width <= 390 ? 720 : 820;
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/games/' + gameId);
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      const view = page.getByRole('region', { name: 'Lesson viewer' });
      await view.getByRole('button', { name: 'Play', exact: true }).tap();
      await view
        .getByRole('button', { name: 'Start the game', exact: true })
        .tap();
      const avatar = page.locator('.tg-avatar');
      const dock = page.locator('.tg-dock');
      const figure = avatar.locator('.tg-figure');
      await expect(avatar).toBeVisible();
      // The analytical visible-step bound below uses this same 640ms interval.
      // A 320ms stylesheet could appear fine on a fast machine but jump on tablets.
      const compactDurations = await avatar.evaluate((node) => {
        const css = getComputedStyle(node);
        const names = css.transitionProperty.split(',').map((s) => s.trim());
        const times = css.transitionDuration.split(',').map((s) => s.trim());
        return ['scale', 'translate'].map(
          (property) => times[names.indexOf(property) % times.length],
        );
      });
      expect(compactDurations).toEqual(['0.64s', '0.64s']);
      // Closing a greeting must not remove the guide. Mute through the actual UI.
      await avatar.click();
      const mute = dock.getByRole('button', { name: 'Mute Tomy', exact: true });
      if (await mute.isVisible()) await mute.click();
      await page.keyboard.press('Escape');
      await expect(dock.locator('.tg-bubble')).toBeHidden();
      await expect(dock).not.toHaveAttribute('data-travel', /.+/);
      await avatar.evaluate((node) => {
        const figure = node.querySelector('.tg-figure')!;
        const dock = node.closest('.tg-dock')!;
        const origin = { node, figure, dock };
        const errors: string[] = [];
        let stop = false;
        let frames = 0;
        let maxJump = 0;
        const jumps: string[] = [];
        const compactViolations: string[] = [];
        let previous: {
          x: number;
          y: number;
          w: number;
          h: number;
          at: number;
          compactTransition: boolean;
        } | null = null;
        let previousTravel = false;
        const sample = () => {
          if (stop) return;
          const a = node.getBoundingClientRect();
          const w = window.visualViewport?.width ?? innerWidth;
          const h = window.visualViewport?.height ?? innerHeight;
          const x = (a.left + a.right) / 2;
          const y = (a.top + a.bottom) / 2;
          const style = getComputedStyle(node);
          const tops = document.elementsFromPoint(x, y);
          const shownLayer = [...figure.querySelectorAll('canvas,svg')].some(
            (layer) => {
              const css = getComputedStyle(layer);
              return (
                css.display !== 'none' &&
                css.visibility === 'visible' &&
                Number(css.opacity) > 0.1
              );
            },
          );
          const travel = !!dock.getAttribute('data-travel');
          const compactTransition = node
            .getAnimations()
            .some(
              (animation) =>
                animation instanceof CSSTransition &&
                ['scale', 'translate'].includes(animation.transitionProperty) &&
                animation.playState === 'running',
            );
          const at = performance.now();
          const sameViewport = previous && previous.w === w && previous.h === h;
          if (sameViewport && !travel && !previousTravel) {
            const jump = Math.hypot(x - previous!.x, y - previous!.y);
            if (compactTransition || previous!.compactTransition) {
              // A real compact interpolation covers at most .34 * layout width
              // plus the 9px edge nudge in 640ms. Test its rate against elapsed
              // time; a compositor frame gap isn't an unanimated teleport.
              // Keep the existing <8px gate for all unanimated samples.
              const rate = ((node as HTMLElement).offsetWidth * 0.34 + 9) / 640;
              const limit = Math.max(8, rate * (at - previous!.at) + 2);
              if (jump > limit)
                compactViolations.push(
                  JSON.stringify({
                    phase: document.documentElement.dataset.scrollPhase,
                    jump,
                    limit,
                    elapsed: at - previous!.at,
                    previous,
                    x,
                    y,
                  }),
                );
            } else {
              maxJump = Math.max(maxJump, jump);
              if (jump >= 8)
                jumps.push(
                  JSON.stringify({
                    phase: document.documentElement.dataset.scrollPhase,
                    previous,
                    x,
                    y,
                    scrollY,
                    compact: dock.getAttribute('data-compact'),
                    transform: getComputedStyle(dock).transform,
                    dockStyle: (dock as HTMLElement).style.cssText,
                  }),
                );
            }
          }
          if (
            document.querySelectorAll('.tg-avatar').length !== 1 ||
            origin.node !== document.querySelector('.tg-avatar') ||
            origin.figure !== document.querySelector('.tg-figure') ||
            origin.dock !== document.querySelector('.tg-dock')
          )
            errors.push('remounted');
          if (
            a.width < 12 ||
            a.height < 12 ||
            style.visibility !== 'visible' ||
            Number(style.opacity) < 0.9 ||
            Number(getComputedStyle(dock).opacity) < 0.9 ||
            !shownLayer
          )
            errors.push('invisible');
          if (x < 0 || x >= w || y < 0 || y >= h)
            errors.push('out of visual viewport');
          if (!tops[0] || !(node.contains(tops[0]) || tops[0] === node))
            errors.push('occluded');
          previous = { x, y, w, h, at, compactTransition };
          previousTravel = travel;
          frames++;
          requestAnimationFrame(sample);
        };
        Object.assign(window, {
          __auroraTomyEvidence: () => {
            stop = true;
            return {
              errors: [...new Set(errors)],
              frames,
              maxJump,
              jumps,
              compactViolations,
            };
          },
        });
        requestAnimationFrame(sample);
      });
      const capture = async (label: string) => {
        // A visible guide can still occlude the lesson title: measure the actual
        // text line boxes, not just whether the guide wins hit testing.
        expect(
          await avatar.evaluate((node) => {
            const text = document.querySelectorAll(
              '.ls-library-intro h1, .ls-library-objectives h2, .ls-library-objectives li, .ls-meta-badges span, .ls-progress progress',
            );
            if (!text.length)
              throw new Error('Missing game title and objectives');
            const a = node.getBoundingClientRect();
            return [...text].some((line) => {
              const range = document.createRange();
              range.selectNodeContents(line);
              const bounds =
                line instanceof HTMLProgressElement
                  ? [line.getBoundingClientRect()]
                  : [...range.getClientRects()];
              return bounds.some(
                (r) =>
                  r.bottom > 0 &&
                  r.top < innerHeight &&
                  Math.min(a.right, r.right) - Math.max(a.left, r.left) > 1 &&
                  Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 1,
              );
            });
          }),
        ).toBe(false);
        const target = process.env.GAME_REVIEW_DIR
          ? join(
              process.env.GAME_REVIEW_DIR,
              evidenceName,
              `${width}-${label}.png`,
            )
          : info.outputPath(`${width}-${label}.png`);
        await page.screenshot({ path: target });
      };
      const settle = async () => {
        await page.waitForTimeout(220);
        await expect(dock).not.toHaveAttribute('data-travel', /.+/);
        await expect
          .poll(() =>
            avatar.evaluate(
              (el) =>
                el
                  .getAnimations()
                  .filter((animation) => animation instanceof CSSTransition)
                  .length,
            ),
          )
          .toBe(0);
        await expect(avatar).toBeVisible();
        await expect(figure).toBeVisible();
      };
      const scrollTo = async (top: number) => {
        await page.evaluate(
          (y) => window.scrollTo({ top: y, behavior: 'instant' }),
          top,
        );
        await settle();
      };
      const phase = (value: string) =>
        page.evaluate((p) => {
          document.documentElement.dataset.scrollPhase = p;
        }, value);
      await phase('top');
      await scrollTo(0);
      await capture('top');
      // Every real animation frame samples mount continuity, actual hit testing,
      // and bounded travel. Continuous scroll must not trigger teleporting.
      await phase('rapid');
      const extremes = await page.evaluate(async () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        let min = Infinity,
          high = -Infinity;
        for (let i = 0; i <= 40; i++) {
          window.scrollTo({
            top: Math.round((max * (1 - Math.cos((i * Math.PI) / 10))) / 2),
            behavior: 'instant',
          });
          await new Promise(requestAnimationFrame);
          min = Math.min(min, scrollY);
          high = Math.max(high, scrollY);
        }
        return { min, high, max };
      });
      expect(extremes.high - extremes.min).toBeGreaterThan(150);
      await settle();
      // Exercise input-generated touch scrolling and a fling instead of only JS.
      await phase('input');
      if (width <= 768) {
        const cdp = await page.context().newCDPSession(page);
        await scrollTo(100);
        const initial = await page.evaluate(() => scrollY);
        // Start on the page gutter (not on a circuit drag surface or the guide).
        const x = 6;
        const from = Math.round(height * 0.8);
        const distance = Math.min(500, height * 0.6);
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x, y: from, id: 1 }],
        });
        for (let i = 1; i <= 15; i++) {
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [
              { x, y: Math.round(from - (distance * i) / 15), id: 1 },
            ],
          });
          await page.waitForTimeout(12);
        }
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        });
        await settle();
        expect(await page.evaluate(() => scrollY)).toBeGreaterThan(
          initial + 50,
        );
      } else {
        await scrollTo(100);
        await page.mouse.move(width / 2, height / 2);
        await page.mouse.wheel(0, 480);
        await settle();
        expect(await page.evaluate(() => scrollY)).toBeGreaterThan(150);
      }
      await phase('middle');
      await scrollTo(Math.round(extremes.max / 2));
      await capture('middle');
      // Browser viewport-height shrink and expansion stand in for the mobile
      // dynamic toolbar. This is an emulation, not a physical iOS Safari claim.
      await phase('resize');
      for (const h of [height - 96, height + 92, height]) {
        await page.setViewportSize({ width, height: h });
        await settle();
      }
      await phase('bottom');
      await scrollTo(extremes.max);
      await capture('bottom');
      const result = await page.evaluate(() =>
        (
          window as unknown as {
            __auroraTomyEvidence: () => {
              errors: string[];
              frames: number;
              maxJump: number;
              jumps: string[];
              compactViolations: string[];
            };
          }
        ).__auroraTomyEvidence(),
      );
      expect(result.frames).toBeGreaterThan(40);
      expect(result.errors).toEqual([]);
      expect(result.maxJump, result.jumps.join('\n')).toBeLessThan(8);
      expect(result.compactViolations).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`${gameName} Tomy reduced-motion scroll does not disappear`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 720 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/games/' + gameId);
    await expect(page.locator('[data-learning-ready]')).toBeVisible();
    const view = page.getByRole('region', { name: 'Lesson viewer' });
    await view.getByRole('button', { name: 'Play', exact: true }).tap();
    await view
      .getByRole('button', { name: 'Start the game', exact: true })
      .tap();
    const avatar = page.locator('.tg-avatar');
    const dock = page.locator('.tg-dock');
    await expect(avatar).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dock).not.toHaveAttribute('data-travel', /.+/);
    const visibility = await avatar.evaluate(async (initial) => {
      const root = initial.closest('.tg-dock')!;
      let hidden = 0;
      let remounts = 0;
      let frames = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      for (const scroll of [0, max / 2, max, 0]) {
        window.scrollTo({ top: scroll, behavior: 'instant' });
        const until = performance.now() + 750;
        while (performance.now() < until) {
          await new Promise(requestAnimationFrame);
          if (document.querySelector('.tg-avatar') !== initial) remounts++;
          if (
            Number(getComputedStyle(root).opacity) < 0.1 ||
            !initial.querySelector('.tg-svg') ||
            getComputedStyle(initial).visibility !== 'visible'
          )
            hidden++;
          frames++;
        }
      }
      return { frames, hidden, remounts };
    });
    expect(visibility.frames).toBeGreaterThan(20);
    expect(visibility.hidden).toBe(0);
    expect(visibility.remounts).toBe(0);
  });
}
