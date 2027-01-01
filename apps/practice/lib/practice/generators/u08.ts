import type { PracticeGenerator } from '../../curriculum/types';
import { compare } from '../../math/rational';
import { createObjectiveGenerator, makeRational } from '../generator-helper';

export const genL23A = createObjectiveGenerator({
  objectiveId: 'L23-A',
  build: (ctx, rng) => {
    const whole = rng.int(0, 14);
    const thousandths = rng.int(105, 987);
    const val = makeRational(whole * 1000 + thousandths, 1000);
    const exp = rng.pick([-1, -2, -3] as const);
    const names: Record<number, string> = {
      [-1]: 'tenths',
      [-2]: 'hundredths',
      [-3]: 'thousandths',
    };
    const digits = String(thousandths).padStart(3, '0');
    const decStr = `${whole}.${digits}`;
    const digit = Number(digits[-exp - 1]);
    const value = (digit / 10 ** -exp).toFixed(-exp);
    return {
      prompt: `In ${decStr}, what is the value (as a decimal or fraction) of the digit in the ${names[exp]} place?`,
      model: {
        solver: 'placeValue',
        args: { value: val, exponent: exp, query: 'contribution' },
      },
      grading: { form: 'equivalent' },
      stimulus: {
        kind: 'place-value',
        id: `pv-23a-${ctx.index}`,
        label: 'Decimal place value chart',
        instructions:
          'Read tenths, hundredths, and thousandths after the decimal point.',
        mode: 'guided',
        showAnswer: false,
        value: val,
        columns: [1, 0, -1, -2, -3],
        highlightedExponent: exp,
      },
      hints: [
        'Columns after the decimal point are tenths (0.1), hundredths (0.01), thousandths (0.001).',
        `Read the digit in the ${names[exp]} column and keep its decimal place.`,
      ],
      solution: [
        {
          text: `The digit in the ${names[exp]} column of ${decStr} is ${digit}. Its value is ${value}.`,
          equation: value,
        },
      ],
    };
  },
});

export const genL23B = createObjectiveGenerator({
  objectiveId: 'L23-B',
  build: (ctx, rng) => {
    const base = rng.int(1_200, 4_800);
    const vals = rng
      .shuffle([base, base + 12, base + 120, base - 45])
      .map((m) => makeRational(m, 1000));
    const direction = ctx.index % 2 === 0 ? 'ascending' : 'descending';
    const ordered = [...vals]
      .sort((a, b) => compare(a, b) * (direction === 'ascending' ? 1 : -1))
      .map((v) => (v.n / v.d).toFixed(3))
      .join(', ');
    return {
      prompt: `Order these decimals (${direction}, comma-separated): ${vals.map((v) => (v.n / v.d).toFixed(3)).join(', ')}.`,
      model: { solver: 'order', args: { values: vals, direction } },
      hints: [
        'Pad decimals with trailing zeros so all have three decimal places (thousandths).',
        'Compare from ones, then tenths, then hundredths, then thousandths.',
      ],
      solution: [
        {
          text: `Line up the decimal points, then compare the digits from left to right. The order is ${ordered}.`,
          equation: ordered,
        },
      ],
    };
  },
});

export const genL23C = createObjectiveGenerator({
  objectiveId: 'L23-C',
  build: (ctx, rng) => {
    const whole = rng.int(0, 9);
    const thousandths = rng.int(101, 989);
    const val = makeRational(whole * 1000 + thousandths, 1000);
    const decStr = `${whole}.${String(thousandths).padStart(3, '0')}`;
    return {
      prompt: `How many thousandths (in total) equal ${decStr}?`,
      model: {
        solver: 'decimal',
        args: { value: val, places: 3, query: 'scaled-integer' },
      },
      grading: { form: 'integer' },
      hints: [
        'Each 1 whole equals 1,000 thousandths.',
        `Multiply ${decStr} by 1,000.`,
      ],
      solution: [
        {
          text: `${decStr} × 1,000 = ${whole * 1000 + thousandths} thousandths.`,
          equation: `${whole * 1000 + thousandths}`,
        },
      ],
    };
  },
});

