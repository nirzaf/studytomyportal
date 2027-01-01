import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL47A,
  genL47B,
  genL47C,
  genL48A,
  genL48B,
  genL48C,
} from '../../practice/generators/u16';

const TEMP_SERIES = {
  id: 'temp',
  label: 'Temperature (°C)',
  points: [
    { x: 1, y: 18 },
    { x: 2, y: 22 },
    { x: 3, y: 28 },
    { x: 4, y: 25 },
    { x: 5, y: 20 },
  ],
};

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L47',
    objectives: [
      {
        id: 'L47-A',
        text: 'Read exact plotted values from continuous line graphs.',
        prerequisiteIds: ['L41-A'],
        wrongReasoning:
          'Misreading the vertical axis scale interval (e.g. steps of 5 vs steps of 1).',
        correction:
          'Always check axis scale labels before reading values between grid lines.',
        generator: genL47A,
      },
      {
        id: 'L47-B',
        text: 'Translate tabular measurements into ordered line-graph coordinate points.',
        prerequisiteIds: ['L47-A', 'L41-B'],
        wrongReasoning:
          'Plotting categories in unsorted order or swapping x (time) and y (measure).',
        correction:
          'Put time horizontally on x and measured quantity vertically on y.',
        generator: genL47B,
      },
      {
        id: 'L47-C',
        text: 'Calculate increases, decreases, and net changes between times on a line graph.',
        prerequisiteIds: ['L47-A', 'L04-C'],
        wrongReasoning:
          'Forgetting signed decreases when values drop from earlier to later time.',
        correction: 'Compute later value − earlier value carefully.',
        generator: genL47C,
      },
    ],
    vocabulary: [
      {
        term: 'Line graph',
        definition:
          'Graph joining ordered points over continuous time or measurement.',
      },
      {
        term: 'Trend',
        definition:
          'Overall pattern of rising, falling, or steady values across an interval.',
      },
      {
        term: 'Axis scale',
        definition: 'Numbering step along horizontal or vertical tick marks.',
      },
    ],
    manipulatives: [
      {
        kind: 'chart',
        id: 'l47-ch',
        label: 'Hourly Temperature Line Graph',
        instructions: 'Inspect points, slopes, and changes over hours.',
        mode: 'explore',
        showAnswer: false,
        chartType: 'line',
        series: [TEMP_SERIES],
        xLabel: 'Hour',
        yLabel: '°C',
        xDomain: [1, 5],
        yDomain: [10, 40],
        xStep: 1,
        yStep: 5,
        symbolValue: { n: 1, d: 1 },
      },
    ],
    hookText:
      'You record the temperature each hour. A line graph can show when it rose or stayed the same.',
    priorKnowledge:
      'An axis shows a scale. Equal tick gaps must stand for equal amounts.',
    learnerAims: [
      'I can read values from a line graph.',
      'I can plot readings in order and describe a change.',
    ],
    modelSteps: [
      'Read the labels, the units and the scale on both axes.',
      'Plot each time and its reading. Join neighbouring points in time order if appropriate.',
      'Compare the readings to say whether they rose, fell or stayed the same.',
    ],
    recapPoints: [
      'Read the scale before reading a point.',
      'Plot time and value together.',
      'An upward line shows a rise; a flat line shows no change.',
    ],
    modelSummary:
      'Steeper upward segments show faster increases; flat segments show no change.',
    extensionNote:
      'Notice line graphs make sense for continuous change over time, unlike bar charts for separate categories.',
  }),
  buildStandardLesson({
    id: 'L48',
    objectives: [
      {
        id: 'L48-A',
        text: 'Compute totals from scaled pictograms and bar charts using the symbol key.',
        prerequisiteIds: ['L14-A', 'L47-A'],
        wrongReasoning:
          'Counting symbol icons as 1 each instead of multiplying by the key.',
        correction:
          'Multiply every icon count by the key value (e.g. 1 icon = 5 books).',
        generator: genL48A,
      },
      {
        id: 'L48-B',
        text: 'Solve comparison and difference problems across multi-series bar and line charts.',
        prerequisiteIds: ['L48-A'],
        wrongReasoning:
          'Reading the wrong series legend or adding instead of subtracting for "difference".',
        correction:
          'Match colours to the legend first, read both heights, then subtract.',
        generator: genL48B,
      },
      {
        id: 'L48-C',
        text: 'Identify maxima, minima, and key values directly from statistical graphs.',
        prerequisiteIds: ['L48-B'],
        wrongReasoning:
          'Reporting the y-axis height when asked WHICH day/category reached the peak (x).',
        correction:
          'Read carefully: report the x-axis category when asked "which day/hour".',
        generator: genL48C,
      },
    ],
    vocabulary: [
      {
        term: 'Key (scale)',
        definition:
          'Legend stating how many data items each pictogram symbol represents.',
      },
      {
        term: 'Multi-series chart',
        definition: 'Graph comparing two or more datasets on the same axes.',
      },
      {
        term: 'Maximum / peak',
        definition: 'Highest recorded value in a dataset.',
      },
    ],
    manipulatives: [
      {
        kind: 'chart',
        id: 'l48-ch',
        label: 'Scaled Pictogram & Comparison Chart',
        instructions: 'Multiply icon counts by the key value.',
        mode: 'explore',
        showAnswer: false,
        chartType: 'pictogram',
        series: [
          {
            id: 'books',
            label: 'Books',
            points: [
              { x: 1, y: 3 },
              { x: 2, y: 5 },
              { x: 3, y: 4 },
              { x: 4, y: 2 },
            ],
          },
        ],
        xLabel: 'Class',
        yLabel: 'Symbols',
        xDomain: [1, 4],
        yDomain: [0, 8],
        xStep: 1,
        yStep: 1,
        symbolValue: { n: 5, d: 1 },
      },
    ],
    hookText:
      'A pictogram shows one football symbol for four goals. How many goals do three symbols represent?',
    priorKnowledge:
      'A chart can use a scale or a key instead of counting in ones.',
    learnerAims: [
      'I can use a chart key or scale to find exact counts.',
      'I can compare groups and explain the difference using the data.',
    ],
    modelSteps: [
      'Read the key or scale before counting the marks.',
      'Convert each symbol or bar into a count, using any part-symbol shown.',
      'Add for a total or subtract for a difference. Explain your answer with the real counts.',
    ],
    recapPoints: [
      'The key tells you what each mark represents.',
      'Use actual counts, not just the number of marks.',
      'Check which comparison the question asks for.',
    ],
    modelSummary:
      'Check the scale/key first, match the legend carefully, and read what the question asks.',
    extensionNote:
      'Notice how half a pictogram symbol represents half the key value!',
  }),
];
