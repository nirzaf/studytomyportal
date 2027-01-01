import type { PracticeGenerator } from '../../curriculum/types';
import { numberToEnGbWords } from '../../math/number';
import { rational } from '../../math/rational';
import {
  buildUniqueChoices,
  createObjectiveGenerator,
  formatWhole as formatCommaNumber,
  makeRational,
} from '../generator-helper';

function pickWholeByDifficulty(
  rng: { int: (lo: number, hi: number) => number },
  difficulty: 'foundation' | 'standard' | 'challenge',
): number {
  if (difficulty === 'foundation') return rng.int(1_200, 49_999);
  if (difficulty === 'standard') return rng.int(50_000, 499_999);
  return rng.int(500_000, 999_999);
}

export const genL01A = createObjectiveGenerator({
  objectiveId: 'L01-A',
  build: (ctx, rng) => {
    const val = pickWholeByDifficulty(rng, ctx.difficulty);
    const formatted = formatCommaNumber(val);
    const direction = ctx.demand === 'application' ? 'digits' : 'words';
    if (direction === 'words') {
      const distractors = [val + 100, Math.max(1, val - 10), val + 1000].map(
        (n) => ({
          label: formatCommaNumber(n).replace(/,/g, ' '),
          value: { kind: 'text' as const, value: `n-${n}` },
        }),
      );
      // Ensure choice labels are genuine number words via solver
      void distractors;
      return {
        prompt:
          ctx.demand === 'reasoning'
            ? `A museum recorded ${formatted} visitors in a year. Write this number in words.`
            : `Write ${formatted} in words (British English with hyphens and "and" where needed).`,
        model: {
          solver: 'numberWords',
          args: { value: val, direction: 'words' },
        },
        grading: { form: 'canonical-text' },
        stimulus: {
          kind: 'place-value',
          id: `pv-${ctx.index}`,
          label: 'Place value chart',
          instructions:
            'Read each digit column from hundred-thousands to ones.',
          mode: 'guided',
          showAnswer: false,
          value: makeRational(val),
          columns: [5, 4, 3, 2, 1, 0],
          highlightedExponent: null,
        },
        hints: [
          'Group digits in threes from the right: thousands, then hundreds, tens and ones.',
          'Remember to include "and" between hundreds and tens/ones (e.g. "two hundred and fourteen").',
        ],
        solution: [
          {
            text: `Split the digits into groups of three from the right. Read the thousands group first if there is one. ${formatted} is written “${numberToEnGbWords(val)}”.`,
            equation: `${formatted}`,
          },
        ],
      };
    }

    const words = numberToEnGbWords(val);
    return {
      prompt: `Write this number in figures (numerals): ${words}.`,
      model: {
        solver: 'numberWords',
        args: { value: val, direction: 'digits' },
      },
      grading: { form: 'integer' },
      stimulus: null,
      hints: [
        'Use 0 as a placeholder for any empty place-value column.',
        'Check that the total number of digits matches the highest column.',
      ],
      solution: [
        {
          text: `Place each digit into its column to form ${formatted}.`,
          equation: `${formatted}`,
        },
      ],
    };
  },
});

