import type { PracticeGenerator } from '../../curriculum/types';
import { positiveDivisors } from '../../math/arithmetic';
import {
  buildUniqueChoices,
  createObjectiveGenerator,
} from '../generator-helper';

function isPrimeInt(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) {
    if (n % d === 0) return false;
  }
  return true;
}

export const genL11A = createObjectiveGenerator({
  objectiveId: 'L11-A',
  build: (ctx, rng) => {
    const val = rng.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 48]);
    const query = ctx.demand === 'application' ? 'pairs' : 'list';
    const divs = positiveDivisors(val);
    return {
      prompt:
        query === 'list'
          ? `List all factors of ${val} in ascending order (comma-separated).`
          : `Write all distinct factor pairs of ${val} (e.g. (1, ${val}), ...).`,
      model: { solver: 'factors', args: { value: val, query } },
      stimulus: {
        kind: 'factor-grid',
        id: `fg-11a-${ctx.index}`,
        label: `Factors of ${val}`,
        instructions: 'Test divisors systematically starting from 1 × number.',
        mode: 'guided',
        showAnswer: false,
        max: val,
        selected: [],
        modeOfGrid: 'factors',
      },
      hints: [
        `Start with 1 × ${val}, then check 2, 3, 4, ... in order.`,
        `Stop once you reach a factor already paired on the other side.`,
      ],
      solution: [
        {
          text: `The positive factors of ${val} are ${divs.join(', ')}.`,
          equation: divs.join(', '),
        },
      ],
    };
  },
});

export const genL11B = createObjectiveGenerator({
  objectiveId: 'L11-B',
  build: (ctx, rng) => {
    const value = rng.pick([4, 6, 7, 8, 9, 11, 12, 15]);
    const startIndex = rng.int(1, 5);
    const count = 4;
    const mults = Array.from(
      { length: count },
      (_, i) => value * (startIndex + i),
    );
    return {
      prompt: `List ${count} consecutive multiples of ${value} starting at the ${startIndex}${startIndex === 1 ? 'st' : startIndex === 2 ? 'nd' : startIndex === 3 ? 'rd' : 'th'} multiple (comma-separated).`,
      model: { solver: 'multiples', args: { value, startIndex, count } },
      stimulus: {
        kind: 'factor-grid',
        id: `fg-11b-${ctx.index}`,
        label: `Multiples of ${value}`,
        instructions: `Count in steps of ${value}.`,
        mode: 'guided',
        showAnswer: false,
        max: value * (startIndex + count + 1),
        selected: [value * startIndex],
        modeOfGrid: 'multiples',
      },
      hints: [
        `The starting multiple is ${startIndex} × ${value} = ${value * startIndex}.`,
        `Add ${value} to get each following multiple.`,
      ],
      solution: [
        {
          text: `The ${count} multiples are ${mults.join(', ')}.`,
          equation: mults.join(', '),
        },
      ],
    };
  },
});

