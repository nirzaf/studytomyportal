import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'bun:test';
import { makeCatalogue } from './catalogue';
import { fileLearningRepository } from './files';
import { blockDecoders } from './schema';

const q = {
  prompt: 'Which is the best explanation?',
  hint: 'Look again at the example.',
  workedSolution: 'The example gives a reason for the answer.',
  correctFeedback: 'That uses the clue from the example.',
};
const a = { id: 'a', label: 'The path is complete' };
const b = { id: 'b', label: 'The path has a gap' };
const lesson = () => ({
  id: 'year-4-complete-paths',
  title: 'Follow a path',
  order: 1,
  contentVersion: 1,
  assessmentVersion: 1,
  mapping: 'needs_review',
  objectives: [
    { id: 'recognise-path', text: 'Tell a complete path from one with a gap.' },
  ],
  narration: {
    language: 'en-GB',
    sections: [
      {
        id: 'opening',
        textBlockId: 'explanation',
        startMs: 0,
        endMs: 4_000,
        text: 'A complete path has no gaps.',
      },
    ],
  },
  blocks: [
    {
      id: 'watch',
      kind: 'video',
      title: 'Watch the example',
      source: { kind: 'placeholder', label: 'Video production pending' },
      captionTrack: '/learning/paths.vtt',
      transcript: [
        { startMs: 0, endMs: 4_000, text: 'A complete path has no gaps.' },
      ],
    },
    {
      id: 'explanation',
      kind: 'text',
      title: 'Read',
      paragraphs: ['A complete path has no gaps.'],
    },
    {
      id: 'tip',
      kind: 'callout',
      title: 'Remember',
      tone: 'remember',
      text: 'Look for a gap.',
    },
    {
      id: 'example',
      kind: 'worked_example',
      title: 'Follow a path',
      prompt: 'Trace a path.',
      steps: [
        {
          id: 'start',
          title: 'Start',
          explanation: 'Follow the line from its start.',
        },
      ],
    },
    {
      id: 'terms',
      kind: 'vocabulary',
      title: 'Words to know',
      terms: [
        {
          id: 'path',
          term: 'Path',
          definition: 'A way from one place to another.',
        },
      ],
    },
    {
      id: 'check',
      kind: 'practice',
      title: 'Have a go',
      questions: [
        {
          ...q,
          id: 'select',
          kind: 'multiple_choice',
          options: [a, b],
          answerId: 'a',
        },
        { ...q, id: 'decide', kind: 'true_false', answer: false },
        {
          ...q,
          id: 'fill',
          kind: 'fill_blank',
          acceptedAnswers: ['gap'],
          comparison: 'case_insensitive_text',
        },
        {
          ...q,
          id: 'pair',
          kind: 'matching',
          left: [a, b],
          right: [
            { ...a, id: 'x' },
            { ...b, id: 'y' },
          ],
          answer: [
            { leftId: 'a', rightId: 'x' },
            { leftId: 'b', rightId: 'y' },
          ],
        },
        {
          ...q,
          id: 'order',
          kind: 'ordering',
          items: [a, b],
          answerIds: ['b', 'a'],
        },
      ],
    },
  ],
  requiredChecks: ['select', 'decide', 'fill', 'pair', 'order'],
});
const year = {
  schemaVersion: 1,
  kind: 'year',
  id: 'year-4',
  title: 'Year 4',
  order: 4,
};
const science = (l: ReturnType<typeof lesson> = lesson()) => ({
  schemaVersion: 1,
  kind: 'subject',
  yearId: year.id,
  id: 'science',
  title: 'Science',
  order: 2,
  accent: 'orange',
  icon: 'flask',
  status: 'available',
  units: [{ id: 'circuits', title: 'Paths', order: 1, lessons: [l] }],
});
const getInputs = (value: unknown) => [
  { file: 'year-4.json', value: year },
  { file: 'year-4-science.json', value },
];
const lookup = {
  yearId: 'year-4',
  subjectId: 'science',
  unitId: 'circuits',
  lessonId: 'year-4-complete-paths',
};

