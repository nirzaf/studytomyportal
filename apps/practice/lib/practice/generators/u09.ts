import type { PracticeGenerator, UnitCode } from '../../curriculum/types';
import {
  buildUniqueChoices,
  createObjectiveGenerator,
  makeRational,
} from '../generator-helper';

export const genL27A = createObjectiveGenerator({
  objectiveId: 'L27-A',
  build: (ctx, rng) => {
    const pairs: [UnitCode, UnitCode, number, string][] = [
      ['cm', 'mm', 10, '1 cm = 10 mm'],
      ['m', 'cm', 100, '1 m = 100 cm'],
      ['km', 'm', 1000, '1 km = 1,000 m'],
    ];
    const [from, to, factor, rule] = rng.pick(pairs);
    const valNum = rng.int(2, 35);
    const rev = ctx.index % 2 === 1;
    const fromU = rev ? to : from;
    const toU = rev ? from : to;
    const rawVal = rev ? makeRational(valNum * factor) : makeRational(valNum);
    return {
      prompt: `Convert ${rev ? valNum * factor : valNum} ${fromU} into ${toU}.`,
      model: {
        solver: 'convert',
        args: {
          value: rawVal,
          from: fromU,
          to: toU,
          suppliedFactor: null,
          approximate: false,
        },
      },
      grading: { form: 'equivalent', requiredUnit: toU },
      stimulus: {
        kind: 'measurement',
        id: `ms-27a-${ctx.index}`,
        label: 'Length ruler conversion',
        instructions: rule,
        mode: 'guided',
        showAnswer: false,
        instrument: 'ruler',
        min: makeRational(0),
        max: makeRational(50),
        step: makeRational(5),
        start: makeRational(0),
        value: makeRational(Math.min(50, valNum)),
        unit: from,
      },
      hints: [
        `Recall ${rule}.`,
        rev
          ? `To convert from ${fromU} to ${toU}, divide by ${factor}.`
          : `To convert from ${fromU} to ${toU}, multiply by ${factor}.`,
      ],
      solution: [
        {
          text: `${rule}, giving ${rev ? valNum : valNum * factor} ${toU}.`,
          equation: `${rev ? valNum : valNum * factor} ${toU}`,
        },
      ],
    };
  },
});

export const genL27B = createObjectiveGenerator({
  objectiveId: 'L27-B',
  build: (ctx, rng) => {
    const decimals = [15, 25, 35, 45, 75, 125];
    const tenths = rng.pick(decimals);
    const isKm = ctx.index % 2 === 0;
    const from: UnitCode = isKm ? 'km' : 'm';
    const to: UnitCode = isKm ? 'm' : 'cm';
    const val = makeRational(tenths, 10);
    return {
      prompt: `Convert ${(tenths / 10).toFixed(1)} ${from} into ${to}.`,
      model: {
        solver: 'convert',
        args: {
          value: val,
          from,
          to,
          suppliedFactor: null,
          approximate: false,
        },
      },
      grading: { form: 'integer', requiredUnit: to },
      hints: [
        isKm
          ? 'Multiply kilometres by 1,000 to get metres.'
          : 'Multiply metres by 100 to get centimetres.',
        'Shift digits left by the power of ten.',
      ],
      solution: [
        {
          text: `${(tenths / 10).toFixed(1)} ${from} = ${(tenths / 10) * (isKm ? 1000 : 100)} ${to}.`,
          equation: `${(tenths / 10) * (isKm ? 1000 : 100)} ${to}`,
        },
      ],
    };
  },
});

export const genL27C = createObjectiveGenerator({
  objectiveId: 'L27-C',
  build: (ctx, rng) => {
    const cmVal = rng.int(120, 480);
    const mVal = makeRational(rng.int(2, 5));
    const a = makeRational(cmVal);
    const mInCm = makeRational(mVal.n * 100);
    return {
      prompt: `Compare ${cmVal} cm and ${mVal.n} m. Enter <, =, or >.`,
      model: { solver: 'compare', args: { a, b: mInCm } },
      hints: [
        `Convert ${mVal.n} m into centimetres first: ${mVal.n} × 100 = ${mVal.n * 100} cm.`,
        `Now compare ${cmVal} cm and ${mVal.n * 100} cm.`,
      ],
      solution: [
        {
          text: `${cmVal} cm ${cmVal < mVal.n * 100 ? '<' : cmVal > mVal.n * 100 ? '>' : '='} ${mVal.n * 100} cm.`,
          equation: null,
        },
      ],
    };
  },
});

