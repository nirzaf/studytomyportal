import {
  expect,
  test,
  type Browser,
  type Locator,
  type Page,
} from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { generatedLessonSummaries } from '../../lib/curriculum/index.generated';

interface ObjectiveBrowserResult {
  status: 'passed' | 'failed' | 'not-run';
  completedAt: string | null;
  error?: string;
}

interface PracticeBrowserManifest {
  runId: string;
  startedAt: string;
  completedAt: string | null;
  objectives: Record<string, ObjectiveBrowserResult>;
}

const PRACTICE_BROWSER_RESULTS = resolve(
  process.cwd(),
  'test-results/practice-objective-results.json',
);

function normalizedSvgMarkup(element: Element): string {
  const clone = element.cloneNode(true) as Element;
  const comments = document.createTreeWalker(clone, NodeFilter.SHOW_COMMENT);
  const commentNodes: Comment[] = [];
  while (comments.nextNode())
    commentNodes.push(comments.currentNode as Comment);
  for (const comment of commentNodes) comment.remove();
  for (const node of [clone, ...clone.querySelectorAll('*')]) {
    if (node.getAttribute('class') === '') node.removeAttribute('class');
    const style = (node as HTMLElement | SVGElement).style;
    const declarations = Array.from(style)
      .sort()
      .map(
        (property) =>
          `${property}: ${style.getPropertyValue(property).trim()};`,
      )
      .join(' ');
    if (declarations) node.setAttribute('style', declarations);
    else node.removeAttribute('style');
    const attributes = Array.from(node.attributes)
      .map(({ name, value }) => ({ name, value }))
      .sort((left, right) => left.name.localeCompare(right.name));
    for (const { name } of attributes) node.removeAttribute(name);
    for (const { name, value } of attributes) node.setAttribute(name, value);
  }
  return clone.outerHTML;
}

async function updateObjectiveResult(
  objectiveId: string,
  result: ObjectiveBrowserResult,
) {
  const manifest = JSON.parse(
    await readFile(PRACTICE_BROWSER_RESULTS, 'utf8'),
  ) as PracticeBrowserManifest;
  manifest.objectives[objectiveId] = result;
  await writeFile(
    PRACTICE_BROWSER_RESULTS,
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
}

interface ManipulativeTarget {
  lessonId: string;
  objectiveId: string;
  kind: string;
  action:
    | 'number'
    | 'range'
    | 'factor'
    | 'exchange'
    | 'timetable'
    | 'solid'
    | 'table'
    | 'chart';
  label?: string;
}

const TARGETS: readonly ManipulativeTarget[] = [
  {
    lessonId: 'L01',
    objectiveId: 'L01-A',
    kind: 'place-value',
    action: 'number',
    label: 'Change the number',
  },
  {
    lessonId: 'L02',
    objectiveId: 'L02-C',
    kind: 'base-ten',
    action: 'exchange',
  },
  {
    lessonId: 'L02',
    objectiveId: 'L02-A',
    kind: 'number-line',
    action: 'range',
  },
  {
    lessonId: 'L05',
    objectiveId: 'L05-A',
    kind: 'roman',
    action: 'number',
    label: 'Roman numeral',
  },
  {
    lessonId: 'L06',
    objectiveId: 'L06-A',
    kind: 'sequence',
    action: 'number',
    label: 'Term',
  },
  {
    lessonId: 'L07',
    objectiveId: 'L07-C',
    kind: 'column',
    action: 'number',
    label: 'Operand 1',
  },
  {
    lessonId: 'L10',
    objectiveId: 'L10-A',
    kind: 'money',
    action: 'number',
    label: 'First item price (QAR)',
  },
  {
    lessonId: 'L11',
    objectiveId: 'L11-A',
    kind: 'factor-grid',
    action: 'factor',
  },
  {
    lessonId: 'L12',
    objectiveId: 'L12-B',
    kind: 'arrays',
    action: 'number',
    label: 'Rows',
  },
  {
    lessonId: 'L12',
    objectiveId: 'L12-C',
    kind: 'solid',
    action: 'solid',
    label: 'Width in cubes',
  },
  {
    lessonId: 'L17',
    objectiveId: 'L17-A',
    kind: 'fraction-bars',
    action: 'number',
    label: 'Bar 1 numerator',
  },
  {
    lessonId: 'L25',
    objectiveId: 'L25-A',
    kind: 'hundred-grid',
    action: 'range',
  },
  {
    lessonId: 'L27',
    objectiveId: 'L27-A',
    kind: 'measurement',
    action: 'range',
  },
  {
    lessonId: 'L31',
    objectiveId: 'L31-A',
    kind: 'rectilinear',
    action: 'number',
    label: 'Width',
  },
  { lessonId: 'L34', objectiveId: 'L34-A', kind: 'clock', action: 'range' },
  {
    lessonId: 'L35',
    objectiveId: 'L35-B',
    kind: 'protractor',
    action: 'number',
    label: 'Rotate the arm (degrees)',
  },
  { lessonId: 'L37', objectiveId: 'L37-A', kind: 'polygon', action: 'range' },
  {
    lessonId: 'L41',
    objectiveId: 'L41-A',
    kind: 'coordinates',
    action: 'number',
    label: 'Point x',
  },
  {
    lessonId: 'L45',
    objectiveId: 'L45-A',
    kind: 'table',
    action: 'table',
    label: 'Row 1, column 1',
  },
  {
    lessonId: 'L46',
    objectiveId: 'L46-A',
    kind: 'timetable',
    action: 'timetable',
  },
  { lessonId: 'L47', objectiveId: 'L47-B', kind: 'chart', action: 'chart' },
];

async function moveToObjective(
  page: Page,
  lessonId: string,
  objectiveId: string,
) {
  await openPracticePage(page, lessonId);
  for (let step = 0; step < 16; step += 1) {
    if (await page.getByText(objectiveId, { exact: true }).count()) return;
    await submitPracticeResponse(page);
  }
  throw new Error(
    `Could not find ${objectiveId} in ${lessonId} guided practice.`,
  );
}

async function withPracticePage<T>(
  browser: Browser,
  lessonId: string,
  objectiveId: string | null,
  run: (page: Page) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:4173',
  });
  try {
    const page = await context.newPage();
    if (objectiveId) await moveToObjective(page, lessonId, objectiveId);
    else await openPracticePage(page, lessonId);
    return await run(page);
  } finally {
    await context.close();
  }
}

