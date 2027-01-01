import type { PracticeGenerator } from '../../curriculum/types';
import {
  createObjectiveGenerator,
  formatWhole as formatCommaNumber,
  makeRational,
} from '../generator-helper';

export const genL09A = createObjectiveGenerator({
  objectiveId: 'L09-A',
  build: (ctx, rng) => {
    const high =
      ctx.difficulty === 'foundation'
        ? rng.int(25_000, 89_000)
        : rng.int(250_000, 899_000);
    const low = rng.int(12_345, high - 5_000);
    const diff = high - low;
    return {
      prompt: `Use column subtraction to find ${formatCommaNumber(high)} − ${formatCommaNumber(low)}.`,
      model: {
        solver: 'arithmetic',
        args: { op: 'subtract', a: makeRational(high), b: makeRational(low) },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'column',
        id: `col-sub-${ctx.index}`,
        label: 'Formal column subtraction',
        instructions:
          'Exchange from the next left column whenever the top digit is smaller.',
        mode: 'guided',
        showAnswer: false,
        op: 'subtract',
        operands: [makeRational(high), makeRational(low)],
        visibleStep: 2,
      },
      hints: [
        'Line up all digits by place value, with the larger number on top.',
        'If a top digit is smaller than the bottom digit, exchange 1 ten from the column to the left.',
      ],
      solution: [
        {
          text: `Exchanging where necessary gives ${formatCommaNumber(diff)}.`,
          equation: `${formatCommaNumber(high)} - ${formatCommaNumber(low)} = ${formatCommaNumber(diff)}`,
        },
      ],
    };
  },
});