export const genL28A = createObjectiveGenerator({
  objectiveId: 'L28-A',
  build: (ctx, rng) => {
    const isMass = ctx.index % 2 === 0;
    const from: UnitCode = isMass ? 'kg' : 'l';
    const to: UnitCode = isMass ? 'g' : 'ml';
    const quarters = rng.pick([1, 2, 3, 5, 6, 7, 9]);
    const val = makeRational(quarters, 4);
    const decimal = quarters / 4;
    return {
      prompt: `Convert ${decimal} ${from} into ${to}.`,
      model: {
        solver: 'convert',
        args: {
          value: val,
          from,
          to,
          suppliedFactor: null,
          approximate: false,
        },
      },
      grading: { form: 'integer', requiredUnit: to },
      stimulus: {
        kind: 'measurement',
        id: `ms-28a-${ctx.index}`,
        label: isMass ? 'Kitchen mass scale' : 'Measuring jug',
        instructions: `1 ${from} = 1,000 ${to}.`,
        mode: 'guided',
        showAnswer: false,
        instrument: isMass ? 'scale' : 'vessel',
        min: makeRational(0),
        max: makeRational(4),
        step: makeRational(1, 2),
        start: makeRational(0),
        value: makeRational(Math.min(4, Math.round(decimal * 4)), 4),
        unit: from,
      },
      hints: [`1 ${from} equals 1,000 ${to}.`, `Multiply ${decimal} by 1,000.`],
      solution: [
        {
          text: `${decimal} × 1,000 = ${decimal * 1000} ${to}.`,
          equation: `${decimal * 1000} ${to}`,
        },
      ],
    };
  },
});

export const genL28B = createObjectiveGenerator({
  objectiveId: 'L28-B',
  build: (ctx, rng) => {
    const grams = rng.int(1, 8) * 250;
    return {
      prompt: `Express ${grams} g in kilograms (decimal or fraction kg).`,
      model: {
        solver: 'convert',
        args: {
          value: makeRational(grams),
          from: 'g',
          to: 'kg',
          suppliedFactor: null,
          approximate: false,
        },
      },
      grading: { form: 'equivalent', requiredUnit: 'kg' },
      hints: [
        '1,000 g = 1 kg.',
        `Divide ${grams} by 1,000 (shift digits 3 columns right).`,
      ],
      solution: [
        {
          text: `${grams} ÷ 1,000 = ${grams / 1000} kg.`,
          equation: `${grams / 1000} kg`,
        },
      ],
    };
  },
});

export const genL28C = createObjectiveGenerator({
  objectiveId: 'L28-C',
  build: (ctx, rng) => {
    const bottleMl = rng.pick([250, 330, 500, 750]);
    const count = rng.int(3, 8);
    const totalMl = bottleMl * count;
    return {
      prompt: `Each water bottle holds ${bottleMl} ml. How many litres do ${count} bottles hold in total?`,
      model: {
        solver: 'convert',
        args: {
          value: makeRational(totalMl),
          from: 'ml',
          to: 'l',
          suppliedFactor: null,
          approximate: false,
        },
      },
      grading: { form: 'equivalent', requiredUnit: 'l' },
      hints: [
        `Multiply ${bottleMl} ml × ${count} = ${totalMl} ml.`,
        'Divide millilitres by 1,000 to express in litres.',
      ],
      solution: [
        {
          text: `${totalMl} ml = ${totalMl / 1000} l.`,
          equation: `${totalMl / 1000} l`,
        },
      ],
    };
  },
});

export const genL29A = createObjectiveGenerator({
  objectiveId: 'L29-A',
  build: (ctx, rng) => {
    const miles = rng.pick([5, 10, 15, 20, 25, 40]);
    const ansKm = (miles * 8) / 5;
    return {
      prompt: `Using the approximation 5 miles ≈ 8 km (factor 8/5 km per mile), convert ${miles} miles into kilometres.`,
      model: {
        solver: 'convert',
        args: {
          value: makeRational(miles),
          from: 'mi',
          to: 'km',
          suppliedFactor: makeRational(8, 5),
          approximate: true,
        },
      },
      grading: { form: 'integer', requiredUnit: 'km' },
      hints: [
        `Divide ${miles} by 5 to find how many 5-mile groups there are.`,
        'Multiply the number of groups by 8 km.',
      ],
      solution: [
        {
          text: `(${miles} ÷ 5) × 8 = ${ansKm} km.`,
          equation: `${ansKm} km`,
        },
      ],
    };
  },
});

