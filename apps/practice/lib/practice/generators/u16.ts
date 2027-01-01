import type { ChartSeries, PracticeGenerator } from '../../curriculum/types';
import { createObjectiveGenerator, makeRational } from '../generator-helper';

function makeTempSeries(rng: {
  int: (lo: number, hi: number) => number;
}): ChartSeries {
  const base = rng.int(16, 24);
  return {
    id: 'temp',
    label: 'Temperature (°C)',
    points: [
      { x: 1, y: base },
      { x: 2, y: base + rng.int(2, 5) },
      { x: 3, y: base + rng.int(6, 10) },
      { x: 4, y: base + rng.int(3, 5) },
      { x: 5, y: base + 1 },
    ],
  };
}

export const genL47A = createObjectiveGenerator({
  objectiveId: 'L47-A',
  build: (ctx, rng) => {
    const s = makeTempSeries(rng);
    const xVal = rng.int(1, 5);
    const yVal = s.points[xVal - 1].y;
    return {
      prompt: `On the line graph, read the temperature (°C) recorded at hour ${xVal}.`,
      model: {
        solver: 'chart',
        args: {
          series: [s],
          query: 'read',
          seriesId: s.id,
          otherSeriesId: s.id,
          x: xVal,
          otherX: xVal,
          symbolValue: makeRational(1),
        },
      },
      grading: { form: 'integer', requiredUnit: 'degC' },
      stimulus: {
        kind: 'chart',
        id: `ch-47a-${ctx.index}`,
        label: 'Hourly temperature line graph',
        instructions: `Trace vertically up from x = ${xVal}, then read left to the vertical axis.`,
        mode: 'guided',
        showAnswer: false,
        chartType: 'line',
        series: [s],
        xLabel: 'Hour',
        yLabel: '°C',
        xDomain: [1, 5],
        yDomain: [10, 40],
        xStep: 1,
        yStep: 5,
        symbolValue: makeRational(1),
      },
      hints: [
        `Find ${xVal} on the horizontal Hour axis.`,
        'Read directly across from the plotted point to the vertical °C scale.',
      ],
      solution: [
        {
          text: `At hour ${xVal}, temperature is ${yVal}°C.`,
          equation: `${yVal} degC`,
        },
      ],
    };
  },
});

export const genL47B = createObjectiveGenerator({
  objectiveId: 'L47-B',
  build: (ctx, rng) => {
    const s = makeTempSeries(rng);
    return {
      prompt: `Write the ordered coordinate pairs (Hour, °C) for the hourly readings ${s.points.map((p) => `Hour ${p.x}: ${p.y}°C`).join('; ')}. Format as "(1, y1), (2, y2), ...".`,
      model: {
        solver: 'chart',
        args: {
          series: [s],
          query: 'plot',
          seriesId: s.id,
          otherSeriesId: s.id,
          x: 1,
          otherX: 5,
          symbolValue: makeRational(1),
        },
      },
      hints: [
        'Write each (Hour, Temperature) pair in order from Hour 1 to Hour 5.',
        'Wrap each coordinate pair in parentheses separated by commas.',
      ],
      solution: [
        {
          text: `Points: ${s.points.map((p) => `(${p.x}, ${p.y})`).join(', ')}.`,
          equation: s.points.map((p) => `(${p.x}, ${p.y})`).join(', '),
        },
      ],
    };
  },
});

export const genL47C = createObjectiveGenerator({
  objectiveId: 'L47-C',
  build: (ctx, rng) => {
    const s = makeTempSeries(rng);
    const change = s.points[2].y - s.points[0].y;
    return {
      prompt: `Calculate the temperature change in °C from Hour 1 to Hour 3 on the line graph.`,
      model: {
        solver: 'chart',
        args: {
          series: [s],
          query: 'change',
          seriesId: s.id,
          otherSeriesId: s.id,
          x: 1,
          otherX: 3,
          symbolValue: makeRational(1),
        },
      },
      grading: { form: 'integer', requiredUnit: 'degC' },
      stimulus: {
        kind: 'chart',
        id: `ch-47c-${ctx.index}`,
        label: 'Change over time line graph',
        instructions: 'Subtract the Hour 1 value from the Hour 3 value.',
        mode: 'guided',
        showAnswer: false,
        chartType: 'line',
        series: [s],
        xLabel: 'Hour',
        yLabel: '°C',
        xDomain: [1, 5],
        yDomain: [10, 40],
        xStep: 1,
        yStep: 5,
        symbolValue: makeRational(1),
      },
      hints: [
        `Hour 1 = ${s.points[0].y}°C and Hour 3 = ${s.points[2].y}°C.`,
        `Subtract Hour 1 from Hour 3.`,
      ],
      solution: [
        {
          text: `${s.points[2].y} − ${s.points[0].y} = ${change} degC.`,
          equation: `${change} degC`,
        },
      ],
    };
  },
});