export const genL09B = createObjectiveGenerator({
  objectiveId: 'L09-B',
  build: (ctx, rng) => {
    const a = rng.int(45_000, 180_000);
    const b = rng.int(12_000, 42_000);
    const result = a - b;
    const missing = ctx.index % 2 === 0 ? 'a' : 'b';
    const ans = missing === 'a' ? a : b;
    return {
      prompt:
        missing === 'a'
          ? `Find the missing starting number: □ − ${formatCommaNumber(b)} = ${formatCommaNumber(result)}.`
          : `Find the missing number subtracted: ${formatCommaNumber(a)} − □ = ${formatCommaNumber(result)}.`,
      model: {
        solver: 'inverse',
        args: {
          op: 'subtract',
          a: makeRational(a),
          b: makeRational(b),
          result: makeRational(result),
          missing,
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'column',
        id: `col-sinv-${ctx.index}`,
        label: 'Inverse subtraction relationship',
        instructions:
          missing === 'a'
            ? 'Add difference + subtrahend.'
            : 'Subtract difference from whole.',
        mode: 'guided',
        showAnswer: false,
        op: missing === 'a' ? 'add' : 'subtract',
        operands:
          missing === 'a'
            ? [makeRational(result), makeRational(b)]
            : [makeRational(a), makeRational(result)],
        visibleStep: 1,
      },
      hints: [
        missing === 'a'
          ? 'The whole starting amount equals the part taken away plus the remainder.'
          : 'Subtract the remaining amount from the starting total.',
        'Check your answer by plugging it back into the original subtraction.',
      ],
      solution: [
        {
          text: `Using the inverse calculation gives □ = ${formatCommaNumber(ans)}.`,
          equation: `□ = ${formatCommaNumber(ans)}`,
        },
      ],
    };
  },
});

export const genL09C = createObjectiveGenerator({
  objectiveId: 'L09-C',
  build: (ctx, rng) => {
    const minuend = rng.int(34_200, 96_800);
    const subtrahend = rng.int(11_150, 31_400);
    const difference = minuend - subtrahend;
    return {
      prompt: `To check ${formatCommaNumber(minuend)} − ${formatCommaNumber(subtrahend)} = ${formatCommaNumber(difference)} by addition, which two numbers should be added together to recover ${formatCommaNumber(minuend)}? (comma-separated)`,
      model: {
        solver: 'subtractionCheck',
        args: { minuend, subtrahend, difference },
      },
      hints: [
        'In a − b = c, adding c + b must return a.',
        `Enter the difference (${formatCommaNumber(difference)}) and the subtrahend (${formatCommaNumber(subtrahend)}).`,
      ],
      solution: [
        {
          text: `${formatCommaNumber(difference)} + ${formatCommaNumber(subtrahend)} = ${formatCommaNumber(minuend)}.`,
          equation: `${formatCommaNumber(difference)} + ${formatCommaNumber(subtrahend)} = ${formatCommaNumber(minuend)}`,
        },
      ],
    };
  },
});

export const genL10A = createObjectiveGenerator({
  objectiveId: 'L10-A',
  build: (ctx, rng) => {
    const start = rng.int(450, 1200);
    const spend = rng.int(120, 320);
    const refund = rng.int(35, 110);
    const ans = start - spend + refund;
    return {
      prompt: `A school bookshop starts with QAR ${start}, buys QAR ${spend} of supplies, and then receives a QAR ${refund} rebate. What is the final balance in QAR?`,
      model: {
        solver: 'precedence',
        args: {
          operands: [
            makeRational(start),
            makeRational(spend),
            makeRational(refund),
          ],
          operators: ['subtract', 'add'],
        },
      },
      grading: { form: 'integer', requiredUnit: 'QAR' },
      stimulus: {
        kind: 'money',
        id: `mon-10a-${ctx.index}`,
        label: 'QAR budget calculator',
        instructions: 'Track starting QAR, purchases, and rebates.',
        mode: 'guided',
        showAnswer: false,
        currency: 'QAR',
        pricesMinor: [spend * 100],
        quantities: [1],
        tenderMinor: start * 100,
      },
      hints: [
        `First subtract QAR ${spend} from QAR ${start}.`,
        `Then add the QAR ${refund} rebate.`,
      ],
      solution: [
        {
          text: `${start} − ${spend} = ${start - spend}; ${start - spend} + ${refund} = QAR ${ans}.`,
          equation: `${start} - ${spend} + ${refund} = ${ans} QAR`,
        },
      ],
    };
  },
});

export const genL10B = createObjectiveGenerator({
  objectiveId: 'L10-B',
  build: (ctx, rng) => {
    const a1 = rng.int(1_250, 3_400);
    const a2 = rng.int(800, 2_100);
    const b1 = rng.int(1_150, 3_300);
    const b2 = rng.int(950, 2_200);
    const t1 = a1 + a2;
    const t2 = b1 + b2;
    const diff = Math.abs(t1 - t2);
    const winner = t1 > t2 ? 'first' : t1 < t2 ? 'second' : 'equal';
    return {
      prompt: `Route 1 travels ${a1} km then ${a2} km. Route 2 travels ${b1} km then ${b2} km. Enter the difference in km and which route is longer ("first", "second", or "equal"), comma-separated.`,
      model: {
        solver: 'groupComparison',
        args: {
          first: [makeRational(a1), makeRational(a2)],
          second: [makeRational(b1), makeRational(b2)],
        },
      },
      grading: {
        parts: [
          {
            form: 'integer',
            requiredUnit: 'km',
            decimalPlaces: null,
            requiredNumerator: null,
            requiredDenominator: null,
            absoluteTolerance: makeRational(0),
            parts: [],
            marks: 1,
          },
          {
            form: 'canonical-text',
            requiredUnit: null,
            decimalPlaces: null,
            requiredNumerator: null,
            requiredDenominator: null,
            absoluteTolerance: makeRational(0),
            parts: [],
            marks: 1,
          },
        ],
      },
      hints: [
        `Add Route 1 (${a1} + ${a2} = ${t1}) and Route 2 (${b1} + ${b2} = ${t2}).`,
        `Subtract the totals for the difference, then write first, second, or equal.`,
      ],
      solution: [
        {
          text: `Route 1 = ${t1} km, Route 2 = ${t2} km; difference is ${diff} km (${winner}).`,
          equation: `${diff}, ${winner}`,
        },
      ],
    };
  },
});

export const genL10C = createObjectiveGenerator({
  objectiveId: 'L10-C',
  build: (ctx, rng) => {
    const start = rng.int(3_500, 9_500);
    const added = rng.int(1_200, 2_800);
    const removed = rng.int(400, 1_500);
    const end = start + added - removed;
    const netDelta = added - removed;
    return {
      prompt: `A library started with an unknown number of books. It added ${formatCommaNumber(added)} books and lent out ${formatCommaNumber(removed)} books, leaving ${formatCommaNumber(end)} books. How many books did it start with?`,
      model: {
        solver: 'inverse',
        args: {
          op: 'add',
          a: makeRational(start),
          b: makeRational(netDelta),
          result: makeRational(end),
          missing: 'a',
        },
      },
      grading: { form: 'integer' },
      hints: [
        `First find the net change: +${formatCommaNumber(added)} − ${formatCommaNumber(removed)} = ${netDelta >= 0 ? `+${formatCommaNumber(netDelta)}` : formatCommaNumber(netDelta)}.`,
        `Undo that change from ${formatCommaNumber(end)} by subtracting ${formatCommaNumber(netDelta)}.`,
      ],
      solution: [
        {
          text: `Working backwards: ${formatCommaNumber(end)} − (${netDelta}) = ${formatCommaNumber(start)}.`,
          equation: `start = ${formatCommaNumber(start)}`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL09A,
  genL09B,
  genL09C,
  genL10A,
  genL10B,
  genL10C,
];
