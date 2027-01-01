import type { PracticeGenerator } from '../../curriculum/types';
import {
  formatWhole,
  createObjectiveGenerator,
  makeRational,
} from '../generator-helper';

export const genL13A = createObjectiveGenerator({
  objectiveId: 'L13-A',
  build: (ctx, rng) => {
    const scale = rng.pick([10, 100, 1000]);
    const whole = rng.int(12, 485);
    const op = ctx.index % 2 === 0 ? 'multiply' : 'divide';
    const dividend = op === 'divide' ? whole * scale : whole;
    const ans = op === 'multiply' ? whole * scale : whole;
    return {
      prompt: `Calculate ${formatWhole(dividend)} ${op === 'multiply' ? '×' : '÷'} ${formatWhole(scale)}.`,
      model: {
        solver: 'arithmetic',
        args: { op, a: makeRational(dividend), b: makeRational(scale) },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'place-value',
        id: `pv-13a-${ctx.index}`,
        label: 'Place value shift',
        instructions:
          op === 'multiply' ? 'Shift digits left.' : 'Shift digits right.',
        mode: 'guided',
        showAnswer: false,
        value: makeRational(dividend),
        columns: [5, 4, 3, 2, 1, 0],
        highlightedExponent: scale === 10 ? 1 : scale === 100 ? 2 : 3,
      },
      hints: [
        `${formatWhole(scale)} shifts digits by ${Math.round(Math.log10(scale))} columns.`,
        op === 'multiply'
          ? 'Multiplying shifts digits to the left (larger value).'
          : 'Dividing shifts digits to the right (smaller value).',
      ],
      solution: [
        {
          text: `${formatWhole(dividend)} ${op === 'multiply' ? '×' : '÷'} ${formatWhole(scale)} = ${formatWhole(ans)}.`,
          equation: `${formatWhole(ans)}`,
        },
      ],
    };
  },
});

export const genL13B = createObjectiveGenerator({
  objectiveId: 'L13-B',
  build: (ctx, rng) => {
    const scale = rng.pick([10, 100, 1000]);
    const numer = rng.int(12, 485);
    const dec = makeRational(numer, 100);
    const op = ctx.index % 2 === 0 ? 'multiply' : 'divide';
    const bVal = makeRational(scale);
    const result =
      op === 'multiply' ? (numer * scale) / 100 : numer / (100 * scale);
    return {
      prompt: `Calculate ${(numer / 100).toFixed(2)} ${op === 'multiply' ? '×' : '÷'} ${formatWhole(scale)} (give an exact decimal or fraction).`,
      model: {
        solver: 'arithmetic',
        args: { op, a: dec, b: bVal },
      },
      grading: { form: 'equivalent' },
      hints: [
        'Each ×10 moves every digit one place left; each ÷10 moves every digit one place right.',
        'The decimal point itself never moves — only the digits slide across columns!',
      ],
      solution: [
        {
          text: `Move each digit ${Math.round(Math.log10(scale))} places ${op === 'multiply' ? 'left' : 'right'}. The answer is ${result}.`,
          equation: `${(numer / 100).toFixed(2)} ${op === 'multiply' ? '×' : '÷'} ${scale} = ${result}`,
        },
      ],
    };
  },
});

export const genL13C = createObjectiveGenerator({
  objectiveId: 'L13-C',
  build: (ctx, rng) => {
    const scale = rng.pick([10, 100, 1000]);
    const a = rng.int(15, 250);
    const res = a * scale;
    return {
      prompt: `Find the missing power of 10: ${a} × □ = ${formatWhole(res)}.`,
      model: {
        solver: 'inverse',
        args: {
          op: 'multiply',
          a: makeRational(a),
          b: makeRational(scale),
          result: makeRational(res),
          missing: 'b',
        },
      },
      grading: { form: 'integer' },
      hints: [
        `Count how many places the digits of ${a} shifted left to become ${formatWhole(res)}.`,
        'Divide the product by the starting number.',
      ],
      solution: [
        {
          text: `${formatWhole(res)} ÷ ${a} = ${formatWhole(scale)}.`,
          equation: `□ = ${formatWhole(scale)}`,
        },
      ],
    };
  },
});

