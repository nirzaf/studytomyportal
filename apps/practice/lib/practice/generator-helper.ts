import type {
  AnswerValue,
  ChoiceOption,
  GeneratorContext,
  GeneratorId,
  GradingSpec,
  InteractiveManipulativeSpec,
  LessonId,
  MathProblem,
  ObjectiveId,
  PracticeGenerator,
  Rational,
  SolutionStep,
  UnitCode,
} from '../curriculum/types';
import { solve } from '../math/solve';
import { answersEqual } from './grade';
import {
  buildQuestionFingerprint,
  buildQuestionId,
  deriveRng,
  type SeededRng,
} from './seed';
import { validateQuestion } from './validate';

export const DEFAULT_GRADING: GradingSpec = {
  form: 'equivalent',
  decimalPlaces: null,
  requiredNumerator: null,
  requiredDenominator: null,
  requiredUnit: null,
  absoluteTolerance: { n: 0, d: 1 },
  parts: [],
  marks: 1,
};

export function makeRational(n: number, d = 1): Rational {
  return { n, d };
}

export function formatWhole(n: number): string {
  return new Intl.NumberFormat('en-GB').format(n);
}

export function gradingWith(patch: Partial<GradingSpec>): GradingSpec {
  return { ...DEFAULT_GRADING, ...patch };
}

export interface BuiltQuestionSpec {
  prompt: string;
  model: MathProblem;
  grading?: Partial<GradingSpec>;
  stimulus?: InteractiveManipulativeSpec | null;
  answerKind?: AnswerValue['kind'];
  choices?: readonly ChoiceOption[];
  hints: readonly [string, string];
  solution: readonly SolutionStep[];
  misconceptionIds?: readonly string[];
  bankKey?: string | null;
}

export interface ObjectiveGeneratorConfig {
  objectiveId: ObjectiveId;
  build: (ctx: GeneratorContext, rng: SeededRng) => BuiltQuestionSpec;
}

/**
 * Wraps an objective specification into a deterministic, self-validating PracticeGenerator.
 */
export function createObjectiveGenerator(
  config: ObjectiveGeneratorConfig,
): PracticeGenerator {
  const id = `${config.objectiveId}.v1` as GeneratorId;
  const lessonId = config.objectiveId.split('-')[0] as LessonId;

  const generate = (ctx: GeneratorContext) => {
    const rng = deriveRng(id, ctx);
    const built = config.build(ctx, rng);
    const grading = gradingWith(built.grading ?? {});
    const unit: UnitCode = grading.requiredUnit ?? 'none';
    const expected = solve(built.model, unit);
    const answerKind =
      built.choices && built.choices.length >= 2
        ? 'choice'
        : (built.answerKind ?? expected.kind);

    const bankKey =
      config.objectiveId === 'L40-A'
        ? built.model.solver === 'net'
          ? built.model.args.templateId
          : (built.bankKey ?? 'cube-net-a')
        : null;

    return {
      id: buildQuestionId(id, ctx),
      generatorId: id,
      generatorVersion: 1 as const,
      contentVersion: ctx.contentVersion,
      lessonId,
      objectiveId: config.objectiveId,
      seed: ctx.seed,
      index: ctx.index,
      mode: ctx.mode,
      difficulty: ctx.difficulty,
      demand: ctx.demand,
      prompt: built.prompt,
      model: built.model,
      stimulus: built.stimulus ?? null,
      answerKind,
      choices: built.choices ?? [],
      expected,
      grading,
      hints: built.hints,
      solution: built.solution,
      misconceptionIds: built.misconceptionIds ?? [`${config.objectiveId}-m1`],
      fingerprint: buildQuestionFingerprint({
        generatorId: id,
        generatorVersion: 1,
        model: built.model,
        grading,
      }),
      bankKey,
    };
  };

  const f1 = generate({
    seed: 1,
    index: 1,
    contentVersion: '1.0.0',
    mode: 'guided',
    difficulty: 'foundation',
    demand: 'fluency',
  });
  const f2 = generate({
    seed: 2,
    index: 2,
    contentVersion: '1.0.0',
    mode: 'independent',
    difficulty: 'standard',
    demand: 'application',
  });

  return {
    id,
    version: 1,
    objectiveId: config.objectiveId,
    generate,
    validate: validateQuestion,
    fixtures: [
      { model: f1.model, expected: f1.expected },
      { model: f2.model, expected: f2.expected },
    ],
  };
}

/**
 * Helper to build uniquely-valued choice options with one matching answer and shuffled distractors.
 */
export function buildUniqueChoices(
  correct: { label: string; value: AnswerValue },
  distractors: readonly { label: string; value: AnswerValue }[],
  rng: SeededRng,
): ChoiceOption[] {
  const chosen: { idSuffix: string; label: string; value: AnswerValue }[] = [
    { idSuffix: 'ok', label: correct.label, value: correct.value },
  ];
  for (let i = 0; i < distractors.length; i += 1) {
    const d = distractors[i];
    if (!d.label.trim()) continue;
    const dupLabel = chosen.some((c) => c.label.trim() === d.label.trim());
    const dupVal = chosen.some((c) => answersEqual(c.value, d.value));
    if (!dupLabel && !dupVal) {
      chosen.push({ idSuffix: `d${i}`, label: d.label, value: d.value });
    }
    if (chosen.length >= 4) break;
  }
  return rng.shuffle(chosen).map((item, idx) => ({
    id: ['a', 'b', 'c', 'd'][idx] ?? `opt-${idx}`,
    label: item.label,
    mathematicalValue: item.value,
  }));
}

export { buildQuestionId };
