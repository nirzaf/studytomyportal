import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

// Mean duration per test from all 305 passes in run 53076997739;
// expensive outliers below also use measured PR runs 53034915337 and 53111269174.
// These are scheduling hints only; the live Playwright inventory is authoritative.
const milliseconds: Record<string, number> = {
  'accessibility.pw.ts': 2989,
  'aurora-switchworks.pw.ts': 3260,
  'aurora-tomy-scroll.pw.ts': 11342,
  'board-source-accessibility.pw.ts': 2413,
  'circuit-evidence.pw.ts': 1400,
  'curriculum.pw.ts': 2138,
  'digit-lift-depot.pw.ts': 2240,
  'export.pw.ts': 10100,
  'failures.pw.ts': 1400,
  'games-index.pw.ts': 3500,
  'games.pw.ts': 7737,
  'grade12.pw.ts': 3875,
  'grade13.pw.ts': 10900,
  'guide.pw.ts': 1900,
  'manipulatives.pw.ts': 7551,
  'microbe-commons.pw.ts': 3480,
  'playground.pw.ts': 4727,
  'public-discovery.pw.ts': 3597,
  'pulse-courier.pw.ts': 2820,
  'sample-lessons.pw.ts': 5117,
  'seo.pw.ts': 763,
  'slipstream-station.pw.ts': 6286,
  'tomy-audio.pw.ts': 5820,
  'tomy-contrast.pw.ts': 1700,
  'tomy-lively.pw.ts': 6420,
  'tomy-move.pw.ts': 4508,
  'twin-sample-studio.pw.ts': 1820,
  'undo-machine-evidence.pw.ts': 1650,
};
const splitFiles = new Set([
  'games.pw.ts',
  'games-index.pw.ts',
  'manipulatives.pw.ts',
]);
const fallbackMs = 8000;
const shardCount = 4;
const workerCount = 3;

type Spec = {
  id: string;
  file: string;
  title: string;
  tests: { projectId: string; projectName: string }[];
};
type Suite = { title: string; specs?: Spec[]; suites?: Suite[] };
type Report = {
  config: { rootDir: string };
  suites: Suite[];
  stats: {
    expected: number;
    skipped: number;
    unexpected: number;
    flaky: number;
  };
};

export type Entry = {
  id: string;
  project: string;
  file: string;
  titles: string[];
  weight: number;
};
export type Shard = { entries: Entry[]; weight: number };

function duration(file: string, titles: string[]): number {
  if (file === 'games-index.pw.ts') {
    const width = /^games page layout and axe at (\d+)px$/.exec(
      titles.at(-1) ?? '',
    )?.[1];
    // These independent accessibility audits contended for Chromium on the first pilot.
    const estimated: Record<string, number> = {
      '320': 35000,
      '390': 35000,
      '768': 45000,
      '1024': 45000,
      '1440': 52000,
    };
    if (width && estimated[width]) return estimated[width];
  }
  if (file === 'manipulatives.pw.ts') {
    const title = titles.at(-1) ?? '';
    if (
      /^all \d+ learning objectives have a model that changes through its learner controls$/.test(
        title,
      )
    )
      return 312000;
    if (
      title ===
      'every registered manipulative changes its mathematical SVG model in a real browser'
    )
      return 67000;
  }
  return milliseconds[file] ?? fallbackMs;
}

function inventory(report: Report): Entry[] {
  const entries: Entry[] = [];
  function visit(suite: Suite, parent: string[]) {
    for (const spec of suite.specs ?? []) {
      const titles = [...parent, spec.title];
      for (const test of spec.tests) {
        entries.push({
          id: JSON.stringify([test.projectId, spec.id]),
          project: test.projectName,
          file: spec.file,
          titles,
          weight: duration(spec.file, titles),
        });
      }
    }
    for (const child of suite.suites ?? [])
      visit(child, [...parent, child.title]);
  }
  for (const suite of report.suites) visit(suite, []);
  if (!entries.length)
    throw new Error('Playwright discovered no browser tests');
  return entries;
}

function selector(entry: Entry): string {
  // Playwright's documented --test-list format matches file/project and title path.
  // Reject ambiguous separators rather than silently selecting a different test.
  const segments = [entry.project, entry.file, ...entry.titles];
  if (segments.some((part) => /[›\r\n]/.test(part)))
    throw new Error('Unsupported delimiter in Playwright test identity');
  return [`[${entry.project}]`, entry.file, ...entry.titles].join(' › ');
}

function uniqueIds(entries: Entry[]): string[] {
  const ids = entries.map(({ id }) => id).sort();
  if (new Set(ids).size !== ids.length)
    throw new Error('Duplicate Playwright test identity');
  return ids;
}

export function assertIdenticalIds(expected: Entry[], actual: Entry[]): void {
  if (JSON.stringify(uniqueIds(expected)) !== JSON.stringify(uniqueIds(actual)))
    throw new Error('Playwright test inventory differs from the planned shard');
}