export const genL29B = createObjectiveGenerator({
  objectiveId: 'L29-B',
  build: (ctx, rng) => {
    const useMass = ctx.index % 2 === 0;
    if (useMass) {
      const pounds = rng.int(2, 8);
      return {
        prompt: `Using 1 lb ≈ 450 g, convert ${pounds} lb into approximate grams.`,
        model: {
          solver: 'convert',
          args: {
            value: makeRational(pounds),
            from: 'lb',
            to: 'g',
            suppliedFactor: makeRational(450, 1),
            approximate: true,
          },
        },
        grading: { form: 'integer', requiredUnit: 'g' },
        hints: ['1 pound is approximately 450 g.', `Multiply ${pounds} × 450.`],
        solution: [
          {
            text: `${pounds} × 450 = ${pounds * 450} g.`,
            equation: `${pounds * 450} g`,
          },
        ],
      };
    }
    const pints = rng.int(2, 6);
    return {
      prompt: `Using 1 UK pint ≈ 568 ml, calculate the approximate capacity of ${pints} UK pints in ml.`,
      model: {
        solver: 'convert',
        args: {
          value: makeRational(pints),
          from: 'uk-pint',
          to: 'ml',
          suppliedFactor: makeRational(568, 1),
          approximate: true,
        },
      },
      grading: { form: 'integer', requiredUnit: 'ml' },
      hints: [
        'Each UK pint equals approximately 568 ml.',
        `Multiply ${pints} × 568.`,
      ],
      solution: [
        {
          text: `${pints} × 568 = ${pints * 568} ml.`,
          equation: `${pints * 568} ml`,
        },
      ],
    };
  },
});

export const genL29C = createObjectiveGenerator({
  objectiveId: 'L29-C',
  build: (ctx, rng) => {
    const feet = rng.int(2, 8);
    const inches = feet * 12;
    return {
      prompt: `Given 1 ft = 12 in, convert ${feet} ft into inches.`,
      model: {
        solver: 'convert',
        args: {
          value: makeRational(feet),
          from: 'ft',
          to: 'in',
          suppliedFactor: null,
          approximate: false,
        },
      },
      grading: { form: 'integer', requiredUnit: 'in' },
      hints: ['1 foot equals 12 inches.', `Multiply ${feet} × 12.`],
      solution: [
        {
          text: `${feet} × 12 = ${inches} in.`,
          equation: `${inches} in`,
        },
      ],
    };
  },
});

export const genL30A = createObjectiveGenerator({
  objectiveId: 'L30-A',
  build: (ctx, rng) => {
    const p1 = rng.int(12, 45) * 25; // QAR 3.00 .. 11.25
    const q1 = rng.int(2, 4);
    const p2 = rng.int(8, 30) * 50; // QAR 4.00 .. 15.00
    const q2 = rng.int(1, 3);
    const totalMinor = p1 * q1 + p2 * q2;
    return {
      prompt: `Find the total cost in QAR for ${q1} pens at QAR ${(p1 / 100).toFixed(2)} each and ${q2} notebooks at QAR ${(p2 / 100).toFixed(2)} each.`,
      model: {
        solver: 'money',
        args: {
          pricesMinor: [p1, p2],
          quantities: [q1, q2],
          tenderMinor: totalMinor,
          query: 'total',
        },
      },
      grading: { form: 'equivalent', requiredUnit: 'QAR' },
      stimulus: {
        kind: 'money',
        id: `mon-30a-${ctx.index}`,
        label: 'QAR shopping bill',
        instructions: 'Multiply price × quantity for each item, then add.',
        mode: 'guided',
        showAnswer: false,
        currency: 'QAR',
        pricesMinor: [p1, p2],
        quantities: [q1, q2],
        tenderMinor: totalMinor,
      },
      hints: [
        `First item cost: ${q1} × ${(p1 / 100).toFixed(2)} = ${((p1 * q1) / 100).toFixed(2)}.`,
        'Add both item totals carefully using decimal alignment.',
      ],
      solution: [
        {
          text: `The pens cost QAR ${((p1 * q1) / 100).toFixed(2)}. The notebooks cost QAR ${((p2 * q2) / 100).toFixed(2)}. Add the amounts: QAR ${(totalMinor / 100).toFixed(2)} in all.`,
          equation: `${(totalMinor / 100).toFixed(2)} QAR`,
        },
      ],
    };
  },
});