test('validates all six block types, all five question types and versioned references', () => {
  const cat = makeCatalogue(getInputs(science()));
  const result = cat.findLesson(lookup);
  assert.ok(result);
  assert.deepEqual(
    result.blocks.map(({ kind }) => kind),
    Object.keys(blockDecoders).filter((kind) => kind !== 'game'),
  );
  const practice = result.blocks.find((block) => block.kind === 'practice');
  assert.ok(practice);
  assert.deepEqual(
    practice.questions.map(({ kind }) => kind),
    ['multiple_choice', 'true_false', 'fill_blank', 'matching', 'ordering'],
  );
  assert.equal(result.mapping, 'needs_review');
  assert.equal(result.curriculumRef, undefined);
  assert.equal(result.assessmentVersion, 1);
  assert.equal(result.contentVersion, 1);
});

test('a game can replace the video, but only a registered game', () => {
  const withGame = (gameId: string) => {
    const value = lesson();
    return makeCatalogue(
      getInputs({
        ...science(),
        units: [
          {
            id: 'circuits',
            title: 'Paths',
            order: 1,
            lessons: [
              {
                ...value,
                blocks: value.blocks.map((block) =>
                  block.kind === 'video'
                    ? {
                        id: block.id,
                        kind: 'game',
                        title: 'Play',
                        gameId,
                        summary: 'Play a game.',
                      }
                    : block,
                ),
              },
            ],
          },
        ],
      }),
    );
  };
  assert.ok(withGame('sliding-lab').findLesson(lookup));
  assert.throws(() => withGame('unknown-game'), /\.gameId/);
});

test('rejects a missing or mistyped field with the source file and exact lesson path', () => {
  const wrong = { ...lesson(), contentVersion: 'latest' };
  assert.throws(
    () =>
      makeCatalogue(
        getInputs({
          ...science(),
          units: [
            { id: 'circuits', title: 'Paths', order: 1, lessons: [wrong] },
          ],
        }),
      ),
    /year-4-science\.json:\$\.units\[0\]\.lessons\[0\]\.contentVersion: expected a whole number/,
  );
  assert.throws(
    () => makeCatalogue(getInputs({ ...science(), colour: 'blue' })),
    /year-4-science\.json:\$\.colour: unexpected field/,
  );
});

test('rejects unknown years, duplicate subject IDs, and duplicate lesson IDs across subjects', () => {
  assert.throws(
    () => makeCatalogue(getInputs({ ...science(), yearId: 'year-9' })),
    /\.yearId: unknown year ID "year-9"/,
  );
  assert.throws(
    () =>
      makeCatalogue([
        ...getInputs(science()),
        { file: 'duplicate.json', value: science() },
      ]),
    /duplicate\.json:\$\.id: duplicate subject ID/,
  );
  assert.throws(
    () =>
      makeCatalogue([
        ...getInputs(science()),
        {
          file: 'maths.json',
          value: { ...science(), id: 'maths' },
        },
      ]),
    /maths\.json:\$\.units\[0\]\.lessons\[0\]\.id: duplicate lesson ID/,
  );
});

test('rejects fabricated verification status without the actual curriculum reference fields', () => {
  assert.throws(
    () =>
      makeCatalogue(getInputs(science({ ...lesson(), mapping: 'verified' }))),
    /\.curriculumRef: a verified mapping requires/,
  );
  const bad = { ...lesson(), mapping: 'official' };
  assert.throws(
    () => makeCatalogue(getInputs(science(bad))),
    /\.mapping: expected one of needs_review, verified/,
  );
});

