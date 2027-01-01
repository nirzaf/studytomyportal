import type {
  AnswerValue,
  Operation,
  ProblemArguments,
  Rational,
  UnitCode,
} from '../curriculum/types';
import {
  add,
  assertSafeInt,
  compare,
  divide,
  gcdInt,
  lcmInt,
  multiply,
  rational,
  reduceRational,
  roundToStep,
  subtract,
  toSafeInt,
} from './rational';

function applyOp(op: Operation, a: Rational, b: Rational): Rational {
  switch (op) {
    case 'add':
      return add(a, b);
    case 'subtract':
      return subtract(a, b);
    case 'multiply':
      return multiply(a, b);
    case 'divide':
      return divide(a, b);
  }
}

export function solveArithmetic(
  args: ProblemArguments['arithmetic'],
  unit: UnitCode = 'none',
): AnswerValue {
  const a = reduceRational(args.a, 'args.a');
  const b = reduceRational(args.b, 'args.b');
  return {
    kind: 'rational',
    value: applyOp(args.op, a, b),
    unit,
  };
}

export function solveInverse(
  args: ProblemArguments['inverse'],
  unit: UnitCode = 'none',
): AnswerValue {
  const a = reduceRational(args.a, 'args.a');
  const b = reduceRational(args.b, 'args.b');
  const result = reduceRational(args.result, 'args.result');

  let solved: Rational;
  if (args.missing === 'a') {
    switch (args.op) {
      case 'add':
        solved = subtract(result, b);
        break;
      case 'subtract':
        solved = add(result, b);
        break;
      case 'multiply':
        if (b.n === 0) {
          throw new RangeError(
            'inverse multiply with missing a and b = 0 is nonunique or impossible',
          );
        }
        solved = divide(result, b);
        break;
      case 'divide':
        if (b.n === 0) {
          throw new RangeError('inverse divide cannot have divisor b = 0');
        }
        solved = multiply(result, b);
        break;
    }
    if (compare(applyOp(args.op, solved, b), result) !== 0) {
      throw new RangeError('inverse verification failed');
    }
  } else {
    switch (args.op) {
      case 'add':
        solved = subtract(result, a);
        break;
      case 'subtract':
        solved = subtract(a, result);
        break;
      case 'multiply':
        if (a.n === 0) {
          throw new RangeError(
            'inverse multiply with missing b and a = 0 is nonunique or impossible',
          );
        }
        solved = divide(result, a);
        break;
      case 'divide':
        if (a.n === 0 || result.n === 0) {
          throw new RangeError(
            'inverse divide with missing b cannot have a = 0 or result = 0',
          );
        }
        solved = divide(a, result);
        break;
    }
    if (compare(applyOp(args.op, a, solved), result) !== 0) {
      throw new RangeError('inverse verification failed');
    }
  }

  return { kind: 'rational', value: solved, unit };
}

export function solveEstimate(
  args: ProblemArguments['estimate'],
  unit: UnitCode = 'none',
): AnswerValue {
  const ra = roundToStep(args.a, args.roundStep);
  const rb = roundToStep(args.b, args.roundStep);
  return {
    kind: 'rational',
    value: applyOp(args.op, ra, rb),
    unit,
  };
}

export function solveSubtractionCheck(
  args: ProblemArguments['subtractionCheck'],
): AnswerValue {
  assertSafeInt(args.minuend, 'args.minuend');
  assertSafeInt(args.subtrahend, 'args.subtrahend');
  assertSafeInt(args.difference, 'args.difference');
  if (
    BigInt(args.minuend) - BigInt(args.subtrahend) !==
    BigInt(args.difference)
  ) {
    throw new RangeError(
      'subtractionCheck requires minuend - subtrahend === difference',
    );
  }
  return {
    kind: 'list',
    values: [rational(args.difference, 1), rational(args.subtrahend, 1)],
    ordered: false,
  };
}

