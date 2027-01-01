import type {
  AnswerValue,
  ParsedResponse,
  QuestionItem,
  Rational,
  ScalarAnswer,
  UnitCode,
} from '../curriculum/types';

const EMPTY_SURFACE: ParsedResponse['surface'] = {
  numerator: null,
  denominator: null,
  mixedWhole: null,
  decimalPlaces: null,
  explicitUnit: null,
};

const UNIT_SUFFIXES: readonly (readonly [string, UnitCode])[] = [
  ['uk-pints', 'uk-pint'],
  ['uk-pint', 'uk-pint'],
  ['°c', 'degC'],
  ['degc', 'degC'],
  ['cm³', 'cm3'],
  ['cm^3', 'cm3'],
  ['cm3', 'cm3'],
  ['cm²', 'cm2'],
  ['cm^2', 'cm2'],
  ['cm2', 'cm2'],
  ['m²', 'm2'],
  ['m^2', 'm2'],
  ['qar', 'QAR'],
  ['percent', 'percent'],
  ['degrees', 'degree'],
  ['degree', 'degree'],
  ['pints', 'uk-pint'],
  ['pint', 'uk-pint'],
  ['mm', 'mm'],
  ['cm', 'cm'],
  ['km', 'km'],
  ['kg', 'kg'],
  ['ml', 'ml'],
  ['min', 'min'],
  ['day', 'day'],
  ['days', 'day'],
  ['m', 'm'],
  ['g', 'g'],
  ['l', 'l'],
  ['s', 's'],
  ['h', 'h'],
  ['in', 'in'],
  ['ft', 'ft'],
  ['mi', 'mi'],
  ['lb', 'lb'],
  ['°', 'degree'],
  ['%', 'percent'],
];

const INTEGER_TOKEN = '(?:0|[1-9]\\d*|[1-9]\\d{0,2}(?:,\\d{3})+)';
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const MIN_SAFE = BigInt(Number.MIN_SAFE_INTEGER);

interface NumericParse {
  value: Rational;
  surface: ParsedResponse['surface'];
}

interface ValueParse {
  value: AnswerValue | null;
  surface: ParsedResponse['surface'];
  parts: readonly ParsedResponse[];
  error: string | null;
}

function failure(message: string): ValueParse {
  return { value: null, surface: EMPTY_SURFACE, parts: [], error: message };
}

function checkedNumber(value: bigint): number | null {
  if (value < MIN_SAFE || value > MAX_SAFE) return null;
  return Number(value);
}

function extractUnit(input: string): {
  numericText: string;
  explicitUnit: UnitCode | null;
} {
  const prefix = input.match(/^QAR\s+/i);
  if (prefix) {
    return {
      numericText: input.slice(prefix[0].length).trim(),
      explicitUnit: 'QAR',
    };
  }

  const lower = input.toLowerCase();
  for (const [suffix, unit] of UNIT_SUFFIXES) {
    if (!lower.endsWith(suffix)) continue;
    const numericText = input.slice(0, input.length - suffix.length).trim();
    if (numericText) return { numericText, explicitUnit: unit };
  }
  return { numericText: input, explicitUnit: null };
}