test('rejects invalid practice answer IDs and invalid completion references', () => {
  function mutateQuestion(index: number, update: Record<string, unknown>) {
    const l = lesson();
    const block = l.blocks.find((entry) => entry.kind === 'practice');
    assert.ok(block?.questions);
    Object.assign(block.questions[index], update);
    return l;
  }
  assert.throws(
    () =>
      makeCatalogue(
        getInputs(science(mutateQuestion(0, { answerId: 'missing' }))),
      ),
    /\.questions\[0\]\.answerId: must reference an option ID/,
  );
  assert.throws(
    () =>
      makeCatalogue(
        getInputs(
          science(
            mutateQuestion(3, {
              answer: [
                { leftId: 'a', rightId: 'x' },
                { leftId: 'b', rightId: 'x' },
              ],
            }),
          ),
        ),
      ),
    /must pair each valid left ID and right ID once/,
  );
  assert.throws(
    () =>
      makeCatalogue(
        getInputs(science(mutateQuestion(4, { answerIds: ['a', 'typo'] }))),
      ),
    /\.answerIds: must list every item ID exactly once/,
  );
  assert.throws(
    () =>
      makeCatalogue(
        getInputs(science({ ...lesson(), requiredChecks: ['not-a-question'] })),
      ),
    /requiredChecks\[0\]: must reference a practice question ID/,
  );
});

test('rejects unsafe media paths and missing same-origin media', () => {
  const l = lesson();
  const v = l.blocks[0];
  assert.throws(
    () => makeCatalogue(getInputs(science(l)), { mediaExists: () => false }),
    /\.captionTrack: media file does not exist: public\/learning\/paths\.vtt/,
  );
  for (const unsafe of [
    'https://example.invalid/video.vtt',
    '/learning/../outside.vtt',
    '/learning/%2e%2e/outside.vtt',
  ]) {
    Object.assign(v, { captionTrack: unsafe });
    assert.throws(
      () => makeCatalogue(getInputs(science(l))),
      /\.captionTrack: expected a same-origin/,
    );
  }
});

test('rejects narration with broken block references or overlapping timings', () => {
  const l = lesson();
  const initial = l.narration.sections[0];
  l.narration.sections.push({
    ...initial,
    id: 'overlap',
    startMs: 3_000,
    endMs: 5_000,
  });
  assert.throws(
    () => makeCatalogue(getInputs(science(l))),
    /sections\[1\]: cue times must be increasing/,
  );
  l.narration.sections.pop();
  initial.textBlockId = 'nonexistent';
  assert.throws(
    () => makeCatalogue(getInputs(science(l))),
    /\.textBlockId: must reference a readable block/,
  );
});

test('rejects missing block kinds and falsely available empty subjects', () => {
  const l = lesson();
  l.blocks = l.blocks.filter((b) => b.kind !== 'vocabulary');
  assert.throws(
    () => makeCatalogue(getInputs(science(l))),
    /\.blocks: missing required "vocabulary" block/,
  );
  assert.throws(
    () => makeCatalogue(getInputs({ ...science(), units: [] })),
    /\.units: an available subject must have at least one unit/,
  );
});

test('discovers a new subject from a JSON file without changing application code', async () => {
  const root = await mkdtemp(join(tmpdir(), 'studytomy-content-test-'));
  try {
    const content = join(root, 'content');
    const publicDir = join(root, 'public');
    await mkdir(content);
    await mkdir(join(publicDir, 'learning'), { recursive: true });
    await writeFile(join(content, 'year-4.json'), JSON.stringify(year));
    await writeFile(
      join(publicDir, 'learning', 'paths.vtt'),
      'WEBVTT\n\n00:00:00.000 --> 00:00:04.000\nA complete path has no gaps.\n',
    );
    const repo = fileLearningRepository(content, publicDir);
    assert.equal((await repo.load()).subjectsForYear(year.id).length, 0);
    const newSubject = {
      ...science(),
      id: 'computing',
      title: 'Computing',
      icon: 'computer',
    };
    await writeFile(
      join(content, 'year-4-computing.json'),
      JSON.stringify(newSubject),
    );
    const loaded = await repo.load();
    assert.deepEqual(
      loaded.subjectsForYear(year.id).map(({ id }) => id),
      ['computing'],
    );
    assert.equal(
      loaded.findLesson({ ...lookup, subjectId: 'computing' })?.title,
      'Follow a path',
    );
    await writeFile(join(content, 'invalid.json'), '{ bad json');
    await assert.rejects(repo.load(), /invalid\.json:\$: invalid JSON/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
