import { encodeRoman } from '../../math/number';
import type { PracticeGenerator } from '../../curriculum/types';
import {
  buildUniqueChoices,
  createObjectiveGenerator,
  makeRational,
} from '../generator-helper';

export const genL04A = createObjectiveGenerator({
  objectiveId: 'L04-A',
  build: (ctx, rng) => {
    const a = rng.int(-15, -1);
    const b = rng.int(-12, 8);
    return {
      prompt: `One winter night the mountain temperature was ${a}°C and the valley temperature was ${b}°C. Compare ${a} and ${b} using <, =, or >.`,
      model: {
        solver: 'compare',
        args: { a: makeRational(a), b: makeRational(b) },
      },
      stimulus: {
        kind: 'number-line',
        id: `nl-neg-${ctx.index}`,
        label: 'Thermometer scale',
        instructions:
          'Numbers further left (more negative) are colder and smaller.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(-20),
        max: makeRational(15),
        step: makeRational(5),
        points: [
          { id: 'm', value: makeRational(a), label: `${a}°C` },
          { id: 'v', value: makeRational(b), label: `${b}°C` },
        ],
      },
      hints: [
        'Zero separates positive numbers on the right from negative numbers on the left.',
        '-12 is colder and smaller than -4 because it lies further below zero.',
      ],
      solution: [
        {
          text: `On the number line, ${a} is ${a < b ? 'to the left of (<)' : a > b ? 'to the right of (>)' : 'equal to (=)'} ${b}.`,
          equation: `${a} ${a < b ? '<' : a > b ? '>' : '='} ${b}`,
        },
      ],
    };
  },
});

export const genL04B = createObjectiveGenerator({
  objectiveId: 'L04-B',
  build: (ctx, rng) => {
    const start = rng.int(-8, 8);
    const delta =
      start >= 0
        ? -rng.int(start + 2, start + 12)
        : rng.int(-start + 2, -start + 12);
    return {
      prompt: `Start at ${start} on the number line and move ${delta >= 0 ? `${delta} steps forward` : `${Math.abs(delta)} steps backwards`}. Where do you land?`,
      model: { solver: 'shift', args: { start, delta } },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'number-line',
        id: `nl-sh-${ctx.index}`,
        label: 'Counting through zero',
        instructions: 'Count first to 0, then continue past 0.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(-20),
        max: makeRational(20),
        step: makeRational(5),
        points: [{ id: 's', value: makeRational(start), label: `${start}` }],
      },
      hints: [
        'Break the jump into two parts at 0: reach 0 first, then use the remaining steps.',
        `Moving backwards decreases the number; moving forwards increases it.`,
      ],
      solution: [
        {
          text: `Starting at ${start} and shifting by ${delta} reaches ${start + delta}.`,
          equation: `${start} + (${delta}) = ${start + delta}`,
        },
      ],
    };
  },
});

export const genL04C = createObjectiveGenerator({
  objectiveId: 'L04-C',
  build: (ctx, rng) => {
    const high = rng.int(2, 16);
    const low = -rng.int(2, 14);
    return {
      prompt: `At noon the temperature was ${high}°C and at midnight it dropped to ${low}°C. What is the difference between ${high} and ${low}?`,
      model: {
        solver: 'arithmetic',
        args: { op: 'subtract', a: makeRational(high), b: makeRational(low) },
      },
      grading: { form: 'integer', requiredUnit: 'degC' },
      stimulus: {
        kind: 'number-line',
        id: `nl-diff-${ctx.index}`,
        label: 'Temperature gap',
        instructions:
          'Add the distance below zero and the distance above zero.',
        mode: 'guided',
        showAnswer: false,
        min: makeRational(-16),
        max: makeRational(18),
        step: makeRational(2),
        points: [
          { id: 'lo', value: makeRational(low), label: `${low}°C` },
          { id: 'hi', value: makeRational(high), label: `${high}°C` },
        ],
      },
      hints: [
        `Count from ${low} up to 0 (${Math.abs(low)}°C), then from 0 up to ${high} (${high}°C).`,
        'Subtracting a negative number gives the total distance between the two marks.',
      ],
      solution: [
        {
          text: `Distance = ${Math.abs(low)} + ${high} = ${high - low}°C.`,
          equation: `${high} - (${low}) = ${high - low} degC`,
        },
      ],
    };
  },
});

