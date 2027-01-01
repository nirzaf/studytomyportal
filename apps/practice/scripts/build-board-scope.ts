/**
 * Public-source scope inventory. A stage/subject slot is not an official
 * objective. A native game or shared filter tag is not signed-off coverage.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileLearningRepository } from '../lib/iprimary/files';
import type { CurriculumBoard } from '../lib/iprimary/schema';
import { curriculumManifest } from '../lib/curriculum/manifest';

const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();
const rows: string[][] = [
  [
    'curriculum',
    'stage_or_year',
    'subject',
    'public_framework',
    'native_games',
    'shared_filter_candidates',
    'source_referenced_native_games',
    'verified_native_game_lessons',
    'separate_practice_lessons',
    'complete_official_objective_count',
    'scope_status',
  ],
];
const subjects: {
  board: CurriculumBoard;
  subject: string;
  framework: string;
  subjectMatch?: string;
}[] = [
  {
    board: 'cambridge-primary',
    subject: 'maths',
    framework: '0096; first teaching Sep 2021',
  },
  {
    board: 'cambridge-primary',
    subject: 'science',
    framework: '0097; first teaching Sep 2021',
  },
  {
    board: 'cambridge-primary',
    subject: 'english',
    framework: '0058; first teaching Sep 2021',
    subjectMatch: 'english',
  },
  {
    board: 'cambridge-primary',
    subject: 'english-as-second-language',
    framework: '0057; first teaching Sep 2021',
  },
  {
    board: 'edexcel-iprimary',
    subject: 'maths',
    framework: 'iPrimary Mathematics (2018)',
  },
  {
    board: 'edexcel-iprimary',
    subject: 'science',
    framework: 'iPrimary Science (2018)',
  },
  {
    board: 'edexcel-iprimary',
    subject: 'english',
    framework: 'iPrimary English (2018)',
  },
  {
    board: 'edexcel-iprimary',
    subject: 'computing',
    framework: 'iPrimary Computing (2019)',
  },
  {
    board: 'edexcel-iprimary',
    subject: 'global-citizenship',
    framework: 'iPrimary Global Citizenship (2021)',
  },
];
for (const { board, subject, framework, subjectMatch } of subjects) {
  for (let grade = 1; grade <= 6; grade++) {
    const games = catalogue
      .allLessons()
      .filter(
        (e) =>
          e.gradeLevel === grade &&
          e.subjectId === (subjectMatch ?? subject) &&
          e.boards.includes(board) &&
          e.lesson.blocks.some((b) => b.kind === 'game'),
      );
    const native = games.filter((e) => e.board === board);
    const shared = games.filter((e) => e.board !== board);
    const practice =
      board === 'edexcel-iprimary' && subject === 'maths' && grade === 5
        ? curriculumManifest.units.reduce((n, u) => n + u.lessonIds.length, 0)
        : 0;
    // A generic English board tag cannot establish first-language or ESL alignment.
    const status = native.length
      ? 'partial; full objective register not verified'
      : shared.length
        ? 'shared candidates only; no native lesson mapping'
        : practice
          ? 'separate practice only; no native game'
          : 'no matching catalogue games';
    rows.push([
      board,
      String(grade),
      subject,
      framework,
      String(native.length),
      String(shared.length),
      String(native.filter((e) => e.lesson.curriculumRef).length),
      String(native.filter((e) => e.lesson.mapping === 'verified').length),
      String(practice),
      'unknown',
      status,
    ]);
  }
}
const file = 'records/board-stage-scope.csv';
const csv =
  rows
    .map((row) => row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(','))
    .join('\n') + '\n';
if (process.argv.includes('--check')) {
  if ((await readFile(file, 'utf8')).replaceAll('\r\n', '\n') !== csv)
    throw new Error(
      'Stale board scope inventory. Run bun scripts/build-board-scope.ts.',
    );
} else await writeFile(file, csv);
console.log(
  rows.length -
    1 +
    ' programme subject-stage slots inventoried; complete objective denominators unknown.',
);