export function planShards(
  entries: Entry[],
  maySplit: ReadonlySet<string>,
): Shard[] {
  uniqueIds(entries);
  if (new Set(entries.map(selector)).size !== entries.length)
    throw new Error('Duplicate Playwright test selector');
  // Keep ordinary files together, preserving shared setup/serial suites. Only
  // explicitly audited independent files can be distributed test by test.
  const groups = new Map<string, Shard>();
  for (const entry of entries) {
    const key = maySplit.has(entry.file)
      ? entry.id
      : JSON.stringify([entry.project, entry.file]);
    const group = groups.get(key) ?? { entries: [], weight: 0 };
    group.entries.push(entry);
    group.weight += entry.weight;
    groups.set(key, group);
  }
  const positions = new Map(
    entries.map((entry, position) => [entry.id, position]),
  );
  // Approximate Playwright's file/declaration order and three available worker slots.
  // Prefer starting very long tests early, but penalize excessive work on one host.
  // This is merely a scheduling estimate; actual runners remain authoritative.
  function score(shard: Shard, group: Shard): number {
    const workers = Array.from({ length: workerCount }, () => 0);
    const order = [...shard.entries, ...group.entries].sort(
      (a, b) => positions.get(a.id)! - positions.get(b.id)!,
    );
    for (const entry of order) {
      const next = workers.indexOf(Math.min(...workers));
      workers[next] += entry.weight;
    }
    return Math.max(...workers) + (shard.weight + group.weight) / 2;
  }
  const shards: Shard[] = Array.from({ length: shardCount }, () => ({
    entries: [],
    weight: 0,
  }));
  for (const [, group] of [...groups].sort(
    ([aKey, a], [bKey, b]) =>
      b.weight - a.weight || (aKey < bKey ? -1 : aKey > bKey ? 1 : 0),
  )) {
    const shard = shards.reduce((least, current) =>
      score(current, group) < score(least, group) ? current : least,
    );
    shard.entries.push(...group.entries);
    shard.weight += group.weight;
  }
  if (shards.some(({ entries }) => !entries.length))
    throw new Error('Empty browser test shard');
  assertIdenticalIds(
    entries,
    shards.flatMap(({ entries }) => entries),
  );
  return shards;
}

function listTests(args: string[] = []): Report {
  // Do not reuse an output file from another command.
  const env = { ...process.env };
  delete env.PLAYWRIGHT_JSON_OUTPUT_FILE;
  delete env.PLAYWRIGHT_JSON_OUTPUT_NAME;
  const result = spawnSync(
    'bunx',
    [
      '--no-install',
      'playwright',
      'test',
      '--list',
      '--reporter=json',
      ...args,
    ],
    { env, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
  );
  if (result.status !== 0)
    throw new Error(result.stderr || result.stdout || String(result.error));
  return JSON.parse(result.stdout) as Report;
}

function digest(entries: Entry[]): string {
  return createHash('sha256')
    .update(JSON.stringify(uniqueIds(entries)))
    .digest('hex');
}

function main(): void {
  const selected = Number(process.argv[2]) - 1;
  const listOnly = process.argv[3] === '--list-only';
  if (!Number.isInteger(selected) || selected < 0 || selected >= shardCount)
    throw new Error('Expected the browser shard number (1–4)');

  const full = listTests();
  const entries = inventory(full);
  const maySplit = new Set(
    [...splitFiles].filter((file) => {
      if (!entries.some((entry) => entry.file === file)) return false;
      // Conservative safety net if a future edit introduces serial mode or
      // shared lifecycle hooks. Treat that whole file as one cohort instead.
      const source = readFileSync(join(full.config.rootDir, file), 'utf8');
      return !/\b(?:serial|beforeAll|afterAll)\b|\.configure\s*\(/.test(source);
    }),
  );
  const plans = planShards(entries, maySplit);
  const plan = plans[selected];
  const directory = mkdtempSync(join(tmpdir(), 'practice-ci-browser-'));
  const listPath = join(directory, 'tests.txt');
  const reportPath = join(directory, 'results.json');
  writeFileSync(listPath, plan.entries.map(selector).join('\n') + '\n');
  const note =
    `Browser inventory: ${entries.length}; SHA256 ${digest(entries)}\n` +
    `Balanced shard sizes: ${plans.map((shard) => shard.entries.length).join(', ')}; ` +
    `predicted total work (seconds): ${plans.map((shard) => Math.round(shard.weight / 1000)).join(', ')}\n` +
    `Shard ${selected + 1}: ${plan.entries.length} unique tests; SHA256 ${digest(plan.entries)}\n`;
  process.stdout.write(note);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, note + '\n');

  if (listOnly) {
    assertIdenticalIds(
      plan.entries,
      inventory(listTests(['--test-list', listPath])),
    );
    process.stdout.write(
      'Verified exact Playwright selection without executing tests.\n',
    );
    return;
  }

  const result = spawnSync(
    'bunx',
    [
      '--no-install',
      'playwright',
      'test',
      '--test-list',
      listPath,
      `--workers=${workerCount}`,
      '--reporter=list,github,json',
    ],
    {
      stdio: 'inherit',
      env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: reportPath },
    },
  );
  if (result.status !== 0)
    throw new Error(
      `Playwright exited with ${result.status ?? result.signal ?? result.error}`,
    );
  const executed = JSON.parse(readFileSync(reportPath, 'utf8')) as Report;
  assertIdenticalIds(plan.entries, inventory(executed));
  const execution = `Verified exact selected IDs. Passed: ${executed.stats.expected}; flaky: ${executed.stats.flaky}; skipped: ${executed.stats.skipped}; unexpected: ${executed.stats.unexpected}.\n`;
  process.stdout.write(execution);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, execution + '\n');
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main();
