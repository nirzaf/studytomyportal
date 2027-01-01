import { expect, test } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});

test('both sides of Tomy’s slim limbs stay legible on dark and pale surfaces', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Use a stationary real pose. Flat mode is deterministic even without a GPU.
  await page.goto('/progress', { waitUntil: 'domcontentloaded' });
  const companion = page.locator('.tg-figure');
  await expect(companion.locator('.tg-svg')).toBeVisible();
  // Copy the real mounted SVG, its dimensions and its computed edge treatment
  // to a fixed, integer-aligned plate. Navigation, idle poses and viewport-edge
  // avoidance cannot move it between the three precisely aligned screenshots.
  await companion.evaluate((mounted) => {
    const plate = document.createElement('div');
    plate.setAttribute('data-testid', 'tomy-edge-plate');
    plate.style.cssText =
      'position:fixed;left:16px;top:40px;width:94px;height:94px;z-index:2147483647;pointer-events:none;isolation:isolate';
    const figure = document.createElement('div');
    figure.style.cssText = 'position:absolute;inset:0';
    figure.style.filter = getComputedStyle(mounted).filter;
    figure.dataset.edgeFilter = figure.style.filter;
    const svg = mounted.querySelector('.tg-svg')!.cloneNode(true) as SVGElement;
    svg.dataset.mood = 'idle';
    for (const node of [svg, ...svg.querySelectorAll<SVGElement>('*')]) {
      node.style.setProperty('animation', 'none', 'important');
      node.style.setProperty('transition', 'none', 'important');
    }
    figure.appendChild(svg);
    plate.appendChild(figure);
    document.body.appendChild(plate);
  });
  const plate = page.getByTestId('tomy-edge-plate');
  const figure = plate.locator(':scope > div');
  const snapshot = async (colour: string, raw = false) => {
    await plate.evaluate((el, c) => {
      el.style.backgroundColor = c;
    }, colour);
    await figure.evaluate((el, unfiltered) => {
      el.style.filter = unfiltered ? 'none' : el.dataset.edgeFilter!;
    }, raw);
    return (
      await figure.screenshot({
        scale: 'device',
        path: testInfo.outputPath(
          `tomy-contrast-${colour.slice(1)}${raw ? '-reference' : ''}.png`,
        ),
      })
    ).toString('base64');
  };
  const frames = [
    await snapshot('#ffffff', true),
    await snapshot('#09273a'),
    await snapshot('#f5f8fa'),
  ];
  const result = await page.evaluate(async (shots) => {
    const rasters = await Promise.all(
      shots.map(async (data) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + data;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, img.width, img.height);
      }),
    );
    const [raw, dark, light] = rasters;
    const w = raw.width,
      h = raw.height;
    const luminance = (shot: ImageData, x: number, y: number) => {
      const i = (y * w + x) * 4;
      const linear = (byte: number) => {
        const v = byte / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return (
        0.2126 * linear(shot.data[i]) +
        0.7152 * linear(shot.data[i + 1]) +
        0.0722 * linear(shot.data[i + 2])
      );
    };
    const ratio = (a: number, b: number) =>
      (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    let samples = 0,
      strongRims = 0,
      strongInks = 0;
    // Ignore crown, face and colourful soles: this regression is specifically
    // about the navy body and arms. Inspect left AND right edges of each row.
    for (let y = Math.ceil(0.68 * h); y < 0.85 * h; y++) {
      const xs = Array.from({ length: w }, (_, x) => x).filter(
        (x) => x > 0.2 * w && x < 0.8 * w && luminance(raw, x, y) < 0.1,
      );
      if (xs.length < 3) continue;
      for (const [edge, dir] of [
        [xs[0], -1],
        [xs[xs.length - 1], 1],
      ]) {
        const near = Array.from({ length: 7 }, (_, i) =>
          luminance(dark, edge + i * dir, y),
        );
        if (ratio(Math.max(...near), luminance(dark, 2, y)) >= 7) strongRims++;
        // Antialiasing blends the outermost dark fill pixel with the pale rim.
        // Test the same 3 CSS-pixel edge band for visible ink on a light surface.
        const ink = Array.from({ length: 7 }, (_, i) =>
          luminance(light, edge - i * dir, y),
        );
        if (ratio(Math.min(...ink), luminance(light, 2, y)) >= 4.5)
          strongInks++;
        samples++;
      }
    }
    return {
      samples,
      rimFraction: strongRims / samples,
      inkFraction: strongInks / samples,
    };
  }, frames);
  expect(result.samples).toBeGreaterThan(40);
  expect(result.rimFraction).toBeGreaterThan(0.9);
  expect(result.inkFraction).toBeGreaterThan(0.9);
});
