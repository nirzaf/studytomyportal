import { sha256Hex } from './hash';
import { curriculumManifest } from './manifest';
import type {
  InteractiveManipulativeSpec,
  LearningObjective,
  LessonBlock,
  LessonDefinition,
  LessonId,
  MasteryRule,
  Nine,
  ObjectiveId,
  PauseGate,
  PracticeGenerator,
  SceneRole,
  SceneSpec,
  TimelineCue,
} from './types';

export const STANDARD_SCENE_DURATIONS_MS: Nine<number> = [
  20_000, 30_000, 40_000, 50_000, 50_000, 40_000, 35_000, 75_000, 20_000,
];

const SCENE_ROLES: Nine<SceneRole> = [
  'hook',
  'prerequisite',
  'model',
  'worked-a',
  'worked-b',
  'explore',
  'misconception',
  'check',
  'summary',
];

const SCENE_TITLES: Nine<string> = [
  'Big Idea & Context',
  'What We Already Know',
  'Visual Model',
  'Worked Example A',
  'Worked Example B',
  'Interactive Exploration',
  'Watch Out! Common Mistake',
  'Knowledge Check',
  'Lesson Summary',
];

export interface ObjectiveAuthorSpec {
  id: ObjectiveId;
  text: string;
  prerequisiteIds?: readonly ObjectiveId[];
  wrongReasoning: string;
  correction: string;
  generator: PracticeGenerator;
}

export interface LessonAuthorSpec {
  id: LessonId;
  contentVersion?: string;
  objectives: readonly ObjectiveAuthorSpec[];
  vocabulary: readonly { term: string; definition: string }[];
  manipulatives: readonly InteractiveManipulativeSpec[];
  hookText: string;
  priorKnowledge?: string;
  learnerAims?: readonly [string, string?];
  modelSteps?: readonly [string, string, string];
  recapPoints?: readonly [string, string, string];
  modelSummary: string;
  extensionNote: string;
}

export function masteryRuleFor(id: ObjectiveId): MasteryRule {
  if (id === 'L40-A') {
    return {
      kind: 'finite-bank',
      requiredBankKeys: [
        'cube-cross',
        'cuboid-2x3x4',
        'triangular-prism-345-l2',
      ],
      minimumSessions: 2,
      requiresAppliedSuccess: true,
    };
  }
  return {
    kind: 'rolling',
    windowSize: 5,
    requiredCorrect: 4,
    minimumSessions: 2,
    requiresAppliedSuccess: true,
  };
}

function makeCue(
  lessonId: LessonId,
  sceneId: string,
  cueSuffix: string,
  startMs: number,
  endMs: number,
  rawText: string,
  style: TimelineCue['style'],
  sfx: TimelineCue['sfx'] = null,
): TimelineCue {
  const trimmed = rawText.trim().slice(0, 440);
  const hashPayload = JSON.stringify({
    locale: 'en-GB',
    voiceNeutralText: trimmed,
  });
  return {
    id: `${sceneId}-${cueSuffix}`,
    lessonId,
    sceneId,
    startMs,
    endMs,
    text: trimmed,
    style,
    sfx,
    spokenTextHash: sha256Hex(hashPayload),
  };
}

/**
 * Builds a validated 9-scene LessonDefinition (360s) aligned with curriculumManifest and generators.
 */