function parseNumericToken(input: string): NumericParse | string {
  const normalized = input.trim().replaceAll('−', '-');
  const { numericText, explicitUnit } = extractUnit(normalized);
  const token = numericText.trim();
  const baseSurface: ParsedResponse['surface'] = {
    ...EMPTY_SURFACE,
    explicitUnit,
  };

  const mixed = token.match(
    new RegExp(`^(-?)(${INTEGER_TOKEN})\\s+([0-9]+)\\s*\\/\\s*([0-9]+)$`),
  );
  if (mixed) {
    const sign = mixed[1] === '-' ? -1n : 1n;
    const whole = BigInt(mixed[2].replaceAll(',', ''));
    const numerator = BigInt(mixed[3]);
    const denominator = BigInt(mixed[4]);
    if (denominator === 0n)
      return 'A fraction denominator must be greater than zero.';
    if (numerator >= denominator) {
      return 'The fractional part of a mixed number must be less than one whole.';
    }
    const wholeNumber = checkedNumber(sign * whole);
    const numeratorNumber = checkedNumber(numerator);
    const denominatorNumber = checkedNumber(denominator);
    const combinedNumerator = checkedNumber(
      sign * (whole * denominator + numerator),
    );
    if (
      wholeNumber === null ||
      numeratorNumber === null ||
      denominatorNumber === null ||
      combinedNumerator === null
    ) {
      return 'The answer is outside the safe integer range.';
    }
    return {
      value: { n: combinedNumerator, d: denominatorNumber },
      surface: {
        ...baseSurface,
        numerator: numeratorNumber,
        denominator: denominatorNumber,
        mixedWhole: wholeNumber,
      },
    };
  }

  const fraction = token.match(
    new RegExp(`^(-?)(${INTEGER_TOKEN})\\s*\\/\\s*([0-9]+)$`),
  );
  if (fraction) {
    const sign = fraction[1] === '-' ? -1n : 1n;
    const numerator = sign * BigInt(fraction[2].replaceAll(',', ''));
    const denominator = BigInt(fraction[3]);
    if (denominator === 0n)
      return 'A fraction denominator must be greater than zero.';
    const numeratorNumber = checkedNumber(numerator);
    const denominatorNumber = checkedNumber(denominator);
    if (numeratorNumber === null || denominatorNumber === null) {
      return 'The answer is outside the safe integer range.';
    }
    return {
      value: { n: numeratorNumber, d: denominatorNumber },
      surface: {
        ...baseSurface,
        numerator: numeratorNumber,
        denominator: denominatorNumber,
      },
    };
  }

  const decimal = token.match(
    new RegExp(`^(-?)(${INTEGER_TOKEN})(?:\\.(\\d+))?$`),
  );
  if (!decimal) {
    return 'Enter a whole number, decimal, fraction, or mixed number using the shown format.';
  }
  const sign = decimal[1] === '-' ? -1n : 1n;
  const whole = BigInt(decimal[2].replaceAll(',', ''));
  const fractionDigits = decimal[3] ?? '';
  const denominator = 10n ** BigInt(fractionDigits.length);
  const fractionalPart = fractionDigits ? BigInt(fractionDigits) : 0n;
  const numerator = sign * (whole * denominator + fractionalPart);
  const numeratorNumber = checkedNumber(numerator);
  const denominatorNumber = checkedNumber(denominator);
  if (numeratorNumber === null || denominatorNumber === null) {
    return 'The answer is outside the safe integer range.';
  }

  return {
    value: { n: numeratorNumber, d: denominatorNumber },
    surface: {
      ...baseSurface,
      decimalPlaces: fractionDigits.length || null,
    },
  };
}

function resolvedUnit(
  explicitUnit: UnitCode | null,
  requiredUnit: UnitCode | null,
): UnitCode {
  return explicitUnit ?? requiredUnit ?? 'none';
}