export const genL11C = createObjectiveGenerator({
  objectiveId: 'L11-C',
  build: (ctx, rng) => {
    const useMultiples = ctx.demand !== 'fluency';
    if (!useMultiples) {
      const a = rng.pick([12, 18, 24, 30, 36]);
      const b = rng.pick([16, 20, 24, 28, 32, 40]);
      const da = positiveDivisors(a);
      const db = new Set(positiveDivisors(b));
      const common = da.filter((x) => db.has(x));
      return {
        prompt: `List all common factors of ${a} and ${b} (comma-separated).`,
        model: { solver: 'commonFactors', args: { a, b } },
        hints: [
          `Find all factors of ${a}: ${da.join(', ')}.`,
          `Select only those numbers that also divide ${b} exactly.`,
        ],
        solution: [
          {
            text: `Common factors of ${a} and ${b} are ${common.join(', ')}.`,
            equation: common.join(', '),
          },
        ],
      };
    }

    const a = rng.pick([3, 4, 5, 6]);
    const b = rng.pick([4, 5, 6, 8, 9]);
    const ceiling = 72;
    return {
      prompt: `List all common multiples of ${a} and ${b} up to ${ceiling} (comma-separated).`,
      model: { solver: 'commonMultiple', args: { a, b, ceiling } },
      hints: [
        `Find the smallest multiple shared by both ${a} and ${b}.`,
        `Count up in multiples of that lowest common multiple up to ${ceiling}.`,
      ],
      solution: [
        {
          text: `List multiples common to both tables up to ${ceiling}.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL12A = createObjectiveGenerator({
  objectiveId: 'L12-A',
  build: (ctx, rng) => {
    const value =
      ctx.index % 2 === 0
        ? rng.pick([
            11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73,
            79, 83, 89, 97,
          ])
        : rng.pick([
            12, 15, 21, 25, 27, 33, 39, 49, 51, 57, 63, 77, 81, 91, 93, 99,
          ]);
    const isP = isPrimeInt(value);
    return {
      prompt: `Classify ${value}: is it prime or composite?`,
      model: { solver: 'prime', args: { value } },
      choices: buildUniqueChoices(
        {
          label: isP ? 'Prime' : 'Composite',
          value: { kind: 'text', value: isP ? 'prime' : 'composite' },
        },
        [
          {
            label: isP ? 'Composite' : 'Prime',
            value: { kind: 'text', value: isP ? 'composite' : 'prime' },
          },
        ],
        rng,
      ),
      stimulus: {
        kind: 'factor-grid',
        id: `fg-12a-${ctx.index}`,
        label: 'Prime check',
        instructions: 'Test primes up to the square root: 2, 3, 5, 7.',
        mode: 'guided',
        showAnswer: false,
        max: value,
        selected: [value],
        modeOfGrid: 'prime',
      },
      hints: [
        'A prime number has exactly 2 distinct factors: 1 and itself.',
        'Check divisibility by 2, 3, 5, and 7 (remember 51 = 3×17, 57 = 3×19, 91 = 7×13!).',
      ],
      solution: [
        {
          text: isP
            ? `${value} is divisible only by 1 and ${value}, so it is prime.`
            : `${value} has factors other than 1 and itself, so it is composite.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL12B = createObjectiveGenerator({
  objectiveId: 'L12-B',
  build: (ctx, rng) => {
    const base =
      ctx.difficulty === 'foundation' ? rng.int(2, 8) : rng.int(6, 15);
    const ans = base * base;
    return {
      prompt: `Calculate ${base}² (${base} squared).`,
      model: { solver: 'power', args: { base, exponent: 2 } },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'arrays',
        id: `arr-sq-${ctx.index}`,
        label: `${base} × ${base} square array`,
        instructions: 'Multiply the side length by itself.',
        mode: 'guided',
        showAnswer: false,
        rows: Math.min(12, base),
        columns: Math.min(12, base),
        rowPartitions: [Math.min(12, base)],
        columnPartitions: [Math.min(12, base)],
        remainder: 0,
      },
      hints: [
        `Squaring means multiplying a number by itself: ${base} × ${base}.`,
        'Do not confuse squaring with doubling (× 2).',
      ],
      solution: [
        {
          text: `${base}² = ${base} × ${base} = ${ans}.`,
          equation: `${base} × ${base} = ${ans}`,
        },
      ],
    };
  },
});

export const genL12C = createObjectiveGenerator({
  objectiveId: 'L12-C',
  build: (ctx, rng) => {
    const base =
      ctx.difficulty === 'foundation' ? rng.int(2, 5) : rng.int(3, 10);
    const ans = base * base * base;
    return {
      prompt: `Calculate ${base}³ (${base} cubed).`,
      model: { solver: 'power', args: { base, exponent: 3 } },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'solid',
        id: `sol-cb-${ctx.index}`,
        label: `${base}×${base}×${base} cube`,
        instructions: 'Multiply three copies of the base.',
        mode: 'guided',
        showAnswer: false,
        name: 'cube',
        view: 'unit-cubes',
        dimensions: {
          width: Math.min(6, base),
          depth: Math.min(6, base),
          height: Math.min(6, base),
        },
        netTemplateId: null,
        netCells: [],
      },
      hints: [
        `First find ${base}² = ${base * base}.`,
        `Then multiply ${base * base} × ${base}.`,
      ],
      solution: [
        {
          text: `${base}³ = ${base} × ${base} × ${base} = ${ans}.`,
          equation: `${base}³ = ${ans}`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL11A,
  genL11B,
  genL11C,
  genL12A,
  genL12B,
  genL12C,
];