async function openPracticePage(page: Page, lessonId: string) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.goto(`/practice/${lessonId}?mode=guided`);
    try {
      await expect(page.getByTestId('practice-lab')).toHaveAttribute(
        'data-hydrated',
        'true',
        { timeout: 25_000 },
      );
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await page.goto('about:blank');
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`Practice page ${lessonId} did not hydrate.`);
}

async function submitPracticeResponse(page: Page) {
  const radio = page.getByRole('radio').first();
  const answer = page.getByRole('textbox', { name: 'Your answer' });
  const coordinate = page.getByRole('textbox', { name: /^[xy] =$/ });
  const parts = page.getByRole('textbox', { name: /^Part \d+$/ });
  const tableCells = page.getByRole('textbox', { name: /^Table row/ });

  if (await radio.count()) {
    await radio.click();
  } else if (await answer.count()) {
    await answer.fill('0');
  } else if (await coordinate.count()) {
    for (let index = 0; index < (await coordinate.count()); index += 1) {
      await coordinate.nth(index).fill('0');
    }
  } else if (await parts.count()) {
    for (let index = 0; index < (await parts.count()); index += 1) {
      await parts.nth(index).fill(index === 0 ? '12' : '30');
    }
  } else if (await tableCells.count()) {
    for (let index = 0; index < (await tableCells.count()); index += 1) {
      await tableCells.nth(index).fill('0');
    }
  } else {
    throw new Error('No answer input found to advance guided practice.');
  }

  await page
    .getByRole('button', { name: /Check Answer|Try Again \/ Re-check/ })
    .click();
  const nextQuestion = page.getByRole('button', {
    name: /Next Question|Finish Practice/,
  });
  if (!(await nextQuestion.count())) {
    await page.getByRole('button', { name: 'Reveal Solution' }).click();
  }
  await nextQuestion.click();
}

async function changeNumberField(input: Locator) {
  const oldValue = Number(await input.inputValue());
  const min = Number((await input.getAttribute('min')) ?? '-1000');
  const max = Number((await input.getAttribute('max')) ?? '1000');
  const step = Number((await input.getAttribute('step')) ?? '1') || 1;
  const visibleStep = Math.max(step, 1);
  const next =
    oldValue + visibleStep <= max
      ? oldValue + visibleStep
      : oldValue - visibleStep >= min
        ? oldValue - visibleStep
        : oldValue;
  await input.fill(String(Number(next.toFixed(3))));
}