export const genL48A = createObjectiveGenerator({
  objectiveId: 'L48-A',
  build: (ctx, rng) => {
    const symbolValue = makeRational(rng.pick([2, 4, 5, 10]));
    const s: ChartSeries = {
      id: 'books',
      label: 'Books Read',
      points: [
        { x: 1, y: rng.int(2, 6) },
        { x: 2, y: rng.int(3, 7) },
        { x: 3, y: rng.int(4, 8) },
        { x: 4, y: rng.int(2, 5) },
      ],
    };
    const total = s.points.reduce((acc, p) => acc + p.y * symbolValue.n, 0);
    return {
      prompt: `In the pictogram/bar chart, each symbol represents ${symbolValue.n} books. Calculate the total number of books across all 4 classes.`,
      model: {
        solver: 'chart',
        args: {
          series: [s],
          query: 'sum',
          seriesId: s.id,
          otherSeriesId: s.id,
          x: 1,
          otherX: 4,
          symbolValue,
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'chart',
        id: `ch-48a-${ctx.index}`,
        label: 'Scaled pictogram summary',
        instructions: `Each symbol counts as ${symbolValue.n} items.`,
        mode: 'guided',
        showAnswer: false,
        chartType: 'pictogram',
        series: [s],
        xLabel: 'Class',
        yLabel: 'Symbols',
        xDomain: [1, 4],
        yDomain: [0, 10],
        xStep: 1,
        yStep: 1,
        symbolValue,
      },
      hints: [
        'Add the symbol counts for classes 1 to 4 first.',
        `Multiply the total symbols by the key value (${symbolValue.n}).`,
      ],
      solution: [
        {
          text: `Total books = ${total}.`,
          equation: `${total}`,
        },
      ],
    };
  },
});

export const genL48B = createObjectiveGenerator({
  objectiveId: 'L48-B',
  build: (ctx, rng) => {
    const s1: ChartSeries = {
      id: 'classA',
      label: 'Class A',
      points: [
        { x: 1, y: rng.int(12, 26) },
        { x: 2, y: rng.int(18, 30) },
      ],
    };
    const s2: ChartSeries = {
      id: 'classB',
      label: 'Class B',
      points: [
        { x: 1, y: rng.int(10, 22) },
        { x: 2, y: rng.int(15, 28) },
      ],
    };
    const month = ctx.index % 2 === 0 ? 1 : 2;
    const diff = Math.abs(s1.points[month - 1].y - s2.points[month - 1].y);
    return {
      prompt: `Compare Class A and Class B on the chart for Month ${month}. What is the difference between their values?`,
      model: {
        solver: 'chart',
        args: {
          series: [s1, s2],
          query: 'difference',
          seriesId: 'classA',
          otherSeriesId: 'classB',
          x: month,
          otherX: month,
          symbolValue: makeRational(1),
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'chart',
        id: `ch-48b-${ctx.index}`,
        label: 'Two-series comparison bar chart',
        instructions: `Compare both series at x = ${month}.`,
        mode: 'guided',
        showAnswer: false,
        chartType: 'bar',
        series: [s1, s2],
        xLabel: 'Month',
        yLabel: 'Points',
        xDomain: [1, 2],
        yDomain: [0, 35],
        xStep: 1,
        yStep: 5,
        symbolValue: makeRational(1),
      },
      hints: [
        `Read Class A (${s1.points[month - 1].y}) and Class B (${s2.points[month - 1].y}) for Month ${month}.`,
        'Subtract the smaller bar from the taller bar.',
      ],
      solution: [
        {
          text: `Difference = ${diff}.`,
          equation: `${diff}`,
        },
      ],
    };
  },
});

export const genL48C = createObjectiveGenerator({
  objectiveId: 'L48-C',
  build: (ctx, rng) => {
    const peakDay = rng.int(2, 4);
    const pts = [1, 2, 3, 4, 5].map((x) => ({
      x,
      y: x === peakDay ? 35 : rng.int(12, 26),
    }));
    const s: ChartSeries = {
      id: 'visitors',
      label: 'Daily Visitors',
      points: pts,
    };
    return {
      prompt: `On which single day (1–5) did the line graph reach its maximum value?`,
      model: {
        solver: 'chart',
        args: {
          series: [s],
          query: 'maximum-x',
          seriesId: s.id,
          otherSeriesId: s.id,
          x: peakDay,
          otherX: peakDay,
          symbolValue: makeRational(1),
        },
      },
      stimulus: {
        kind: 'chart',
        id: `ch-48c-${ctx.index}`,
        label: 'Find peak day',
        instructions:
          'Locate the highest plotted point and read down to the horizontal axis.',
        mode: 'guided',
        showAnswer: false,
        chartType: 'line',
        series: [s],
        xLabel: 'Day',
        yLabel: 'Visitors',
        xDomain: [1, 5],
        yDomain: [0, 40],
        xStep: 1,
        yStep: 5,
        symbolValue: makeRational(1),
      },
      hints: [
        'Find the highest peak on the vertical axis.',
        'Trace straight down from that peak to read the day number.',
      ],
      solution: [
        {
          text: `The peak occurs on Day ${peakDay}.`,
          equation: `${peakDay}`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL47A,
  genL47B,
  genL47C,
  genL48A,
  genL48B,
  genL48C,
];
