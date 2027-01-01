import type {
  AnswerValue,
  GradeResult,
  GradingSpec,
  ParsedResponse,
  Point,
  QuestionItem,
  Rational,
  ScalarAnswer,
} from '../curriculum/types';
import { geoEps } from '../math/geometry';
import {
  compare as compareRationals,
  gcdInt,
  rationalToNumber,
  reduceRational,
} from '../math/rational';

function pointsMatch(a: Point, b: Point): boolean {
  const eps = geoEps(a.x, a.y, b.x, b.y);
  return Math.abs(a.x - b.x) <= eps && Math.abs(a.y - b.y) <= eps;
}

/**
 * Exact mathematical equality of two AnswerValues (independent of surface formatting).
 */
export function answersEqual(a: AnswerValue, b: AnswerValue): boolean {
  if (a.kind !== b.kind) return false;
  switch (a.kind) {
    case 'rational': {
      const br = b as Extract<AnswerValue, { kind: 'rational' }>;
      if (a.unit !== br.unit) return false;
      return compareRationals(a.value, br.value) === 0;
    }
    case 'text': {
      const bt = b as Extract<AnswerValue, { kind: 'text' }>;
      return a.value.trim().toLowerCase() === bt.value.trim().toLowerCase();
    }
    case 'relation': {
      const br = b as Extract<AnswerValue, { kind: 'relation' }>;
      return a.value === br.value;
    }
    case 'boolean': {
      const bb = b as Extract<AnswerValue, { kind: 'boolean' }>;
      return a.value === bb.value;
    }
    case 'angle': {
      const ba = b as Extract<AnswerValue, { kind: 'angle' }>;
      const eps = geoEps(a.degrees, ba.degrees);
      return Math.abs(a.degrees - ba.degrees) <= eps;
    }
    case 'choice': {
      const bc = b as Extract<AnswerValue, { kind: 'choice' }>;
      if (a.ids.length !== bc.ids.length) return false;
      const sa = [...a.ids].sort();
      const sb = [...bc.ids].sort();
      return sa.every((id, i) => id === sb[i]);
    }
    case 'list': {
      const bl = b as Extract<AnswerValue, { kind: 'list' }>;
      if (a.values.length !== bl.values.length) return false;
      if (a.ordered) {
        return a.values.every(
          (v, i) => compareRationals(v, bl.values[i]) === 0,
        );
      }
      const sa = a.values.map((v) => reduceRational(v)).sort(compareRationals);
      const sb = bl.values.map((v) => reduceRational(v)).sort(compareRationals);
      return sa.every((v, i) => compareRationals(v, sb[i]) === 0);
    }
    case 'pairs': {
      const bp = b as Extract<AnswerValue, { kind: 'pairs' }>;
      if (a.values.length !== bp.values.length) return false;
      const norm = (pairs: readonly (readonly [Rational, Rational])[]) =>
        pairs
          .map(([x, y]) => {
            const rx = reduceRational(x);
            const ry = reduceRational(y);
            return compareRationals(rx, ry) <= 0
              ? ([rx, ry] as const)
              : ([ry, rx] as const);
          })
          .sort((p1, p2) => {
            const c1 = compareRationals(p1[0], p2[0]);
            return c1 !== 0 ? c1 : compareRationals(p1[1], p2[1]);
          });
      const na = norm(a.values);
      const nb = norm(bp.values);
      return na.every(
        (pair, i) =>
          compareRationals(pair[0], nb[i][0]) === 0 &&
          compareRationals(pair[1], nb[i][1]) === 0,
      );
    }
    case 'tuple': {
      const bt = b as Extract<AnswerValue, { kind: 'tuple' }>;
      if (a.values.length !== bt.values.length) return false;
      return a.values.every((v, i) => answersEqual(v, bt.values[i]));
    }
    case 'points': {
      const bp = b as Extract<AnswerValue, { kind: 'points' }>;
      if (a.values.length !== bp.values.length) return false;
      if (a.ordered) {
        return a.values.every((p, i) => pointsMatch(p, bp.values[i]));
      }
      const used = new Set<number>();
      for (const p of a.values) {
        const idx = bp.values.findIndex(
          (q, j) => !used.has(j) && pointsMatch(p, q),
        );
        if (idx === -1) return false;
        used.add(idx);
      }
      return true;
    }
    case 'table': {
      const bt = b as Extract<AnswerValue, { kind: 'table' }>;
      if (a.cells.length !== bt.cells.length) return false;
      return a.cells.every(
        (row, r) =>
          row.length === bt.cells[r].length &&
          row.every((c, col) => compareRationals(c, bt.cells[r][col]) === 0),
      );
    }
  }
}