export const genL14A = createObjectiveGenerator({
  objectiveId: 'L14-A',
  build: (ctx, rng) => {
    const a = rng.int(124, 985);
    const b = ctx.difficulty === 'foundation' ? rng.int(3, 9) : rng.int(12, 34);
    const prod = a * b;
    return {
      prompt: `Multiply ${a} × ${b} using formal short or long multiplication.`,
      model: {
        solver: 'arithmetic',
        args: { op: 'multiply', a: makeRational(a), b: makeRational(b) },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'column',
        id: `col-14a-${ctx.index}`,
        label: 'Formal multiplication',
        instructions:
          'Multiply by the ones digit, then the tens digit with a 0 placeholder, and add.',
        mode: 'guided',
        showAnswer: false,
        op: 'multiply',
        operands: [makeRational(a), makeRational(b)],
        visibleStep: 2,
      },
      hints: [
        b >= 10
          ? `Split ${b} into tens and ones: remember the 0 placeholder when multiplying by the tens digit.`
          : `Multiply ones, tens, and hundreds of ${a} by ${b}, carrying cleanly.`,
        'Estimate by rounding first so you know roughly how large the product should be.',
      ],
      solution: [
        {
          text: `${a} × ${b} = ${formatWhole(prod)}.`,
          equation: `${a} × ${b} = ${formatWhole(prod)}`,
        },
      ],
    };
  },
});

export const genL14B = createObjectiveGenerator({
  objectiveId: 'L14-B',
  build: (ctx, rng) => {
    const a = rng.int(1_205, 4_850);
    const b = rng.int(4, 9);
    const prod = a * b;
    return {
      prompt: `A warehouse packs ${b} pallets, each holding ${formatWhole(a)} notebooks. Calculate the total number of notebooks.`,
      model: {
        solver: 'arithmetic',
        args: { op: 'multiply', a: makeRational(a), b: makeRational(b) },
      },
      grading: { form: 'integer' },
      hints: [
        `Calculate ${formatWhole(a)} × ${b}.`,
        'Check your carries carefully across thousands.',
      ],
      solution: [
        {
          text: `${formatWhole(a)} × ${b} = ${formatWhole(prod)}.`,
          equation: `${formatWhole(prod)}`,
        },
      ],
    };
  },
});

export const genL14C = createObjectiveGenerator({
  objectiveId: 'L14-C',
  build: (ctx, rng) => {
    const a = rng.int(24, 65);
    const b = rng.int(12, 34);
    const prod = a * b;
    return {
      prompt: `Given □ × ${b} = ${formatWhole(prod)}, find the missing factor □.`,
      model: {
        solver: 'inverse',
        args: {
          op: 'multiply',
          a: makeRational(a),
          b: makeRational(b),
          result: makeRational(prod),
          missing: 'a',
        },
      },
      grading: { form: 'integer' },
      hints: [
        `Use division as the inverse of multiplication: divide ${formatWhole(prod)} by ${b}.`,
        'Estimate what × ' + b + ' is close to ' + formatWhole(prod) + '.',
      ],
      solution: [
        {
          text: `${formatWhole(prod)} ÷ ${b} = ${a}.`,
          equation: `□ = ${a}`,
        },
      ],
    };
  },
});

export const genL15A = createObjectiveGenerator({
  objectiveId: 'L15-A',
  build: (ctx, rng) => {
    const divisor = rng.int(3, 9);
    const q = rng.int(115, 620);
    const dividend = divisor * q;
    return {
      prompt: `Use short division to calculate ${formatWhole(dividend)} ÷ ${divisor}.`,
      model: {
        solver: 'division',
        args: { dividend, divisor, interpretation: 'quotient' },
      },
      grading: { form: 'integer' },
      hints: [
        'Divide from the leftmost digit column to the right.',
        'Carry any remainder from one digit to the tens position of the next digit.',
      ],
      solution: [
        {
          text: `${formatWhole(dividend)} ÷ ${divisor} = ${q}.`,
          equation: `${formatWhole(dividend)} ÷ ${divisor} = ${q}`,
        },
      ],
    };
  },
});

export const genL15B = createObjectiveGenerator({
  objectiveId: 'L15-B',
  build: (ctx, rng) => {
    const divisor = rng.int(4, 9);
    const q = rng.int(42, 210);
    const r = rng.int(1, divisor - 1);
    const dividend = divisor * q + r;
    return {
      prompt: `Divide ${formatWhole(dividend)} by ${divisor}. Enter the quotient and remainder (comma-separated: quotient, remainder).`,
      model: {
        solver: 'division',
        args: { dividend, divisor, interpretation: 'pair' },
      },
      hints: [
        `Use short division for ${formatWhole(dividend)} ÷ ${divisor}.`,
        `The remainder must be smaller than the divisor (${divisor}).`,
      ],
      solution: [
        {
          text: `${formatWhole(dividend)} ÷ ${divisor} = ${q} remainder ${r}.`,
          equation: `${q}, ${r}`,
        },
      ],
    };
  },
});