export const genL24A = createObjectiveGenerator({
  objectiveId: 'L24-A',
  build: (ctx, rng) => {
    const aMilli = rng.int(2_150, 9_850);
    const bMilli = rng.int(1_050, 2_100);
    const a = makeRational(aMilli, 1000);
    const b = makeRational(bMilli, 1000);
    const op = ctx.index % 2 === 0 || compare(a, b) < 0 ? 'add' : 'subtract';
    return {
      prompt: `Calculate ${(aMilli / 1000).toFixed(3)} ${op === 'add' ? '+' : '−'} ${(bMilli / 1000).toFixed(3)}.`,
      model: { solver: 'arithmetic', args: { op, a, b } },
      grading: { form: 'equivalent' },
      hints: [
        'Line up the decimal points vertically.',
        `${op === 'add' ? 'Add' : 'Subtract'} thousandths, hundredths, tenths, then ones.`,
      ],
      solution: [
        {
          text: `Line up the decimal points and ${op === 'add' ? 'add' : 'subtract'} matching places. The answer is ${((op === 'add' ? aMilli + bMilli : aMilli - bMilli) / 1000).toFixed(3)}.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL24B = createObjectiveGenerator({
  objectiveId: 'L24-B',
  build: (ctx, rng) => {
    const milli = rng.int(1_110, 9_890);
    const roundToTenth = ctx.index % 2 === 0;
    const hundredths = Math.round(milli / 10);
    const shown = (hundredths / 100).toFixed(2);
    const unitInHundredths = roundToTenth ? 10 : 100;
    const rounded = (
      (Math.round(hundredths / unitInHundredths) * unitInHundredths) /
      100
    ).toFixed(roundToTenth ? 1 : 0);
    const step = roundToTenth ? makeRational(1, 10) : makeRational(1, 1);
    return {
      prompt: `Round ${shown} to the nearest ${roundToTenth ? 'tenth (1 decimal place)' : 'whole number'}.`,
      model: {
        solver: 'round',
        args: { value: makeRational(hundredths, 100), step },
      },
      grading: { form: 'equivalent' },
      hints: [
        roundToTenth
          ? 'Look at the hundredths digit (second decimal place) to decide.'
          : 'Look at the tenths digit (first decimal place) to decide.',
        'If the deciding digit is 5 or greater, round up.',
      ],
      solution: [
        {
          text: `Look at the ${roundToTenth ? 'hundredths' : 'tenths'} digit. Rounded to the nearest ${roundToTenth ? 'tenth' : 'whole number'}, ${shown} is ${rounded}.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL24C = createObjectiveGenerator({
  objectiveId: 'L24-C',
  build: (ctx, rng) => {
    const priceA = rng.int(225, 980);
    const priceB = rng.int(115, 490);
    const a = makeRational(priceA, 100);
    const b = makeRational(priceB, 100);
    return {
      prompt: `A notebook weighs ${(priceA / 100).toFixed(2)} kg and a folder weighs ${(priceB / 100).toFixed(2)} kg. Find their combined mass in kg.`,
      model: { solver: 'arithmetic', args: { op: 'add', a, b } },
      grading: { form: 'equivalent', requiredUnit: 'kg' },
      hints: [
        'Align the hundredths, tenths, and ones columns.',
        'Include the kg unit in your answer.',
      ],
      solution: [
        {
          text: `${(priceA / 100).toFixed(2)} + ${(priceB / 100).toFixed(2)} = ${((priceA + priceB) / 100).toFixed(2)} kg.`,
          equation: `${((priceA + priceB) / 100).toFixed(2)} kg`,
        },
      ],
    };
  },
});

export const genL25A = createObjectiveGenerator({
  objectiveId: 'L25-A',
  build: (ctx, rng) => {
    const presets: [number, number][] = [
      [1, 2],
      [1, 4],
      [3, 4],
      [1, 5],
      [2, 5],
      [3, 5],
      [4, 5],
      [1, 10],
      [3, 10],
      [7, 10],
      [9, 10],
      [3, 20],
      [7, 25],
      [1, 25],
    ];
    const [n, d] = rng.pick(presets);
    const pct = (n * 100) / d;
    return {
      prompt: `Express the fraction ${n}/${d} as a percentage.`,
      model: {
        solver: 'percentEquivalent',
        args: { value: makeRational(n, d), from: 'fraction', to: 'percent' },
      },
      grading: { form: 'integer', requiredUnit: 'percent' },
      stimulus: {
        kind: 'hundred-grid',
        id: `hg-25a-${ctx.index}`,
        label: 'Hundred square percentage',
        instructions: 'Per cent means out of 100 equal squares.',
        mode: 'guided',
        showAnswer: false,
        rows: 10,
        columns: 10,
        shaded: Array.from({ length: pct }, (_, i) => i),
      },
      hints: [
        `Convert ${n}/${d} to an equivalent fraction out of 100.`,
        `Multiply both numerator and denominator by ${100 / d}.`,
      ],
      solution: [
        {
          text: `${n}/${d} = ${pct}/100 = ${pct}%.`,
          equation: `${n}/${d} = ${pct}%`,
        },
      ],
    };
  },
});

export const genL25B = createObjectiveGenerator({
  objectiveId: 'L25-B',
  build: (ctx, rng) => {
    const pct = rng.pick([15, 24, 35, 45, 65, 72, 85, 8]);
    const toDecimal = ctx.index % 2 === 0;
    return {
      prompt: toDecimal
        ? `Convert ${pct}% into a decimal.`
        : `Convert ${pct}% into a fraction in simplest form.`,
      model: {
        solver: 'percentEquivalent',
        args: {
          value: makeRational(pct),
          from: 'percent',
          to: toDecimal ? 'decimal' : 'fraction',
        },
      },
      grading: toDecimal ? { form: 'decimal' } : { form: 'simplest-fraction' },
      stimulus: {
        kind: 'hundred-grid',
        id: `hg-25b-${ctx.index}`,
        label: `${pct}% grid`,
        instructions: 'Write the percentage out of 100 first.',
        mode: 'guided',
        showAnswer: false,
        rows: 10,
        columns: 10,
        shaded: Array.from({ length: pct }, (_, i) => i),
      },
      hints: [
        `Start with ${pct}% = ${pct}/100.`,
        toDecimal
          ? 'Divide by 100 to shift two columns right.'
          : 'Simplify by dividing numerator and denominator by their highest common factor.',
      ],
      solution: [
        {
          text: `${pct}% = ${pct}/100 = ${toDecimal ? (pct / 100).toString() : 'simplest fraction'}.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL25C = createObjectiveGenerator({
  objectiveId: 'L25-C',
  build: (ctx, rng) => {
    const pct = rng.pick([20, 25, 30, 40, 60, 75, 80, 90]);
    return {
      prompt: `Convert the decimal ${(pct / 100).toFixed(2)} into a percentage.`,
      model: {
        solver: 'percentEquivalent',
        args: {
          value: makeRational(pct, 100),
          from: 'decimal',
          to: 'percent',
        },
      },
      grading: { form: 'integer', requiredUnit: 'percent' },
      hints: [
        'Multiply the decimal by 100 (or read the hundredths column).',
        `${(pct / 100).toFixed(2)} is ${pct} hundredths.`,
      ],
      solution: [
        {
          text: `${(pct / 100).toFixed(2)} × 100 = ${pct}%.`,
          equation: `${pct}%`,
        },
      ],
    };
  },
});

export const genL26A = createObjectiveGenerator({
  objectiveId: 'L26-A',
  build: (ctx, rng) => {
    const pct = rng.pick([10, 20, 25, 50, 75]);
    const whole = 20 * rng.int(2, 15);
    const ans = (whole * pct) / 100;
    return {
      prompt: `Find ${pct}% of ${whole}.`,
      model: {
        solver: 'percentQuantity',
        args: {
          percent: makeRational(pct),
          whole: makeRational(whole),
          query: 'part',
        },
      },
      grading: { form: 'integer' },
      hints: [
        pct === 10
          ? 'To find 10%, divide by 10.'
          : pct === 25
            ? '25% is 1/4: divide by 4.'
            : pct === 50
              ? '50% is 1/2: divide by 2.'
              : `Find 10% first (${whole / 10}) or use fraction equivalence.`,
        `Verify your part is smaller than ${whole}.`,
      ],
      solution: [
        {
          text: `${pct}% of ${whole} = ${ans}.`,
          equation: `${ans}`,
        },
      ],
    };
  },
});

export const genL26B = createObjectiveGenerator({
  objectiveId: 'L26-B',
  build: (ctx, rng) => {
    const pct = rng.pick([10, 20, 25]);
    const whole = 20 * rng.int(4, 15);
    const part = (whole * pct) / 100;
    return {
      prompt: `A jacket priced at QAR ${whole} is reduced by ${pct}% in a seasonal sale. What is the new sale price in QAR?`,
      model: {
        solver: 'percentQuantity',
        args: {
          percent: makeRational(pct),
          whole: makeRational(whole),
          query: 'decrease',
        },
      },
      grading: { form: 'integer', requiredUnit: 'QAR' },
      hints: [
        `First find the discount amount: ${pct}% of QAR ${whole} = QAR ${part}.`,
        `Subtract the discount from the original QAR ${whole}.`,
      ],
      solution: [
        {
          text: `QAR ${whole} − QAR ${part} = QAR ${whole - part}.`,
          equation: `${whole - part} QAR`,
        },
      ],
    };
  },
});

export const genL26C = createObjectiveGenerator({
  objectiveId: 'L26-C',
  build: (ctx, rng) => {
    const pct = rng.pick([10, 20, 25, 30, 40]);
    const whole = 20 * rng.int(3, 12);
    const part = (whole * pct) / 100;
    return {
      prompt: `Out of ${whole} pupils in Year 5, ${pct}% travel to school by bus. How many pupils do NOT travel by bus?`,
      model: {
        solver: 'percentQuantity',
        args: {
          percent: makeRational(pct),
          whole: makeRational(whole),
          query: 'remainder',
        },
      },
      grading: { form: 'integer' },
      hints: [
        `Find ${100 - pct}% of ${whole}, OR find ${pct}% (${part}) and subtract from ${whole}.`,
        'Check that bus + non-bus equals ' + whole + '.',
      ],
      solution: [
        {
          text: `${whole} − ${part} = ${whole - part} pupils.`,
          equation: `${whole - part}`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL23A,
  genL23B,
  genL23C,
  genL24A,
  genL24B,
  genL24C,
  genL25A,
  genL25B,
  genL25C,
  genL26A,
  genL26B,
  genL26C,
];