function checkRationalSurface(
  submitted: Rational,
  expected: Rational,
  surface: ParsedResponse['surface'],
  grading: GradingSpec,
): string | null {
  const expRed = reduceRational(expected);
  const subRed = reduceRational(submitted);
  if (compareRationals(subRed, expRed) !== 0) {
    return 'Check your calculation and try again.';
  }

  if (grading.requiredNumerator !== null) {
    if (
      surface.mixedWhole !== null ||
      surface.numerator !== grading.requiredNumerator
    ) {
      return `Write the fraction with numerator ${grading.requiredNumerator}.`;
    }
  }
  if (grading.requiredDenominator !== null) {
    if (
      surface.mixedWhole !== null ||
      surface.denominator !== grading.requiredDenominator
    ) {
      return `Write the fraction with denominator ${grading.requiredDenominator}.`;
    }
  }

  switch (grading.form) {
    case 'integer': {
      if (
        subRed.d !== 1 ||
        surface.numerator !== null ||
        surface.mixedWhole !== null ||
        (surface.decimalPlaces !== null && surface.decimalPlaces > 0)
      ) {
        return 'Enter the answer as a whole number.';
      }
      return null;
    }
    case 'simplest-fraction': {
      if (expRed.d === 1) {
        if (surface.numerator !== null && surface.denominator !== 1) {
          return 'Write whole numbers in simplest form.';
        }
        return null;
      }
      if (
        surface.mixedWhole !== null ||
        surface.numerator === null ||
        surface.denominator === null
      ) {
        return 'Write the answer as a fraction in simplest form.';
      }
      if (gcdInt(Math.abs(surface.numerator), surface.denominator) !== 1) {
        return 'Simplify the fraction to its lowest terms.';
      }
      return null;
    }
    case 'improper-fraction': {
      if (expRed.d === 1) {
        return null;
      }
      if (
        surface.mixedWhole !== null ||
        surface.numerator === null ||
        surface.denominator === null
      ) {
        return 'Write the answer as an improper fraction (numerator/denominator).';
      }
      if (Math.abs(surface.numerator) < surface.denominator) {
        return 'Write an improper fraction where the numerator is at least the denominator.';
      }
      return null;
    }
    case 'mixed-number': {
      if (expRed.d === 1) {
        if (surface.numerator !== null && surface.denominator !== 1) {
          return 'Write whole numbers without a fractional remainder.';
        }
        return null;
      }
      if (Math.abs(expRed.n) < expRed.d) {
        // Zero whole may be omitted
        if (
          (surface.mixedWhole !== null && surface.mixedWhole !== 0) ||
          surface.numerator === null ||
          surface.denominator === null ||
          gcdInt(Math.abs(surface.numerator), surface.denominator) !== 1
        ) {
          return 'Write the proper fraction in simplest form.';
        }
        return null;
      }
      if (
        surface.mixedWhole === null ||
        surface.mixedWhole <= 0 ||
        surface.numerator === null ||
        surface.denominator === null ||
        surface.numerator <= 0 ||
        surface.numerator >= surface.denominator ||
        gcdInt(surface.numerator, surface.denominator) !== 1
      ) {
        return 'Write the answer as a mixed number with a simplest proper fraction.';
      }
      return null;
    }
    case 'decimal': {
      if (surface.numerator !== null || surface.mixedWhole !== null) {
        return 'Write the answer as a decimal rather than a fraction.';
      }
      if (grading.decimalPlaces !== null) {
        const places = surface.decimalPlaces ?? 0;
        if (places !== grading.decimalPlaces) {
          return `Write the decimal to ${grading.decimalPlaces} decimal place${grading.decimalPlaces === 1 ? '' : 's'}.`;
        }
      }
      return null;
    }
    case 'equivalent':
    case 'construction':
    case 'canonical-text':
      return null;
  }
}

