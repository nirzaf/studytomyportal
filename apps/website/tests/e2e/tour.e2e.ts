import { AxeBuilder } from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './portal';

const BANDS = {
  assistant: 'Meet your personal study assistant.',
  activities: 'Don’t just read it. Play with it.',
  labs: 'A science laboratory at your fingertips.',
  practice: 'Get it wrong. See why.',
  assignments: 'Hand it in. See what comes back.',
  paths: 'See the whole route before you start.',
  progress: 'Your visit so far.',
} as const;
type Band = keyof typeof BANDS;

/** Scrolls a band into view, which is what loads its demo. */
async function visit(page: Page, name: Band, demo?: string): Promise<Locator> {
  const band = page.getByRole('region', { name: BANDS[name] });
  const place = demo ? band.getByRole('group', { name: demo, exact: true }) : band;
  await place.scrollIntoViewIfNeeded();
  if (demo) await expect(place.locator(':scope > *')).not.toHaveCount(0);
  return place;
}

const scrollThrough = (page: Page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  });

/** Where the middle of something is on the screen. */
async function middle(place: Locator) {
  const box = (await place.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 6 });
  await page.mouse.move(to.x, to.y, { steps: 6 });
}

test('assistant: every answer is tied to a line, and what the lesson leaves out is said plainly', async ({ portal, page }) => {
  await portal.open();
  const lesson = await visit(page, 'assistant', 'Lesson with a study assistant');
  const line = lesson.getByRole('button', { name: /upward push is called upthrust/ });
  await expect(line).toHaveAttribute('aria-expanded', 'false');
  await lesson.getByRole('button', { name: 'What is upthrust?' }).click();
  await expect(line).toHaveAttribute('aria-expanded', 'true');
  await expect(lesson).toContainText('Line 2');
  await lesson.getByRole('button', { name: 'Check me' }).click();
  await expect(lesson.getByRole('button', { name: 'In other words' })).toHaveAttribute('aria-pressed', 'false');

  const box = lesson.getByRole('textbox', { name: 'Ask about this lesson in your own words' });
  await box.fill('<img src=x onerror=alert(1)> who won the cricket?');
  await box.press('Enter');
  await expect(lesson).toContainText('That isn’t in this lesson.');
  await expect(lesson).toContainText('<img src=x onerror=alert(1)>');
  await expect(lesson.locator('img')).toHaveCount(0);
  await expect(lesson.locator('[aria-expanded="true"]')).toHaveCount(0);
});

test('comma: dragging it, tapping a gap and the arrow keys all change the meaning', async ({ portal, page }) => {
  await portal.open();
  const demo = await visit(page, 'activities', 'Move the comma');
  const comma = demo.getByRole('button', { name: /^Comma/ });
  const status = demo.getByRole('status', { name: 'Comma feedback' });
  await expect(status).toHaveText('Amma is what’s for dinner.');

  await comma.hover();
  await drag(page, await middle(comma), await middle(demo.locator('.tour-gap').nth(1)));
  await page.mouse.up();
  await expect(status).toHaveText('Correct! You’re asking Amma to cook with you.');
  await expect(comma).toHaveAccessibleName(/after “cook”/);

  await demo.getByRole('button', { name: 'Start this sentence again' }).click();
  await expect(status).toHaveText('Amma is what’s for dinner.');
  await demo.locator('.tour-gap').first().click();
  await expect(status).toContainText('Incorrect.');
  await expect(status).toContainText('Try the other gap.');

  await demo.getByRole('button', { name: 'Next sentence' }).click();
  await comma.focus();
  await page.keyboard.press('ArrowRight');
  await expect(status).toHaveText('Correct! “Can we stop?” “No. Here’s more homework.”');
  await page.keyboard.press('Delete');
  await expect(status).toHaveText('It’s finished. There’s none left.');
});

