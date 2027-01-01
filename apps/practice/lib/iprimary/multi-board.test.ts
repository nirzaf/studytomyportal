import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { makeCatalogue } from './catalogue';
import { buildLearningNavigation, resolveLessonAddress } from './navigation';
import { validateScienceCatalogue } from './science-validator';

function makeScienceLesson(overrides: Record<string, unknown> = {}) {
  return {
    id: 's4-cambridge-states',
    title: 'Particle model of solids and liquids',
    order: 1,
    contentVersion: 1,
    assessmentVersion: 1,
    mapping: 'needs_review',
    board: 'cambridge-primary',
    frameworkVersion: 'Cambridge Primary Science (0097)',
    gradeLevel: 4,
    strand: 'chemistry',
    canonicalTopicId: 'states-of-matter-water-changes',
    objectiveCodes: ['4Cm.01', '4Cp.01'],
    manipulativeIds: ['particle-model-lab'],
    objectives: [
      { id: 'obj-1', text: 'Describe particle motion in solids and liquids.' },
    ],
    narration: {
      language: 'en-GB',
      sections: [
        {
          id: 'sec-1',
          textBlockId: 'read-1',
          startMs: 0,
          endMs: 4000,
          text: 'All matter is made of moving particles.',
        },
      ],
    },
    blocks: [
      {
        id: 'watch-1',
        kind: 'video',
        title: 'Particles in motion',
        source: {
          kind: 'storyboard',
          label: 'Interactive particle storyboard',
          scenes: [
            {
              id: 'scene-solid',
              startMs: 0,
              endMs: 3000,
              title: 'Solid particles',
              caption: 'Particles in a solid vibrate in fixed positions.',
              visualKind: 'particles-solid',
              visualCaption: 'Water freezes at 0 °C.',
            },
            {
              id: 'scene-liquid',
              startMs: 3000,
              endMs: 6000,
              title: 'Liquid particles',
              caption: 'Particles in a liquid slide past each other.',
              visualKind: 'particles-liquid',
              checkpoint: {
                prompt: 'What happens when ice warms above 0 °C?',
                options: [
                  { id: 'melt', label: 'It melts into a liquid' },
                  { id: 'freeze', label: 'It freezes harder' },
                ],
                answerId: 'melt',
                explanation:
                  'Particles gain energy and move past one another, so ice melts at 0 °C.',
              },
            },
          ],
        },
        transcript: [
          {
            startMs: 0,
            endMs: 3000,
            text: 'Particles in a solid vibrate in fixed positions.',
          },
          {
            startMs: 3000,
            endMs: 6000,
            text: 'Particles in a liquid slide past each other.',
          },
        ],
      },
      {
        id: 'read-1',
        kind: 'text',
        title: 'Moving particles',
        paragraphs: [
          'Even in solid ice at 0 °C, particles are always vibrating.',
        ],
      },
      {
        id: 'callout-1',
        kind: 'callout',
        title: 'Remember',
        tone: 'remember',
        text: 'Solid particles vibrate on the spot.',
      },
      {
        id: 'example-1',
        kind: 'worked_example',
        title: 'Why sand pours',
        prompt: 'Explain why dry sand pours like a liquid.',
        steps: [
          {
            id: 'step-1',
            title: 'Look at each grain',
            explanation: 'Each grain of sand is a tiny solid.',
          },
        ],
      },
      {
        id: 'vocab-1',
        kind: 'vocabulary',
        title: 'Key words',
        terms: [
          {
            id: 'particle',
            term: 'Particle',
            definition: 'A tiny piece of matter.',
          },
        ],
      },
      {
        id: 'practice-1',
        kind: 'practice',
        title: 'Practise',
        questions: [
          {
            id: 'q1',
            kind: 'multiple_choice',
            objectiveCode: '4Cm.01',
            prompt: 'Which statement describes particles in a solid?',
            hint: 'Think about whether solid particles stay in place.',
            workedSolution:
              'Particles in a solid are tightly packed and vibrate in fixed positions.',
            correctFeedback: 'Correct. Solid particles vibrate in place.',
            options: [
              {
                id: 'a',
                label: 'They vibrate in fixed positions',
              },
              {
                id: 'b',
                label: 'They do not move at all',
                feedback: 'Particles in all states are in constant motion.',
              },
            ],
            answerId: 'a',
          },
        ],
      },
    ],
    requiredChecks: ['q1'],
    ...overrides,
  };
}