export const genL05A = createObjectiveGenerator({
  objectiveId: 'L05-A',
  build: (ctx, rng) => {
    const val =
      ctx.difficulty === 'foundation'
        ? rng.int(12, 99)
        : ctx.difficulty === 'standard'
          ? rng.int(100, 499)
          : rng.int(500, 1000);
    return {
      prompt: `Write the whole number ${val} as a Roman numeral.`,
      model: { solver: 'romanEncode', args: { value: val } },
      grading: { form: 'canonical-text' },
      stimulus: {
        kind: 'roman',
        id: `rom-e-${ctx.index}`,
        label: 'Roman numeral tiles',
        instructions: 'Combine values from largest (M=1000) to smallest (I=1).',
        mode: 'guided',
        showAnswer: false,
        text: 'M',
        selectedTokenIndex: null,
      },
      hints: [
        'Key values: I=1, V=5, X=10, L=50, C=100, D=500, M=1000.',
        'Use subtractive pairs like IV (4), IX (9), XL (40), XC (90), CD (400), CM (900).',
      ],
      solution: [
        {
          text: `Write the symbols for each place, largest place first. The Roman numeral for ${val} is ${encodeRoman(val)}.`,
          equation: `${val} = ${encodeRoman(val)}`,
        },
      ],
    };
  },
});

export const genL05B = createObjectiveGenerator({
  objectiveId: 'L05-B',
  build: (ctx, rng) => {
    const val = rng.int(24, 994);
    const encode = (n: number) => {
      const toks: [string, number][] = [
        ['M', 1000],
        ['CM', 900],
        ['D', 500],
        ['CD', 400],
        ['C', 100],
        ['XC', 90],
        ['L', 50],
        ['XL', 40],
        ['X', 10],
        ['IX', 9],
        ['V', 5],
        ['IV', 4],
        ['I', 1],
      ];
      let rem = n;
      let out = '';
      for (const [t, v] of toks) {
        while (rem >= v) {
          out += t;
          rem -= v;
        }
      }
      return out;
    };
    const roman = encode(val);
    return {
      prompt: `Convert the Roman numeral ${roman} into a standard whole number.`,
      model: { solver: 'romanDecode', args: { text: roman } },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'roman',
        id: `rom-d-${ctx.index}`,
        label: 'Roman numeral breakdown',
        instructions:
          'Read from left to right; subtract when a smaller symbol precedes a larger one.',
        mode: 'guided',
        showAnswer: false,
        text: roman,
        selectedTokenIndex: 0,
      },
      hints: [
        'Group any subtractive pair where a smaller value precedes a larger value (like IV or XC).',
        'Add the values of all groups together.',
      ],
      solution: [
        {
          text: `Breaking ${roman} into additive/subtractive tokens totals ${val}.`,
          equation: `${roman} = ${val}`,
        },
      ],
    };
  },
});