async function changeRange(input: Locator) {
  await input.focus();
  const current = Number(await input.inputValue());
  const min = Number((await input.getAttribute('min')) ?? '0');
  const max = Number((await input.getAttribute('max')) ?? '100');
  const step = Number((await input.getAttribute('step')) ?? '1') || 1;
  const epsilon = Math.max(1e-9, Math.abs(step) * 1e-9);
  const canIncrease = current + step <= max + epsilon;
  const canDecrease = current - step >= min - epsilon;
  if (!canIncrease && !canDecrease) {
    throw new Error(
      `Range ${current} has no valid step inside [${min}, ${max}].`,
    );
  }
  await input.press(canIncrease ? 'ArrowRight' : 'ArrowLeft');
}

async function changeAnyModelControl(controls: Locator, modelKind: string) {
  if (modelKind === 'column') {
    const operands = controls.locator('input[type="number"]');
    const count = await operands.count();
    for (let index = 0; index < count; index += 1) {
      if (Number(await operands.nth(index).inputValue()) === 0) {
        await changeNumberField(operands.nth(index));
        return;
      }
    }
  }

  if (modelKind === 'solid') {
    const view = controls.getByLabel('View');
    if (await view.count()) {
      const currentView = await view.inputValue();
      await view.selectOption(
        currentView === 'unit-cubes' ? 'net' : 'unit-cubes',
      );
      const width = controls.getByLabel('Width in cubes');
      if (await width.count()) await changeNumberField(width);
      return;
    }
  }

  if (modelKind === 'polygon') {
    const resize = controls.locator('input[type="range"]').first();
    if (await resize.count()) {
      await changeRange(resize);
      return;
    }
  }

  const range = controls.locator('input[type="range"]').first();
  if (await range.count()) {
    await changeRange(range);
    return;
  }

  const number = controls.locator('input[type="number"]').first();
  if (await number.count()) {
    await changeNumberField(number);
    return;
  }

  if (modelKind === 'table') {
    await controls
      .getByRole('button', { name: 'Open first cell to edit' })
      .click();
    await changeNumberField(controls.locator('input[type="number"]').first());
    return;
  }

  const text = controls.locator('input[type="text"]').first();
  if (await text.count()) {
    const value = await text.inputValue();
    await text.fill(value.length < 20 ? `${value}I` : `${value.slice(1)}I`);
    return;
  }

  const select = controls.locator('select').first();
  if (await select.count()) {
    const options = await select.locator('option').count();
    if (options > 1) {
      const selected = await select.inputValue();
      const next = await select
        .locator('option')
        .evaluateAll((items, current) => {
          const option = items.find(
            (item) => (item as HTMLOptionElement).value !== current,
          ) as HTMLOptionElement | undefined;
          return option?.value;
        }, selected);
      if (next) {
        await select.selectOption(next);
        return;
      }
    }
  }

  const toggle = controls.locator('button[aria-pressed="false"]').first();
  if (await toggle.count()) {
    await toggle.click();
    return;
  }

  const button = controls.locator('button:not([disabled])').first();
  if (await button.count()) {
    await button.click();
    return;
  }

  throw new Error(`No learner-editable control found for ${modelKind}.`);
}

test('restoring a saved practice session reports readiness only at its real objective', async ({
  browser,
}) => {
  await withPracticePage(browser, 'L02', 'L02-C', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    await expect(
      page.locator('[data-model-controls="base-ten"]'),
    ).toBeVisible();

    // Observe the first readiness claim on the next document, before any
    // late restoration can hide an incorrect provisional SSR question.
    await page.addInitScript(() => {
      const probe = window as Window & { firstReadyModel?: string | null };
      const watch = new MutationObserver(() => {
        const lab = document.querySelector('[data-testid="practice-lab"]');
        if (lab?.getAttribute('data-hydrated') !== 'true') return;
        probe.firstReadyModel =
          lab
            .querySelector('[data-manipulative]')
            ?.getAttribute('data-manipulative') ?? null;
        watch.disconnect();
      });
      watch.observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-hydrated'],
      });
    });
    await page.reload();
    const lab = page.getByTestId('practice-lab');
    await expect(lab).toHaveAttribute('data-hydrated', 'true');
    await expect(lab).toHaveAttribute('aria-busy', 'false');
    expect(
      await page.evaluate(
        () =>
          (window as Window & { firstReadyModel?: string | null })
            .firstReadyModel,
      ),
    ).toBe('base-ten');
    await expect(page.getByText('L02-C', { exact: true })).toBeVisible();

    // Moving to a different objective of the same persisted lesson cannot
    // lose the Explore click or show the previous objective's controls.
    await moveToObjective(page, 'L02', 'L02-A');
    const explore = page.getByRole('button', { name: 'Explore model' });
    await explore.click();
    await expect(explore).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.locator('[data-model-controls="number-line"]'),
    ).toBeVisible();
    await expect(
      page.locator('[data-manipulative="number-line"]'),
    ).toBeVisible();
  });
});

