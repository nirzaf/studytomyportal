import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { parseContentDocument } from './schema';
import { getDistractorFeedback, initialOrder, scorePractice } from './scoring';

function wrapLesson(questions: unknown[], requiredChecks: string[]) {
  return parseContentDocument({
    file: 'science-practice-fixture.json',
    field: '$',
    value: {
      schemaVersion: 1,
      kind: 'subject',
      id: 'science',
      yearId: 'year-4',
      title: 'Science',
      order: 1,
      board: 'edexcel-iprimary',
      gradeLevel: 4,
      accent: 'orange',
      icon: 'flask',
      status: 'available',
      units: [
        {
          id: 'circuits',
          title: 'Electricity',
          order: 1,
          strand: 'physics',
          lessons: [
            {
              id: 'y4-circuits-fixture',
              title: 'Circuits fixture',
              order: 1,
              contentVersion: 1,
              assessmentVersion: 1,
              mapping: 'needs_review',
              objectives: [{ id: 'obj-1', text: 'Test all formats' }],
              narration: {
                language: 'en-GB',
                sections: [
                  {
                    id: 's1',
                    textBlockId: 't1',
                    startMs: 0,
                    endMs: 3000,
                    text: 'Read this science note.',
                  },
                ],
              },
              blocks: [
                {
                  id: 'v1',
                  kind: 'video',
                  title: 'Watch',
                  source: {
                    kind: 'storyboard',
                    label: 'Storyboard',
                    scenes: [
                      {
                        id: 'sc1',
                        startMs: 0,
                        endMs: 3000,
                        title: 'Scene 1',
                        caption: 'A complete circuit lights the lamp.',
                        visualKind: 'circuit',
                      },
                    ],
                  },
                  transcript: [
                    {
                      startMs: 0,
                      endMs: 3000,
                      text: 'A complete circuit lights the lamp.',
                    },
                  ],
                },
                {
                  id: 't1',
                  kind: 'text',
                  title: 'Read',
                  paragraphs: ['Metals conduct electricity.'],
                },
                {
                  id: 'c1',
                  kind: 'callout',
                  title: 'Tip',
                  tone: 'tip',
                  text: 'Check for breaks.',
                },
                {
                  id: 'w1',
                  kind: 'worked_example',
                  title: 'Example',
                  prompt: 'Test copper.',
                  steps: [
                    {
                      id: 'st1',
                      title: 'Step 1',
                      explanation: 'Close the switch.',
                    },
                  ],
                },
                {
                  id: 'voc1',
                  kind: 'vocabulary',
                  title: 'Words',
                  terms: [
                    {
                      id: 'conductor',
                      term: 'Conductor',
                      definition: 'Allows electricity to flow.',
                    },
                  ],
                },
                {
                  id: 'p1',
                  kind: 'practice',
                  title: 'Practice',
                  questions,
                },
              ],
              requiredChecks,
            },
          ],
        },
      ],
    },
  });
}

