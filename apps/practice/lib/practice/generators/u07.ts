import type { PracticeGenerator } from '../../curriculum/types';
import { add, compare, gcdInt, multiply, subtract } from '../../math/rational';
import { createObjectiveGenerator, makeRational } from '../generator-helper';

export const genL17A = createObjectiveGenerator({
  objectiveId: 'L17-A',
  build: (ctx, rng) => {
    const basePairs: [number, number][] = [
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [3, 5],
      [5, 6],
      [3, 8],
      [5, 8],
    ];
    const [n, d] = rng.pick(basePairs);
    const multiplier = rng.int(2, 6);
    const askDenom = ctx.index % 2 === 0;
    const scaledN = n * multiplier;
    const scaledD = d * multiplier;
    return {
      prompt: askDenom
        ? `Find the missing denominator: ${n}/${d} = ${scaledN}/□.`
        : `Find the missing numerator: ${n}/${d} = □/${scaledD}.`,
      model: {
        solver: 'equivalentFraction',
        args: {
          value: makeRational(n, d),
          multiplier,
          query: askDenom ? 'missing-denominator' : 'missing-numerator',
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'fraction-bars',
        id: `fb-17a-${ctx.index}`,
        label: 'Equivalent fraction bars',
        instructions: 'Notice the shaded lengths match identically.',
        mode: 'guided',
        showAnswer: false,
        bars: [
          { id: 'b1', value: makeRational(n, d), partitions: d },
          {
            id: 'b2',
            value: makeRational(scaledN, scaledD),
            partitions: scaledD,
          },
        ],
        wholeWidth: 400,
      },
      hints: [
        `Find the scale multiplier between the known parts (× ${multiplier}).`,
        'Multiply both numerator and denominator by that exact same factor.',
      ],
      solution: [
        {
          text: `Multiplying top and bottom of ${n}/${d} by ${multiplier} gives ${scaledN}/${scaledD}.`,
          equation: `□ = ${askDenom ? scaledD : scaledN}`,
        },
      ],
    };
  },
});

export const genL17B = createObjectiveGenerator({
  objectiveId: 'L17-B',
  build: (ctx, rng) => {
    const basePairs: [number, number][] = [
      [1, 3],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 5],
      [5, 6],
      [3, 8],
      [7, 10],
    ];
    const [n, d] = rng.pick(basePairs);
    const m = rng.int(2, 5);
    const sn = n * m;
    const sd = d * m;
    return {
      prompt: `Write ${sn}/${sd} in its simplest form.`,
      model: {
        solver: 'equivalentFraction',
        args: {
          value: makeRational(sn, sd),
          multiplier: m,
          query: 'simplify',
        },
      },
      grading: { form: 'simplest-fraction' },
      hints: [
        `Find the highest common factor of ${sn} and ${sd}.`,
        `Divide both numerator and denominator by ${gcdInt(sn, sd)}.`,
      ],
      solution: [
        {
          text: `Dividing both ${sn} and ${sd} by ${m} simplifies the fraction to ${n}/${d}.`,
          equation: `${sn}/${sd} = ${n}/${d}`,
        },
      ],
    };
  },
});