export const genL01B = createObjectiveGenerator({
  objectiveId: 'L01-B',
  build: (ctx, rng) => {
    const val = pickWholeByDifficulty(rng, ctx.difficulty);
    const exponent = rng.int(1, 5);
    const digit = Math.floor(val / Math.pow(10, exponent)) % 10;
    const placeVal = digit * Math.pow(10, exponent);
    const query = ctx.demand === 'fluency' ? 'contribution' : 'digit';
    const colNames: Record<number, string> = {
      0: 'ones',
      1: 'tens',
      2: 'hundreds',
      3: 'thousands',
      4: 'ten-thousands',
      5: 'hundred-thousands',
    };
    return {
      prompt:
        query === 'contribution'
          ? `In ${formatCommaNumber(val)}, what is the value of the digit ${digit} in the ${colNames[exponent]} column?`
          : `In ${formatCommaNumber(val)}, which digit stands in the ${colNames[exponent]} column?`,
      model: {
        solver: 'placeValue',
        args: { value: makeRational(val), exponent, query },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'place-value',
        id: `pv-b-${ctx.index}`,
        label: 'Place value grid',
        instructions: `Inspect the ${colNames[exponent]} column.`,
        mode: 'guided',
        showAnswer: false,
        value: makeRational(val),
        columns: [5, 4, 3, 2, 1, 0],
        highlightedExponent: exponent,
      },
      hints: [
        `Count columns from the right starting at ones (0), tens (1), hundreds (2)...`,
        `Multiply the digit ${digit} by 10^${exponent} = ${formatCommaNumber(Math.pow(10, exponent))}.`,
      ],
      solution: [
        {
          text:
            query === 'contribution'
              ? `The digit ${digit} is in the ${colNames[exponent]} column, so its value is ${formatCommaNumber(placeVal)}.`
              : `Reading the ${colNames[exponent]} column gives digit ${digit}.`,
          equation:
            query === 'contribution'
              ? `${digit} × ${formatCommaNumber(Math.pow(10, exponent))} = ${formatCommaNumber(placeVal)}`
              : `digit = ${digit}`,
        },
      ],
    };
  },
});

export const genL01C = createObjectiveGenerator({
  objectiveId: 'L01-C',
  build: (ctx, rng) => {
    const val = pickWholeByDifficulty(rng, ctx.difficulty);
    return {
      prompt: `Partition ${formatCommaNumber(val)} into its non-zero place-value parts from largest to smallest (comma-separated).`,
      model: {
        solver: 'placeValue',
        args: { value: makeRational(val), exponent: 0, query: 'partition' },
      },
      stimulus: {
        kind: 'place-value',
        id: `pv-c-${ctx.index}`,
        label: 'Partition chart',
        instructions: 'Read each non-zero place value contribution.',
        mode: 'guided',
        showAnswer: false,
        value: makeRational(val),
        columns: [5, 4, 3, 2, 1, 0],
        highlightedExponent: null,
      },
      hints: [
        'Write the value of the leftmost digit first, followed by each non-zero column.',
        'Skip any column that contains 0.',
      ],
      solution: [
        {
          text: `Break ${formatCommaNumber(val)} into each non-zero digit multiplied by its column value.`,
          equation: `${formatCommaNumber(val)}`,
        },
      ],
    };
  },
});

export const genL02A = createObjectiveGenerator({
  objectiveId: 'L02-A',
  build: (ctx, rng) => {
    const base = pickWholeByDifficulty(rng, ctx.difficulty);
    const delta = rng.pick([-10_000, -1_000, -100, 0, 100, 1_000, 10_000]);
    const a = base;
    const b = Math.max(100, base + delta);
    return {
      prompt: `Compare ${formatCommaNumber(a)} and ${formatCommaNumber(b)}. Choose <, =, or >.`,
      model: {
        solver: 'compare',
        args: { a: makeRational(a), b: makeRational(b) },
      },
      stimulus: {
        kind: 'number-line',
        id: `nl-cmp-${ctx.index}`,
        label: 'Number line comparison',
        instructions: 'Compare which number lies further to the right.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(Math.min(a, b) - 10_000),
        max: makeRational(Math.max(a, b) + 10_000),
        step: makeRational(5_000),
        points: [
          { id: 'a', value: makeRational(a), label: formatCommaNumber(a) },
          { id: 'b', value: makeRational(b), label: formatCommaNumber(b) },
        ],
      },
      hints: [
        'Check the number of digits first, then compare columns from left to right.',
        'The crocodile mouth (>) always opens towards the larger number.',
      ],
      solution: [
        {
          text: `Comparing place values from left to right shows ${formatCommaNumber(a)} ${a < b ? '<' : a > b ? '>' : '='} ${formatCommaNumber(b)}.`,
          equation: `${formatCommaNumber(a)} ${a < b ? '<' : a > b ? '>' : '='} ${formatCommaNumber(b)}`,
        },
      ],
    };
  },
});