test('every registered manipulative changes its mathematical SVG model in a real browser', async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const covered = new Set<string>();

  const firstTarget = TARGETS[0];
  await withPracticePage(
    browser,
    firstTarget.lessonId,
    firstTarget.objectiveId,
    async (page) => {
      for (const [targetIndex, target] of TARGETS.entries()) {
        if (targetIndex > 0) {
          await moveToObjective(page, target.lessonId, target.objectiveId);
        }
        await page.getByRole('button', { name: 'Explore model' }).click();
        const controls = page.locator(`[data-model-controls="${target.kind}"]`);
        await expect(controls).toBeVisible();
        const svgModel = page.locator(`[data-manipulative="${target.kind}"]`);
        await expect(svgModel).toBeVisible();
        const before = await svgModel.evaluate((element) => element.outerHTML);

        if (target.action === 'number') {
          const input =
            target.kind === 'sequence'
              ? controls.getByLabel(/^Term/)
              : controls.getByLabel(target.label!);
          await changeNumberField(input);
        } else if (target.action === 'exchange') {
          const value = controls.getByLabel('Number represented');
          await value.fill('125');
          const representedValue = await value.inputValue();
          const exchange = controls.getByRole('button', {
            name: /Exchange one hundred for 10 tens/,
          });
          await expect(exchange).toBeEnabled();
          await exchange.click();
          await expect(value).toHaveValue(representedValue);
        } else if (target.action === 'range') {
          await changeRange(controls.locator('input[type="range"]'));
        } else if (target.action === 'factor') {
          await svgModel.getByRole('checkbox').first().click();
        } else if (target.action === 'timetable') {
          await controls
            .locator('button[aria-pressed="false"]')
            .first()
            .click();
        } else if (target.action === 'solid') {
          const view = controls.getByLabel('View');
          await view.selectOption('solid');
          // A folding net also has polygons but does not accept rotation.
          // Wait for the interactive solid, then bring its face into the viewport.
          const rotate = svgModel.getByRole('button', {
            name: 'Rotate solid 15 degrees',
          });
          await expect(rotate).toBeVisible();
          const solidFace = rotate.locator('..').locator('polygon').first();
          await solidFace.scrollIntoViewIfNeeded();
          await expect(solidFace).toBeInViewport({ ratio: 0.9 });
          const faceBefore = await solidFace.getAttribute('points');
          const faceBox = await solidFace.boundingBox();
          if (!faceBox) throw new Error('Solid face is not visible.');
          const x = faceBox.x + faceBox.width / 2;
          const y = faceBox.y + faceBox.height / 2;
          await page.mouse.move(x, y);
          await page.mouse.down();
          await page.mouse.move(x + 54, y, { steps: 5 });
          await page.mouse.up();
          await expect
            .poll(() => solidFace.getAttribute('points'))
            .not.toBe(faceBefore);
          await rotate.click();
          const height = controls.getByLabel('Height in cubes');
          const initialHeight = Number(await height.inputValue());
          if (initialHeight < Number(await height.getAttribute('max'))) {
            await controls
              .getByRole('button', { name: 'Add one layer of unit cubes' })
              .click();
            await expect(height).toHaveValue(String(initialHeight + 1));
            await controls
              .getByRole('button', { name: 'Remove one layer of unit cubes' })
              .click();
          }
          await controls.getByRole('button', { name: 'Unfold to net' }).click();
          await expect(view).toHaveValue('net');
          await controls
            .getByRole('button', { name: 'Fold into solid' })
            .click();
          await expect(view).toHaveValue('solid');
          await view.selectOption('unit-cubes');
          await changeNumberField(controls.getByLabel(target.label!));
        } else if (target.action === 'table') {
          const input = controls.getByLabel(target.label!);
          if (await input.count()) {
            await changeNumberField(input);
          } else {
            await controls
              .getByRole('button', { name: 'Open first cell to edit' })
              .click();
            await changeNumberField(controls.getByLabel(target.label!));
          }
        } else {
          const input = controls.getByLabel('First point y');
          if (await input.count()) {
            await changeNumberField(input);
          } else {
            await controls
              .getByRole('button', { name: 'Add a data point' })
              .click();
            await changeNumberField(controls.getByLabel('First point y'));
          }
        }

        await expect
          .poll(() => svgModel.evaluate((element) => element.outerHTML))
          .not.toBe(before);
        covered.add(target.kind);
      }
    },
  );

  expect(covered.size).toBe(21);
});

