import type { PracticeGenerator } from '../../curriculum/types';
import {
  createObjectiveGenerator,
  formatWhole as formatCommaNumber,
  makeRational,
} from '../generator-helper';

export const genL07A = createObjectiveGenerator({
  objectiveId: 'L07-A',
  build: (ctx, rng) => {
    const step = ctx.difficulty === 'foundation' ? 100 : 1000;
    const a = rng.int(12, 85) * step;
    const b = rng.int(4, 29) * step;
    const op = ctx.index % 2 === 0 ? 'add' : 'subtract';
    const [x, y] = op === 'subtract' && b > a ? [b, a] : [a, b];
    const ans = op === 'add' ? x + y : x - y;
    return {
      prompt: `Calculate mentally: ${formatCommaNumber(x)} ${op === 'add' ? '+' : '−'} ${formatCommaNumber(y)}.`,
      model: {
        solver: 'arithmetic',
        args: { op, a: makeRational(x), b: makeRational(y) },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'number-line',
        id: `nl-ment-${ctx.index}`,
        label: 'Mental jump line',
        instructions: 'Count in multiples of 100 or 1,000.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(0),
        max: makeRational(x + y + step * 5),
        step: makeRational(step * 10),
        points: [
          { id: 'x', value: makeRational(x), label: formatCommaNumber(x) },
        ],
      },
      hints: [
        `Notice both numbers end in multiples of ${formatCommaNumber(step)}.`,
        `Add or subtract the leading digits (${x / step} ${op === 'add' ? '+' : '−'} ${y / step}), then scale by ${formatCommaNumber(step)}.`,
      ],
      solution: [
        {
          text: `${x / step} ${op === 'add' ? '+' : '−'} ${y / step} = ${ans / step}, giving ${formatCommaNumber(ans)}.`,
          equation: `${formatCommaNumber(x)} ${op === 'add' ? '+' : '-'} ${formatCommaNumber(y)} = ${formatCommaNumber(ans)}`,
        },
      ],
    };
  },
});

export const genL07B = createObjectiveGenerator({
  objectiveId: 'L07-B',
  build: (ctx, rng) => {
    const roundStep = ctx.difficulty === 'foundation' ? 100 : 1000;
    const a = rng.int(2_140, 24_890);
    const b = rng.int(1_120, 9_890);
    const op = ctx.index % 2 === 0 ? 'add' : 'subtract';
    const [x, y] = op === 'subtract' && b > a ? [b, a] : [a, b];
    const rx = Math.round(x / roundStep) * roundStep;
    const ry = Math.round(y / roundStep) * roundStep;
    const ans = op === 'add' ? rx + ry : rx - ry;
    return {
      prompt: `Estimate by first rounding each number to the nearest ${formatCommaNumber(roundStep)}: ${formatCommaNumber(x)} ${op === 'add' ? '+' : '−'} ${formatCommaNumber(y)}.`,
      model: {
        solver: 'estimate',
        args: {
          op,
          a: makeRational(x),
          b: makeRational(y),
          roundStep: makeRational(roundStep),
        },
      },
      grading: { form: 'integer' },
      hints: [
        `First round ${formatCommaNumber(x)} → ${formatCommaNumber(rx)} and ${formatCommaNumber(y)} → ${formatCommaNumber(ry)}.`,
        `Now ${op === 'add' ? 'add' : 'subtract'} the two rounded values.`,
      ],
      solution: [
        {
          text: `${formatCommaNumber(rx)} ${op === 'add' ? '+' : '−'} ${formatCommaNumber(ry)} = ${formatCommaNumber(ans)}.`,
          equation: `${formatCommaNumber(rx)} ${op === 'add' ? '+' : '-'} ${formatCommaNumber(ry)} = ${formatCommaNumber(ans)}`,
        },
      ],
    };
  },
});

export const genL07C = createObjectiveGenerator({
  objectiveId: 'L07-C',
  build: (ctx, rng) => {
    const a1 = rng.int(120, 480);
    const a2 = rng.int(90, 340);
    const b1 = rng.int(110, 470);
    const b2 = rng.int(95, 350);
    const s1 = a1 + a2;
    const s2 = b1 + b2;
    const diff = Math.abs(s1 - s2);
    const winner = s1 > s2 ? 'first' : s1 < s2 ? 'second' : 'equal';
    return {
      prompt: `Compare two basket sums: First = (${a1} + ${a2}), Second = (${b1} + ${b2}). Enter the difference followed by "first", "second", or "equal" (comma-separated).`,
      model: {
        solver: 'groupComparison',
        args: {
          first: [makeRational(a1), makeRational(a2)],
          second: [makeRational(b1), makeRational(b2)],
        },
      },
      stimulus: {
        kind: 'column',
        id: `col-cmp-${ctx.index}`,
        label: 'Pair sums comparison',
        instructions:
          'Add each pair mentally using compensation or near doubles.',
        mode: 'guided',
        showAnswer: false,
        op: 'add',
        operands: [makeRational(a1), makeRational(a2)],
        visibleStep: 2,
      },
      hints: [
        `Find each pair total: ${a1} + ${a2} = ${s1}, and ${b1} + ${b2} = ${s2}.`,
        `Subtract the smaller sum from the larger sum, then write which group was larger.`,
      ],
      solution: [
        {
          text: `First = ${s1}, Second = ${s2}, difference = ${diff} (${winner}).`,
          equation: `${diff}, ${winner}`,
        },
      ],
    };
  },
});

