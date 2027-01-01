import type {
  InteractiveManipulativeSpec,
  QuestionItem,
  ValidationIssue,
} from '../curriculum/types';
import { isLessonId, isRegisteredObjectiveId } from '../curriculum/manifest';
import { validateSimplePolygon } from '../math/geometry';
import { compare, makeRawRational } from '../math/rational';
import { solve } from '../math/solve';
import { validateProblem } from '../math/validate';
import { answersEqual } from './grade';
import { buildQuestionFingerprint, buildQuestionId } from './seed';

export function validateStimulus(
  stimulus: InteractiveManipulativeSpec,
  basePath = 'stimulus',
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!stimulus.id.trim()) {
    issues.push({
      path: `${basePath}.id`,
      code: 'empty-stimulus-id',
      message: 'Stimulus id must be nonempty.',
    });
  }
  switch (stimulus.kind) {
    case 'number-line': {
      try {
        if (compare(stimulus.min, stimulus.max) >= 0) {
          issues.push({
            path: `${basePath}.max`,
            code: 'invalid-number-line-bounds',
            message: 'NumberLine min must be strictly less than max.',
          });
        }
        if (stimulus.step.n <= 0) {
          issues.push({
            path: `${basePath}.step`,
            code: 'invalid-number-line-step',
            message: 'NumberLine step must be positive.',
          });
        }
      } catch (err) {
        issues.push({
          path: basePath,
          code: 'invalid-number-line-rational',
          message: err instanceof Error ? err.message : String(err),
        });
      }
      break;
    }
    case 'fraction-bars': {
      for (let i = 0; i < stimulus.bars.length; i += 1) {
        const bar = stimulus.bars[i];
        if (!Number.isInteger(bar.partitions) || bar.partitions <= 0) {
          issues.push({
            path: `${basePath}.bars[${i}].partitions`,
            code: 'invalid-bar-partitions',
            message: 'FractionBar partitions must be a positive integer.',
          });
        }
      }
      if (!Number.isFinite(stimulus.wholeWidth) || stimulus.wholeWidth <= 0) {
        issues.push({
          path: `${basePath}.wholeWidth`,
          code: 'invalid-whole-width',
          message: 'FractionBars wholeWidth must be positive and finite.',
        });
      }
      break;
    }
    case 'hundred-grid': {
      const seen = new Set<number>();
      for (const idx of stimulus.shaded) {
        if (!Number.isInteger(idx) || idx < 0 || idx > 99 || seen.has(idx)) {
          issues.push({
            path: `${basePath}.shaded`,
            code: 'invalid-hundred-grid-cell',
            message: `Invalid or duplicate hundred-grid cell ${idx}.`,
          });
          break;
        }
        seen.add(idx);
      }
      break;
    }
    case 'measurement': {
      try {
        makeRawRational(stimulus.min.n, stimulus.min.d);
        makeRawRational(stimulus.max.n, stimulus.max.d);
        makeRawRational(stimulus.step.n, stimulus.step.d);
        makeRawRational(stimulus.start.n, stimulus.start.d);
        makeRawRational(stimulus.value.n, stimulus.value.d);
        if (
          compare(stimulus.min, stimulus.max) >= 0 ||
          stimulus.step.n <= 0 ||
          compare(stimulus.start, stimulus.min) < 0 ||
          compare(stimulus.start, stimulus.max) > 0 ||
          compare(stimulus.value, stimulus.min) < 0 ||
          compare(stimulus.value, stimulus.max) > 0
        ) {
          issues.push({
            path: basePath,
            code: 'invalid-measurement-bounds',
            message:
              'Measurement scale start and value must fall within [min, max].',
          });
        }
        if (
          stimulus.instrument === 'ruler' &&
          compare(stimulus.value, stimulus.start) < 0
        ) {
          issues.push({
            path: `${basePath}.value`,
            code: 'invalid-ruler-range',
            message: 'Ruler value must be >= start.',
          });
        }
      } catch (err) {
        issues.push({
          path: basePath,
          code: 'invalid-measurement-rational',
          message: err instanceof Error ? err.message : String(err),
        });
      }
      break;
    }
    case 'polygon': {
      try {
        validateSimplePolygon(stimulus.vertices);
      } catch (err) {
        issues.push({
          path: `${basePath}.vertices`,
          code: 'invalid-polygon',
          message: err instanceof Error ? err.message : String(err),
        });
      }
      break;
    }
    case 'protractor': {
      if (
        !Number.isFinite(stimulus.vertex.x) ||
        !Number.isFinite(stimulus.vertex.y) ||
        !Number.isFinite(stimulus.baseDeg) ||
        !Number.isFinite(stimulus.sweepDeg) ||
        stimulus.sweepDeg < 0 ||
        stimulus.sweepDeg > 360 ||
        !Number.isFinite(stimulus.radius) ||
        stimulus.radius <= 0
      ) {
        issues.push({
          path: basePath,
          code: 'invalid-protractor-spec',
          message: 'Protractor geometry must be finite and within [0, 360].',
        });
      }
      if (
        stimulus.purpose === 'draw' &&
        stimulus.showNumericAngle &&
        stimulus.mode !== 'explore'
      ) {
        issues.push({
          path: `${basePath}.showNumericAngle`,
          code: 'draw-leaks-angle',
          message:
            'Assessed draw protractor must not reveal target numeric angle.',
        });
      }
      break;
    }
    case 'coordinates': {
      if (
        !Number.isFinite(stimulus.xMin) ||
        !Number.isFinite(stimulus.xMax) ||
        !Number.isFinite(stimulus.yMin) ||
        !Number.isFinite(stimulus.yMax) ||
        stimulus.xMin >= stimulus.xMax ||
        stimulus.yMin >= stimulus.yMax
      ) {
        issues.push({
          path: `${basePath}`,
          code: 'invalid-coordinate-bounds',
          message: 'Coordinate grid bounds must be finite with min < max.',
        });
      }
      break;
    }
    case 'chart': {
      if (
        stimulus.xDomain[0] >= stimulus.xDomain[1] ||
        stimulus.yDomain[0] >= stimulus.yDomain[1] ||
        stimulus.xStep <= 0 ||
        stimulus.yStep <= 0 ||
        stimulus.symbolValue.n <= 0
      ) {
        issues.push({
          path: basePath,
          code: 'invalid-chart-domain',
          message: 'Chart domains and steps must be valid and positive.',
        });
      }
      break;
    }
    case 'place-value':
    case 'base-ten':
    case 'column':
    case 'arrays':
    case 'factor-grid':
    case 'money':
    case 'clock':
    case 'timetable':
    case 'rectilinear':
    case 'solid':
    case 'table':
    case 'sequence':
    case 'roman':
      break;
  }
  return issues;
}