function buildSampleCatalogue(lessonOverrides: Record<string, unknown> = {}) {
  const docs = [
    {
      file: 'year-4.json',
      value: {
        schemaVersion: 1,
        kind: 'year',
        id: 'year-4',
        title: 'Year 4',
        order: 4,
        board: 'edexcel-iprimary',
        frameworkVersion: 'Edexcel iPrimary Science (2018)',
        gradeLevel: 4,
      },
    },
    {
      file: 'stage-4.json',
      value: {
        schemaVersion: 1,
        kind: 'year',
        id: 'stage-4',
        title: 'Stage 4',
        order: 4,
        board: 'cambridge-primary',
        frameworkVersion: 'Cambridge Primary Science (0097)',
        gradeLevel: 4,
      },
    },
    {
      file: 'edexcel-y4-science.json',
      value: {
        schemaVersion: 1,
        kind: 'subject',
        id: 'science',
        yearId: 'year-4',
        title: 'Science',
        order: 1,
        board: 'edexcel-iprimary',
        frameworkVersion: 'Edexcel iPrimary Science (2018)',
        gradeLevel: 4,
        accent: 'orange',
        icon: 'flask',
        status: 'available',
        units: [
          {
            id: 'states-of-matter',
            title: 'States of matter',
            order: 1,
            strand: 'chemistry',
            canonicalTopicId: 'states-of-matter-water-changes',
            lessons: [
              makeScienceLesson({
                id: 'y4-edexcel-states',
                title: 'Solids, liquids and gases',
                board: 'edexcel-iprimary',
                frameworkVersion: 'Edexcel iPrimary Science (2018)',
                objectiveCodes: ['C4.1A'],
              }),
            ],
          },
        ],
      },
    },
    {
      file: 'cambridge-s4-science.json',
      value: {
        schemaVersion: 1,
        kind: 'subject',
        id: 'science',
        yearId: 'stage-4',
        title: 'Science',
        order: 1,
        board: 'cambridge-primary',
        frameworkVersion: 'Cambridge Primary Science (0097)',
        gradeLevel: 4,
        accent: 'prussian',
        icon: 'flask',
        status: 'available',
        units: [
          {
            id: 'chemistry-states',
            title: 'Materials and States',
            order: 1,
            strand: 'chemistry',
            canonicalTopicId: 'states-of-matter-water-changes',
            lessons: [makeScienceLesson(lessonOverrides)],
          },
        ],
      },
    },
  ];
  return makeCatalogue(docs);
}

test('multi-board catalogue supports storyboard schema, board filtering, and 5-segment + 4-segment routes', () => {
  const catalogue = buildSampleCatalogue();
  assert.deepEqual(catalogue.boards, ['edexcel-iprimary', 'cambridge-primary']);
  assert.equal(catalogue.allLessons().length, 2);
  assert.equal(
    catalogue.lessonsByCanonicalTopic('states-of-matter-water-changes').length,
    2,
  );

  const cambridgeRoot = buildLearningNavigation(catalogue, '', {
    board: 'cambridge-primary',
  });
  assert.deepEqual(
    cambridgeRoot?.cards.map((c) => c.path),
    ['stage-4'],
  );

  const fiveSeg = buildLearningNavigation(
    catalogue,
    'cambridge-primary/stage-4/science/chemistry-states/s4-cambridge-states',
  );
  assert.equal(fiveSeg?.title, 'Particle model of solids and liquids');
  assert.equal(fiveSeg?.metadata?.board, 'cambridge-primary');
  assert.deepEqual(fiveSeg?.metadata?.objectiveCodes, ['4Cm.01', '4Cp.01']);

  const fourSeg = buildLearningNavigation(
    catalogue,
    'stage-4/science/chemistry-states/s4-cambridge-states',
  );
  assert.equal(fourSeg?.title, 'Particle model of solids and liquids');

  const resolved = resolveLessonAddress(
    catalogue,
    'edexcel-iprimary/grade-4/science/states-of-matter/y4-edexcel-states',
  );
  assert.equal(resolved?.lessonId, 'y4-edexcel-states');
  assert.equal(resolved?.board, 'edexcel-iprimary');

  assert.deepEqual(validateScienceCatalogue(catalogue), []);
});

test('multi-board catalogue supports Sri Lankan National Syllabus and multi-syllabus lessons', () => {
  const catalogue = buildSampleCatalogue({
    boards: ['edexcel-iprimary', 'cambridge-primary', 'sri-lanka-national'],
  });
  assert.deepEqual(catalogue.boards, [
    'edexcel-iprimary',
    'cambridge-primary',
    'sri-lanka-national',
  ]);
  const cambridgeLesson = catalogue
    .allLessons()
    .find((entry) => entry.lesson.id === 's4-cambridge-states');
  assert.deepEqual(cambridgeLesson?.boards, [
    'edexcel-iprimary',
    'cambridge-primary',
    'sri-lanka-national',
  ]);
});

test('science validator rejects non-metric units and unregistered manipulatives', () => {
  const catalogue = buildSampleCatalogue({
    manipulativeIds: ['unknown-widget'],
    blocks: makeScienceLesson().blocks.map((block) =>
      block.kind === 'text'
        ? {
            ...block,
            paragraphs: [
              'Water boils at 212 degrees Fahrenheit and 12 inches deep.',
            ],
          }
        : block,
    ),
  });
  const issues = validateScienceCatalogue(catalogue, { strictCoverage: true });
  assert.ok(
    issues.some((i) => i.message.includes('Fahrenheit')),
    'expected Fahrenheit rejection',
  );
  assert.ok(
    issues.some((i) => i.message.includes('inch')),
    'expected inch rejection',
  );
  assert.ok(
    issues.some((i) => i.message.includes('unregistered manipulative')),
    'expected manipulative rejection',
  );
  assert.ok(
    issues.some((i) => i.message.includes('at least 6 practice questions')),
    'expected strict question count rejection',
  );
});
