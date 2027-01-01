// Run only against a disposable local Practice database and the Hostinger build.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { expect } from '@playwright/test';
const url = 'http://127.0.0.1:3000';
const python = process.env.TEST_PYTHON;
if (
  !python ||
  process.env.PRACTICE_DB_HOST !== '127.0.0.1' ||
  !process.env.PGPORT
)
  throw Error(
    'Set TEST_PYTHON, PRACTICE_DB_HOST=127.0.0.1 and a disposable PGPORT',
  );
const fixture = `
import app,sys,json
from unittest.mock import patch
r=json.load(sys.stdin)
headers={'Origin':app.ORIGIN,**{k:v for k,v in r['headers'].items() if k.startswith('x-practice')}}
with patch('app.lms_user',return_value=r['identity']):
 response=app.app.test_client().open('/api/practice/records?v=2',base_url='https://'+app.LMS,headers=headers,method=r['method'],data=r['data'],content_type='application/json')
 print(json.dumps(dict(status=response.status_code,body=response.get_data(as_text=True))))
`;
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL,
});
const identity = randomUUID();
const errors = [];
mkdirSync('docs/evidence', { recursive: true });
async function device(user, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(12000);
  await page.route('**/*', async (route) => {
    const r = route.request();
    if (r.url().startsWith(url + '/')) return route.continue();
    if (r.url() !== 'https://lms.studytomy.com/api/practice/records?v=2')
      return route.abort();
    const result = JSON.parse(
      execFileSync(python, ['-c', fixture], {
        cwd: 'records',
        input: JSON.stringify({
          headers: r.headers(),
          identity: user,
          method: r.method(),
          data: r.postData(),
        }),
      }).toString(),
    );
    if (result.status >= 400) errors.push([r.method(), result.status]);
    await route.fulfill({
      ...result,
      headers: {
        'access-control-allow-origin': url,
        'access-control-allow-credentials': 'true',
        'content-type': 'application/json',
      },
    });
  });
  return page;
}
try {
  const page = await device(identity, 1440, 960);
  const shot = (p, name) =>
    p.screenshot({ path: 'docs/evidence/' + name + '.png' });
  await page.goto(url);
  const box = page.getByRole('combobox', { name: /Search topics/ });
  await expect(box).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);
  await shot(page, 'home');
  await box.fill('electricity');
  await expect(page.getByText(/activities found/)).toBeVisible();
  await box.press('Escape');
  await shot(page, 'search');
  await page.goto(url + '/progress');
  await page.getByText('Enable online saving').click();
  await expect(page.getByText('Pause saving')).toBeVisible();
  await page.goto(url + '/practice/L25?round=quick', {
    waitUntil: 'networkidle',
  });
  await page.getByRole('textbox', { name: 'Your answer' }).fill('23%');
  const saved = page.waitForResponse(
    (r) =>
      r.request().method() === 'PUT' &&
      r.request().postData().includes('"kind":"attempt"'),
  );
  await page.getByTestId('practice-submit').click();
  const response = await saved;
  expect(response.status()).toBe(200);
  expect(response.request().postData()).not.toContain('23%');
  await page.goto(url + '/progress', { waitUntil: 'networkidle' });
  await page.getByText('Maths backup for this tab').click();
  const download = page.waitForEvent('download');
  await page.getByText('Export JSON').click();
  const backup = await download;
  await page.locator('input[type=file]').setInputFiles(await backup.path());
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByText('Import JSON').click();
  await expect(page.getByText(/Imported into this tab/)).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.goto(url + '/daily', { waitUntil: 'networkidle' });
  for (let i = 0; i < 5; i++) {
    await page.locator('.play-panel button[aria-pressed]').first().click();
    if (i === 0) await shot(page, 'feedback');
    await page
      .getByRole('button', { name: i === 4 ? 'See results' : 'Next question' })
      .click();
  }
  await page.getByText('Save this result').click();
  await expect(page.getByText(/Result saved/)).toBeVisible();
  const phone = await device(identity, 390, 844);
  await phone.goto(url, { waitUntil: 'networkidle' });
  await shot(phone, 'mobile-home');
  await phone.goto(url + '/daily', { waitUntil: 'networkidle' });
  await shot(phone, 'mobile-daily');
  await phone.goto(url + '/progress');
  await expect(phone.getByText(/[1-9]\d* verified XP/)).toBeVisible();
  await expect(
    phone.getByRole('heading', { name: '1 question' }),
  ).toBeVisible();
  await shot(phone, 'mobile-progress');
  const other = await device(randomUUID(), 390, 844);
  await other.goto(url + '/progress');
  await expect(other.getByText(/^★ 0 verified XP/)).toBeVisible();
  await phone.getByText('Delete all online Practice records').click();
  await phone.getByText('Confirm deletion across all devices').click();
  await expect(phone.getByText(/^★ 0 verified XP/)).toBeVisible();
  expect(errors).toEqual([]);
  console.log('Local save, second device, other account and deletion passed');
} finally {
  console.log(errors);
  await browser.close();
}
