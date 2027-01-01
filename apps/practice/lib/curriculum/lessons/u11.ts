import type { LessonDefinition, Nine, SceneSpec } from '../types';
import {
  getL35TimelineCues,
  L35_PAUSE_GATES,
  LEGACY_ANGLES_META,
  LEGACY_ANGLES_SCENES,
  LEGACY_ANGLES_TOTAL_DURATION_SEC,
} from '../legacy-angles';
import { curriculumManifest } from '../manifest';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL35A,
  genL35B,
  genL35C,
  genL35D,
  genL35E,
  genL35F,
  genL36A,
  genL36B,
  genL36C,
} from '../../practice/generators/u11';

const LEGACY_ROLES: Nine<SceneSpec['role']> = [
  'hook',
  'model',
  'prerequisite',
  'worked-a',
  'worked-b',
  'explore',
  'misconception',
  'check',
  'summary',
];

function buildPreservedL35(): LessonDefinition {
  const summary = curriculumManifest.lessons.find((l) => l.id === 'L35')!;
  const cues = getL35TimelineCues();
  const gens = [genL35A, genL35B, genL35C, genL35D, genL35E, genL35F];
  const texts: Record<string, { text: string; wrong: string; fix: string }> = {
    'L35-A': {
      text: 'Understand what an angle is and identify its vertex, arms, and turn in degrees.',
      wrong: 'Thinking longer ray arms mean a larger angle.',
      fix: 'Angle size measures only the amount of turn between rays, not arm length.',
    },
    'L35-B': {
      text: 'Classify zero, acute, right, obtuse, straight, reflex, and full-turn angles.',
      wrong: 'Calling angles between 180° and 360° obtuse instead of reflex.',
      fix: 'Obtuse sits strictly between 90° and 180°; reflex lies strictly between 180° and 360°.',
    },
    'L35-C': {
      text: 'Use both inner and outer scales on a 180° protractor by locating 0° on the baseline.',
      wrong:
        'Reading from 180° instead of starting from 0° on the baseline ray.',
      fix: 'Follow the ray pointing to 0° — use the inner scale on the right, outer scale on the left.',
    },
    'L35-D': {
      text: 'Measure acute and obtuse angles accurately using a protractor.',
      wrong: 'Misaligning the protractor centre dot off the vertex.',
      fix: 'Lock the protractor centre precisely on the vertex before reading degrees from 0°.',
    },
    'L35-E': {
      text: 'Draw angles of given degree sizes using a baseline and protractor.',
      wrong:
        'Marking the supplementary angle (180° − target) on the wrong scale.',
      fix: 'Count forward from 0° and verify visually whether your target angle is acute or obtuse.',
    },
    'L35-F': {
      text: 'Calculate reflex angles by subtracting the smaller angle from 360°.',
      wrong:
        'Subtracting from 180° instead of 360° when finding a reflex angle.',
      fix: 'Full turn around a point is 360°, so reflex = 360° − interior angle.',
    },
  };

  const objectives = summary.objectiveIds.map((oid, idx) => ({
    id: oid,
    text: texts[oid].text,
    references: summary.references,
    prerequisiteIds: [],
    generatorId: gens[idx].id,
    masteryRule: {
      kind: 'rolling' as const,
      windowSize: 5 as const,
      requiredCorrect: 4 as const,
      minimumSessions: 2 as const,
      requiresAppliedSuccess: true as const,
    },
    misconceptionIds: [`${oid}-m1`],
    releaseRequired: true as const,
  }));

  const misconceptions = summary.objectiveIds.map((oid) => ({
    id: `${oid}-m1`,
    objectiveId: oid,
    wrongReasoning: texts[oid].wrong,
    correction: texts[oid].fix,
  }));

  const workedExamples = gens.flatMap((gen, idx) => [
    {
      id: `${summary.objectiveIds[idx]}-ex1`,
      objectiveId: summary.objectiveIds[idx],
      question: gen.generate({
        seed: 20261206,
        index: 0,
        contentVersion: '1.0.0',
        mode: 'guided',
        difficulty: 'foundation',
        demand: 'fluency',
      }),
    },
    {
      id: `${summary.objectiveIds[idx]}-ex2`,
      objectiveId: summary.objectiveIds[idx],
      question: gen.generate({
        seed: 20261206,
        index: 1,
        contentVersion: '1.0.0',
        mode: 'guided',
        difficulty: 'standard',
        demand: 'application',
      }),
    },
  ]);

  const scenes = LEGACY_ANGLES_SCENES.map((s, idx) => ({
    id: s.id,
    number: s.number,
    role: LEGACY_ROLES[idx],
    title: s.title,
    startMs: s.startSec * 1000,
    endMs: s.endSec * 1000,
    objectiveIds: summary.objectiveIds,
    blocks:
      s.number === 1
        ? [
            {
              kind: 'paragraph' as const,
              text: 'Swing a door open a little, then wider. The door is the same length, but the turn changes.',
            },
            {
              kind: 'list' as const,
              items: [
                'I can name common angle types and compare their turns.',
                'I can line up a protractor to measure or draw an angle.',
              ],
            },
          ]
        : s.number === 9
          ? [
              {
                kind: 'list' as const,
                items: [
                  'An angle measures turn, not arm length.',
                  'A right angle is 90°. A full turn is 360°.',
                  'Centre the protractor, align the baseline and read from zero.',
                ],
              },
            ]
          : [{ kind: 'paragraph' as const, text: s.objective }],
    visual: {
      renderer: 'legacy-angles' as const,
      sceneNumber: (idx + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9,
    },
    cueIds: cues.filter((c) => c.sceneId === s.id).map((c) => c.id),
    gateIds: L35_PAUSE_GATES.filter(
      (g) => g.atMs >= s.startSec * 1000 && g.atMs <= s.endSec * 1000,
    ).map((g) => g.id),
  })) as unknown as Nine<SceneSpec>;

  return {
    ...summary,
    title: LEGACY_ANGLES_META.title,
    instructionalMs: LEGACY_ANGLES_TOTAL_DURATION_SEC * 1000,
    contentVersion: '1.0.0',
    objectives,
    vocabulary: [
      {
        term: 'Vertex',
        definition: 'The corner point where two rays meet to form an angle.',
      },
      {
        term: 'Degree (°)',
        definition: 'Unit measuring turn, with 360° in one full turn.',
      },
      {
        term: 'Protractor',
        definition:
          'Semicircular dual-scale instrument used to measure and draw angles.',
      },
      {
        term: 'Reflex angle',
        definition:
          'An angle strictly greater than 180° and strictly less than 360°.',
      },
    ],
    scenes,
    cues,
    gates: L35_PAUSE_GATES,
    workedExamples,
    practiceGeneratorIds: gens.map((g) => g.id),
    manipulatives: [
      {
        kind: 'protractor',
        id: 'l35-pro',
        label: 'Interactive 180° Protractor',
        instructions: 'Align centre dot with vertex and read from 0°.',
        mode: 'explore',
        showAnswer: false,
        purpose: 'measure',
        vertex: { x: 640, y: 400 },
        baseDeg: 0,
        sweepDeg: 60,
        radius: 170,
        showInstrument: true,
        showNumericAngle: true,
      },
    ],
    misconceptions,
    transcript: cues.map((c) => ({ kind: 'paragraph' as const, text: c.text })),
    extensionNotes: [
      {
        kind: 'paragraph',
        text: 'To measure a reflex angle using a 180° protractor, measure the smaller interior angle first and subtract from 360°.',
      },
    ],
  };
}

export const lessons: readonly LessonDefinition[] = [
  buildPreservedL35(),
  buildStandardLesson({
    id: 'L36',
    objectives: [
      {
        id: 'L36-A',
        text: 'Calculate missing angles combining to a right angle (90°).',
        prerequisiteIds: ['L35-B'],
        wrongReasoning:
          'Subtracting from 100° instead of 90° for a right angle.',
        correction:
          'A right angle (quarter turn) is 90°, so missing = 90° − known.',
        generator: genL36A,
      },
      {
        id: 'L36-B',
        text: 'Calculate missing angles on a straight line (180°).',
        prerequisiteIds: ['L35-B', 'L36-A'],
        wrongReasoning:
          'Forgetting to add both known angles before subtracting from 180°.',
        correction: 'Angles on a straight line always total 180°.',
        generator: genL36B,
      },
      {
        id: 'L36-C',
        text: 'Calculate missing angles meeting around a full point (360°).',
        prerequisiteIds: ['L35-F', 'L36-B'],
        wrongReasoning:
          'Using 180° instead of 360° when angles go all the way around a point.',
        correction: 'A complete turn around a point totals 360°.',
        generator: genL36C,
      },
    ],
    vocabulary: [
      {
        term: 'Complementary (90°)',
        definition: 'Angles summing to a right angle of 90°.',
      },
      {
        term: 'Straight line (180°)',
        definition: 'Adjacent angles along a straight line summing to 180°.',
      },
      {
        term: 'Angles at a point (360°)',
        definition: 'Angles meeting completely around a vertex sum to 360°.',
      },
    ],
    manipulatives: [
      {
        kind: 'protractor',
        id: 'l36-pro',
        label: 'Straight Line & Point Angles',
        instructions: 'Explore missing angles around 90°, 180°, and 360°.',
        mode: 'explore',
        showAnswer: false,
        purpose: 'explore',
        vertex: { x: 640, y: 400 },
        baseDeg: 0,
        sweepDeg: 125,
        radius: 170,
        showInstrument: true,
        showNumericAngle: true,
      },
    ],
    hookText:
      'Two straight paths cross on a map. If one angle is 65 degrees, what can you find out about the angle beside it?',
    priorKnowledge:
      'A straight turn is 180 degrees. One complete turn is 360 degrees.',
    learnerAims: [
      'I can use 180 degrees to find a missing angle on a straight line.',
      'I can use 360 degrees to find a missing angle around a point.',
    ],
    modelSteps: [
      'Decide whether the marked angles fill a straight line or a full turn.',
      'Add the angles that are given.',
      'Subtract their total from 180 or 360. Add back to check.',
    ],
    recapPoints: [
      'Angles on a straight line add to 180 degrees.',
      'Angles around a point add to 360 degrees.',
      'Choose the total before subtracting.',
    ],
    modelSummary:
      'Right angle = 90°, straight line = 180°, full turn around a point = 360°.',
    extensionNote:
      'Notice how vertically opposite angles formed by two crossing straight lines are always equal!',
  }),
];