export function buildStandardLesson(spec: LessonAuthorSpec): LessonDefinition {
  const summary = curriculumManifest.lessons.find((l) => l.id === spec.id);
  if (!summary) {
    throw new RangeError(`Lesson ${spec.id} is not registered in manifest.`);
  }
  const contentVersion = spec.contentVersion ?? '1.0.0';
  const objById = new Map(spec.objectives.map((o) => [o.id, o]));

  const objectives: LearningObjective[] = summary.objectiveIds.map((oid) => {
    const author = objById.get(oid);
    if (!author) {
      throw new Error(`Missing authored objective ${oid} for ${spec.id}.`);
    }
    return {
      id: oid,
      text: author.text,
      references: summary.references,
      prerequisiteIds: author.prerequisiteIds ?? [],
      generatorId: author.generator.id,
      masteryRule: masteryRuleFor(oid),
      misconceptionIds: [`${oid}-m1`],
      releaseRequired: true,
    };
  });

  const misconceptions = spec.objectives.map((author) => ({
    id: `${author.id}-m1`,
    objectiveId: author.id,
    wrongReasoning: author.wrongReasoning,
    correction: author.correction,
  }));

  const workedExamples = spec.objectives.flatMap((author) => {
    const q1 = author.generator.generate({
      seed: 20261206,
      index: 0,
      contentVersion,
      mode: 'guided',
      difficulty: 'foundation',
      demand: 'fluency',
    });
    const q2 = author.generator.generate({
      seed: 20261206,
      index: 1,
      contentVersion,
      mode: 'guided',
      difficulty: 'standard',
      demand: 'application',
    });
    return [
      { id: `${author.id}-ex1`, objectiveId: author.id, question: q1 },
      { id: `${author.id}-ex2`, objectiveId: author.id, question: q2 },
    ];
  });

  const baseManip = spec.manipulatives[0];
  if (!baseManip) {
    throw new Error(`Lesson ${spec.id} requires at least one manipulative.`);
  }

  const exploreGateId = `${spec.id}-gate-explore`;
  const checkGateId = `${spec.id}-gate-check`;
  const firstObj = spec.objectives[0];

  const gates: PauseGate[] = [
    {
      id: exploreGateId,
      atMs: 230_000,
      kind: 'explore',
      questions: [
        {
          objectiveId: firstObj.id,
          generatorId: firstObj.generator.id,
          seed: 20261206,
          index: 3,
        },
      ],
      allowReveal: true,
    },
    {
      id: checkGateId,
      atMs: 340_000,
      kind: 'knowledge-check',
      questions: spec.objectives.slice(0, 3).map((obj, idx) => ({
        objectiveId: obj.id,
        generatorId: obj.generator.id,
        seed: 20261206,
        index: 4 + idx,
      })),
      allowReveal: true,
    },
  ];

  const cues: TimelineCue[] = [];
  const scenesList: SceneSpec[] = [];
  const workedModels: InteractiveManipulativeSpec[] = [];
  let cursor = 0;

  for (let i = 0; i < 9; i += 1) {
    const dur = STANDARD_SCENE_DURATIONS_MS[i];
    const startMs = cursor;
    const endMs = cursor + dur;
    cursor = endMs;
    const midMs = startMs + Math.floor(dur / 2);
    const sceneId = `${spec.id}-s${i + 1}`;
    const role = SCENE_ROLES[i];
    const topicModel =
      spec.manipulatives[i % spec.manipulatives.length] ?? baseManip;
    const exA = workedExamples[0]?.question;
    const complementaryExample = spec.learnerAims
      ? workedExamples.find(
          (example) => example.objectiveId === spec.objectives[1]?.id,
        )
      : undefined;
    const exB =
      complementaryExample?.question ?? workedExamples[1]?.question ?? exA;
    const exampleModel =
      role === 'worked-a'
        ? exA.stimulus
        : role === 'worked-b'
          ? exB.stimulus
          : null;
    const manip = exampleModel
      ? { ...exampleModel, id: `${spec.id.toLowerCase()}-${role}-model` }
      : topicModel;
    if (exampleModel) workedModels.push(manip);
    const misc = misconceptions[0];
    const aims = spec.learnerAims ?? [firstObj.text];
    const recap = spec.recapPoints ?? [
      spec.modelSummary,
      misc.correction,
      'Try another question and explain how you know.',
    ];

    let cue1Text = '';
    let cue2Text = '';
    const blocks: LessonBlock[] = [];

    switch (role) {
      case 'hook':
        cue1Text = spec.hookText;
        cue2Text = aims.filter((aim): aim is string => Boolean(aim)).join(' ');
        blocks.push(
          { kind: 'paragraph', text: spec.hookText },
          {
            kind: 'list',
            items: aims.filter((aim): aim is string => Boolean(aim)),
          },
        );
        break;
      case 'prerequisite':
        cue1Text = spec.priorKnowledge ?? 'Start with what you already know.';
        cue2Text = `Keep ${spec.vocabulary[0]?.term ?? 'key terms'} in mind: ${spec.vocabulary[0]?.definition ?? ''}`;
        blocks.push({
          kind: 'paragraph',
          text: cue1Text,
        });
        break;
      case 'model':
        cue1Text = spec.modelSteps?.[0] ?? spec.modelSummary;
        cue2Text = spec.modelSteps
          ? spec.modelSteps.slice(1).join(' ')
          : 'Use the model to explain the rule in your own words.';
        blocks.push(
          spec.modelSteps
            ? { kind: 'list', items: spec.modelSteps }
            : { kind: 'paragraph', text: spec.modelSummary },
        );

        break;
      case 'worked-a':
        cue1Text = `Example one: ${exA.prompt}`;
        cue2Text =
          exA.solution.map((s) => s.text).join(' ') ||
          'Follow each step carefully in order.';
        blocks.push({ kind: 'paragraph', text: exA.prompt });
        for (const step of exA.solution) {
          blocks.push({ kind: 'paragraph', text: step.text });
          if (step.equation)
            blocks.push({ kind: 'equation', text: step.equation });
        }
        break;
      case 'worked-b':
        cue1Text = `Now let us try a second example: ${exB.prompt}`;
        cue2Text =
          exB.solution.map((s) => s.text).join(' ') ||
          'Check that our final value and unit make sense.';
        blocks.push({ kind: 'paragraph', text: exB.prompt });
        for (const step of exB.solution) {
          blocks.push({ kind: 'paragraph', text: step.text });
          if (step.equation)
            blocks.push({ kind: 'equation', text: step.equation });
        }
        break;
      case 'explore':
        cue1Text = `Your turn to explore using the interactive visual diagram.`;
        cue2Text = `Try the quick exploration question before continuing.`;
        blocks.push({
          kind: 'paragraph',
          text: 'Interact with the visual model, then complete the pause gate check.',
        });
        break;
      case 'misconception':
        cue1Text = `Watch out for this common mistake: ${misc.wrongReasoning}`;
        cue2Text = `Instead, remember: ${misc.correction}`;
        blocks.push({
          kind: 'paragraph',
          text: `Pitfall: ${misc.wrongReasoning}`,
        });
        blocks.push({ kind: 'paragraph', text: `Fix: ${misc.correction}` });
        break;
      case 'check':
        cue1Text = `Time for our knowledge check across ${summary.title}.`;
        cue2Text = `Read each prompt carefully and check any units before submitting.`;
        blocks.push({
          kind: 'list',
          items: spec.objectives.map((o) => o.text),
        });
        break;
      case 'summary':
        cue1Text = recap[0];
        cue2Text = recap.slice(1).join(' ');
        blocks.push({ kind: 'list', items: recap });
        break;
    }

    const c1 = makeCue(
      spec.id,
      sceneId,
      'c1',
      startMs,
      midMs,
      cue1Text,
      i === 0 || i === 8 ? 'warm' : 'precise',
      i === 0 ? 'chime' : i === 8 ? 'complete' : null,
    );
    const c2 = makeCue(
      spec.id,
      sceneId,
      'c2',
      midMs,
      endMs,
      cue2Text,
      i === 6 ? 'reflective' : 'precise',
      i === 6 ? 'tick' : null,
    );
    cues.push(c1, c2);

    scenesList.push({
      id: sceneId,
      number: i + 1,
      role,
      title: SCENE_TITLES[i],
      startMs,
      endMs,
      objectiveIds: summary.objectiveIds,
      blocks,
      visual: {
        renderer: 'manipulative',
        frames: [
          {
            atMs: 0,
            spec: manip,
            emphasisIds: [],
          },
          {
            atMs: Math.floor(dur / 2),
            spec: { ...manip, showAnswer: i >= 3 },
            emphasisIds: [],
          },
        ],
      },
      cueIds: [c1.id, c2.id],
      gateIds:
        role === 'explore'
          ? [exploreGateId]
          : role === 'check'
            ? [checkGateId]
            : [],
    });
  }

  return {
    ...summary,
    instructionalMs: cursor,
    contentVersion,
    objectives,
    vocabulary: spec.vocabulary,
    scenes: scenesList as unknown as Nine<SceneSpec>,
    cues,
    gates,
    workedExamples,
    practiceGeneratorIds: objectives.map((o) => o.generatorId),
    manipulatives: [...spec.manipulatives, ...workedModels],
    misconceptions,
    transcript: cues.map((c) => ({ kind: 'paragraph', text: c.text })),
    extensionNotes: [{ kind: 'paragraph', text: spec.extensionNote }],
  };
}