test('balance: the scales tip, the working is written down, and x is 4', async ({ portal, page }) => {
  await portal.open();
  const demo = await visit(page, 'activities', 'Equation balance');
  const left = demo.getByRole('button', { name: 'Take off 1 from the left' });
  const right = demo.getByRole('button', { name: 'Take off 1 from the right' });
  await left.click();
  await expect(demo).toContainText('not level');
  await demo.getByRole('button', { name: 'Undo' }).click();
  await expect(demo).not.toContainText('not level');
  for (let i = 0; i < 3; i += 1) {
    await left.focus();
    await page.keyboard.press('Enter');
    await right.click();
  }
  await expect(demo.getByRole('status')).toContainText('Solved.');
  await expect(demo.getByRole('list', { name: 'Your working' }).getByRole('listitem')).toHaveCount(4);
  await expect(demo.getByRole('list', { name: 'Your working' }).getByRole('listitem').last()).toContainText('take 1 from both');
  await demo.getByRole('button', { name: 'Next equation' }).click();
  await expect(demo).toContainText('2 of 3');
});

/** How far down something in the tank is, in pixels. */
const height = (thing: Locator) => thing.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).f);
/** Waits for something to stop moving under the water, and says where. */
async function settled(thing: Locator) {
  let last = NaN;
  await expect
    .poll(async () => {
      const now = await height(thing);
      const still = now > 0 && Math.abs(now - last) < 0.2;
      last = now;
      return still;
    }, { intervals: [300], timeout: 15_000 })
    .toBe(true);
  return last;
}

test('tank: salt lifts the egg, and granite sinks however it is dropped', async ({ portal, page }) => {
  // Six existing per-stage 15s physics/settling deadlines, plus user input.
  // Retain every per-stage threshold; a 30s aggregate limit could expire
  // before the last keyboard drop had even begun.
  test.setTimeout(100_000);
  await portal.open();
  const demo = await visit(page, 'labs', 'Floating and sinking tank');
  const egg = demo.getByRole('button', { name: /^Egg/ });
  const granite = demo.getByRole('button', { name: /^Granite/ });
  await expect(egg).toHaveAccessibleDescription(/Sinks/);
  const floor = await settled(granite);
  const deep = await settled(egg);
  await expect(demo).toContainText(/ice 9[1-3]%, egg 100%/, { timeout: 15_000 });

  const salt = demo.getByRole('slider', { name: 'Salt in the water' });
  await salt.fill('11');
  await expect(egg).toHaveAccessibleDescription(/Sinks/);
  await expect(demo).toContainText('Water 1.078');
  await salt.fill('12');
  await expect(egg).toHaveAccessibleDescription(/Floats/);
  await expect(demo).toContainText('1.086 vs 1.08 g/cm³');
  await salt.fill('17');
  await expect(demo.getByText('The water is now denser than the egg')).toBeVisible();
  await expect(egg).toHaveAccessibleDescription(/Floats with \d+% under water/);
  await expect.poll(() => height(egg), { timeout: 15_000 }).toBeLessThan(deep - 150);

  const from = await middle(granite);
  await drag(page, from, { x: from.x, y: from.y - 260 });
  await expect.poll(() => height(granite)).toBeLessThan(floor - 200);
  await page.mouse.up();
  await expect.poll(() => height(granite), { timeout: 15_000 }).toBeGreaterThan(floor - 2);

  await granite.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => height(granite), { intervals: [30] }).toBeLessThan(floor - 40);
  await expect.poll(() => height(granite), { timeout: 15_000 }).toBeGreaterThan(floor - 2);
});