export const genL08A = createObjectiveGenerator({
  objectiveId: 'L08-A',
  build: (ctx, rng) => {
    const a =
      ctx.difficulty === 'foundation'
        ? rng.int(12_340, 48_999)
        : rng.int(125_400, 685_999);
    const b =
      ctx.difficulty === 'foundation'
        ? rng.int(11_250, 39_888)
        : rng.int(104_500, 295_400);
    const sum = a + b;
    return {
      prompt: `Use column addition to calculate ${formatCommaNumber(a)} + ${formatCommaNumber(b)}.`,
      model: {
        solver: 'arithmetic',
        args: { op: 'add', a: makeRational(a), b: makeRational(b) },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'column',
        id: `col-add-${ctx.index}`,
        label: 'Formal column addition',
        instructions:
          'Align digits by place value and carry tens into the next column left.',
        mode: 'guided',
        showAnswer: false,
        op: 'add',
        operands: [makeRational(a), makeRational(b)],
        visibleStep: 2,
      },
      hints: [
        'Start in the ones column on the right and move column by column towards the left.',
        'If a column totals 10 or more, write the units digit and carry 1 to the next column left.',
      ],
      solution: [
        {
          text: `Adding column by column from right to left gives ${formatCommaNumber(sum)}.`,
          equation: `${formatCommaNumber(a)} + ${formatCommaNumber(b)} = ${formatCommaNumber(sum)}`,
        },
      ],
    };
  },
});

export const genL08B = createObjectiveGenerator({
  objectiveId: 'L08-B',
  build: (ctx, rng) => {
    const a = rng.int(14_250, 89_500);
    const b = rng.int(12_100, 74_500);
    const result = a + b;
    const missing = ctx.index % 2 === 0 ? 'a' : 'b';
    const ans = missing === 'a' ? a : b;
    return {
      prompt:
        missing === 'a'
          ? `Find the missing number: □ + ${formatCommaNumber(b)} = ${formatCommaNumber(result)}.`
          : `Find the missing number: ${formatCommaNumber(a)} + □ = ${formatCommaNumber(result)}.`,
      model: {
        solver: 'inverse',
        args: {
          op: 'add',
          a: makeRational(a),
          b: makeRational(b),
          result: makeRational(result),
          missing,
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'column',
        id: `col-inv-${ctx.index}`,
        label: 'Inverse addition check',
        instructions: 'Subtract the known addend from the sum.',
        mode: 'guided',
        showAnswer: false,
        op: 'subtract',
        operands: [makeRational(result), makeRational(missing === 'a' ? b : a)],
        visibleStep: 1,
      },
      hints: [
        'Addition and subtraction are inverse operations.',
        `Subtract ${formatCommaNumber(missing === 'a' ? b : a)} from ${formatCommaNumber(result)}.`,
      ],
      solution: [
        {
          text: `${formatCommaNumber(result)} − ${formatCommaNumber(missing === 'a' ? b : a)} = ${formatCommaNumber(ans)}.`,
          equation: `□ = ${formatCommaNumber(ans)}`,
        },
      ],
    };
  },
});

export const genL08C = createObjectiveGenerator({
  objectiveId: 'L08-C',
  build: (ctx, rng) => {
    const a = rng.int(18_420, 68_450);
    const b = rng.int(11_320, 42_680);
    const sum = a + b;
    const step = 1000;
    return {
      prompt: `Before adding ${formatCommaNumber(a)} + ${formatCommaNumber(b)}, round both to the nearest 1,000 to estimate the total check.`,
      model: {
        solver: 'estimate',
        args: {
          op: 'add',
          a: makeRational(a),
          b: makeRational(b),
          roundStep: makeRational(step),
        },
      },
      grading: { form: 'integer' },
      hints: [
        `Round ${formatCommaNumber(a)} and ${formatCommaNumber(b)} to the nearest 1,000 first.`,
        `Verify the estimate sits close to the exact sum ${formatCommaNumber(sum)}.`,
      ],
      solution: [
        {
          text: `${formatCommaNumber(Math.round(a / step) * step)} + ${formatCommaNumber(Math.round(b / step) * step)} = ${formatCommaNumber(Math.round(a / step) * step + Math.round(b / step) * step)}.`,
          equation: null,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL07A,
  genL07B,
  genL07C,
  genL08A,
  genL08B,
  genL08C,
];