test('all 147 learning objectives have a model that changes through its learner controls', async ({
  browser,
}) => {
  test.setTimeout(900_000);
  const objectiveIds = generatedLessonSummaries.flatMap(
    (lesson) => lesson.objectiveIds,
  );
  expect(objectiveIds).toHaveLength(147);
  const startedAt = new Date().toISOString();
  await mkdir(resolve(process.cwd(), 'test-results'), { recursive: true });
  const objectiveResults = Object.fromEntries(
    objectiveIds.map((id) => [id, { status: 'not-run', completedAt: null }]),
  ) as Record<string, ObjectiveBrowserResult>;
  await writeFile(
    PRACTICE_BROWSER_RESULTS,
    `${JSON.stringify(
      {
        runId: `${startedAt}-${process.pid}`,
        startedAt,
        completedAt: null,
        objectives: objectiveResults,
      } satisfies PracticeBrowserManifest,
      null,
      2,
    )}\n`,
  );
  const visited = new Set<string>();

  for (const lesson of generatedLessonSummaries) {
    await withPracticePage(browser, lesson.id, null, async (page) => {
      for (let index = 0; index < lesson.objectiveIds.length; index += 1) {
        const objectiveId = lesson.objectiveIds[index];
        try {
          await expect(
            page.getByText(objectiveId, { exact: true }),
          ).toBeVisible();
          const svgModel = page.locator('[data-manipulative]').first();
          await expect(svgModel).toBeVisible();
          const originalSvg = await svgModel.evaluate(normalizedSvgMarkup);
          await page.getByRole('button', { name: 'Explore model' }).click();
          const submit = page.getByTestId('practice-submit');
          await expect(submit).toBeDisabled();
          await submit.evaluate((element) =>
            (element as HTMLButtonElement).click(),
          );
          await expect(
            page.getByText(objectiveId, { exact: true }),
          ).toBeVisible();
          const modelKind = await svgModel.getAttribute('data-manipulative');
          if (!modelKind)
            throw new Error(`${objectiveId} has no registered model kind.`);
          const controls = page.locator(`[data-model-controls="${modelKind}"]`);
          await expect(controls).toBeVisible();
          const result = page.getByTestId('exploration-result');
          await expect(result).toBeVisible();
          const resultBefore = await result.textContent();
          const before = await svgModel.evaluate(normalizedSvgMarkup);
          await changeAnyModelControl(controls, modelKind);
          await expect
            .poll(() => svgModel.evaluate(normalizedSvgMarkup))
            .not.toBe(before);
          await expect.poll(() => result.textContent()).not.toBe(resultBefore);
          visited.add(objectiveId);

          await page
            .getByRole('button', { name: 'Answer', exact: true })
            .click();
          await expect(submit).toBeEnabled();
          await expect
            .poll(() => svgModel.evaluate(normalizedSvgMarkup))
            .toBe(originalSvg);
          await updateObjectiveResult(objectiveId, {
            status: 'passed',
            completedAt: new Date().toISOString(),
          });
          if (index < lesson.objectiveIds.length - 1) {
            await submitPracticeResponse(page);
          }
        } catch (error) {
          await updateObjectiveResult(objectiveId, {
            status: 'failed',
            completedAt: new Date().toISOString(),
            error: error instanceof Error ? error.message : String(error),
          });
          throw error;
        }
      }

      console.log(`Validated ${lesson.id}: ${lesson.objectiveIds.join(', ')}.`);
    });
  }

  expect(visited.size).toBe(147);
  const manifest = JSON.parse(
    await readFile(PRACTICE_BROWSER_RESULTS, 'utf8'),
  ) as PracticeBrowserManifest;
  manifest.completedAt = new Date().toISOString();
  await writeFile(
    PRACTICE_BROWSER_RESULTS,
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
});

test('coordinate and angle models support pointer dragging and keyboard access', async ({
  browser,
}) => {
  await withPracticePage(browser, 'L41', 'L41-A', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const grid = page.locator('[data-manipulative="coordinates"] rect').first();
    const gridBox = await grid.boundingBox();
    if (!gridBox) throw new Error('Coordinate grid is not visible.');
    const point = page
      .locator('[data-manipulative="coordinates"] circle')
      .first();
    const before = await point.getAttribute('cx');
    await page.mouse.move(
      gridBox.x + gridBox.width * 0.7,
      gridBox.y + gridBox.height * 0.4,
    );
    await page.mouse.down();
    await page.mouse.move(
      gridBox.x + gridBox.width * 0.75,
      gridBox.y + gridBox.height * 0.35,
      { steps: 4 },
    );
    await page.mouse.up();
    await expect.poll(() => point.getAttribute('cx')).not.toBe(before);
  });

  await withPracticePage(browser, 'L35', 'L35-B', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const arm = page.getByRole('slider', { name: 'Rotate angle arm' });
    const armBox = await arm.boundingBox();
    if (!armBox) throw new Error('Angle arm handle is not visible.');
    const armBefore = await arm.getAttribute('aria-valuenow');
    await page.mouse.move(
      armBox.x + armBox.width / 2,
      armBox.y + armBox.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      armBox.x + armBox.width / 2 + 42,
      armBox.y + armBox.height / 2 - 36,
      { steps: 4 },
    );
    await page.mouse.up();
    await expect
      .poll(() => arm.getAttribute('aria-valuenow'))
      .not.toBe(armBefore);
    await arm.focus();
    await arm.press('ArrowRight');
    const vertex = page.getByRole('slider', { name: 'Move protractor vertex' });
    const vertexBefore = await vertex.getAttribute('aria-valuenow');
    await vertex.focus();
    await vertex.press('ArrowRight');
    await expect
      .poll(() => vertex.getAttribute('aria-valuenow'))
      .not.toBe(vertexBefore);
  });
});

