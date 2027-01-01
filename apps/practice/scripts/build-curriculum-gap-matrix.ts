/** Rebuild the authored objective inventory; a board tag never verifies official alignment. */
import { readFile, writeFile } from 'node:fs/promises';
import { fileLearningRepository } from '../lib/iprimary/files';
import { curriculumManifest as manifest } from '../lib/curriculum/manifest';
import { getLesson } from '../lib/curriculum/registry';

const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();
const rows: string[][] = [
  [
    'curriculum',
    'grade',
    'subject',
    'unit',
    'lesson_id',
    'authored_objective_id',
    'authored_objective',
    'official_codes_lesson_level',
    'source_reference',
    'game',
    'content_status',
    'mapping_status',
    'shared_board_tags',
  ],
];
for (const entry of catalogue.allLessons()) {
  const { lesson } = entry;
  const game = lesson.blocks.find((b) => b.kind === 'game');
  const source = lesson.curriculumRef
    ? [
        lesson.curriculumRef.sourceEdition,
        lesson.curriculumRef.sourceLocator,
      ].join('; ')
    : 'No edition/locator recorded';
  for (const objective of lesson.objectives)
    rows.push([
      entry.board,
      String(entry.gradeLevel ?? ''),
      entry.subjectId,
      entry.unitTitle,
      lesson.id,
      objective.id,
      objective.text,
      entry.objectiveCodes.join('; '),
      source,
      game?.kind === 'game' ? game.gameId : '',
      game ? 'game-and-lesson' : 'lesson-only',
      lesson.mapping,
      entry.boards.filter((b) => b !== entry.board).join('; '),
    ]);
}
for (const unit of manifest.units) {
  for (const id of unit.lessonIds) {
    const lesson = await getLesson(id);
    for (const objectiveId of lesson.objectiveIds) {
      const objective = lesson.objectives.find((o) => o.id === objectiveId);
      rows.push([
        'edexcel-iprimary',
        '5',
        'maths',
        unit.title,
        lesson.id,
        objectiveId,
        objective?.text ?? '',
        objective?.references.flatMap((r) => r.officialCodes).join('; ') ?? '',
        objective?.references
          .map((r) => r.sourceId + ': ' + r.locator)
          .join('; ') ?? '',
        '',
        'practice-and-assessment',
        objective?.references.map((r) => r.status).join('; ') ?? 'needs-review',
        '',
      ]);
    }
  }
}
const escape = (s: string) => '"' + s.replaceAll('"', '""') + '"';
const file = 'records/curriculum-gap-matrix.csv';
const csv = rows.map((row) => row.map(escape).join(',')).join('\n') + '\n';
if (process.argv.includes('--check')) {
  if ((await readFile(file, 'utf8')).replaceAll('\r\n', '\n') !== csv)
    throw new Error(
      'Stale curriculum gap matrix. Run bun scripts/build-curriculum-gap-matrix.ts and review the changes.',
    );
} else {
  await writeFile(file, csv);
}
console.log(
  rows.length -
    1 +
    ' authored objective records; not a count of official objectives.',
);
