import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from './portal';

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`the home page and all three previews fit at ${width} px`, async ({ portal, page }) => {
    // Eight real preview navigations and nine complete fit checks; the
    // overall journey must not cut off its final check on a slow renderer.
    // Each action and the exact zero-overflow assertions stay unchanged.
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: width < 768 ? 780 : 1000 });
    await portal.open();
    await expect(page.getByRole('heading', { level: 1, name: 'Learning comes alive.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try the momentum lab' })).toBeVisible();
    await expect(page.getByText('Try the previews for free. You won’t need an account or a payment card.')).toBeVisible();
    const fits = async (what: string) => {
      const over = await page.evaluate(() => {
        const stage = document.querySelector('#try-studytomy')!;
        const edge = stage.getBoundingClientRect().right + 1;
        const spilled = [...stage.querySelectorAll('button, input, svg, h2, h3, h4, p')].filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && box.right > edge && !element.closest('.overflow-x-auto, [role="group"].overflow-hidden');
        });
        return { page: document.documentElement.scrollWidth - innerWidth, spilled: spilled.map((element) => element.outerHTML.slice(0, 90)) };
      });
      expect(over, what).toEqual({ page: 0, spilled: [] });
    };
    await fits('momentum');
    for (const path of [['Electric circuit'], ['Light and refraction'], ['AI Assistant'], ['Playground'], ['Area and perimeter'], ['Graph explorer'], ['Plant cell'], ['Mass and velocity']]) {
      await portal.go(...path);
      await fits(path[0]);
    }
  });
}

test('the whole home page passes the accessibility rules', async ({ portal, page, browserName }) => {
  test.skip(browserName !== 'chromium', 'The rules read the same page in every browser');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  });
  await page.waitForTimeout(900);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([]);
});

test('the rest of the home page is still there and still works', async ({ portal, page }) => {
  await portal.open();
  for (const name of ['Fractions at sea', 'From first look to next lesson', 'Study at your own pace', 'What would you like to study?', 'Who’s learning with us?', 'Studytomy Portal plans', 'Frequently asked questions', 'Ready for your next lesson?']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeAttached();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Practise' }).click();
  await page.getByRole('group', { name: 'Choose the fraction' }).getByRole('button', { name: '3/4' }).click();
  await expect(page.getByText('Exactly! The boat has crossed three of the four equal parts.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Contact us on WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+/);
  await expect(page.locator('body')).not.toContainText(/tutor|free trial/i);
  await page.getByRole('contentinfo').getByRole('link', { name: 'Contact us' }).click();
  await expect(page).toHaveURL(/\/contact/);
  const main = page.getByRole('main');
  const whatsapp = main.getByRole('link', { name: 'Message us on WhatsApp' });
  const email = main.getByRole('link', { name: 'info@studytomy.com' });
  await expect(whatsapp).toBeVisible();
  await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=/);
  await expect(email).toBeVisible();
  await expect(email).toHaveAttribute('href', 'mailto:info@studytomy.com');
  if (process.env.NEXT_PUBLIC_WEBSITE_FORMS === 'true') await expect(page.locator('form')).toBeVisible();
  else await expect(page.locator('form')).toHaveCount(0);
});

for (const [size, viewport] of [['a wide screen', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 780 }]] as const) {
  test(`Contact sits in the top menu, with no Resources menu, on ${size}`, async ({ portal, page }) => {
    await page.setViewportSize(viewport);
    await portal.open();
    const menu = page.getByRole('navigation', { name: 'Main' });
    if (viewport.width < 800) await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(menu.getByRole('button', { name: 'Resources' })).toHaveCount(0);
    await expect(menu.getByRole('link', { name: 'Home schooling' })).toHaveCount(0);
    await menu.getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(page).toHaveURL(/\/contact\/?$/);
    await expect(page.getByRole('main').getByRole('link', { name: 'info@studytomy.com' })).toBeVisible();
  });
}

test('the cookie banner still asks first, and nothing is tracked before an answer', async ({ portal, page }) => {
  await portal.open(null);
  await expect(page.getByRole('button', { name: 'Accept all' })).toBeVisible();
  expect(portal.requests.filter(({ hostname }) => /clarity|google/.test(hostname))).toEqual([]);
  await page.getByRole('button', { name: 'Reject all' }).click();
  await page.reload();
  await page.waitForTimeout(2500);
  await expect(page.getByRole('button', { name: 'Accept all' })).toHaveCount(0);
});

for (const [path, title] of [['/about/', 'About'], ['/contact/', 'Contact'], ['/terms/', 'Terms'], ['/consent-preferences/', 'Cookie preferences']] as const) {
  test(`${path} still opens, with its own title and description`, async ({ portal, page }) => {
    await page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
    await page.goto(path);
    if (path === '/terms/') {
      const links = page.locator('section nav a[href^="#"]');
      await expect(links).toHaveCount(19);
      const headings = page.locator('section[id] > h2').filter({ hasText: /^\d+\./ });
      await expect(headings).toHaveText(await links.allTextContents());
    }
    await expect(page.locator('main').first()).toBeVisible();
    await page.waitForTimeout(400);
    await expect(page).toHaveTitle(new RegExp(title, 'i'));
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    expect(portal.errors).toEqual([]);
  });
}