export function solveGroupComparison(
  args: ProblemArguments['groupComparison'],
  unit: UnitCode = 'none',
): AnswerValue {
  if (args.first.length === 0 || args.second.length === 0) {
    throw new RangeError('groupComparison groups must be nonempty');
  }
  let sumFirst: Rational = { n: 0, d: 1 };
  for (let i = 0; i < args.first.length; i += 1) {
    sumFirst = add(sumFirst, reduceRational(args.first[i], `first[${i}]`));
  }
  let sumSecond: Rational = { n: 0, d: 1 };
  for (let i = 0; i < args.second.length; i += 1) {
    sumSecond = add(sumSecond, reduceRational(args.second[i], `second[${i}]`));
  }
  const cmp = compare(sumFirst, sumSecond);
  const diff =
    cmp >= 0 ? subtract(sumFirst, sumSecond) : subtract(sumSecond, sumFirst);
  const label = cmp > 0 ? 'first' : cmp < 0 ? 'second' : 'equal';
  return {
    kind: 'tuple',
    values: [
      { kind: 'rational', value: diff, unit },
      { kind: 'text', value: label },
    ],
  };
}

export function positiveDivisors(value: number): number[] {
  assertSafeInt(value, 'factors.value');
  if (value <= 0) {
    throw new RangeError('factors.value must be positive');
  }
  const small: number[] = [];
  const large: number[] = [];
  for (let d = 1; d * d <= value; d += 1) {
    if (value % d === 0) {
      small.push(d);
      const q = value / d;
      if (q !== d) large.push(q);
    }
  }
  large.reverse();
  return [...small, ...large];
}

export function solveFactors(args: ProblemArguments['factors']): AnswerValue {
  assertSafeInt(args.value, 'args.value');
  if (args.value <= 0) {
    throw new RangeError('args.value must be a positive integer');
  }
  if (args.query === 'list') {
    return {
      kind: 'list',
      values: positiveDivisors(args.value).map((d) => rational(d, 1)),
      ordered: true,
    };
  }
  if (args.query === 'pairs') {
    const pairs: [Rational, Rational][] = [];
    for (let d = 1; d * d <= args.value; d += 1) {
      if (args.value % d === 0) {
        pairs.push([rational(d, 1), rational(args.value / d, 1)]);
      }
    }
    return { kind: 'pairs', values: pairs };
  }
  throw new RangeError('args.query is invalid');
}

export function solveMultiples(
  args: ProblemArguments['multiples'],
): AnswerValue {
  assertSafeInt(args.value, 'args.value');
  assertSafeInt(args.startIndex, 'args.startIndex');
  assertSafeInt(args.count, 'args.count');
  if (args.value <= 0) throw new RangeError('args.value must be positive');
  if (args.startIndex < 1) {
    throw new RangeError('args.startIndex must be at least 1');
  }
  if (args.count < 1) throw new RangeError('args.count must be at least 1');

  const values: Rational[] = [];
  for (let i = 0; i < args.count; i += 1) {
    const m = toSafeInt(
      BigInt(args.value) * BigInt(args.startIndex + i),
      'multiples',
    );
    values.push(rational(m, 1));
  }
  return { kind: 'list', values, ordered: true };
}

export function solveCommonFactors(
  args: ProblemArguments['commonFactors'],
): AnswerValue {
  assertSafeInt(args.a, 'args.a');
  assertSafeInt(args.b, 'args.b');
  if (args.a <= 0 || args.b <= 0) {
    throw new RangeError('args.a and args.b must be positive');
  }
  const g = gcdInt(args.a, args.b);
  return {
    kind: 'list',
    values: positiveDivisors(g).map((d) => rational(d, 1)),
    ordered: true,
  };
}

export function solveCommonMultiple(
  args: ProblemArguments['commonMultiple'],
): AnswerValue {
  assertSafeInt(args.a, 'args.a');
  assertSafeInt(args.b, 'args.b');
  assertSafeInt(args.ceiling, 'args.ceiling');
  if (args.a <= 0 || args.b <= 0) {
    throw new RangeError('args.a and args.b must be positive');
  }
  if (args.ceiling < 0) {
    throw new RangeError('args.ceiling must be nonnegative');
  }
  const m = lcmInt(args.a, args.b);
  const values: Rational[] = [];
  for (let cur = m; cur <= args.ceiling; cur += m) {
    values.push(rational(cur, 1));
  }
  return { kind: 'list', values, ordered: true };
}

