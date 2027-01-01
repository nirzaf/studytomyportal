import type { PracticeQuestion } from './viewer';

export type Response =
  | string
  | boolean
  | readonly string[]
  | Readonly<Record<string, string>>
  | undefined;
export type Outcome = 'correct' | 'incorrect' | 'incomplete';

function normalise(value: string, fold: boolean) {
  return fold
    ? value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-GB')
    : value.trim();
}

function isRecord(value: Response): value is Readonly<Record<string, string>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getDistractorFeedback(
  question: PracticeQuestion,
  answer: Response,
): string | undefined {
  if (question.kind === 'multiple_choice' && typeof answer === 'string') {
    const opt = question.options.find((o) => o.id === answer);
    return opt && opt.id !== question.answerId ? opt.feedback : undefined;
  }
  if (question.kind === 'data_interpretation') {
    const optionId =
      typeof answer === 'string'
        ? answer
        : isRecord(answer)
          ? answer.optionId
          : undefined;
    if (!optionId) return undefined;
    const opt = question.options.find((o) => o.id === optionId);
    return opt && opt.id !== question.answerId ? opt.feedback : undefined;
  }
  return undefined;
}

export function scorePractice(
  question: PracticeQuestion,
  answer: Response,
): Outcome {
  let correct: boolean;
  switch (question.kind) {
    case 'multiple_choice':
      if (
        typeof answer !== 'string' ||
        !question.options.some(({ id }) => id === answer)
      )
        return 'incomplete';
      correct = question.answerId === answer;
      break;
    case 'true_false':
      if (typeof answer !== 'boolean') return 'incomplete';
      correct = answer === question.answer;
      break;
    case 'fill_blank': {
      if (typeof answer !== 'string' || !answer.trim()) return 'incomplete';
      const fold = question.comparison === 'case_insensitive_text';
      correct = question.acceptedAnswers.some(
        (item) => normalise(item, fold) === normalise(answer, fold),
      );
      break;
    }
    case 'matching': {
      if (!isRecord(answer)) return 'incomplete';
      const values = Object.entries(answer);
      if (
        values.length !== question.left.length ||
        !values.every(
          ([left, right]) =>
            question.left.some(({ id }) => id === left) &&
            question.right.some(({ id }) => id === right),
        ) ||
        new Set(values.map(([, right]) => right)).size !== question.right.length
      )
        return 'incomplete';
      const pairs = new Map(values);
      correct = question.answer.every(
        ({ leftId, rightId }) => pairs.get(leftId) === rightId,
      );
      break;
    }
    case 'ordering':
    case 'sequence_order':
      if (
        !Array.isArray(answer) ||
        answer.length !== question.items.length ||
        new Set(answer).size !== answer.length ||
        !answer.every((id) => question.items.some((item) => item.id === id))
      )
        return 'incomplete';
      correct = question.answerIds.every((id, index) => answer[index] === id);
      break;
    case 'classify_sort': {
      if (!isRecord(answer)) return 'incomplete';
      const bucketIds = new Set(question.buckets.map(({ id }) => id));
      if (
        !question.items.every(
          ({ id }) => Object.hasOwn(answer, id) && bucketIds.has(answer[id]),
        )
      )
        return 'incomplete';
      correct = question.answer.every(
        ({ itemId, bucketId }) => answer[itemId] === bucketId,
      );
      break;
    }
    case 'diagram_label': {
      if (!isRecord(answer)) return 'incomplete';
      const termIds = new Set(question.terms.map(({ id }) => id));
      if (
        !question.hotspots.every(
          ({ id }) => Object.hasOwn(answer, id) && termIds.has(answer[id]),
        )
      )
        return 'incomplete';
      correct = question.answer.every(
        ({ hotspotId, termId }) => answer[hotspotId] === termId,
      );
      break;
    }
    case 'fair_test_designer': {
      if (!isRecord(answer)) return 'incomplete';
      const validRoles = new Set(['independent', 'dependent', 'control']);
      if (
        !question.variables.every(
          ({ id }) => Object.hasOwn(answer, id) && validRoles.has(answer[id]),
        )
      )
        return 'incomplete';
      correct =
        answer[question.independentId] === 'independent' &&
        answer[question.dependentId] === 'dependent' &&
        question.controlIds.every((cid) => answer[cid] === 'control');
      break;
    }
    case 'manipulative_task': {
      if (!isRecord(answer)) return 'incomplete';
      // A manipulative response contains only changed fields. In the lamp
      // task the initially selected copper and closed switch are valid too.
      const circuit =
        question.manipulativeId === 'circuit-builder' &&
        question.expectedKey === 'cells' &&
        question.secondExpectedKey === 'testMaterial';
      const solution =
        question.manipulativeId === 'particle-model-lab' &&
        question.secondExpectedKey === 'dissolved';
      const values: Readonly<Record<string, string>> = circuit
        ? { testMaterial: 'copper', switchClosed: 'true', ...answer }
        : solution
          ? { state: 'liquid', ...answer }
          : answer;
      if (
        !Object.hasOwn(values, question.expectedKey) ||
        (question.secondExpectedKey &&
          !Object.hasOwn(values, question.secondExpectedKey))
      )
        return 'incomplete';
      if (circuit && values.switchClosed !== 'true') return 'incorrect';
      if (solution && values.tempC !== undefined) {
        const temperature = Number(values.tempC);
        if (
          !Number.isFinite(temperature) ||
          temperature < 0 ||
          temperature >= 100
        )
          return 'incorrect';
      }
      // The force canvas lets the learner change either arrow. A correct
      // magnitude alone does not balance a reversed or altered force.
      let firstOk = values[question.expectedKey] === question.expectedValue;
      if (
        question.manipulativeId === 'force-arrow-canvas' &&
        question.scenario === 'falling-parachute' &&
        question.expectedKey === 'up:mag'
      ) {
        if (values['up:mag'] === '' || values['down:mag'] === '')
          return 'incomplete';
        const target = Number(question.expectedValue);
        firstOk =
          Number(values['up:mag']) === target &&
          Number(values['down:mag'] ?? target) === target &&
          (values['up:dir'] ?? 'up') === 'up' &&
          (values['down:dir'] ?? 'down') === 'down';
      }
      if (
        question.manipulativeId === 'earth-orbit-and-layers' &&
        question.expectedKey === 'moonDay' &&
        values.viewMode === 'layers'
      )
        return 'incorrect';
      const secondOk =
        !question.secondExpectedKey ||
        values[question.secondExpectedKey] === question.secondExpectedValue;
      correct = firstOk && secondOk;
      break;
    }
    case 'data_interpretation': {
      const optionId =
        typeof answer === 'string'
          ? answer
          : isRecord(answer)
            ? answer.optionId
            : undefined;
      const anomalyId = isRecord(answer) ? answer.anomalyId : undefined;
      if (
        !optionId ||
        !question.options.some(({ id }) => id === optionId) ||
        (question.anomalyRowId &&
          (!anomalyId || !question.rows.some(({ id }) => id === anomalyId)))
      ) {
        return 'incomplete';
      }
      correct =
        optionId === question.answerId &&
        (!question.anomalyRowId || anomalyId === question.anomalyRowId);
      break;
    }
  }
  return correct ? 'correct' : 'incorrect';
}

export function initialOrder(
  question: Extract<PracticeQuestion, { kind: 'ordering' | 'sequence_order' }>,
): string[] {
  const items = question.items.map(({ id }) => id);
  if (items.every((id, index) => id === question.answerIds[index])) {
    return [...items.slice(1), items[0]];
  }
  return items;
}