function gradeScalar(
  submitted: ScalarAnswer,
  expected: ScalarAnswer,
  response: ParsedResponse,
  grading: GradingSpec,
): { ok: boolean; feedback: string } {
  if (submitted.kind !== expected.kind) {
    return { ok: false, feedback: 'Answer kind does not match.' };
  }

  if (submitted.kind === 'rational' && expected.kind === 'rational') {
    const reqUnit = grading.requiredUnit ?? expected.unit;
    if (
      reqUnit !== 'none' &&
      response.surface.explicitUnit !== null &&
      response.surface.explicitUnit !== reqUnit
    ) {
      return {
        ok: false,
        feedback: `Use the unit ${reqUnit}.`,
      };
    }
    if (
      reqUnit !== 'none' &&
      submitted.unit !== 'none' &&
      submitted.unit !== reqUnit
    ) {
      return {
        ok: false,
        feedback: `Use the unit ${reqUnit}.`,
      };
    }
    const surfaceIssue = checkRationalSurface(
      submitted.value,
      expected.value,
      response.surface,
      grading,
    );
    if (surfaceIssue !== null) {
      return { ok: false, feedback: surfaceIssue };
    }
    return { ok: true, feedback: 'Correct!' };
  }

  if (submitted.kind === 'angle' && expected.kind === 'angle') {
    if (!Number.isFinite(submitted.degrees)) {
      return { ok: false, feedback: 'Enter a finite angle.' };
    }
    const tol =
      grading.form === 'construction'
        ? rationalToNumber(grading.absoluteTolerance)
        : 0;
    const diff = Math.abs(submitted.degrees - expected.degrees);
    if (tol > 0) {
      if (diff <= tol + 1e-12) {
        return {
          ok: true,
          feedback:
            diff === 0
              ? `Exact angle: ${expected.degrees}°.`
              : `Within tolerance (${submitted.degrees}° for ${expected.degrees}°).`,
        };
      }
      return {
        ok: false,
        feedback: `Your angle is ${submitted.degrees}°, outside the ±${tol}° tolerance around ${expected.degrees}°.`,
      };
    }
    if (diff <= geoEps(submitted.degrees, expected.degrees)) {
      return { ok: true, feedback: 'Correct angle!' };
    }
    return { ok: false, feedback: 'Check your angle measurement.' };
  }

  if (submitted.kind === 'text' && expected.kind === 'text') {
    const subNorm = submitted.value.trim().toUpperCase();
    const expNorm = expected.value.trim().toUpperCase();
    if (subNorm === expNorm) {
      return { ok: true, feedback: 'Correct!' };
    }
    return { ok: false, feedback: 'Check your answer and try again.' };
  }

  if (submitted.kind === 'relation' && expected.kind === 'relation') {
    return submitted.value === expected.value
      ? { ok: true, feedback: 'Correct!' }
      : { ok: false, feedback: 'Compare the values carefully and try again.' };
  }

  if (submitted.kind === 'boolean' && expected.kind === 'boolean') {
    return submitted.value === expected.value
      ? { ok: true, feedback: 'Correct!' }
      : { ok: false, feedback: 'Check the defining property and try again.' };
  }

  return { ok: false, feedback: 'Incorrect response.' };
}

/**
 * Grades a ParsedResponse against a QuestionItem without mutating state.
 */