test('live answer drafts stay synchronized with coordinate, angle, fraction and hundred-grid SVGs', async ({
  browser,
}) => {
  await withPracticePage(browser, 'L41', 'L41-A', async (page) => {
    const x = page.getByRole('textbox', { name: /^x =$/ });
    const y = page.getByRole('textbox', { name: /^y =$/ });
    const point = page
      .locator('[data-manipulative="coordinates"] circle')
      .first();
    await x.fill('3');
    await y.fill('4');
    await expect(point).toHaveAttribute('aria-valuetext', 'Point resp-0: 3, 4');

    const grid = page.locator('[data-manipulative="coordinates"] rect').first();
    const gridBox = await grid.boundingBox();
    if (!gridBox) throw new Error('Coordinate grid is not visible.');
    await page.mouse.click(
      gridBox.x + gridBox.width * 0.72,
      gridBox.y + gridBox.height * 0.36,
    );
    await expect(x).not.toHaveValue('3');
    const changedX = await x.inputValue();
    const changedY = await y.inputValue();
    await expect(point).toHaveAttribute(
      'aria-valuetext',
      `Point resp-0: ${changedX}, ${changedY}`,
    );
  });

  await withPracticePage(browser, 'L35', 'L35-B', async (page) => {
    const slider = page.getByRole('slider', { name: 'Rotate angle arm' });
    await page.getByRole('radio', { name: /Acute angle/i }).click();
    await expect(slider).toHaveAttribute('aria-valuenow', '45');
    await slider.focus();
    await slider.press('ArrowRight');
    await expect(page.getByRole('radio', { checked: true })).toHaveCount(1);
  });

  await withPracticePage(browser, 'L25', 'L25-A', async (page) => {
    const answer = page.getByRole('textbox', { name: 'Your answer' });
    const squares = page.locator(
      '[data-manipulative="hundred-grid"] [role="checkbox"]',
    );
    await answer.fill('40%');
    await expect(squares.nth(39)).toHaveAttribute('aria-checked', 'true');
    await expect(squares.nth(40)).toHaveAttribute('aria-checked', 'false');
    await squares.nth(40).click();
    await expect(answer).toHaveValue(/41 percent/i);
    await answer.fill('23%');
    await expect(answer).toHaveValue('23%');
    await expect(squares.nth(22)).toHaveAttribute('aria-checked', 'true');
    await expect(squares.nth(23)).toHaveAttribute('aria-checked', 'false');
    await squares.nth(22).press('Space');
    await expect(answer).toHaveValue('22 percent');
    await expect(squares.nth(22)).toHaveAttribute('aria-checked', 'false');
  });

  await withPracticePage(browser, 'L17', 'L17-A', async (page) => {
    const answer = page.getByRole('textbox', { name: 'Your answer' });
    await page.getByRole('button', { name: /b2 section 1 of/ }).click();
    await expect(answer).not.toHaveValue('');
    await answer.fill('2');
    await expect(
      page.locator('[data-manipulative="fraction-bars"] text').filter({
        hasText: 'Submitted answer: 2',
      }),
    ).toBeVisible();
  });
});