export const genL02B = createObjectiveGenerator({
  objectiveId: 'L02-B',
  build: (ctx, rng) => {
    const base = pickWholeByDifficulty(rng, ctx.difficulty);
    const offsets = rng.shuffle([-2500, -400, 300, 4200]);
    const vals = offsets.map((o) => Math.max(100, base + o));
    const direction = ctx.index % 2 === 0 ? 'ascending' : 'descending';
    return {
      prompt: `Order these numbers in ${direction} order (comma-separated): ${vals.map((v) => formatCommaNumber(v)).join(', ')}.`,
      model: {
        solver: 'order',
        args: { values: vals.map((v) => makeRational(v)), direction },
      },
      stimulus: {
        kind: 'number-line',
        id: `nl-ord-${ctx.index}`,
        label: 'Ordering line',
        instructions: 'Compare positions along the number line.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(Math.min(...vals) - 1000),
        max: makeRational(Math.max(...vals) + 1000),
        step: makeRational(1000),
        points: vals.map((v, i) => ({
          id: `p${i}`,
          value: makeRational(v),
          label: formatCommaNumber(v),
        })),
      },
      hints: [
        direction === 'ascending'
          ? 'Ascending order starts with the smallest number and climbs up.'
          : 'Descending order starts with the largest number and steps down.',
        'Compare the most significant digit column first where numbers differ.',
      ],
      solution: [
        {
          text: `Sorted ${direction}: ${[...vals]
            .sort((x, y) => (direction === 'ascending' ? x - y : y - x))
            .map((v) => formatCommaNumber(v))
            .join(', ')}.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL02C = createObjectiveGenerator({
  objectiveId: 'L02-C',
  build: (ctx, rng) => {
    const prefix = rng.int(120, 899);
    const relation: '>' | '<' = ctx.index % 2 === 0 ? '>' : '<';
    const boundDigit = relation === '>' ? rng.int(1, 7) : rng.int(2, 8);
    const query = ctx.demand === 'reasoning' ? 'largest' : 'smallest';
    const ans =
      relation === '>'
        ? query === 'smallest'
          ? boundDigit + 1
          : 9
        : query === 'smallest'
          ? 0
          : boundDigit - 1;
    return {
      prompt: `Find the ${query} missing digit □ (0–9) that makes ${prefix}□ ${relation} ${prefix}${boundDigit} true.`,
      model: {
        solver: 'digitInequality',
        args: { prefix, boundDigit, relation, query },
      },
      grading: { form: 'integer' },
      hints: [
        `Since the earlier digits (${prefix}) are identical, compare the units digit □ with ${boundDigit}.`,
        relation === '>'
          ? `We need □ > ${boundDigit}, and we want the ${query} valid digit.`
          : `We need □ < ${boundDigit}, and we want the ${query} valid digit.`,
      ],
      solution: [
        {
          text: `The digits satisfying □ ${relation} ${boundDigit} have ${query} value ${ans}.`,
          equation: `□ = ${ans}`,
        },
      ],
    };
  },
});

export const genL03A = createObjectiveGenerator({
  objectiveId: 'L03-A',
  build: (ctx, rng) => {
    const step =
      ctx.difficulty === 'foundation'
        ? rng.pick([10, 100])
        : rng.pick([1000, 10_000, 100_000]);
    const val = rng.int(step + 1, 950_000);
    return {
      prompt: `Round ${formatCommaNumber(val)} to the nearest ${formatCommaNumber(step)}.`,
      model: {
        solver: 'round',
        args: { value: makeRational(val), step: makeRational(step) },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'number-line',
        id: `nl-rnd-${ctx.index}`,
        label: 'Rounding interval',
        instructions:
          'Identify the two nearest multiples and check the midpoint.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(Math.floor(val / step) * step),
        max: makeRational((Math.floor(val / step) + 1) * step),
        step: makeRational(Math.max(1, step / 2)),
        points: [
          { id: 'v', value: makeRational(val), label: formatCommaNumber(val) },
        ],
      },
      hints: [
        `Look at the digit immediately to the right of the ${formatCommaNumber(step)}s place.`,
        'If that deciding digit is 5 or more, round up; otherwise round down.',
      ],
      solution: [
        {
          text: `Round ${formatCommaNumber(val)} to the nearest multiple of ${formatCommaNumber(step)}.`,
          equation: `${formatCommaNumber(Math.round(val / step) * step)}`,
        },
      ],
    };
  },
});

export const genL03B = createObjectiveGenerator({
  objectiveId: 'L03-B',
  build: (ctx, rng) => {
    const step = rng.pick([100, 1000, 10_000]);
    const rounded = rng.int(2, 45) * step;
    return {
      prompt: `A whole number rounded to the nearest ${formatCommaNumber(step)} is ${formatCommaNumber(rounded)}. Enter the smallest and largest possible whole numbers (comma-separated).`,
      model: {
        solver: 'roundBounds',
        args: { rounded, step },
      },
      stimulus: {
        kind: 'number-line',
        id: `nl-rb-${ctx.index}`,
        label: 'Rounding bounds',
        instructions: 'Find the lower half-step and upper half-step minus 1.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(rounded - step),
        max: makeRational(rounded + step),
        step: makeRational(step / 2),
        points: [
          {
            id: 'mid',
            value: makeRational(rounded),
            label: formatCommaNumber(rounded),
          },
        ],
      },
      hints: [
        `The smallest number starts halfway down: subtract ${formatCommaNumber(step / 2)}.`,
        `The largest whole number stops 1 below the next halfway point: add ${formatCommaNumber(step / 2 - 1)}.`,
      ],
      solution: [
        {
          text: `Smallest is ${formatCommaNumber(rounded - step / 2)} and largest is ${formatCommaNumber(rounded + step / 2 - 1)}.`,
          equation: `${formatCommaNumber(rounded - step / 2)}, ${formatCommaNumber(rounded + step / 2 - 1)}`,
        },
      ],
    };
  },
});

export const genL03C = createObjectiveGenerator({
  objectiveId: 'L03-C',
  build: (ctx, rng) => {
    const step = rng.pick([1000, 10_000]);
    const attendance = rng.int(12_100, 185_900);
    const rounded = Math.round(attendance / step) * step;
    const choices = buildUniqueChoices(
      {
        label: formatCommaNumber(rounded),
        value: { kind: 'rational', value: rational(rounded, 1), unit: 'none' },
      },
      [
        {
          label: formatCommaNumber(rounded + step),
          value: {
            kind: 'rational',
            value: rational(rounded + step, 1),
            unit: 'none',
          },
        },
        {
          label: formatCommaNumber(Math.max(0, rounded - step)),
          value: {
            kind: 'rational',
            value: rational(Math.max(0, rounded - step), 1),
            unit: 'none',
          },
        },
        {
          label: formatCommaNumber(attendance + 100),
          value: {
            kind: 'rational',
            value: rational(attendance + 100, 1),
            unit: 'none',
          },
        },
      ],
      rng,
    );
    return {
      prompt: `A stadium in Doha hosted ${formatCommaNumber(attendance)} spectators across a tournament. Which rounded headline figure is closest to the nearest ${formatCommaNumber(step)}?`,
      model: {
        solver: 'round',
        args: { value: makeRational(attendance), step: makeRational(step) },
      },
      choices,
      hints: [
        `Compare how far ${formatCommaNumber(attendance)} is from the multiples below and above it.`,
        `Any number at or above the midpoint rounds up to the next ${formatCommaNumber(step)}.`,
      ],
      solution: [
        {
          text: `Rounding ${formatCommaNumber(attendance)} to the nearest ${formatCommaNumber(step)} gives ${formatCommaNumber(rounded)}.`,
          equation: `${formatCommaNumber(attendance)} ≈ ${formatCommaNumber(rounded)}`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL01A,
  genL01B,
  genL01C,
  genL02A,
  genL02B,
  genL02C,
  genL03A,
  genL03B,
  genL03C,
];