export const genL30B = createObjectiveGenerator({
  objectiveId: 'L30-B',
  build: (ctx, rng) => {
    const p1 = rng.int(15, 65) * 50;
    const q1 = rng.int(2, 3);
    const totalMinor = p1 * q1;
    const tenderQar = Math.ceil(totalMinor / 100 / 10) * 10 + 10;
    const tenderMinor = tenderQar * 100;
    const changeMinor = tenderMinor - totalMinor;
    return {
      prompt: `A shopper buys ${q1} items at QAR ${(p1 / 100).toFixed(2)} each and pays QAR ${tenderQar} in cash. How much change in QAR should they receive?`,
      model: {
        solver: 'money',
        args: {
          pricesMinor: [p1],
          quantities: [q1],
          tenderMinor,
          query: 'change',
        },
      },
      grading: { form: 'equivalent', requiredUnit: 'QAR' },
      stimulus: {
        kind: 'money',
        id: `mon-30b-${ctx.index}`,
        label: 'QAR change model',
        instructions:
          'Find total spent first, then subtract from tendered QAR.',
        mode: 'guided',
        showAnswer: false,
        currency: 'QAR',
        pricesMinor: [p1],
        quantities: [q1],
        tenderMinor,
      },
      hints: [
        `Total spent = ${q1} × ${(p1 / 100).toFixed(2)} = QAR ${(totalMinor / 100).toFixed(2)}.`,
        `Subtract QAR ${(totalMinor / 100).toFixed(2)} from QAR ${tenderQar}.`,
      ],
      solution: [
        {
          text: `The items cost QAR ${(totalMinor / 100).toFixed(2)}. Subtract that from QAR ${tenderQar}. The change is QAR ${(changeMinor / 100).toFixed(2)}.`,
          equation: `${(changeMinor / 100).toFixed(2)} QAR`,
        },
      ],
    };
  },
});

export const genL30C = createObjectiveGenerator({
  objectiveId: 'L30-C',
  build: (ctx, rng) => {
    const p1 = rng.int(10, 30) * 100;
    const q1 = 2;
    const total = p1 * q1;
    const choices = buildUniqueChoices(
      {
        label: `QAR ${(total / 100).toFixed(2)}`,
        value: {
          kind: 'rational',
          value: makeRational(total, 100),
          unit: 'QAR',
        },
      },
      [
        {
          label: `QAR ${((total + 500) / 100).toFixed(2)}`,
          value: {
            kind: 'rational',
            value: makeRational(total + 500, 100),
            unit: 'QAR',
          },
        },
        {
          label: `QAR ${((total - 200) / 100).toFixed(2)}`,
          value: {
            kind: 'rational',
            value: makeRational(total - 200, 100),
            unit: 'QAR',
          },
        },
        {
          label: `QAR ${(p1 / 100).toFixed(2)}`,
          value: {
            kind: 'rational',
            value: makeRational(p1, 100),
            unit: 'QAR',
          },
        },
      ],
      rng,
    );
    return {
      prompt: `Two museum tickets cost QAR ${(p1 / 100).toFixed(2)} each. Which QAR total is correct?`,
      model: {
        solver: 'money',
        args: {
          pricesMinor: [p1],
          quantities: [q1],
          tenderMinor: total,
          query: 'total',
        },
      },
      grading: { form: 'equivalent', requiredUnit: 'QAR' },
      choices,
      hints: [
        'Multiply the ticket price by 2.',
        'Check the total dirhams and halalas.',
      ],
      solution: [
        {
          text: `2 × ${(p1 / 100).toFixed(2)} = QAR ${(total / 100).toFixed(2)}.`,
          equation: `${(total / 100).toFixed(2)} QAR`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL27A,
  genL27B,
  genL27C,
  genL28A,
  genL28B,
  genL28C,
  genL29A,
  genL29B,
  genL29C,
  genL30A,
  genL30B,
  genL30C,
];