export const genL15C = createObjectiveGenerator({
  objectiveId: 'L15-C',
  build: (ctx, rng) => {
    const divisor = rng.int(4, 8);
    const q = rng.int(120, 480);
    const dividend = divisor * q;
    return {
      prompt: `Solve the missing divisor equation: ${formatWhole(dividend)} ÷ □ = ${q}.`,
      model: {
        solver: 'inverse',
        args: {
          op: 'divide',
          a: makeRational(dividend),
          b: makeRational(divisor),
          result: makeRational(q),
          missing: 'b',
        },
      },
      grading: { form: 'integer' },
      hints: [
        'In a ÷ □ = q, divide a by q to find □.',
        `Compute ${formatWhole(dividend)} ÷ ${q}.`,
      ],
      solution: [
        {
          text: `${formatWhole(dividend)} ÷ ${q} = ${divisor}.`,
          equation: `□ = ${divisor}`,
        },
      ],
    };
  },
});

export const genL16A = createObjectiveGenerator({
  objectiveId: 'L16-A',
  build: (ctx, rng) => {
    const divisor = rng.int(6, 12);
    const q = rng.int(12, 32);
    const r = rng.int(1, divisor - 1);
    const dividend = divisor * q + r;
    const roundUp = ctx.index % 2 === 0;
    const ans = roundUp ? q + 1 : q;
    return {
      prompt: roundUp
        ? `${dividend} students are travelling in minibuses holding ${divisor} students each. How many minibuses are needed so every student gets a seat?`
        : `A baker packs ${dividend} biscuits into full boxes of ${divisor}. How many full boxes can be filled completely?`,
      model: {
        solver: 'division',
        args: {
          dividend,
          divisor,
          interpretation: roundUp ? 'round-up' : 'round-down',
        },
      },
      grading: { form: 'integer' },
      hints: [
        `Divide ${dividend} ÷ ${divisor} = ${q} remainder ${r}.`,
        roundUp
          ? 'The leftover students still need an extra minibus!'
          : 'Only completely filled boxes count.',
      ],
      solution: [
        {
          text: `${dividend} ÷ ${divisor} = ${q} r ${r}, so context gives ${ans}.`,
          equation: `${ans}`,
        },
      ],
    };
  },
});

export const genL16B = createObjectiveGenerator({
  objectiveId: 'L16-B',
  build: (ctx, rng) => {
    const a = rng.int(8, 25);
    const b = rng.int(3, 9);
    const c = rng.int(4, 9);
    const useSub = ctx.index % 2 === 0;
    const ans = useSub ? a + b * c - 2 : a + b * c;
    return {
      prompt: useSub
        ? `Evaluate following the order of operations: ${a} + ${b} × ${c} − 2.`
        : `Evaluate following the order of operations: ${a} + ${b} × ${c}.`,
      model: {
        solver: 'precedence',
        args: useSub
          ? {
              operands: [
                makeRational(a),
                makeRational(b),
                makeRational(c),
                makeRational(2),
              ],
              operators: ['add', 'multiply', 'subtract'],
            }
          : {
              operands: [makeRational(a), makeRational(b), makeRational(c)],
              operators: ['add', 'multiply'],
            },
      },
      grading: { form: 'integer' },
      hints: [
        'Multiplication and division are evaluated before addition and subtraction.',
        `Compute ${b} × ${c} = ${b * c} first.`,
      ],
      solution: [
        {
          text: `First multiply ${b} × ${c} = ${b * c}, then complete addition/subtraction to get ${ans}.`,
          equation: `${ans}`,
        },
      ],
    };
  },
});

export const genL16C = createObjectiveGenerator({
  objectiveId: 'L16-C',
  build: (ctx, rng) => {
    const divisor = rng.pick([2, 4, 5, 8]);
    const q = rng.int(4, 15);
    const r = rng.int(1, divisor - 1);
    const dividend = divisor * q + r;
    return {
      prompt: `Share ${dividend} m of ribbon equally among ${divisor} teams with nothing wasted. Express the exact length per team as a fraction or decimal.`,
      model: {
        solver: 'division',
        args: { dividend, divisor, interpretation: 'exact' },
      },
      grading: { form: 'equivalent', requiredUnit: 'm' },
      hints: [
        `Write ${dividend} ÷ ${divisor} as ${q} and remainder ${r}/${divisor}.`,
        'Express as a simplified fraction, mixed number, or terminating decimal.',
      ],
      solution: [
        {
          text: `${dividend} ÷ ${divisor} = ${dividend}/${divisor} m.`,
          equation: `${dividend}/${divisor} m`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL13A,
  genL13B,
  genL13C,
  genL14A,
  genL14B,
  genL14C,
  genL15A,
  genL15B,
  genL15C,
  genL16A,
  genL16B,
  genL16C,
];