test('all 6 new Science practice interaction types + MCQ distractor feedback decode and grade accurately', () => {
  const doc = wrapLesson(
    [
      {
        id: 'q-mcq',
        kind: 'multiple_choice',
        prompt: 'Why does a plastic spoon fail to light the bulb?',
        hint: 'Think about conductors and insulators.',
        workedSolution: 'Plastic is an electrical insulator.',
        correctFeedback: 'Correct. Plastic is an insulator.',
        options: [
          { id: 'insulator', label: 'Plastic is an electrical insulator' },
          {
            id: 'battery',
            label: 'Plastic absorbs all the battery',
            feedback:
              'Insulators do not absorb electricity; they block charges from flowing.',
          },
        ],
        answerId: 'insulator',
      },
      {
        id: 'q-sort',
        kind: 'classify_sort',
        prompt: 'Sort each material.',
        hint: 'Metals usually conduct.',
        workedSolution: 'Copper conducts; rubber insulates.',
        correctFeedback: 'Sorted accurately.',
        buckets: [
          { id: 'cond', label: 'Conductor' },
          { id: 'ins', label: 'Insulator' },
        ],
        items: [
          { id: 'copper', label: 'Copper' },
          { id: 'rubber', label: 'Rubber' },
        ],
        answer: [
          { itemId: 'copper', bucketId: 'cond' },
          { itemId: 'rubber', bucketId: 'ins' },
        ],
      },
      {
        id: 'q-diag',
        kind: 'diagram_label',
        prompt: 'Label the flower.',
        hint: 'Anther makes pollen.',
        workedSolution: 'Match petal and anther.',
        correctFeedback: 'Flower labelled!',
        diagramKind: 'flower',
        hotspots: [
          { id: 'petal', label: 'Bright leaf' },
          { id: 'anther', label: 'Pollen tip' },
        ],
        terms: [
          { id: 't-petal', label: 'Petal' },
          { id: 't-anther', label: 'Anther' },
        ],
        answer: [
          { hotspotId: 'petal', termId: 't-petal' },
          { hotspotId: 'anther', termId: 't-anther' },
        ],
      },
      {
        id: 'q-fair',
        kind: 'fair_test_designer',
        prompt: 'Design a fair test for dissolving sugar.',
        hint: 'Change only water temperature.',
        workedSolution:
          'Change temperature, measure time in s, keep volume and mass the same.',
        correctFeedback: 'Great fair test design!',
        scenario: 'Does warm water dissolve sugar faster than cold water?',
        variables: [
          { id: 'temp', label: 'Water temperature (°C)' },
          { id: 'time', label: 'Time to dissolve (s)' },
          { id: 'mass', label: 'Mass of sugar (10 g)' },
        ],
        independentId: 'temp',
        dependentId: 'time',
        controlIds: ['mass'],
      },
      {
        id: 'q-seq',
        kind: 'sequence_order',
        prompt: 'Order the steps to separate salt and sand.',
        hint: 'Dissolve before filtering.',
        workedSolution: 'Add water, filter out sand, evaporate water.',
        correctFeedback: 'Sequence correct!',
        items: [
          { id: 'water', label: 'Add water' },
          { id: 'filter', label: 'Filter out sand' },
          { id: 'evap', label: 'Evaporate water' },
        ],
        answerIds: ['water', 'filter', 'evap'],
      },
      {
        id: 'q-manip',
        kind: 'manipulative_task',
        prompt: 'Close the switch and test copper.',
        hint: 'Both switchClosed and testMaterial matter.',
        workedSolution: 'Set switchClosed to true and testMaterial to copper.',
        correctFeedback: 'Circuit complete!',
        manipulativeId: 'circuit-builder',
        expectedKey: 'switchClosed',
        expectedValue: 'true',
        secondExpectedKey: 'testMaterial',
        secondExpectedValue: 'copper',
      },
      {
        id: 'q-data',
        kind: 'data_interpretation',
        prompt: 'Spot the anomaly and choose the conclusion.',
        hint: 'Look for the value that breaks the trend.',
        workedSolution:
          'Trial 3 (99 cm) is anomalous; felt gives shorter distances.',
        correctFeedback: 'Accurate data conclusion.',
        chartType: 'bar',
        title: 'Block distance on felt',
        xLabel: 'Trial',
        yLabel: 'Distance',
        unit: 'cm',
        rows: [
          { id: 'r1', label: 'Trial 1', value: 18 },
          { id: 'r2', label: 'Trial 2', value: 20 },
          { id: 'r3', label: 'Trial 3', value: 99 },
          { id: 'r4', label: 'Trial 4', value: 19 },
        ],
        options: [
          { id: 'c1', label: 'Most trials stopped around 19 cm' },
          {
            id: 'c2',
            label: 'Felt makes blocks go 99 cm',
            feedback:
              'One outlier reading should be re-tested, not used as the rule.',
          },
        ],
        answerId: 'c1',
        anomalyRowId: 'r3',
      },
    ],
    ['q-mcq', 'q-sort', 'q-diag', 'q-fair', 'q-seq', 'q-manip', 'q-data'],
  );

  assert.equal(doc.kind, 'subject');
  if (doc.kind !== 'subject') return;
  const practiceBlock = doc.units[0].lessons[0].blocks.find(
    (b) => b.kind === 'practice',
  );
  assert.ok(practiceBlock && practiceBlock.kind === 'practice');
  const qs = practiceBlock.questions;

  // 1. MCQ distractor feedback
  assert.equal(scorePractice(qs[0], 'battery'), 'incorrect');
  assert.equal(
    getDistractorFeedback(qs[0], 'battery'),
    'Insulators do not absorb electricity; they block charges from flowing.',
  );

  // 2. Classify sort
  assert.equal(scorePractice(qs[1], { copper: 'cond' }), 'incomplete');
  assert.equal(
    scorePractice(qs[1], { copper: 'ins', rubber: 'cond' }),
    'incorrect',
  );
  assert.equal(
    scorePractice(qs[1], { copper: 'cond', rubber: 'ins' }),
    'correct',
  );

  // 3. Diagram label
  assert.equal(
    scorePractice(qs[2], { petal: 't-petal', anther: 't-anther' }),
    'correct',
  );

  // 4. Fair test designer
  assert.equal(
    scorePractice(qs[3], {
      temp: 'independent',
      time: 'dependent',
      mass: 'control',
    }),
    'correct',
  );
  assert.equal(
    scorePractice(qs[3], {
      temp: 'control',
      time: 'dependent',
      mass: 'independent',
    }),
    'incorrect',
  );

  // 5. Sequence order
  const seqQ = qs[4];
  assert.equal(seqQ.kind, 'sequence_order');
  if (seqQ.kind === 'sequence_order') {
    assert.notDeepEqual(initialOrder(seqQ), ['water', 'filter', 'evap']);
  }
  assert.equal(scorePractice(qs[4], ['water', 'filter', 'evap']), 'correct');

  // 6. Manipulative task
  assert.equal(scorePractice(qs[5], { switchClosed: 'true' }), 'incomplete');
  assert.equal(
    scorePractice(qs[5], { switchClosed: 'true', testMaterial: 'copper' }),
    'correct',
  );

  // 7. Data interpretation
  assert.equal(
    scorePractice(qs[6], { optionId: 'c2', anomalyId: 'r3' }),
    'incorrect',
  );
  assert.equal(
    getDistractorFeedback(qs[6], { optionId: 'c2', anomalyId: 'r3' }),
    'One outlier reading should be re-tested, not used as the rule.',
  );
  assert.equal(
    scorePractice(qs[6], { optionId: 'c1', anomalyId: 'r3' }),
    'correct',
  );
});