export function grade(
  question: QuestionItem,
  response: ParsedResponse,
): GradeResult {
  if (response.error !== null || response.value === null) {
    return {
      outcome: 'invalid',
      earnedMarks: 0,
      maxMarks: 1,
      normalized: null,
      feedback: response.error ?? 'Enter a valid answer.',
    };
  }

  const submitted = response.value;
  if (submitted.kind !== question.answerKind) {
    return {
      outcome: 'invalid',
      earnedMarks: 0,
      maxMarks: 1,
      normalized: null,
      feedback: 'The response does not match this question type.',
    };
  }

  // Choice resolution via ChoiceOption.mathematicalValue
  if (submitted.kind === 'choice') {
    const choiceMap = new Map(question.choices.map((c) => [c.id, c]));
    if (submitted.ids.length === 0) {
      return {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Select an option.',
      };
    }
    if (new Set(submitted.ids).size !== submitted.ids.length) {
      return {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Duplicate choices are not permitted.',
      };
    }
    const resolvedOptions = submitted.ids.map((id) => choiceMap.get(id));
    if (resolvedOptions.some((o) => !o)) {
      return {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Selected option does not exist for this question.',
      };
    }
    if (question.expected.kind === 'choice') {
      const expectedSet = new Set(question.expected.ids);
      if (submitted.ids.length !== expectedSet.size) {
        return {
          outcome: 'invalid',
          earnedMarks: 0,
          maxMarks: 1,
          normalized: null,
          feedback: 'Select the required number of options.',
        };
      }
      const ok = submitted.ids.every((id) => expectedSet.has(id));
      return {
        outcome: ok ? 'correct' : 'incorrect',
        earnedMarks: ok ? 1 : 0,
        maxMarks: 1,
        normalized: submitted,
        feedback: ok ? 'Correct!' : 'Check the options and try again.',
      };
    }

    if (resolvedOptions.length !== 1) {
      return {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Select one option.',
      };
    }
    const chosen = resolvedOptions[0]!;
    const ok = answersEqual(chosen.mathematicalValue, question.expected);
    return {
      outcome: ok ? 'correct' : 'incorrect',
      earnedMarks: ok ? 1 : 0,
      maxMarks: 1,
      normalized: chosen.mathematicalValue,
      feedback: ok ? 'Correct!' : 'Review the question and try again.',
    };
  }

  // Tuple grading with per-part GradingSpec
  if (submitted.kind === 'tuple') {
    if (question.expected.kind !== 'tuple') {
      return {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Unexpected tuple answer.',
      };
    }
    if (submitted.values.length !== question.expected.values.length) {
      return {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: `Expected ${question.expected.values.length} parts.`,
      };
    }
    for (let i = 0; i < submitted.values.length; i += 1) {
      const partGrading = question.grading.parts[i] ?? question.grading;
      const partResp = response.parts[i] ?? {
        ...response,
        value: submitted.values[i],
        parts: [],
      };
      const res = gradeScalar(
        submitted.values[i],
        question.expected.values[i],
        partResp,
        partGrading,
      );
      if (!res.ok) {
        return {
          outcome: 'incorrect',
          earnedMarks: 0,
          maxMarks: 1,
          normalized: submitted,
          feedback: res.feedback,
        };
      }
    }
    return {
      outcome: 'correct',
      earnedMarks: 1,
      maxMarks: 1,
      normalized: submitted,
      feedback: 'Correct!',
    };
  }

  // Scalar grading
  if (
    submitted.kind === 'rational' ||
    submitted.kind === 'angle' ||
    submitted.kind === 'text' ||
    submitted.kind === 'relation' ||
    submitted.kind === 'boolean'
  ) {
    if (
      question.expected.kind !== 'rational' &&
      question.expected.kind !== 'angle' &&
      question.expected.kind !== 'text' &&
      question.expected.kind !== 'relation' &&
      question.expected.kind !== 'boolean'
    ) {
      return {
        outcome: 'invalid',
        earnedMarks: 0,
        maxMarks: 1,
        normalized: null,
        feedback: 'Answer kind mismatch.',
      };
    }
    const res = gradeScalar(
      submitted,
      question.expected,
      response,
      question.grading,
    );
    return {
      outcome: res.ok ? 'correct' : 'incorrect',
      earnedMarks: res.ok ? 1 : 0,
      maxMarks: 1,
      normalized: submitted,
      feedback: res.feedback,
    };
  }

  // Collection / points / pairs / table
  const ok = answersEqual(submitted, question.expected);
  return {
    outcome: ok ? 'correct' : 'incorrect',
    earnedMarks: ok ? 1 : 0,
    maxMarks: 1,
    normalized: submitted,
    feedback: ok ? 'Correct!' : 'Check your values and ordering.',
  };
}