test('tank: less motion puts everything straight where it belongs', async ({ portal, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const demo = await visit(page, 'labs', 'Floating and sinking tank');
  await expect(demo).toContainText('teak 65%, ice 92%, egg 100%', { timeout: 1500 });
  const egg = demo.getByRole('button', { name: /^Egg/ });
  const before = await settled(egg);
  await demo.getByRole('slider', { name: 'Salt in the water' }).fill('17');
  await expect(egg).toHaveAccessibleDescription(/Floats/);
  const now = await height(egg);
  expect(now).toBeLessThan(before - 150);
  await page.waitForTimeout(200);
  expect(await height(egg)).toBe(now);
});

test('practice: a wrong answer is drawn and explained, and another try is offered', async ({ portal, page }) => {
  await portal.open();
  const demo = await visit(page, 'practice', 'Practice questions');
  await expect(demo.getByRole('group', { name: 'Sample practice questions by subject' }).getByRole('button')).toHaveText(['English', 'Mathematics', 'Science']);
  const answers = demo.getByRole('group', { name: 'Answers' }).getByRole('button');
  await expect(demo.getByRole('heading')).toHaveAccessibleName(/^What is 1 over 2 \+ 1 over 3 ?\?$/);
  await answers.filter({ hasText: /2\s*5/ }).click();
  await expect(demo.getByRole('status', { name: 'Answer feedback' })).toContainText('Incorrect. Two fifths is less than the half you started with.');
  await expect(demo.getByRole('img', { name: /^Drawing of the answer 2\/5/ })).toBeVisible();
  await answers.nth(1).click();
  await expect(demo.getByRole('status', { name: 'Answer feedback' })).toContainText('Correct. Cut both into sixths');
  await demo.getByRole('button', { name: 'Try a different question' }).click();
  await expect(demo.getByRole('heading')).toHaveAccessibleName(/^What is 1 over 4 \+ 1 over 2 ?\?$/);

  for (const [subject, answer] of [['English', 'has lived'], ['Science', 'It keeps the same speed']] as const) {
    await demo.getByRole('button', { name: subject, exact: true }).click();
    await demo.getByRole('button', { name: answer }).click();
    await expect(demo.getByRole('status', { name: 'Answer feedback' })).toContainText('Correct.');
  }
});

test('assignment: asks about blanks, marks two answers and lets learners mark their own drawing', async ({ portal, page }) => {
  await portal.open();
  const demo = await visit(page, 'assignments', 'Sample assignment');
  await demo.getByRole('button', { name: 'Hand it in' }).click();
  await expect(demo.getByRole('status')).toHaveText('Questions 1, 2 and 3 still need an answer.');

  await demo.getByRole('radio', { name: 'Salt in the water' }).check({ force: true });
  await demo.getByRole('textbox', { name: /mass of 54 g/ }).fill('0,9 g/cm³');
  const pad = demo.getByRole('img', { name: /A tank of water to draw in/ });
  await pad.scrollIntoViewIfNeeded();
  const centre = await middle(pad);
  await drag(page, centre, { x: centre.x + 60, y: centre.y + 40 });
  await page.mouse.up();
  await expect(demo.getByRole('button', { name: 'Undo' })).toBeEnabled();

  await demo.getByRole('button', { name: 'Hand it in' }).click();
  await expect(demo.getByRole('status')).toContainText('4 of 6 points. Now tick what you got right in question 3.');
  await expect(demo.getByRole('img', { name: /model answer on top/ })).toBeVisible();
  const own = demo.getByRole('group', { name: 'Mark this one yourself' }).getByRole('checkbox');
  await own.first().focus();
  await page.keyboard.press('Space');
  await expect(demo.getByRole('status')).toContainText('5 of 6 points.');
  await demo.getByText('I have one arrow up and one down, the same length.').click();
  await expect(own.last()).toBeChecked();
  await expect(demo.getByRole('status')).toContainText('6 of 6 points.');
  await expect(page.getByRole('link', { name: 'Finished: You handed in an assignment and got 6 of 6 points.' })).toBeAttached();
  await expect(demo.getByRole('radio', { name: 'Salt in the water' })).toBeDisabled();

  await demo.getByRole('button', { name: 'Start a clean page' }).click();
  await expect(demo.getByRole('textbox', { name: /mass of 54 g/ })).toHaveValue('');
  await demo.getByRole('button', { name: 'Answer in words instead' }).click();
  await demo.getByRole('textbox', { name: 'Your answer in words' }).fill('Nine tenths of it is under water.');
  await demo.getByRole('button', { name: 'Hand it in' }).click();
  await expect(demo.getByRole('status')).toHaveText('Questions 1 and 2 still need an answer.');
  await demo.getByRole('button', { name: 'Hand it in anyway' }).click();
  await expect(demo.getByRole('status')).toContainText('0 of 6 points.');
  await expect(demo.getByRole('checkbox', { name: 'I said about nine tenths of the block is under water.' })).not.toBeChecked();
  await demo.getByRole('button', { name: 'Start a clean page' }).click();
  await demo.getByRole('button', { name: 'Hand it in' }).click();
  await demo.getByRole('button', { name: 'Hand it in anyway' }).click();
  await expect(demo).toContainText('You left this one blank.');
});

test('path: courses open in order, the train follows, and the certificate names what was taken', async ({ portal, page }) => {
  test.setTimeout(60_000);
  await portal.open();
  const demo = await visit(page, 'paths', 'Sample learning path');
  const stops = demo.getByRole('list', { name: 'Courses on this path' }).getByRole('listitem');
  await expect(stops).toContainText(['Open now', 'Locked. Finish Forces first.', 'Locked. Choose one of the two.', 'Locked. Finish all three courses.']);
  await demo.getByRole('button', { name: 'Finish this course' }).click();
  await expect(demo.getByRole('status')).toContainText('On the way to Floating and sinking.');
  await expect(demo.getByRole('status')).toContainText('You’re at Floating and sinking.', { timeout: 20_000 });
  await demo.getByRole('button', { name: 'Finish this course' }).click();
  await demo.getByRole('button', { name: 'Electricity' }).click();
  await demo.getByRole('button', { name: 'Finish this course' }).click();
  await expect(stops).toContainText(['Finished', 'Finished', 'Electricity', 'Finished']);
  await expect(demo.getByRole('status')).toContainText('Forces, Floating and sinking, Electricity', { timeout: 25_000 });
  await demo.getByRole('button', { name: 'Start again' }).click();
  await expect(demo.getByRole('status')).toContainText('You’re at Forces.');
});

test('progress: lists what was really done, links to the rest, and forgets it all on reload', async ({ portal, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const progress = page.getByRole('region', { name: BANDS.progress });
  await expect(progress.getByRole('status')).toHaveText('0 of 7 finished');
  const practice = await visit(page, 'practice', 'Practice questions');
  await practice.getByRole('group', { name: 'Answers' }).getByRole('button').first().click();
  const path = await visit(page, 'paths', 'Sample learning path');
  await path.getByRole('button', { name: 'Finish this course' }).click();
  await expect(progress.getByRole('status')).toHaveText('1 of 7 finished');
  await expect(progress.getByRole('link', { name: 'Finished: You answered 1 practice question.' })).toBeAttached();
  await expect(progress.getByRole('link', { name: 'Started: You finished 1 of 3 courses on a learning path.' })).toBeAttached();
  expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]))).not.toMatch(/practice|path|tour/i);
  await progress.getByRole('link', { name: /Make an egg float/ }).click();
  await expect(page.getByRole('heading', { name: BANDS.labs })).toBeInViewport();
  await page.reload();
  await expect(progress.getByRole('status')).toHaveText('0 of 7 finished');
});