export function solvePrime(args: ProblemArguments['prime']): AnswerValue {
  assertSafeInt(args.value, 'args.value');
  if (args.value <= 0) {
    throw new RangeError('args.value must be positive');
  }
  if (args.value === 1) {
    return { kind: 'text', value: 'neither' };
  }
  for (let d = 2; d * d <= args.value; d += 1) {
    if (args.value % d === 0) {
      return { kind: 'text', value: 'composite' };
    }
  }
  return { kind: 'text', value: 'prime' };
}

export function solvePower(args: ProblemArguments['power']): AnswerValue {
  assertSafeInt(args.base, 'args.base');
  if (args.base < 0) {
    throw new RangeError('args.base must be nonnegative');
  }
  if (args.exponent !== 2 && args.exponent !== 3) {
    throw new RangeError('args.exponent must be 2 or 3');
  }
  const b = BigInt(args.base);
  const val = toSafeInt(
    args.exponent === 2 ? b * b : b * b * b,
    'power.result',
  );
  return { kind: 'rational', value: rational(val, 1), unit: 'none' };
}

export function solveDivision(
  args: ProblemArguments['division'],
  unit: UnitCode = 'none',
): AnswerValue {
  assertSafeInt(args.dividend, 'args.dividend');
  assertSafeInt(args.divisor, 'args.divisor');
  if (args.dividend < 0) {
    throw new RangeError('args.dividend must be nonnegative');
  }
  if (args.divisor <= 0) {
    throw new RangeError('args.divisor must be positive');
  }
  const q = Math.floor(args.dividend / args.divisor);
  const r = args.dividend - q * args.divisor;
  if (r < 0 || r >= args.divisor) {
    throw new RangeError('division remainder invariant violated');
  }
  switch (args.interpretation) {
    case 'quotient':
    case 'round-down':
      return { kind: 'rational', value: rational(q, 1), unit };
    case 'remainder':
      return { kind: 'rational', value: rational(r, 1), unit };
    case 'pair':
      return {
        kind: 'tuple',
        values: [
          { kind: 'rational', value: rational(q, 1), unit: 'none' },
          { kind: 'rational', value: rational(r, 1), unit: 'none' },
        ],
      };
    case 'round-up':
      return {
        kind: 'rational',
        value: rational(q + (r > 0 ? 1 : 0), 1),
        unit,
      };
    case 'exact':
      return {
        kind: 'rational',
        value: rational(args.dividend, args.divisor),
        unit,
      };
  }
}

export function solvePrecedence(
  args: ProblemArguments['precedence'],
  unit: UnitCode = 'none',
): AnswerValue {
  if (args.operands.length === 0) {
    throw new RangeError('args.operands must not be empty');
  }
  if (args.operands.length !== args.operators.length + 1) {
    throw new RangeError(
      'args.operands.length must equal args.operators.length + 1',
    );
  }
  const vals = args.operands.map((o, i) =>
    reduceRational(o, `args.operands[${i}]`),
  );
  const ops = [...args.operators];

  // Pass 1: multiply / divide left to right
  const collapsedVals: Rational[] = [vals[0]];
  const collapsedOps: ('add' | 'subtract')[] = [];
  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    const rhs = vals[i + 1];
    if (op === 'multiply' || op === 'divide') {
      const lhs = collapsedVals[collapsedVals.length - 1];
      collapsedVals[collapsedVals.length - 1] = applyOp(op, lhs, rhs);
    } else {
      collapsedOps.push(op);
      collapsedVals.push(rhs);
    }
  }

  // Pass 2: add / subtract left to right
  let acc = collapsedVals[0];
  for (let i = 0; i < collapsedOps.length; i += 1) {
    acc = applyOp(collapsedOps[i], acc, collapsedVals[i + 1]);
  }
  return { kind: 'rational', value: acc, unit };
}

/**
 * Column trace helper for addition/subtraction/multiplication steps used by ColumnCalculation.
 */
export function computeAdditionCarries(operands: readonly number[]): number[] {
  const maxLen = Math.max(
    ...operands.map((n) => String(Math.abs(n)).length),
    1,
  );
  const carries: number[] = [];
  let carry = 0;
  for (let col = 0; col < maxLen; col += 1) {
    const divisor = Math.pow(10, col);
    let colSum = carry;
    for (const op of operands) {
      colSum += Math.floor(Math.abs(op) / divisor) % 10;
    }
    carry = Math.floor(colSum / 10);
    carries.push(carry);
  }
  return carries;
}