test('place-value digits drag between columns and model changes support undo and reset', async ({
  page,
}) => {
  await moveToObjective(page, 'L01', 'L01-A');
  await page.getByRole('button', { name: 'Explore model' }).click();
  const controls = page.locator('[data-model-controls="place-value"]');
  const model = page.locator('[data-manipulative="place-value"]');
  const number = controls.getByLabel('Change the number');
  const originalValue = await number.inputValue();
  const columns = model.locator('[data-place-exponent]');
  const digits = await columns.evaluateAll((elements) =>
    elements.map((element) =>
      element.querySelectorAll('text')[1].textContent.trim(),
    ),
  );
  // The model swaps as soon as the pointer enters a different column.
  const index = digits.findIndex(
    (digit, i) => i + 1 < digits.length && digit !== digits[i + 1],
  );
  if (index < 0) throw new Error('Place-value model has no distinct digits.');
  const source = columns.nth(index);
  const destination = columns.nth(index + 1);
  // Let the page settle before Playwright measures either drag target.
  await model.scrollIntoViewIfNeeded();
  await source.dragTo(destination);
  await expect(source.locator('text').nth(1)).toHaveText(digits[index + 1]);
  await expect(destination.locator('text').nth(1)).toHaveText(digits[index]);
  await expect(number).not.toHaveValue(originalValue);

  await page.getByRole('button', { name: 'Undo model' }).click();
  await expect(number).toHaveValue(originalValue);
  await changeNumberField(number);
  await page.getByRole('button', { name: 'Reset activity' }).click();
  await expect(number).toHaveValue(originalValue);
});

test('clock and ruler respond to direct dragging, keyboard input, and scale boundaries', async ({
  browser,
}) => {
  await withPracticePage(browser, 'L34', 'L34-A', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const minuteHand = page.getByRole('slider', {
      name: 'Move the minute hand',
      exact: true,
    });
    // Wait for the whole dial to settle before measuring viewport coordinates.
    await page.locator('[data-manipulative="clock"]').scrollIntoViewIfNeeded();
    const clockBefore = Number(await minuteHand.getAttribute('aria-valuenow'));
    const points = await minuteHand.evaluate((element) => {
      const line = element as SVGLineElement;
      const svg = line.ownerSVGElement!;
      const matrix = svg.getScreenCTM()!;
      const cx = line.x1.baseVal.value;
      const cy = line.y1.baseVal.value;
      const dx = line.x2.baseVal.value - cx;
      const dy = line.y2.baseVal.value - cy;
      const toScreen = (x: number, y: number) => {
        const point = svg.createSVGPoint();
        point.x = x;
        point.y = y;
        const screen = point.matrixTransform(matrix);
        return { x: screen.x, y: screen.y };
      };
      return {
        // Grip inside the stroke, then turn clockwise 90° from any start time.
        start: toScreen(cx + dx * 0.8, cy + dy * 0.8),
        target: toScreen(cx - dy, cy + dx),
      };
    });
    await page.mouse.move(points.start.x, points.start.y);
    await page.mouse.down();
    await page.mouse.move(points.target.x, points.target.y, { steps: 8 });
    await page.mouse.up();
    const afterDrag = clockBefore + 15;
    await expect(minuteHand).toHaveAttribute(
      'aria-valuenow',
      String(afterDrag),
    );
    await minuteHand.focus();
    await minuteHand.press('ArrowRight');
    await expect(minuteHand).toHaveAttribute(
      'aria-valuenow',
      String(Math.min(2879, afterDrag + 1)),
    );
  });
  await withPracticePage(browser, 'L27', 'L27-A', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const rulerEnd = page.getByRole('slider', {
      name: 'Move the ruler endpoint',
    });
    // The exercise scrolls to the model. Let Playwright hit-test the handle
    // before pressing, then drag past the actual scale, even on a wide display.
    const scale = page.locator('[data-manipulative="measurement"]');
    await scale.scrollIntoViewIfNeeded();
    await rulerEnd.hover();
    const handle = await rulerEnd.boundingBox();
    const ruler = await scale.boundingBox();
    if (!handle || !ruler) throw new Error('Ruler endpoint is not visible.');
    await page.mouse.down();
    await page.mouse.move(
      ruler.x + ruler.width + 10,
      handle.y + handle.height / 2,
      { steps: 4 },
    );
    await page.mouse.up();
    await expect(rulerEnd).toHaveAttribute('aria-valuenow', '50');
  });
});