for (const [size, viewport] of [['a wide screen', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 780 }]] as const) {
  test(`the menu leads to every feature on ${size}`, async ({ portal, page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await portal.open();
    const menu = page.getByRole('navigation', { name: 'Main' });
    for (const [link, band] of [['Study assistant', 'assistant'], ['Learning paths', 'paths'], ['Virtual labs', 'labs'], ['Progress', 'progress'], ['Playground activities', 'activities'], ['Assignments', 'assignments'], ['Practice questions', 'practice']] as const) {
      if (viewport.width < 800) await page.getByRole('button', { name: 'Open menu' }).click();
      await menu.getByRole('button', { name: 'Features' }).click();
      await menu.getByRole('link', { name: link, exact: true }).click();
      await expect(page.getByRole('heading', { name: BANDS[band] }), link).toBeInViewport({ timeout: 8000 });
      await page.waitForTimeout(400);
      await expect(page.getByRole('heading', { name: BANDS[band] }), `${link}, once the demos nearby have loaded`).toBeInViewport();
    }
  });
}

test('demos load as the visitor reaches them, ask nothing of the Portal and send no typed words', async ({ portal, page }) => {
  await portal.open(true);
  await page.waitForTimeout(1500);
  const scripts = () => portal.requests.filter(({ pathname }) => pathname.endsWith('.js')).length;
  await expect(page.getByRole('group', { name: 'Sample learning path', exact: true }).locator(':scope > *')).toHaveCount(0);
  const early = scripts();
  const lesson = await visit(page, 'assistant', 'Lesson with a study assistant');
  await lesson.getByRole('textbox').fill('zebra upthrust?');
  await lesson.getByRole('button', { name: 'Ask', exact: true }).click();
  const work = await visit(page, 'assignments', 'Sample assignment');
  await work.getByRole('textbox', { name: /mass of 54 g/ }).fill('77.5');
  await work.getByRole('button', { name: 'Hand it in' }).click();
  await work.getByRole('button', { name: 'Hand it in anyway' }).click();
  expect(scripts()).toBeGreaterThan(early);

  const layer = await page.evaluate(() => ((window as { dataLayer?: unknown[] }).dataLayer ?? []).map((item) => ({ ...(item as Record<string, unknown>) })));
  const events = layer.filter(({ component }) => typeof component === 'string' && component.startsWith('tour-'));
  expect(events).toEqual([
    { event: 'demo_started', component: 'tour-assistant' },
    { event: 'demo_completed', component: 'tour-assistant' },
    { event: 'demo_started', component: 'tour-assignment' },
    { event: 'demo_completed', component: 'tour-assignment' },
  ]);
  expect(JSON.stringify(layer)).not.toMatch(/zebra|77\.5/);
  expect(portal.requests.map(String).filter((address) => /zebra|77\.5|lms\.studytomy/.test(address))).toEqual([]);
  expect(await lesson.getAttribute('data-clarity-mask')).toBe('true');
});

for (const width of [320, 375, 768, 1024, 1280, 1920]) {
  test(`every demo fits at ${width} px`, async ({ portal, page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 780 : 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await portal.open();
    await scrollThrough(page);
    const answers = await visit(page, 'practice', 'Practice questions');
    await answers.getByRole('group', { name: 'Answers' }).getByRole('button').first().click();
    const work = await visit(page, 'assignments', 'Sample assignment');
    await work.getByRole('button', { name: 'Hand it in' }).click();
    await work.getByRole('button', { name: 'Hand it in anyway' }).click();
    const over = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - innerWidth,
      empty: [...document.querySelectorAll('.demo-stage')].filter((stage) => !stage.childElementCount).map((stage) => stage.getAttribute('aria-label')),
      spilled: [...document.querySelectorAll('#assistant, #activities, #labs, #practice, #assignments, #paths, #progress')].flatMap((band) =>
        [...band.querySelectorAll('button, input, h2, h3, p, li, label')]
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return box.width > 1 && (box.right > innerWidth + 1 || box.left < -1);
          })
          .map((element) => element.outerHTML.slice(0, 90)),
      ),
    }));
    expect(over).toEqual({ page: 0, empty: [], spilled: [] });
  });
}