export const genL17C = createObjectiveGenerator({
  objectiveId: 'L17-C',
  build: (ctx, rng) => {
    const n = rng.pick([1, 2, 3, 4]);
    const d = rng.pick([5, 6, 7, 8]);
    const safeN = n >= d ? d - 1 : n;
    const m = rng.int(2, 4);
    const sn = safeN * m;
    const sd = d * m;
    const ans = d * (m + 1);
    void ans;
    return {
      prompt: `Two equivalent fractions share the value ${sn}/${sd}. Simplify ${sn}/${sd} back to its lowest whole-number numerator and denominator.`,
      model: {
        solver: 'equivalentFraction',
        args: { value: makeRational(sn, sd), multiplier: 1, query: 'simplify' },
      },
      grading: { form: 'simplest-fraction' },
      hints: [
        `Find a common divisor of ${sn} and ${sd}.`,
        'Repeat dividing numerator and denominator until their only common factor is 1.',
      ],
      solution: [
        {
          text: `Simplest form is obtained by dividing numerator and denominator by their HCF.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL18A = createObjectiveGenerator({
  objectiveId: 'L18-A',
  build: (ctx, rng) => {
    const d1 = rng.pick([3, 4, 5, 6, 8]);
    const d2 = d1 * rng.pick([2, 3]);
    const n1 = rng.int(1, d1 - 1);
    const n2 = rng.int(1, d2 - 1);
    const a = makeRational(n1, d1);
    const b = makeRational(n2, d2);
    const cmp = compare(a, b);
    const sym = cmp < 0 ? '<' : cmp > 0 ? '>' : '=';
    return {
      prompt: `Compare ${n1}/${d1} and ${n2}/${d2}. Choose <, =, or >.`,
      model: { solver: 'compare', args: { a, b } },
      stimulus: {
        kind: 'fraction-bars',
        id: `fb-18a-${ctx.index}`,
        label: 'Compare fraction bars',
        instructions: 'Use a common denominator or compare bar lengths.',
        mode: 'guided',
        showAnswer: false,
        bars: [
          { id: 'f1', value: a, partitions: d1 },
          { id: 'f2', value: b, partitions: d2 },
        ],
        wholeWidth: 400,
      },
      hints: [
        `Convert ${n1}/${d1} into an equivalent fraction with denominator ${d2}.`,
        'Compare the two numerators once denominators match.',
      ],
      solution: [
        {
          text: `${n1}/${d1} = ${(n1 * d2) / d1}/${d2}, so ${n1}/${d1} ${sym} ${n2}/${d2}.`,
          equation: `${n1}/${d1} ${sym} ${n2}/${d2}`,
        },
      ],
    };
  },
});

export const genL18B = createObjectiveGenerator({
  objectiveId: 'L18-B',
  build: (ctx, rng) => {
    const denom = 12;
    const fracs = [
      makeRational(rng.int(1, 3), 4),
      makeRational(rng.int(1, 5), 6),
      makeRational(rng.int(1, 2), 3),
      makeRational(rng.int(1, 11), 12),
    ];
    const direction = ctx.index % 2 === 0 ? 'ascending' : 'descending';
    const twelfths = fracs.map((f) => (f.n * denom) / f.d);
    const ordered = [...fracs]
      .sort(
        (a, b) =>
          (a.n * b.d - b.n * a.d) * (direction === 'ascending' ? 1 : -1),
      )
      .map((f) => `${f.n}/${f.d}`)
      .join(', ');
    return {
      prompt: `Order these fractions in ${direction} order (comma-separated): ${fracs.map((f) => `${f.n}/${f.d}`).join(', ')}.`,
      model: { solver: 'order', args: { values: fracs, direction } },
      hints: [
        'Rewrite every fraction with common denominator 12.',
        `Order the numerators ${direction === 'ascending' ? 'from smallest to largest' : 'from largest to smallest'}.`,
      ],
      solution: [
        {
          text: `The fractions have ${twelfths.join(', ')} twelfths in the order shown. Compare those numerators. The answer is ${ordered}.`,
          equation: ordered,
        },
      ],
    };
  },
});

export const genL18C = createObjectiveGenerator({
  objectiveId: 'L18-C',
  build: (ctx, rng) => {
    const a = makeRational(rng.int(3, 5), 8);
    const b = makeRational(rng.int(2, 4), 6);
    const cmp = compare(a, b);
    const sym = cmp < 0 ? '<' : cmp > 0 ? '>' : '=';
    return {
      prompt: `Two bottles are ${a.n}/${a.d} full and ${b.n}/${b.d} full. Compare their amounts using <, =, or >.`,
      model: { solver: 'compare', args: { a, b } },
      hints: [
        'Find a common denominator (such as 24) for 8ths and 6ths.',
        'Compare how close each fraction is to 1/2.',
      ],
      solution: [
        {
          text: `${a.n}/${a.d} ${sym} ${b.n}/${b.d}.`,
          equation: `${a.n}/${a.d} ${sym} ${b.n}/${b.d}`,
        },
      ],
    };
  },
});

export const genL19A = createObjectiveGenerator({
  objectiveId: 'L19-A',
  build: (ctx, rng) => {
    const d = rng.pick([3, 4, 5, 6, 8]);
    const whole = rng.int(1, 4);
    const rem = rng.int(1, d - 1);
    const n = whole * d + rem;
    return {
      prompt: `Write the improper fraction ${n}/${d} as a mixed number.`,
      model: {
        solver: 'mixedNumber',
        args: { value: makeRational(n, d), query: 'mixed' },
      },
      grading: { form: 'mixed-number' },
      hints: [
        `Divide ${n} by ${d}: how many whole groups of ${d} fit inside ${n}?`,
        'Write the remainder as the numerator over the same denominator.',
      ],
      solution: [
        {
          text: `${n} ÷ ${d} = ${whole} remainder ${rem}, giving ${whole} ${rem}/${d}.`,
          equation: `${n}/${d} = ${whole} ${rem}/${d}`,
        },
      ],
    };
  },
});

export const genL19B = createObjectiveGenerator({
  objectiveId: 'L19-B',
  build: (ctx, rng) => {
    const d = rng.pick([3, 4, 5, 6, 8]);
    const whole = rng.int(1, 5);
    const rem = rng.int(1, d - 1);
    const impN = whole * d + rem;
    return {
      prompt: `Convert the mixed number ${whole} ${rem}/${d} into an improper fraction.`,
      model: {
        solver: 'mixedNumber',
        args: { value: makeRational(impN, d), query: 'improper' },
      },
      grading: { form: 'improper-fraction' },
      hints: [
        `Multiply the whole part (${whole}) by the denominator (${d}).`,
        `Add the numerator (${rem}) to find the total parts over ${d}.`,
      ],
      solution: [
        {
          text: `${whole} × ${d} + ${rem} = ${impN}, so ${impN}/${d}.`,
          equation: `${whole} ${rem}/${d} = ${impN}/${d}`,
        },
      ],
    };
  },
});

export const genL19C = createObjectiveGenerator({
  objectiveId: 'L19-C',
  build: (ctx, rng) => {
    const d = rng.pick([4, 5, 6]);
    const whole = rng.int(2, 4);
    const rem = rng.int(1, d - 1);
    const total = whole * d + rem;
    return {
      prompt: `A chef uses ${total}/${d} trays of pastry. Express this exact quantity as a mixed number in simplest form.`,
      model: {
        solver: 'mixedNumber',
        args: { value: makeRational(total, d), query: 'mixed' },
      },
      grading: { form: 'mixed-number' },
      hints: [
        `Each whole tray uses ${d}/${d}.`,
        `Divide ${total} by ${d} and simplify any fractional remainder if needed.`,
      ],
      solution: [
        {
          text: `${total}/${d} converts cleanly to a mixed number.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL20A = createObjectiveGenerator({
  objectiveId: 'L20-A',
  build: (ctx, rng) => {
    const d = rng.pick([3, 4, 5, 6, 8, 10]);
    const n = ctx.difficulty === 'foundation' ? 1 : rng.int(2, d - 1);
    const total = d * rng.int(4, 24);
    const ans = (total / d) * n;
    return {
      prompt: `Find ${n}/${d} of ${total}.`,
      model: {
        solver: 'fractionQuantity',
        args: { fraction: makeRational(n, d), total: makeRational(total) },
      },
      grading: { form: 'integer' },
      hints: [
        `First find one unit part (1/${d} of ${total}) by dividing ${total} ÷ ${d} = ${total / d}.`,
        `Then multiply by the numerator ${n}.`,
      ],
      solution: [
        {
          text: `(${total} ÷ ${d}) × ${n} = ${ans}.`,
          equation: `${n}/${d} × ${total} = ${ans}`,
        },
      ],
    };
  },
});

export const genL20B = createObjectiveGenerator({
  objectiveId: 'L20-B',
  build: (ctx, rng) => {
    const d = rng.pick([4, 5, 8]);
    const n = rng.int(2, d - 1);
    const total = d * rng.int(10, 40);
    const ans = (total / d) * n;
    return {
      prompt: `A runner completes ${n}/${d} of a ${total} m track. How many metres has she run?`,
      model: {
        solver: 'fractionQuantity',
        args: { fraction: makeRational(n, d), total: makeRational(total) },
      },
      grading: { form: 'integer', requiredUnit: 'm' },
      hints: [
        `Divide ${total} m into ${d} equal parts.`,
        `Multiply 1 part by ${n}.`,
      ],
      solution: [
        {
          text: `${total} ÷ ${d} × ${n} = ${ans} m.`,
          equation: `${ans} m`,
        },
      ],
    };
  },
});

export const genL20C = createObjectiveGenerator({
  objectiveId: 'L20-C',
  build: (ctx, rng) => {
    const d = rng.pick([3, 5, 6]);
    const n = rng.int(1, d - 1);
    const unitAmt = rng.int(8, 25);
    const whole = d * unitAmt;
    return {
      prompt: `Find ${n}/${d} of QAR ${whole} budgeted for school art supplies.`,
      model: {
        solver: 'fractionQuantity',
        args: { fraction: makeRational(n, d), total: makeRational(whole) },
      },
      grading: { form: 'integer', requiredUnit: 'QAR' },
      hints: [
        `Divide QAR ${whole} by ${d} to find 1/${d}.`,
        `Multiply by ${n}.`,
      ],
      solution: [
        {
          text: `(${whole} ÷ ${d}) × ${n} = QAR ${n * unitAmt}.`,
          equation: `${n * unitAmt} QAR`,
        },
      ],
    };
  },
});

export const genL21A = createObjectiveGenerator({
  objectiveId: 'L21-A',
  build: (ctx, rng) => {
    const d1 = rng.pick([2, 3, 4, 5]);
    const mult = rng.pick([2, 3]);
    const d2 = d1 * mult;
    const n1 = rng.int(1, d1);
    const n2 = rng.int(1, d2 - 1);
    const a = makeRational(n1, d1);
    const b = makeRational(n2, d2);
    const op =
      ctx.index % 2 === 0 ? 'add' : compare(a, b) >= 0 ? 'subtract' : 'add';
    const ans = op === 'add' ? add(a, b) : subtract(a, b);
    return {
      prompt: `Calculate ${n1}/${d1} ${op === 'add' ? '+' : '−'} ${n2}/${d2}.`,
      model: { solver: 'arithmetic', args: { op, a, b } },
      grading: { form: 'simplest-fraction' },
      hints: [
        `Rewrite ${n1}/${d1} with denominator ${d2}: ${n1 * mult}/${d2}.`,
        `${op === 'add' ? 'Add' : 'Subtract'} the numerators and keep the denominator ${d2}, then simplify if possible.`,
      ],
      solution: [
        {
          text: `${n1 * mult}/${d2} ${op === 'add' ? '+' : '−'} ${n2}/${d2} = ${ans.n}/${ans.d}.`,
          equation: `${ans.n}/${ans.d}`,
        },
      ],
    };
  },
});

export const genL21B = createObjectiveGenerator({
  objectiveId: 'L21-B',
  build: (ctx, rng) => {
    const d1 = 4;
    const d2 = 8;
    const a = makeRational(rng.int(3, 5), d1);
    const b = makeRational(rng.int(1, 5), d2);
    const sum = add(a, b);
    return {
      prompt: `Add ${a.n}/${a.d} + ${b.n}/${b.d}. Give your answer as a simplest fraction or mixed number.`,
      model: { solver: 'arithmetic', args: { op: 'add', a, b } },
      grading: { form: 'equivalent' },
      hints: [
        `Use 8 as a common denominator (${a.n * 2}/8 + ${b.n}/8).`,
        'Simplify or write as a mixed number if the total exceeds 1.',
      ],
      solution: [
        {
          text: `${a.n * 2}/8 + ${b.n}/8 = ${sum.n}/${sum.d}.`,
          equation: `${sum.n}/${sum.d}`,
        },
      ],
    };
  },
});

export const genL21C = createObjectiveGenerator({
  objectiveId: 'L21-C',
  build: (ctx, rng) => {
    const a = makeRational(rng.int(5, 9), 6);
    const b = makeRational(rng.int(1, 4), 12);
    const op = compare(a, b) > 0 && ctx.index % 2 === 1 ? 'subtract' : 'add';
    const ans = op === 'add' ? add(a, b) : subtract(a, b);
    return {
      prompt: `Two ribbons measure ${a.n}/${a.d} m and ${b.n}/${b.d} m. Find their ${op === 'add' ? 'combined total' : 'difference'} in metres.`,
      model: { solver: 'arithmetic', args: { op, a, b } },
      grading: { form: 'equivalent', requiredUnit: 'm' },
      hints: [
        'Express sixths as twelfths so both denominators are 12.',
        `${op === 'add' ? 'Add' : 'Subtract'} the numerators and keep the unit m.`,
      ],
      solution: [
        {
          text: `Result is ${ans.n}/${ans.d} m.`,
          equation: `${ans.n}/${ans.d} m`,
        },
      ],
    };
  },
});

export const genL22A = createObjectiveGenerator({
  objectiveId: 'L22-A',
  build: (ctx, rng) => {
    const d = rng.pick([3, 4, 5, 6, 8, 10]);
    const n = rng.int(1, d - 1);
    const k = rng.int(2, 6);
    const ans = multiply(makeRational(n, d), makeRational(k));
    return {
      prompt: `Multiply ${n}/${d} × ${k}.`,
      model: {
        solver: 'arithmetic',
        args: { op: 'multiply', a: makeRational(n, d), b: makeRational(k) },
      },
      grading: { form: 'equivalent' },
      hints: [
        'Multiply the numerator by the whole number and keep the denominator unchanged.',
        'Simplify or write as a mixed number if the numerator exceeds the denominator.',
      ],
      solution: [
        {
          text: `(${n} × ${k})/${d} simplifies to ${ans.n}/${ans.d}.`,
          equation: `${n}/${d} × ${k} = ${ans.n}/${ans.d}`,
        },
      ],
    };
  },
});

export const genL22B = createObjectiveGenerator({
  objectiveId: 'L22-B',
  build: (ctx, rng) => {
    const d = rng.pick([3, 4, 5]);
    const whole = rng.int(1, 2);
    const rem = rng.int(1, d - 1);
    const k = rng.int(2, 4);
    const mixed = makeRational(whole * d + rem, d);
    const ans = multiply(mixed, makeRational(k));
    return {
      prompt: `Multiply the mixed number ${whole} ${rem}/${d} by ${k}.`,
      model: {
        solver: 'arithmetic',
        args: { op: 'multiply', a: mixed, b: makeRational(k) },
      },
      grading: { form: 'equivalent' },
      hints: [
        `Either convert ${whole} ${rem}/${d} to an improper fraction first (${whole * d + rem}/${d}), or multiply the whole and fraction parts separately.`,
        'Add the products together and simplify.',
      ],
      solution: [
        {
          text: `(${whole * d + rem}/${d}) × ${k} = ${ans.n}/${ans.d}.`,
          equation: `${ans.n}/${ans.d}`,
        },
      ],
    };
  },
});

export const genL22C = createObjectiveGenerator({
  objectiveId: 'L22-C',
  build: (ctx, rng) => {
    const each = makeRational(rng.int(2, 4), 5);
    const days = rng.int(3, 6);
    const ans = multiply(each, makeRational(days));
    return {
      prompt: `A gardener waters plants with ${each.n}/${each.d} l each day for ${days} days. How many litres in total?`,
      model: {
        solver: 'arithmetic',
        args: { op: 'multiply', a: each, b: makeRational(days) },
      },
      grading: { form: 'equivalent', requiredUnit: 'l' },
      hints: [
        `Repeated addition ${days} times is ${each.n}/${each.d} × ${days}.`,
        'Keep the litre unit (l).',
      ],
      solution: [
        {
          text: `${each.n}/${each.d} × ${days} = ${ans.n}/${ans.d} l.`,
          equation: `${ans.n}/${ans.d} l`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL17A,
  genL17B,
  genL17C,
  genL18A,
  genL18B,
  genL18C,
  genL19A,
  genL19B,
  genL19C,
  genL20A,
  genL20B,
  genL20C,
  genL21A,
  genL21B,
  genL21C,
  genL22A,
  genL22B,
  genL22C,
];
