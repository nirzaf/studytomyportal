import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { format } from 'prettier';
import { getLesson } from '../lib/curriculum/registry';
import { generatedLessonSummaries } from '../lib/curriculum/index.generated';
import {
  ensureAllGenerators,
  generateQuestion,
} from '../lib/practice/registry';
import { createStimulusForProblem } from '../lib/practice/stimulus';

const INTERACTIONS: Readonly<Record<string, string>> = {
  'place-value':
    'Drag digits between place-value columns and change the represented number.',
  'number-line': 'Move a marker with pointer input or keyboard controls.',
  'base-ten':
    'Change the represented value and exchange blocks while preserving value.',
  roman: 'Edit the numeral and inspect its symbol tiles.',
  sequence: 'Change a term and inspect the sequence jumps.',
  column: 'Edit operands and reveal, undo, and reset carry or borrow steps.',
  money: 'Change an item price and inspect the running total.',
  arrays: 'Change row and column counts to rebuild equal groups.',
  'factor-grid': 'Toggle grid numbers and inspect factor or multiple marks.',
  solid:
    'Add or remove cube layers, rotate the solid, and fold or unfold its net.',
  'fraction-bars': 'Change a numerator or partition count.',
  'hundred-grid': 'Toggle squares to change the shaded proportion.',
  measurement:
    'Drag the ruler endpoint or scale marker within its valid bounds.',
  rectilinear: 'Change side lengths and inspect the shape perimeter.',
  clock:
    'Rotate the minute hand directly or with keyboard and synchronise the hour hand.',
  timetable: 'Toggle timetable cells and inspect the selected journey.',
  protractor:
    'Rotate the angle arm and reposition the vertex with pointer or keyboard.',
  polygon: 'Move a vertex and inspect the updated shape.',
  coordinates:
    'Drag points, translate shapes, and reflect across configurable mirror lines.',
  table: 'Edit a table cell and inspect the updated totals.',
  chart: 'Edit a chart point or add a data point.',
};

interface BrowserObjectiveResult {
  status: 'passed' | 'failed' | 'not-run';
  completedAt: string | null;
}

interface BrowserRunManifest {
  runId: string;
  startedAt: string;
  completedAt: string | null;
  objectives: Record<string, BrowserObjectiveResult>;
}

async function loadBrowserRun(): Promise<BrowserRunManifest | null> {
  try {
    return JSON.parse(
      await readFile(
        join(process.cwd(), 'test-results/practice-objective-results.json'),
        'utf8',
      ),
    ) as BrowserRunManifest;
  } catch {
    return null;
  }
}

function escapeCell(value: string): string {
  return value.replaceAll('|', '\\|').replaceAll('\n', ' ').trim();
}

async function main() {
  await ensureAllGenerators();
  const browserRun = await loadBrowserRun();
  const rows: string[] = [];
  const objectiveIds = new Set<string>();

  for (const summary of generatedLessonSummaries) {
    const lesson = await getLesson(summary.id);
    for (const objective of lesson.objectives) {
      const question = generateQuestion(objective.generatorId, {
        seed: 48_147,
        index: 1,
        contentVersion: lesson.contentVersion,
        mode: 'guided',
        difficulty: 'standard',
        demand: 'fluency',
      });
      const model =
        question.stimulus ??
        createStimulusForProblem(question.model, `coverage-${objective.id}`);
      const interaction = INTERACTIONS[model.kind];
      if (!interaction) {
        throw new Error(
          `${objective.id} has no interaction description for ${model.kind}.`,
        );
      }
      if (model.showAnswer || model.mode !== 'guided') {
        throw new Error(
          `${objective.id} exposes an answer or is not in guided mode.`,
        );
      }
      objectiveIds.add(objective.id);
      const browserStatus =
        browserRun?.objectives[objective.id]?.status ?? 'not-run';
      const browserLabel =
        browserStatus === 'passed'
          ? 'Playwright: passed'
          : browserStatus === 'failed'
            ? 'Playwright: failed'
            : 'Playwright: not run';
      rows.push(
        `| ${objective.id} | ${escapeCell(lesson.id)} | ${escapeCell(objective.text)} | ${model.kind} | ${interaction} | ${browserLabel} |`,
      );
    }
  }

  if (objectiveIds.size !== 147) {
    throw new Error(`Expected 147 objectives, found ${objectiveIds.size}.`);
  }

  const document = [
    '# Practice Lab interaction coverage',
    '',
    'This generated matrix maps all 147 Year 5 learning objectives to the SVG model used in guided practice and its topic-specific learner action. Objectives that do not author a stimulus use a deterministic model derived from the question stem. Explore mode shows recalculated model results and disables grading.',
    '',
    browserRun
      ? `Browser run: ${browserRun.completedAt ? 'completed' : 'incomplete'} · started ${browserRun.startedAt} · run ${browserRun.runId}. Results come from test-results/practice-objective-results.json; missing objective results are reported as not run.`
      : 'Browser run: not run. Results come from `test-results/practice-objective-results.json`; the matrix never marks objectives passed without a Playwright result.',
    '',
    'The Playwright suite visits every objective, verifies model edits and Explore grading locks, and checks that Answer mode restores the authored model. Topic-level cases exercise pointer, keyboard, touch, direct response synchronisation, regrouping, undo, reset, and valid boundaries. `lib/practice/stimulus.test.ts` checks every objective for a guided model with no answer reveal.',
    '',
    '| Objective | Lesson | Learning objective | Model | Verified interaction | Browser coverage |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');

  const outputPath = join(
    process.cwd(),
    'docs/practice-interaction-coverage.md',
  );
  await mkdir(join(process.cwd(), 'docs'), { recursive: true });
  await writeFile(
    outputPath,
    await format(document, { parser: 'markdown' }),
    'utf8',
  );
  console.log(`Wrote ${objectiveIds.size} objective rows to ${outputPath}.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