test('accessibility rules pass once the demos have been used', async ({ portal, page, browserName }) => {
  test.skip(browserName !== 'chromium', 'The rules read the same page in every browser');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  await (await visit(page, 'assistant', 'Lesson with a study assistant')).getByRole('button', { name: 'How do planes fly?' }).click();
  await (await visit(page, 'activities', 'Move the comma')).locator('.tour-gap').nth(1).click();
  await (await visit(page, 'activities', 'Equation balance')).getByRole('button', { name: 'Take off 1 from the left' }).click();
  await (await visit(page, 'labs', 'Floating and sinking tank')).getByRole('switch').check({ force: true });
  await (await visit(page, 'practice', 'Practice questions')).getByRole('group', { name: 'Answers' }).getByRole('button').first().click();
  const work = await visit(page, 'assignments', 'Sample assignment');
  await work.getByRole('radio').first().check({ force: true });
  await work.getByRole('button', { name: 'Answer in words instead' }).click();
  await work.getByRole('textbox', { name: 'Your answer in words' }).fill('Nine tenths of it is under water.');
  await work.getByRole('button', { name: 'Hand it in' }).click();
  await work.getByRole('button', { name: 'Hand it in anyway' }).click();
  await work.getByRole('checkbox', { name: /nine tenths of the block/ }).check();
  const path = await visit(page, 'paths', 'Sample learning path');
  for (const step of ['Finish this course', 'Finish this course', 'Light', 'Finish this course']) await path.getByRole('button', { name: step, exact: true }).click();
  await expect(path).toContainText('Sample certificate');
  await page.waitForTimeout(700);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([]);
});

