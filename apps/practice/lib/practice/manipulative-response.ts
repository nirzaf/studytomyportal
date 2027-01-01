import type { AnswerValue, QuestionItem, Rational } from '../curriculum/types';
import { classifyAngle } from '../math/angles';
import {
  add,
  compare,
  divide,
  multiply,
  rational,
  rationalToNumber,
  reduceRational,
  subtract,
} from '../math/rational';
import { solvePolygon } from '../math/geometry';

function rationalText(value: Rational): string {
  return value.d === 1 ? String(value.n) : `${value.n}/${value.d}`;
}

function valueText(value: AnswerValue): string {
  switch (value.kind) {
    case 'rational':
      return `${rationalText(value.value)}${value.unit === 'none' ? '' : ` ${value.unit}`}`;
    case 'text':
      return value.value;
    case 'relation':
      return value.value;
    case 'boolean':
      return String(value.value);
    case 'angle':
      return String(value.degrees);
    case 'list':
      return value.values.map(rationalText).join(', ');
    case 'pairs':
      return value.values
        .map(([x, y]) => `(${rationalText(x)}, ${rationalText(y)})`)
        .join(', ');
    case 'tuple':
      return value.values.map(valueText).join(', ');
    case 'points':
      return value.values.map(({ x, y }) => `(${x}, ${y})`).join(', ');
    case 'choice':
      return value.ids.join(';');
    case 'table':
      return JSON.stringify(value.cells.map((row) => row.map(rationalText)));
  }
}

function choiceIdFor(
  question: QuestionItem,
  predicate: (label: string, answer: AnswerValue) => boolean,
): string | null {
  return (
    question.choices.find((choice) =>
      predicate(choice.label.toLowerCase(), choice.mathematicalValue),
    )?.id ?? null
  );
}

function isPrime(n: number): boolean {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  for (let divisor = 2; divisor * divisor <= n; divisor += 1) {
    if (n % divisor === 0) return false;
  }
  return true;
}

/**
 * Converts a manipulative's mathematical value into the answer surface expected
 * by this objective. It only transforms the learner's candidate; it never reads
 * the correct value to construct an answer.
 */
export function manipulativeAnswerToDraft(
  question: QuestionItem,
  candidate: AnswerValue,
): string {
  const { model } = question;

  if (
    model.solver === 'compare' &&
    candidate.kind === 'list' &&
    candidate.values.length === 2
  ) {
    const relation = compare(candidate.values[0], candidate.values[1]);
    return relation < 0 ? '<' : relation > 0 ? '>' : '=';
  }

  if (
    model.solver === 'roundBounds' &&
    candidate.kind === 'list' &&
    candidate.values.length === 2
  ) {
    return candidate.values.map(rationalText).join(', ');
  }

  if (
    model.solver === 'angle' &&
    question.answerKind === 'choice' &&
    candidate.kind === 'angle'
  ) {
    const category = classifyAngle(candidate.degrees).category;
    const id = choiceIdFor(
      question,
      (label, answer) =>
        (answer.kind === 'text' &&
          answer.value.toLowerCase().includes(category)) ||
        label.includes(category),
    );
    if (id) return id;
  }

  if (
    model.solver === 'prime' &&
    question.answerKind === 'choice' &&
    candidate.kind === 'list' &&
    candidate.values.length > 0
  ) {
    const value = rationalToNumber(candidate.values.at(-1)!);
    const prime = isPrime(value);
    const id = choiceIdFor(
      question,
      (label, answer) =>
        (answer.kind === 'boolean' && answer.value === prime) ||
        (prime ? /\bprime\b/.test(label) : /\bcomposite\b/.test(label)),
    );
    if (id) return id;
  }

  if (model.solver === 'percentEquivalent' && candidate.kind === 'rational') {
    const percent =
      candidate.unit === 'percent'
        ? candidate.value
        : multiply(candidate.value, rational(100));
    if (model.args.to === 'percent') return `${rationalText(percent)} percent`;
    const fraction = reduceRational(divide(percent, rational(100)));
    if (question.expected.kind === 'tuple') {
      return question.expected.values
        .map(() => rationalText(fraction))
        .join(', ');
    }
    return rationalText(fraction);
  }

  if (model.solver === 'percentQuantity' && candidate.kind === 'rational') {
    const percent =
      candidate.unit === 'percent'
        ? candidate.value
        : multiply(candidate.value, rational(100));
    const part = multiply(model.args.whole, divide(percent, rational(100)));
    const result =
      model.args.query === 'part'
        ? part
        : model.args.query === 'remainder'
          ? subtract(model.args.whole, part)
          : model.args.query === 'increase'
            ? add(model.args.whole, part)
            : subtract(model.args.whole, part);
    return rationalText(result);
  }

  if (model.solver === 'equivalentFraction') {
    const fraction =
      candidate.kind === 'list'
        ? candidate.values.at(-1)
        : candidate.kind === 'rational'
          ? candidate.value
          : undefined;
    if (fraction) {
      if (model.args.query === 'missing-numerator') return String(fraction.n);
      if (model.args.query === 'missing-denominator') return String(fraction.d);
      return rationalText(reduceRational(fraction));
    }
  }

  if (model.solver === 'fractionQuantity' && candidate.kind === 'rational') {
    return rationalText(multiply(candidate.value, model.args.total));
  }

  if (model.solver === 'mixedNumber' && candidate.kind === 'rational') {
    return rationalText(candidate.value);
  }

  if (model.solver === 'polygon' && candidate.kind === 'points') {
    try {
      const result = solvePolygon({
        ...model.args,
        vertices: candidate.values,
      });
      if (question.answerKind === 'choice' && result.kind === 'text') {
        const normalized = result.value.toLowerCase();
        const id = choiceIdFor(
          question,
          (label, answer) =>
            (answer.kind === 'text' &&
              answer.value.toLowerCase() === normalized) ||
            label.includes(normalized),
        );
        if (id) return id;
      }
      if (result.kind === 'text') return result.value;
    } catch {
      // The candidate remains editable but is not submitted until its geometry is valid.
    }
  }

  if (question.expected.kind === candidate.kind) return valueText(candidate);

  // Coordinate plotting and measurements often use points as the direct input
  // while the authored response is a tuple or a scalar.
  if (candidate.kind === 'points') {
    if (question.expected.kind === 'tuple') {
      return candidate.values
        .map((point) => `${point.x}, ${point.y}`)
        .join(', ');
    }
    if (
      question.expected.kind === 'rational' &&
      candidate.values.length === 1
    ) {
      switch (model.solver) {
        case 'coordinates':
          if (model.args.query === 'read') return String(candidate.values[0].x);
          if (model.args.query === 'side-length') {
            const [a, b] = [model.args.points[0], candidate.values[0]];
            return String(Math.abs(a.x - b.x) + Math.abs(a.y - b.y));
          }
          break;
        case 'chart':
          if (model.args.query === 'read') return String(candidate.values[0].y);
          break;
        default:
          break;
      }
    }
  }

  return valueText(candidate);
}