test('coordinate models reflect and translate points while column work reveals only regrouping steps', async ({
  browser,
}) => {
  await withPracticePage(browser, 'L43', 'L43-A', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const point = page.getByRole('slider', { name: 'Move point P' });
    const beforeReflection = await point.getAttribute('aria-valuetext');
    const reflect = page.getByRole('button', {
      name: /^Reflect across vertical line x = /,
    });
    await expect(reflect).toBeEnabled();
    await reflect.click();
    await expect
      .poll(() => point.getAttribute('aria-valuetext'))
      .not.toBe(beforeReflection);
  });

  await withPracticePage(browser, 'L44', 'L44-B', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const coordControls = page.locator('[data-model-controls="coordinates"]');
    const coordModel = page.locator('[data-manipulative="coordinates"]');
    const coordBefore = await coordModel.evaluate(
      (element) => element.outerHTML,
    );
    await coordControls
      .getByRole('button', { name: 'Translate right' })
      .click();
    await expect
      .poll(() => coordModel.evaluate((element) => element.outerHTML))
      .not.toBe(coordBefore);
  });

  await withPracticePage(browser, 'L08', 'L08-A', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const columnControls = page.locator('[data-model-controls="column"]');
    const columnModel = page.locator('[data-manipulative="column"]');
    await columnControls.getByLabel('Operand 1').fill('999999');
    await columnControls.getByLabel('Operand 2').fill('1');
    const beforeCarry = await columnModel.evaluate(
      (element) => element.outerHTML,
    );
    const showCarry = page.getByRole('button', { name: 'Show next carry' });
    await expect(showCarry).toBeEnabled();
    await showCarry.click();
    await expect
      .poll(() => columnModel.evaluate((element) => element.outerHTML))
      .not.toBe(beforeCarry);
    await expect(columnControls).toContainText('Step 1 of');
    await expect(columnModel).not.toContainText('1,000,000');
    await page.getByRole('button', { name: 'Undo regroup' }).click();
    await expect(columnControls).toContainText("Show one when you're ready.");
  });

  await withPracticePage(browser, 'L09', 'L09-A', async (page) => {
    await page.getByRole('button', { name: 'Explore model' }).click();
    const columnControls = page.locator('[data-model-controls="column"]');
    await columnControls.getByLabel('Operand 1').fill('1000');
    await columnControls.getByLabel('Operand 2').fill('1');
    const showBorrow = page.getByRole('button', { name: 'Show next borrow' });
    await expect(showBorrow).toBeEnabled();
    await showBorrow.click();
    await expect(columnControls).toContainText(
      'Exchange 1 thousand for 10 hundreds.',
    );
    await page.getByRole('button', { name: 'Reset working' }).click();
    await expect(columnControls).toContainText("Show one when you're ready.");
  });
});

test('Practice Lab remains usable on a narrow touch viewport', async ({
  page,
}) => {
  const browser = page.context().browser();
  if (!browser) throw new Error('Playwright browser context is unavailable.');
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    baseURL: 'http://127.0.0.1:4173',
  });
  const touchPage = await context.newPage();
  try {
    await moveToObjective(touchPage, 'L17', 'L17-A');
    await touchPage.getByRole('button', { name: 'Explore model' }).click();
    const controls = touchPage.locator('[data-model-controls="fraction-bars"]');
    await expect(controls).toBeVisible();
    const numerator = controls.getByLabel('Bar 1 numerator');
    const initialNumerator = await numerator.inputValue();
    await touchPage
      .locator('[data-manipulative="fraction-bars"] rect[role="button"]')
      .first()
      .tap();
    await expect(numerator).not.toHaveValue(initialNumerator);
    const pageWidth = await touchPage.evaluate(
      () => document.documentElement.scrollWidth,
    );
    const viewportWidth = await touchPage.evaluate(() => window.innerWidth);
    expect(pageWidth).toBeLessThanOrEqual(viewportWidth + 2);
  } finally {
    await context.close();
  }
});
