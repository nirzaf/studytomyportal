import { getGenerator, hasGenerator } from '../practice/registry';
import { validateQuestion, validateStimulus } from '../practice/validate';
import { curriculumManifest, isRegisteredObjectiveId } from './manifest';
import type {
  CurriculumManifest,
  LessonDefinition,
  LessonId,
  ObjectiveId,
  SceneRole,
  ValidationIssue,
} from './types';

const EXPECTED_SCENE_ROLES: readonly SceneRole[] = [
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

export interface LessonValidationOptions {
  checkGenerators?: boolean;
  manifest?: CurriculumManifest;
}

/**
 * Validates that the lesson prerequisite graph (and objective graph if loaded) is acyclic.
 */
export function validatePrerequisiteDag(
  manifest: CurriculumManifest,
  lessons: readonly LessonDefinition[] = [],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const summaryAdj = new Map<LessonId, readonly LessonId[]>();
  for (const s of manifest.lessons) {
    summaryAdj.set(s.id, s.prerequisiteLessonIds);
  }

  const state = new Map<LessonId, 0 | 1 | 2>();
  const dfsLesson = (id: LessonId, trail: LessonId[]) => {
    const st = state.get(id) ?? 0;
    if (st === 1) {
      issues.push({
        path: `lessons.${id}.prerequisiteLessonIds`,
        code: 'prerequisite-cycle',
        message: `Lesson prerequisite cycle detected: ${[...trail, id].join(' -> ')}`,
      });
      return;
    }
    if (st === 2) return;
    state.set(id, 1);
    for (const prereq of summaryAdj.get(id) ?? []) {
      if (!summaryAdj.has(prereq)) {
        issues.push({
          path: `lessons.${id}.prerequisiteLessonIds`,
          code: 'unknown-prerequisite-lesson',
          message: `Unknown prerequisite lesson ${prereq}`,
        });
        continue;
      }
      dfsLesson(prereq, [...trail, id]);
    }
    state.set(id, 2);
  };

  for (const s of manifest.lessons) {
    if ((state.get(s.id) ?? 0) === 0) {
      dfsLesson(s.id, []);
    }
  }

  if (lessons.length > 0) {
    const objAdj = new Map<ObjectiveId, readonly ObjectiveId[]>();
    for (const lesson of lessons) {
      for (const obj of lesson.objectives) {
        objAdj.set(obj.id, obj.prerequisiteIds);
      }
    }
    const objState = new Map<ObjectiveId, 0 | 1 | 2>();
    const dfsObj = (id: ObjectiveId, trail: ObjectiveId[]) => {
      const st = objState.get(id) ?? 0;
      if (st === 1) {
        issues.push({
          path: `objectives.${id}.prerequisiteIds`,
          code: 'objective-prerequisite-cycle',
          message: `Objective prerequisite cycle detected: ${[...trail, id].join(' -> ')}`,
        });
        return;
      }
      if (st === 2) return;
      objState.set(id, 1);
      for (const pre of objAdj.get(id) ?? []) {
        if (!isRegisteredObjectiveId(pre)) {
          issues.push({
            path: `objectives.${id}.prerequisiteIds`,
            code: 'unknown-prerequisite-objective',
            message: `Unknown prerequisite objective ${pre}`,
          });
          continue;
        }
        dfsObj(pre, [...trail, id]);
      }
      objState.set(id, 2);
    };
    for (const id of objAdj.keys()) {
      if ((objState.get(id) ?? 0) === 0) {
        dfsObj(id, []);
      }
    }
  }

  return issues;
}

/**
 * Validates a single LessonDefinition against §2.2 and §4 structural and mathematical rules.
 */
export function validateLessonDefinition(
  lesson: LessonDefinition,
  options: LessonValidationOptions = {},
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const manifest = options.manifest ?? curriculumManifest;
  const checkGenerators = options.checkGenerators ?? true;
  const summary = manifest.lessons.find((l) => l.id === lesson.id);

  if (!summary) {
    issues.push({
      path: `${lesson.id}`,
      code: 'unregistered-lesson',
      message: `Lesson ${lesson.id} is not in the curriculum manifest.`,
    });
    return issues;
  }

  const base = lesson.id;
  if (!lesson.title.trim() || !lesson.shortDescription.trim()) {
    issues.push({
      path: `${base}.title`,
      code: 'empty-lesson-metadata',
      message: 'Lesson title and shortDescription must be nonempty.',
    });
  }
  if (!lesson.contentVersion.trim()) {
    issues.push({
      path: `${base}.contentVersion`,
      code: 'empty-content-version',
      message: 'contentVersion must be nonempty.',
    });
  }

  // Objectives must match manifest
  const expectedObjIds = summary.objectiveIds;
  const actualObjIds = lesson.objectives.map((o) => o.id);
  if (
    expectedObjIds.length !== actualObjIds.length ||
    expectedObjIds.some((id, idx) => id !== actualObjIds[idx])
  ) {
    issues.push({
      path: `${base}.objectives`,
      code: 'objective-list-mismatch',
      message: `Objectives for ${lesson.id} must match manifest order ${expectedObjIds.join(', ')}.`,
    });
  }

  const manipIds = new Set(lesson.manipulatives.map((m) => m.id));
  for (let i = 0; i < lesson.manipulatives.length; i += 1) {
    issues.push(
      ...validateStimulus(
        lesson.manipulatives[i],
        `${base}.manipulatives[${i}]`,
      ),
    );
  }

  // Validate objectives, worked examples, misconceptions, and generators
  const misconceptionIds = new Set(lesson.misconceptions.map((m) => m.id));
  for (const obj of lesson.objectives) {
    if (!obj.text.trim()) {
      issues.push({
        path: `${base}.objectives.${obj.id}.text`,
        code: 'empty-objective-text',
        message: 'Objective text must be nonempty.',
      });
    }
    if (obj.generatorId !== `${obj.id}.v1`) {
      issues.push({
        path: `${base}.objectives.${obj.id}.generatorId`,
        code: 'generator-id-mismatch',
        message: `Expected generatorId ${obj.id}.v1.`,
      });
    }
    if (obj.references.length === 0) {
      issues.push({
        path: `${base}.objectives.${obj.id}.references`,
        code: 'missing-objective-reference',
        message: 'Objective requires at least one CurriculumReference.',
      });
    }
    if (obj.misconceptionIds.length === 0) {
      issues.push({
        path: `${base}.objectives.${obj.id}.misconceptionIds`,
        code: 'missing-misconception-id',
        message: 'Objective requires at least one misconceptionId.',
      });
    }
    for (const mid of obj.misconceptionIds) {
      if (!misconceptionIds.has(mid)) {
        issues.push({
          path: `${base}.objectives.${obj.id}.misconceptionIds`,
          code: 'unresolved-misconception-id',
          message: `Misconception ${mid} is not defined in lesson.misconceptions.`,
        });
      }
    }
    if (obj.id === 'L40-A') {
      if (
        obj.masteryRule.kind !== 'finite-bank' ||
        obj.masteryRule.requiredBankKeys.length !== 3
      ) {
        issues.push({
          path: `${base}.objectives.L40-A.masteryRule`,
          code: 'invalid-l40a-mastery-rule',
          message: 'L40-A must use finite-bank masteryRule with 3 bank keys.',
        });
      }
    } else if (obj.masteryRule.kind !== 'rolling') {
      issues.push({
        path: `${base}.objectives.${obj.id}.masteryRule`,
        code: 'invalid-mastery-rule',
        message: 'Non-L40-A objectives must use rolling 4/5 masteryRule.',
      });
    }

    const objExamples = lesson.workedExamples.filter(
      (ex) => ex.objectiveId === obj.id,
    );
    if (objExamples.length < 2) {
      issues.push({
        path: `${base}.workedExamples`,
        code: 'insufficient-worked-examples',
        message: `Objective ${obj.id} requires at least 2 worked examples.`,
      });
    }
    for (const ex of objExamples) {
      for (const qIssue of validateQuestion(ex.question)) {
        issues.push({
          path: `${base}.workedExamples.${ex.id}.${qIssue.path}`,
          code: qIssue.code,
          message: qIssue.message,
        });
      }
    }

    if (checkGenerators) {
      if (!hasGenerator(obj.generatorId)) {
        issues.push({
          path: `${base}.practiceGeneratorIds`,
          code: 'missing-generator',
          message: `Generator ${obj.generatorId} is not registered.`,
        });
      } else {
        const gen = getGenerator(obj.generatorId);
        const sample = gen.generate({
          seed: 20261206,
          index: 1,
          contentVersion: lesson.contentVersion,
          mode: 'guided',
          difficulty: 'standard',
          demand: 'fluency',
        });
        for (const gi of [
          ...gen.validate(sample),
          ...validateQuestion(sample),
        ]) {
          issues.push({
            path: `${base}.generator.${obj.generatorId}.${gi.path}`,
            code: gi.code,
            message: gi.message,
          });
        }
      }
    }
  }

  for (const m of lesson.misconceptions) {
    if (!m.wrongReasoning.trim() || !m.correction.trim()) {
      issues.push({
        path: `${base}.misconceptions.${m.id}`,
        code: 'empty-misconception',
        message:
          'Misconception wrongReasoning and correction must be nonempty.',
      });
    }
  }

  if (lesson.vocabulary.length === 0) {
    issues.push({
      path: `${base}.vocabulary`,
      code: 'empty-vocabulary',
      message: 'Lesson requires vocabulary definitions.',
    });
  }
  if (lesson.transcript.length === 0) {
    issues.push({
      path: `${base}.transcript`,
      code: 'empty-transcript',
      message: 'Lesson transcript must be nonempty.',
    });
  }

  // Validate 9 contiguous scenes
  if (lesson.scenes.length !== 9) {
    issues.push({
      path: `${base}.scenes`,
      code: 'invalid-scene-count',
      message: 'Lesson must contain exactly 9 scenes.',
    });
  } else {
    let expectedStart = 0;
    for (let i = 0; i < 9; i += 1) {
      const scene = lesson.scenes[i];
      const expectedId =
        lesson.id === 'L35' ? `scene-${i + 1}` : `${lesson.id}-s${i + 1}`;
      if (scene.id !== expectedId) {
        issues.push({
          path: `${base}.scenes[${i}].id`,
          code: 'invalid-scene-id',
          message: `Expected scene id ${expectedId}, got ${scene.id}.`,
        });
      }
      if (scene.number !== i + 1) {
        issues.push({
          path: `${base}.scenes[${i}].number`,
          code: 'invalid-scene-number',
          message: `Expected scene number ${i + 1}, got ${scene.number}.`,
        });
      }
      if (lesson.id !== 'L35' && scene.role !== EXPECTED_SCENE_ROLES[i]) {
        issues.push({
          path: `${base}.scenes[${i}].role`,
          code: 'invalid-scene-role',
          message: `Expected role ${EXPECTED_SCENE_ROLES[i]}, got ${scene.role}.`,
        });
      }
      if (
        !Number.isInteger(scene.startMs) ||
        !Number.isInteger(scene.endMs) ||
        scene.startMs !== expectedStart ||
        scene.endMs <= scene.startMs
      ) {
        issues.push({
          path: `${base}.scenes[${i}]`,
          code: 'non-contiguous-scene-timing',
          message: `Scene ${scene.id} timing [${scene.startMs}, ${scene.endMs}] must be contiguous integer ms starting at ${expectedStart}.`,
        });
      }
      expectedStart = scene.endMs;

      if (!scene.title.trim() || scene.blocks.length === 0) {
        issues.push({
          path: `${base}.scenes[${i}]`,
          code: 'empty-scene-content',
          message: `Scene ${scene.id} requires title and lesson blocks.`,
        });
      }

      const sceneCues = lesson.cues.filter((c) => c.sceneId === scene.id);
      if (sceneCues.length < 2) {
        issues.push({
          path: `${base}.scenes[${i}].cueIds`,
          code: 'insufficient-scene-cues',
          message: `Scene ${scene.id} requires at least 2 narration cues.`,
        });
      }

      if (scene.visual.renderer === 'manipulative') {
        const frames = scene.visual.frames;
        if (frames.length === 0 || frames[0].atMs !== 0) {
          issues.push({
            path: `${base}.scenes[${i}].visual.frames`,
            code: 'invalid-first-keyframe',
            message: `Scene ${scene.id} first keyframe must start at local time 0.`,
          });
        }
        let prevAt = -1;
        for (let fi = 0; fi < frames.length; fi += 1) {
          const f = frames[fi];
          if (
            !Number.isInteger(f.atMs) ||
            f.atMs <= prevAt ||
            f.atMs >= scene.endMs - scene.startMs
          ) {
            issues.push({
              path: `${base}.scenes[${i}].visual.frames[${fi}]`,
              code: 'invalid-keyframe-time',
              message: `Keyframe atMs=${f.atMs} must be strictly increasing within scene duration.`,
            });
          }
          prevAt = f.atMs;
          if (!manipIds.has(f.spec.id)) {
            issues.push({
              path: `${base}.scenes[${i}].visual.frames[${fi}].spec.id`,
              code: 'unresolved-manipulative-id',
              message: `Manipulative id ${f.spec.id} is not registered in lesson.manipulatives.`,
            });
          }
          issues.push(
            ...validateStimulus(
              f.spec,
              `${base}.scenes[${i}].visual.frames[${fi}].spec`,
            ),
          );
        }
      }
    }
    if (expectedStart !== lesson.instructionalMs) {
      issues.push({
        path: `${base}.instructionalMs`,
        code: 'instructional-duration-mismatch',
        message: `Last scene ends at ${expectedStart}ms, expected instructionalMs=${lesson.instructionalMs}ms.`,
      });
    }
  }

  // Validate cues (contiguous ordering, bounds within scene, max 450 chars, valid hash)
  const sceneById = new Map(lesson.scenes.map((s) => [s.id, s]));
  const sortedCues = [...lesson.cues].sort((a, b) => a.startMs - b.startMs);
  for (let i = 0; i < sortedCues.length; i += 1) {
    const cue = sortedCues[i];
    const scene = sceneById.get(cue.sceneId);
    if (!scene) {
      issues.push({
        path: `${base}.cues.${cue.id}`,
        code: 'cue-unknown-scene',
        message: `Cue ${cue.id} references unknown scene ${cue.sceneId}.`,
      });
      continue;
    }
    if (
      !Number.isInteger(cue.startMs) ||
      !Number.isInteger(cue.endMs) ||
      cue.startMs < scene.startMs ||
      cue.endMs > scene.endMs ||
      cue.endMs <= cue.startMs
    ) {
      issues.push({
        path: `${base}.cues.${cue.id}`,
        code: 'cue-outside-scene',
        message: `Cue ${cue.id} [${cue.startMs}, ${cue.endMs}] must lie within scene [${scene.startMs}, ${scene.endMs}].`,
      });
    }
    if (i > 0 && cue.startMs < sortedCues[i - 1].endMs) {
      issues.push({
        path: `${base}.cues.${cue.id}`,
        code: 'overlapping-cues',
        message: `Cue ${cue.id} overlaps with cue ${sortedCues[i - 1].id}.`,
      });
    }
    if (!cue.text.trim() || cue.text.length > 450) {
      issues.push({
        path: `${base}.cues.${cue.id}.text`,
        code: 'invalid-cue-text-length',
        message: `Cue ${cue.id} text must be 1..450 characters (got ${cue.text.length}).`,
      });
    }
    if (!/^[0-9a-f]{64}$/.test(cue.spokenTextHash)) {
      issues.push({
        path: `${base}.cues.${cue.id}.spokenTextHash`,
        code: 'invalid-cue-hash',
        message: `Cue ${cue.id} spokenTextHash must be 64-char hex SHA-256.`,
      });
    }
  }

  // Validate gates: not strictly inside any cue, within lesson duration
  for (const gate of lesson.gates) {
    if (
      !Number.isInteger(gate.atMs) ||
      gate.atMs < 0 ||
      gate.atMs > lesson.instructionalMs
    ) {
      issues.push({
        path: `${base}.gates.${gate.id}`,
        code: 'gate-out-of-bounds',
        message: `Gate ${gate.id} atMs=${gate.atMs} is outside [0, ${lesson.instructionalMs}].`,
      });
    }
    for (const cue of lesson.cues) {
      if (gate.atMs > cue.startMs && gate.atMs < cue.endMs) {
        issues.push({
          path: `${base}.gates.${gate.id}`,
          code: 'gate-inside-cue',
          message: `Gate ${gate.id} at ${gate.atMs}ms splits cue ${cue.id} [${cue.startMs}, ${cue.endMs}].`,
        });
      }
    }
    if (gate.kind === 'knowledge-check') {
      if (gate.questions.length === 0) {
        issues.push({
          path: `${base}.gates.${gate.id}.questions`,
          code: 'empty-gate-questions',
          message: `Knowledge check gate ${gate.id} must have at least one question.`,
        });
      }
      for (const qRef of gate.questions) {
        if (!isRegisteredObjectiveId(qRef.objectiveId)) {
          issues.push({
            path: `${base}.gates.${gate.id}.questions`,
            code: 'invalid-gate-objective',
            message: `Unknown gate objective ${qRef.objectiveId}.`,
          });
        }
        if (checkGenerators && !hasGenerator(qRef.generatorId)) {
          issues.push({
            path: `${base}.gates.${gate.id}.questions`,
            code: 'missing-gate-generator',
            message: `Gate generator ${qRef.generatorId} is not registered.`,
          });
        }
      }
    }
  }

  return issues;
}