function parseScalarToken(
  raw: string,
  expected: ScalarAnswer,
  requiredUnit: UnitCode | null,
): ValueParse {
  const text = raw.trim();
  if (!text) return failure('Enter an answer.');

  if (expected.kind === 'rational') {
    const parsed = parseNumericToken(text);
    if (typeof parsed === 'string') return failure(parsed);
    const unit = resolvedUnit(parsed.surface.explicitUnit, requiredUnit);
    return {
      value: { kind: 'rational', value: parsed.value, unit },
      surface: parsed.surface,
      parts: [],
      error: null,
    };
  }

  if (expected.kind === 'angle') {
    const parsed = parseNumericToken(text);
    if (typeof parsed === 'string') return failure(parsed);
    const degrees = parsed.value.n / parsed.value.d;
    if (!Number.isFinite(degrees)) return failure('Enter a finite angle.');
    return {
      value: { kind: 'angle', degrees },
      surface: parsed.surface,
      parts: [],
      error: null,
    };
  }

  if (expected.kind === 'text') {
    return {
      value: { kind: 'text', value: text },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }

  if (expected.kind === 'relation') {
    if (text !== '<' && text !== '=' && text !== '>') {
      return failure('Choose <, =, or >.');
    }
    return {
      value: { kind: 'relation', value: text },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }

  const normalized = text.toLowerCase();
  if (normalized === 'true' || normalized === 'yes') {
    return {
      value: { kind: 'boolean', value: true },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }
  if (normalized === 'false' || normalized === 'no') {
    return {
      value: { kind: 'boolean', value: false },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }
  return failure('Enter true or false.');
}

function parseChild(
  raw: string,
  expected: AnswerValue,
  question: QuestionItem,
): ParsedResponse {
  const parsed = parseValue(raw, expected, question);
  return {
    value: parsed.value,
    raw,
    error: parsed.error,
    parts: parsed.parts,
    surface: parsed.surface,
  };
}

function parseCompoundTokens(
  raw: string,
  allowEmpty: boolean,
): string[] | string {
  let input = raw.trim();
  if (input.startsWith('[') && input.endsWith(']')) {
    input = input.slice(1, -1).trim();
  }
  if (!input) return allowEmpty ? [] : 'Enter at least one value.';
  const tokens = input.split(/\s*;\s*|,\s+/).map((token) => token.trim());
  if (tokens.some((token) => !token))
    return 'Separate values with commas or semicolons.';
  return tokens;
}

function parsePairTokens(raw: string): [string, string][] | string {
  let input = raw.trim();
  if (
    input.startsWith('[') &&
    input.endsWith(']') &&
    !input.startsWith('[[') &&
    !/^\[[^[\]]+\]\s*[,;]/.test(input)
  ) {
    input = input.slice(1, -1).trim();
  }
  if (!input) return 'Enter at least one coordinate pair.';
  const bracketed = [...input.matchAll(/[[(]\s*([^\]()]+?)\s*[\])]/g)];
  if (bracketed.length > 0) {
    const reconstructed = bracketed.map((m) => m[0]).join(', ');
    const stripped = input
      .replace(/[[(]\s*[^\]()]+?\s*[\])]/g, '')
      .replace(/[,;\s]/g, '');
    if (stripped.length > 0) {
      return 'Enter each pair as (first, second).';
    }
    const pairs: [string, string][] = [];
    for (const match of bracketed) {
      const elems = match[1].split(',').map((s) => s.trim());
      if (elems.length !== 2 || !elems[0] || !elems[1]) {
        return 'Enter each pair as (first, second).';
      }
      pairs.push([elems[0], elems[1]]);
    }
    if (reconstructed.length === 0)
      return 'Enter at least one coordinate pair.';
    return pairs;
  }
  const elems = input.split(',').map((s) => s.trim());
  if (elems.length === 2 && elems[0] && elems[1]) {
    return [[elems[0], elems[1]]];
  }
  return 'Enter each pair as (first, second).';
}

function parseRationalPart(raw: string): ValueParse {
  const parsed = parseNumericToken(raw);
  if (typeof parsed === 'string') return failure(parsed);
  return {
    value: {
      kind: 'rational',
      value: parsed.value,
      unit: parsed.surface.explicitUnit ?? 'none',
    },
    surface: parsed.surface,
    parts: [],
    error: null,
  };
}

function tryParseJsonValue(
  text: string,
  expected: AnswerValue,
  question: QuestionItem,
): ValueParse | null {
  if (!text.startsWith('{')) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.kind !== expected.kind) {
    return failure('The response does not match this question type.');
  }
  if (obj.kind === 'choice' && Array.isArray(obj.ids)) {
    const ids = obj.ids.filter((x): x is string => typeof x === 'string');
    const validIds = new Set(question.choices.map((c) => c.id));
    if (
      ids.length !== obj.ids.length ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !validIds.has(id))
    ) {
      return failure('Select valid available choices.');
    }
    return {
      value: { kind: 'choice', ids },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }
  if (obj.kind === 'points' && Array.isArray(obj.values)) {
    const pts = obj.values
      .filter(
        (p): p is { x: number; y: number } =>
          Boolean(p) &&
          typeof p === 'object' &&
          typeof (p as { x?: unknown }).x === 'number' &&
          typeof (p as { y?: unknown }).y === 'number' &&
          Number.isFinite((p as { x: number }).x) &&
          Number.isFinite((p as { y: number }).y),
      )
      .map((p) => ({ x: p.x, y: p.y }));
    if (pts.length !== obj.values.length) {
      return failure('Invalid coordinate points.');
    }
    return {
      value: {
        kind: 'points',
        values: pts,
        ordered: (expected as { ordered: boolean }).ordered,
      },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }
  if (obj.kind === 'angle' && typeof obj.degrees === 'number') {
    if (!Number.isFinite(obj.degrees)) {
      return failure('Enter a finite angle.');
    }
    return {
      value: { kind: 'angle', degrees: obj.degrees },
      surface: { ...EMPTY_SURFACE, explicitUnit: 'degree' },
      parts: [],
      error: null,
    };
  }
  if (obj.kind === 'boolean' && typeof obj.value === 'boolean') {
    return {
      value: { kind: 'boolean', value: obj.value },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }
  if (
    obj.kind === 'relation' &&
    (obj.value === '<' || obj.value === '=' || obj.value === '>')
  ) {
    return {
      value: { kind: 'relation', value: obj.value },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }
  if (obj.kind === 'text' && typeof obj.value === 'string') {
    return parseScalarToken(
      obj.value,
      expected as ScalarAnswer,
      question.grading.requiredUnit,
    );
  }
  return null;
}

function parseValue(
  raw: string,
  expected: AnswerValue,
  question: QuestionItem,
): ValueParse {
  const text = raw.trim();
  if (!text) return failure('Enter an answer.');

  const jsonResult = tryParseJsonValue(text, expected, question);
  if (jsonResult !== null) {
    return jsonResult;
  }

  if (question.answerKind === 'choice') {
    const ids = text.split(/\s*;\s*/).filter(Boolean);
    const validIds = new Set(question.choices.map((option) => option.id));
    const expectedCount = expected.kind === 'choice' ? expected.ids.length : 1;
    if (
      ids.length === 0 ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !validIds.has(id)) ||
      ids.length !== expectedCount
    ) {
      return failure('Select the required number of available choices.');
    }
    return {
      value: { kind: 'choice', ids },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }

  if (
    expected.kind === 'rational' ||
    expected.kind === 'text' ||
    expected.kind === 'relation' ||
    expected.kind === 'boolean' ||
    expected.kind === 'angle'
  ) {
    return parseScalarToken(text, expected, question.grading.requiredUnit);
  }

  if (expected.kind === 'choice') {
    const ids = text.split(/\s*;\s*/);
    const validIds = new Set(question.choices.map((option) => option.id));
    if (
      new Set(ids).size !== ids.length ||
      ids.some((id) => !validIds.has(id)) ||
      ids.length !== expected.ids.length
    ) {
      return failure('Select the required number of available choices.');
    }
    return {
      value: { kind: 'choice', ids },
      surface: EMPTY_SURFACE,
      parts: [],
      error: null,
    };
  }

  if (expected.kind === 'list') {
    const tokens = parseCompoundTokens(text, expected.values.length === 0);
    if (typeof tokens === 'string') return failure(tokens);
    const parts = tokens.map((token) => {
      const parsed = parseRationalPart(token);
      return {
        value: parsed.value,
        raw: token,
        error: parsed.error,
        parts: parsed.parts,
        surface: parsed.surface,
      } satisfies ParsedResponse;
    });
    const error = parts.find((part) => part.error)?.error ?? null;
    if (error) return { value: null, surface: EMPTY_SURFACE, parts, error };
    const values = parts.map(
      (part) => (part.value as { kind: 'rational'; value: Rational }).value,
    );
    return {
      value: { kind: 'list', values, ordered: expected.ordered },
      surface: EMPTY_SURFACE,
      parts,
      error: null,
    };
  }

  if (expected.kind === 'tuple') {
    let tokens = parseCompoundTokens(text, expected.values.length === 0);
    if (
      typeof tokens !== 'string' &&
      tokens.length === 1 &&
      expected.values.length === 2 &&
      question.model.solver === 'time' &&
      question.model.args.query === 'clock-read' &&
      /^\d{1,2}:\d{2}$/.test(tokens[0])
    ) {
      tokens = tokens[0].split(':');
    }
    if (typeof tokens === 'string') return failure(tokens);
    if (tokens.length !== expected.values.length) {
      return failure(`Enter exactly ${expected.values.length} tuple values.`);
    }
    const parts = tokens.map((token, index) => {
      const partGrading = question.grading.parts[index];
      const childQuestion = partGrading
        ? { ...question, grading: partGrading }
        : question;
      return parseChild(token, expected.values[index], childQuestion);
    });
    const error = parts.find((part) => part.error)?.error ?? null;
    if (error) return { value: null, surface: EMPTY_SURFACE, parts, error };
    const values = parts.map((part) => part.value as ScalarAnswer);
    return {
      value: { kind: 'tuple', values },
      surface: EMPTY_SURFACE,
      parts,
      error: null,
    };
  }

  if (expected.kind === 'pairs' || expected.kind === 'points') {
    const pairs = parsePairTokens(text);
    if (typeof pairs === 'string') return failure(pairs);
    const parts = pairs.map(([x, y]) => {
      const first = parseRationalPart(x);
      const second = parseRationalPart(y);
      const values = [first, second];
      const error = values.find((part) => part.error)?.error ?? null;
      return {
        value: error
          ? null
          : {
              kind: 'tuple',
              values: values.map((part) => part.value as ScalarAnswer),
            },
        raw: `(${x}, ${y})`,
        error,
        parts: values.map((part) => ({
          value: part.value,
          raw: '',
          error: part.error,
          parts: [],
          surface: part.surface,
        })),
        surface: EMPTY_SURFACE,
      } satisfies ParsedResponse;
    });
    const error = parts.find((part) => part.error)?.error ?? null;
    if (error) return { value: null, surface: EMPTY_SURFACE, parts, error };
    if (expected.kind === 'pairs') {
      const values = parts.map((part) => {
        const tuple = part.value as {
          kind: 'tuple';
          values: [ScalarAnswer, ScalarAnswer];
        };
        const [first, second] = tuple.values;
        return [
          (first as { kind: 'rational'; value: Rational }).value,
          (second as { kind: 'rational'; value: Rational }).value,
        ] as const;
      });
      return {
        value: { kind: 'pairs', values },
        surface: EMPTY_SURFACE,
        parts,
        error: null,
      };
    }
    const points = parts.map((part) => {
      const tuple = part.value as {
        kind: 'tuple';
        values: [ScalarAnswer, ScalarAnswer];
      };
      const [first, second] = tuple.values;
      return {
        x:
          (first as { kind: 'rational'; value: Rational }).value.n /
          (first as { kind: 'rational'; value: Rational }).value.d,
        y:
          (second as { kind: 'rational'; value: Rational }).value.n /
          (second as { kind: 'rational'; value: Rational }).value.d,
      };
    });
    return {
      value: { kind: 'points', values: points, ordered: expected.ordered },
      surface: EMPTY_SURFACE,
      parts,
      error: null,
    };
  }

  if (expected.kind === 'table') {
    let matrix: unknown;
    try {
      matrix = JSON.parse(text) as unknown;
    } catch {
      return failure('Enter table values as a JSON array of rows.');
    }
    if (
      !Array.isArray(matrix) ||
      matrix.length === 0 ||
      !matrix.every((row) => Array.isArray(row) && row.length > 0) ||
      !matrix.every(
        (row) => Array.isArray(row) && row.length === matrix[0].length,
      )
    ) {
      return failure('Enter a non-empty rectangular table.');
    }
    const parsedRows = (matrix as unknown[][]).map((row) =>
      row.map((cell) => {
        if (typeof cell !== 'string' && typeof cell !== 'number')
          return failure('Table cells must be numeric.');
        return parseRationalPart(String(cell));
      }),
    );
    const parts = parsedRows.flatMap((row) =>
      row.map((cell) => ({
        value: cell.value,
        raw: '',
        error: cell.error,
        parts: cell.parts,
        surface: cell.surface,
      })),
    );
    const error = parts.find((part) => part.error)?.error ?? null;
    if (error) return { value: null, surface: EMPTY_SURFACE, parts, error };
    const cells = parsedRows.map((row) =>
      row.map(
        (cell) => (cell.value as { kind: 'rational'; value: Rational }).value,
      ),
    );
    return {
      value: { kind: 'table', cells },
      surface: EMPTY_SURFACE,
      parts,
      error: null,
    };
  }

  return failure('This answer type requires its labelled interactive input.');
}

export function parseResponse(
  raw: string,
  question: QuestionItem,
): ParsedResponse {
  const normalized = raw.replaceAll('−', '-');
  const parsed = parseValue(normalized, question.expected, question);
  if (parsed.value && parsed.value.kind !== question.answerKind) {
    return {
      value: null,
      raw,
      error: 'The response does not match this question type.',
      parts: parsed.parts,
      surface: parsed.surface,
    };
  }
  return {
    value: parsed.value,
    raw,
    error: parsed.error,
    parts: parsed.parts,
    surface: parsed.surface,
  };
}