export const genL05C = createObjectiveGenerator({
  objectiveId: 'L05-C',
  build: (ctx, rng) => {
    const validSamples = ['XLII', 'XCIX', 'CDXL', 'CMIV', 'DCCL'];
    const invalidSamples = ['IIII', 'VX', 'IC', 'XXXX', 'LL'];
    const isValid = ctx.index % 2 === 0;
    const text = isValid ? rng.pick(validSamples) : rng.pick(invalidSamples);
    return {
      prompt: `Is "${text}" a valid standard Roman numeral?`,
      model: { solver: 'romanValid', args: { text } },
      choices: buildUniqueChoices(
        {
          label: isValid ? 'Valid Roman numeral' : 'Invalid Roman numeral',
          value: { kind: 'boolean', value: isValid },
        },
        [
          {
            label: isValid ? 'Invalid Roman numeral' : 'Valid Roman numeral',
            value: { kind: 'boolean', value: !isValid },
          },
        ],
        rng,
      ),
      hints: [
        'Never repeat I, X, C more than 3 times, and never repeat V, L, D.',
        'I only subtracts from V or X; X only from L or C; C only from D or M.',
      ],
      solution: [
        {
          text: isValid
            ? `${text} follows standard additive and subtractive rules.`
            : `${text} breaks standard repetition or subtraction rules.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL06A = createObjectiveGenerator({
  objectiveId: 'L06-A',
  build: (ctx, rng) => {
    const step = rng.pick([-15, -7, -4, 6, 9, 25, 125]);
    const start = rng.int(10, 60);
    const terms = Array.from({ length: 5 }, (_, i) => start + i * step);
    return {
      prompt: `Find the constant step rule (signed integer) for the linear sequence: ${terms.slice(0, 4).join(', ')}, ...`,
      model: {
        solver: 'sequence',
        args: { start, step, count: 5, query: 'step', index: 0 },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'sequence',
        id: `seq-a-${ctx.index}`,
        label: 'Number sequence jumps',
        instructions:
          'Compare two consecutive terms to find the constant step.',
        mode: 'guided',
        showAnswer: false,
        terms: [...terms.slice(0, 4), null],
        showJumps: true,
      },
      hints: [
        'Subtract term 1 from term 2 to see if the sequence goes up (+) or down (-).',
        'Check that the same step works between term 2 and term 3.',
      ],
      solution: [
        {
          text: `Each term changes by ${step >= 0 ? `+${step}` : step}.`,
          equation: `${terms[1]} - ${terms[0]} = ${step}`,
        },
      ],
    };
  },
});

export const genL06B = createObjectiveGenerator({
  objectiveId: 'L06-B',
  build: (ctx, rng) => {
    const start = rng.int(-5, 30);
    const step = rng.pick([4, 7, 12, -5, -8]);
    const count = 6;
    const index = rng.int(3, 5);
    const shown = Array.from({ length: count }, (_, i) =>
      i === index ? null : start + i * step,
    );
    const ans = start + index * step;
    return {
      prompt: `Find the missing term at position ${index + 1} in the sequence: ${shown.map((v) => (v === null ? '?' : v)).join(', ')}.`,
      model: {
        solver: 'sequence',
        args: { start, step, count, query: 'term', index },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'sequence',
        id: `seq-b-${ctx.index}`,
        label: 'Missing term sequence',
        instructions: 'Use the constant step from neighbouring terms.',
        mode: 'guided',
        showAnswer: false,
        terms: shown,
        showJumps: true,
      },
      hints: [
        `First find the constant step: ${step >= 0 ? `+${step}` : step}.`,
        'Apply that step to the term immediately before the gap.',
      ],
      solution: [
        {
          text: `With step ${step}, position ${index + 1} equals ${start} + ${index} × (${step}) = ${ans}.`,
          equation: `${ans}`,
        },
      ],
    };
  },
});

export const genL06C = createObjectiveGenerator({
  objectiveId: 'L06-C',
  build: (ctx, rng) => {
    const start = rng.int(1, 14);
    const step = rng.pick([-4, -3, 5, 8]);
    const count = 4;
    const terms = Array.from({ length: count }, (_, i) => start + i * step);
    return {
      prompt: `Write the first ${count} terms of the sequence starting at ${start} with step ${step >= 0 ? `+${step}` : step} (comma-separated).`,
      model: {
        solver: 'sequence',
        args: { start, step, count, query: 'terms', index: 0 },
      },
      stimulus: {
        kind: 'sequence',
        id: `seq-c-${ctx.index}`,
        label: 'Build sequence',
        instructions:
          'Add or subtract the constant step to build each next term.',
        mode: 'guided',
        showAnswer: false,
        terms: [start, null, null, null],
        showJumps: true,
      },
      hints: [
        `Start with ${start} as the first term.`,
        `Add ${step} repeatedly until you have ${count} terms.`,
      ],
      solution: [
        {
          text: `The sequence is ${terms.join(', ')}.`,
          equation: terms.join(', '),
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL04A,
  genL04B,
  genL04C,
  genL05A,
  genL05B,
  genL05C,
  genL06A,
  genL06B,
  genL06C,
];