test('subjects: each choice opens its own example and keeps course browsing available', async ({ portal, page }) => {
  await portal.open();
  const section = page.locator('#subjects');
  const buttons = section.getByRole('group', { name: 'Choose a subject' }).getByRole('button');
  const names = ['English', 'Mathematics', 'Science', 'Biology', 'Physics', 'Chemistry'];
  await expect(buttons).toHaveText(names);
  const examples = new Set<string>();
  for (const [index, name] of names.entries()) {
    await buttons.nth(index).click();
    await expect(buttons.nth(index)).toHaveAttribute('aria-pressed', 'true');
    await expect(section.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(section.getByRole('link', { name: 'Browse courses' })).toHaveAttribute('href', 'https://lms.studytomy.com/courses');
    examples.add(await section.locator('.explore-details p').innerText());
  }
  expect(examples.size).toBe(names.length);
});

test('mobile: curriculum, density and immediate feedback for both answers', async ({ portal, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await portal.open();
  const faq = page.locator('#faq');
  await faq.getByText('Which curricula do you support?').click();
  await expect(faq.getByText(/Sri Lankan National Curriculum, Pearson Edexcel and Cambridge International/)).toBeVisible();
  await faq.getByText('Which subjects can I study?').click();
  await expect(faq.getByText(/English, Mathematics, Science, Biology, Physics and Chemistry/)).toBeVisible();

  const lesson = await visit(page, 'assistant', 'Lesson with a study assistant');
  await lesson.getByRole('button', { name: /Salt makes water denser/ }).click();
  await lesson.getByRole('button', { name: 'Example', exact: true }).click();
  await expect(lesson.getByText(/The density of a fresh egg is about 1.08/)).toBeVisible();
  await lesson.getByRole('button', { name: 'Check me' }).click();
  await lesson.getByText('The sea is deeper').click();
  await expect(lesson.getByRole('status')).toContainText('Incorrect.');
  await lesson.getByText('Sea water is denser').click();
  await expect(lesson.getByRole('status')).toContainText('Correct.');

  const demo = await visit(page, 'activities', 'Move the comma');
  const status = demo.getByRole('status', { name: 'Comma feedback' });
  await demo.locator('.tour-gap').first().click();
  await expect(status).toContainText('Incorrect.');
  await demo.locator('.tour-gap').nth(1).click();
  await expect(status).toContainText('Correct!');
  await expect(status).toBeInViewport({ ratio: 1 });
});