/**
 * Independently validates a generated QuestionItem against solver outputs,
 * choice uniqueness, identity invariants, hints, solutions, and stimulus bounds.
 */
export function validateQuestion(
  question: QuestionItem,
): readonly ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!isLessonId(question.lessonId)) {
    issues.push({
      path: 'lessonId',
      code: 'invalid-lesson-id',
      message: `Unregistered lessonId ${question.lessonId}`,
    });
  }
  if (!isRegisteredObjectiveId(question.objectiveId)) {
    issues.push({
      path: 'objectiveId',
      code: 'invalid-objective-id',
      message: `Unregistered objectiveId ${question.objectiveId}`,
    });
  }
  if (question.generatorId !== `${question.objectiveId}.v1`) {
    issues.push({
      path: 'generatorId',
      code: 'generator-id-mismatch',
      message: `generatorId ${question.generatorId} does not match ${question.objectiveId}.v1`,
    });
  }
  if (question.generatorVersion !== 1) {
    issues.push({
      path: 'generatorVersion',
      code: 'invalid-generator-version',
      message: 'generatorVersion must be 1.',
    });
  }
  if (!question.prompt.trim()) {
    issues.push({
      path: 'prompt',
      code: 'empty-prompt',
      message: 'Question prompt must be nonempty.',
    });
  }
  if (
    question.hints.length !== 2 ||
    !question.hints[0].trim() ||
    !question.hints[1].trim()
  ) {
    issues.push({
      path: 'hints',
      code: 'invalid-hints',
      message: 'Every question requires two nonempty hints.',
    });
  }
  if (
    question.solution.length === 0 ||
    question.solution.some((s) => !s.text.trim())
  ) {
    issues.push({
      path: 'solution',
      code: 'invalid-solution',
      message: 'Every question requires nonempty solution steps.',
    });
  }
  if (question.misconceptionIds.length === 0) {
    issues.push({
      path: 'misconceptionIds',
      code: 'missing-misconception',
      message: 'Question must cite at least one misconceptionId.',
    });
  }

  const expectedId = buildQuestionId(question.generatorId, {
    seed: question.seed,
    index: question.index,
    contentVersion: question.contentVersion,
    mode: question.mode,
    difficulty: question.difficulty,
    demand: question.demand,
  });
  if (question.id !== expectedId) {
    issues.push({
      path: 'id',
      code: 'question-id-mismatch',
      message: `Question id does not match canonical context id.`,
    });
  }

  const expectedFingerprint = buildQuestionFingerprint({
    generatorId: question.generatorId,
    generatorVersion: question.generatorVersion,
    model: question.model,
    grading: question.grading,
  });
  if (question.fingerprint !== expectedFingerprint) {
    issues.push({
      path: 'fingerprint',
      code: 'fingerprint-mismatch',
      message:
        'Question fingerprint does not match canonical model/grading serialization.',
    });
  }

  if (question.objectiveId === 'L40-A') {
    const modelTemplateId =
      question.model.solver === 'net' ? question.model.args.templateId : null;
    if (!question.bankKey || question.bankKey !== modelTemplateId) {
      issues.push({
        path: 'bankKey',
        code: 'invalid-l40-bank-key',
        message: 'L40-A bankKey must equal model.args.templateId.',
      });
    }
  } else if (question.bankKey !== null) {
    issues.push({
      path: 'bankKey',
      code: 'unexpected-bank-key',
      message: 'Only L40-A may set a non-null bankKey.',
    });
  }

  const unit = question.grading.requiredUnit ?? 'none';
  const modelIssues = validateProblem(question.model, unit);
  issues.push(...modelIssues);

  if (modelIssues.length === 0) {
    try {
      const solved = solve(question.model, unit);
      if (!answersEqual(question.expected, solved)) {
        issues.push({
          path: 'expected',
          code: 'expected-solver-mismatch',
          message: 'question.expected disagrees with independent solve(model).',
        });
      }

      if (question.answerKind === 'choice') {
        if (question.choices.length < 2) {
          issues.push({
            path: 'choices',
            code: 'insufficient-choices',
            message: 'Choice questions require at least two options.',
          });
        }
        const ids = new Set<string>();
        const labels = new Set<string>();
        let matchingCount = 0;
        for (let i = 0; i < question.choices.length; i += 1) {
          const opt = question.choices[i];
          if (!opt.id.trim() || ids.has(opt.id)) {
            issues.push({
              path: `choices[${i}].id`,
              code: 'duplicate-choice-id',
              message: `Duplicate or empty choice id ${opt.id}.`,
            });
          }
          ids.add(opt.id);
          const normLabel = opt.label.trim();
          if (!normLabel || labels.has(normLabel)) {
            issues.push({
              path: `choices[${i}].label`,
              code: 'duplicate-choice-label',
              message: `Duplicate or empty choice label ${opt.label}.`,
            });
          }
          labels.add(normLabel);
          for (let j = 0; j < i; j += 1) {
            if (
              answersEqual(
                opt.mathematicalValue,
                question.choices[j].mathematicalValue,
              )
            ) {
              issues.push({
                path: `choices[${i}].mathematicalValue`,
                code: 'duplicate-choice-value',
                message: 'Choice options must have unique mathematical values.',
              });
            }
          }
          if (answersEqual(opt.mathematicalValue, solved)) {
            matchingCount += 1;
          }
        }
        if (matchingCount !== 1) {
          issues.push({
            path: 'choices',
            code: 'choice-correct-count',
            message: `Choice questions must have exactly one correct option (found ${matchingCount}).`,
          });
        }
      } else if (question.answerKind !== question.expected.kind) {
        issues.push({
          path: 'answerKind',
          code: 'answer-kind-mismatch',
          message: `answerKind ${question.answerKind} does not match expected kind ${question.expected.kind}.`,
        });
      }
    } catch (err) {
      issues.push({
        path: 'model',
        code: 'solver-threw',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  if (question.stimulus !== null) {
    issues.push(...validateStimulus(question.stimulus));
  }

  return issues;
}
