import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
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
} from '../../practice/generators/u08';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L23',
    objectives: [
      {
        id: 'L23-A',
        text: 'Read, write, and identify digit values in decimals up to three decimal places (thousandths).',
        prerequisiteIds: ['L01-B', 'L13-B'],
        wrongReasoning:
          'Calling the first place after the point "hundredths" or confusing 0.05 with 0.005.',
        correction:
          'Columns go tenths (0.1), hundredths (0.01), thousandths (0.001).',
        generator: genL23A,
      },
      {
        id: 'L23-B',
        text: 'Order and compare decimal numbers with up to three decimal places.',
        prerequisiteIds: ['L23-A'],
        wrongReasoning: 'Thinking 0.25 > 0.4 because 25 > 4.',
        correction:
          'Pad trailing zeros (0.40 > 0.25) and compare tenths before hundredths.',
        generator: genL23B,
      },
      {
        id: 'L23-C',
        text: 'Relate decimals to thousandths as integers scaled by 1/1,000.',
        prerequisiteIds: ['L23-A'],
        wrongReasoning:
          'Reading only the digits after the point when converting wholes + decimals to thousandths.',
        correction:
          'Multiply the entire decimal (including whole units) by 1,000.',
        generator: genL23C,
      },
    ],
    vocabulary: [
      {
        term: 'Tenths (0.1)',
        definition: 'One part out of ten equal parts of a whole.',
      },
      {
        term: 'Hundredths (0.01)',
        definition: 'One part out of one hundred equal parts of a whole.',
      },
      {
        term: 'Thousandths (0.001)',
        definition: 'One part out of one thousand equal parts of a whole.',
      },
    ],
    manipulatives: [
      {
        kind: 'place-value',
        id: 'l23-pv',
        label: 'Thousandths Place Value Chart',
        instructions: 'Explore tenths, hundredths, and thousandths.',
        mode: 'explore',
        showAnswer: false,
        value: { n: 3425, d: 1000 },
        columns: [1, 0, -1, -2, -3],
        highlightedExponent: -3,
      },
    ],
    hookText:
      'One running time is 8.6 seconds and another is 8.605 seconds. Are they the same?',
    priorKnowledge:
      'After the decimal point, the places are tenths, hundredths and then thousandths.',
    learnerAims: [
      'I can identify the place value of a digit in a decimal.',
      'I can compare decimals with up to three decimal places.',
    ],
    modelSteps: [
      'Line up the decimal points.',
      'Use trailing zeros if needed to compare the same places.',
      'Compare from the left. The first different place decides the order.',
    ],
    recapPoints: [
      'The third place is thousandths.',
      'A zero added after the last decimal digit does not change the number.',
      'Compare matching places, not the number of printed digits.',
    ],
    modelSummary:
      'Align decimals by column; trailing zeros hold helpful place comparison.',
    extensionNote:
      'Three places right of the decimal point always count thousandths.',
  }),
  buildStandardLesson({
    id: 'L24',
    objectives: [
      {
        id: 'L24-A',
        text: 'Add and subtract decimals with up to three decimal places.',
        prerequisiteIds: ['L23-A', 'L08-A', 'L09-A'],
        wrongReasoning:
          'Aligning the rightmost digits instead of aligning the decimal points.',
        correction:
          'Keep decimal points vertically stacked and fill empty trailing decimal columns with 0.',
        generator: genL24A,
      },
      {
        id: 'L24-B',
        text: 'Round decimals with 2 decimal places to the nearest whole number and nearest tenth.',
        prerequisiteIds: ['L03-A', 'L23-A'],
        wrongReasoning:
          'Checking the wrong decimal digit when rounding to one decimal place.',
        correction:
          'Use the hundredths digit to decide rounding to tenths, and tenths digit for wholes.',
        generator: genL24B,
      },
      {
        id: 'L24-C',
        text: 'Solve decimal calculation word problems in measurement contexts.',
        prerequisiteIds: ['L24-A'],
        wrongReasoning: 'Dropping trailing zeroes or forgetting units.',
        correction:
          'Align decimal places, calculate carefully, and include the unit.',
        generator: genL24C,
      },
    ],
    vocabulary: [
      {
        term: 'Decimal alignment',
        definition:
          'Stacking decimal points vertically so identical place-value columns add.',
      },
      {
        term: 'Nearest tenth',
        definition: 'Rounding a decimal to one decimal place.',
      },
      {
        term: 'Decimal placeholder',
        definition: 'A zero at the end of a decimal aligning column lengths.',
      },
    ],
    manipulatives: [
      {
        kind: 'column',
        id: 'l24-col',
        label: 'Decimal Column Addition',
        instructions: 'Line up tenths, hundredths, and thousandths vertically.',
        mode: 'explore',
        showAnswer: false,
        op: 'add',
        operands: [
          { n: 425, d: 100 },
          { n: 185, d: 100 },
        ],
        visibleStep: 2,
      },
    ],
    hookText:
      'One piece of ribbon is 1.25 metres and another is 0.8 metres. How much ribbon do you have to the nearest tenth?',
    priorKnowledge:
      'Tenths add to tenths and hundredths add to hundredths. The decimal point helps you line them up.',
    learnerAims: [
      'I can add or subtract decimals by aligning the place values.',
      'I can round a decimal to a stated place.',
    ],
    modelSteps: [
      'Line up the decimal points, filling empty decimal places with zeros when useful.',
      'Calculate by place value and check the size of the answer.',
      'To round, look at the next digit to the right. Five or more rounds up.',
    ],
    recapPoints: [
      'Line up decimal points before calculating.',
      'Keep the exact answer until the end.',
      'Look one place to the right to round.',
    ],
    modelSummary:
      'Decimal points lock columns together just like whole-number column work.',
    extensionNote: 'Verify every decimal sum with a whole-number estimate!',
  }),
  buildStandardLesson({
    id: 'L25',
    objectives: [
      {
        id: 'L25-A',
        text: 'Convert fractions into equivalent percentages out of 100.',
        prerequisiteIds: ['L17-A'],
        wrongReasoning:
          'Writing 3/4 as 34% by concatenating numerator and denominator.',
        correction:
          'Scale the fraction to denominator 100; the new numerator is the percentage.',
        generator: genL25A,
      },
      {
        id: 'L25-B',
        text: 'Convert percentages into decimals and simplified fractions.',
        prerequisiteIds: ['L25-A', 'L17-B'],
        wrongReasoning: 'Writing 8% as 0.8 instead of 0.08.',
        correction: '8% = 8/100 = 0.08 (two columns right of %).',
        generator: genL25B,
      },
      {
        id: 'L25-C',
        text: 'Convert terminating decimals into percentages.',
        prerequisiteIds: ['L25-B', 'L13-B'],
        wrongReasoning: 'Reading 0.4 as 4% instead of 40%.',
        correction: 'Multiply the decimal by 100: 0.4 × 100 = 40%.',
        generator: genL25C,
      },
    ],
    vocabulary: [
      { term: 'Per cent (%)', definition: 'Out of 100 equal parts.' },
      {
        term: 'Equivalent representation',
        definition:
          'Writing the same proportion as a fraction, decimal, or percentage.',
      },
      {
        term: 'Hundred square',
        definition: '10×10 grid showing 100 equal hundredths.',
      },
    ],
    manipulatives: [
      {
        kind: 'hundred-grid',
        id: 'l25-hg',
        label: '100-Square Percentage Model',
        instructions: 'Count shaded squares out of 100.',
        mode: 'explore',
        showAnswer: false,
        rows: 10,
        columns: 10,
        shaded: Array.from({ length: 25 }, (_, i) => i),
      },
    ],
    hookText:
      'Your class shades 25 of the 100 squares on a chart. How can you write the shaded part as a fraction, a decimal and a percentage?',
    priorKnowledge:
      'Hundredths are equal parts of a whole split into one hundred.',
    learnerAims: [
      'I can write a percentage as a fraction out of 100.',
      'I can convert between a fraction, a decimal and a percentage.',
    ],
    modelSteps: [
      'Use a hundred-square grid to count the shaded hundredths.',
      'Write the count over 100, then use the hundredths place to write the decimal.',
      'Keep the same count and add the percent sign. Simplify the fraction if it helps.',
    ],
    recapPoints: [
      'Per cent means out of 100.',
      'The decimal shows the same share of one whole.',
      'Zero point two five is one quarter and 25 per cent.',
    ],
    modelSummary:
      'Fractions, decimals, and percentages are three languages for the exact same ratio.',
    extensionNote:
      'Notice 1/2 = 0.5 = 50%, 1/4 = 0.25 = 25%, 1/5 = 0.2 = 20%, and 1/10 = 0.1 = 10%.',
  }),
  buildStandardLesson({
    id: 'L26',
    objectives: [
      {
        id: 'L26-A',
        text: 'Find percentages of whole-number quantities mentally and using fractions.',
        prerequisiteIds: ['L25-A', 'L20-A'],
        wrongReasoning:
          'Adding or subtracting the percentage number instead of multiplying.',
        correction: 'Find 10% (÷10), 25% (÷4), or 50% (÷2) and scale smoothly.',
        generator: genL26A,
      },
      {
        id: 'L26-B',
        text: 'Solve percentage discount problems in QAR money contexts.',
        prerequisiteIds: ['L26-A'],
        wrongReasoning:
          'Reporting only the discount instead of subtracting it for the final price.',
        correction:
          'Read carefully: sale price = original price − discount amount.',
        generator: genL26B,
      },
      {
        id: 'L26-C',
        text: 'Calculate remaining percentages and complements to 100%.',
        prerequisiteIds: ['L26-A'],
        wrongReasoning:
          'Solving for the named percentage when the prompt asks for the complement.',
        correction:
          'Use 100% − part% or subtract the part count from the whole.',
        generator: genL26C,
      },
    ],
    vocabulary: [
      {
        term: 'Percentage discount',
        definition:
          'An amount deducted proportionally from the original price.',
      },
      {
        term: 'Complement',
        definition: 'Remaining percentage making up 100% total.',
      },
      {
        term: '10% anchor',
        definition: 'Dividing by 10 to unlock multiples like 20%, 30%, or 5%.',
      },
    ],
    manipulatives: [
      {
        kind: 'hundred-grid',
        id: 'l26-hg',
        label: 'Percent of Whole Grid',
        instructions: 'Compare the shaded percentage against 100%.',
        mode: 'explore',
        showAnswer: false,
        rows: 10,
        columns: 10,
        shaded: Array.from({ length: 20 }, (_, i) => i),
      },
    ],
    hookText:
      'A shop offers 25 per cent off a bag that costs 80 riyals. What is the discount, and what will you pay?',
    priorKnowledge: 'One tenth is 10 per cent. One quarter is 25 per cent.',
    learnerAims: [
      'I can calculate a percentage of a whole-number amount.',
      'I can find a sale price after a percentage discount.',
    ],
    modelSteps: [
      'Choose a friendly fraction or find ten per cent to build the percentage.',
      'Multiply or combine the parts to find the amount taken off.',
      'Subtract the discount from the original price. Label the amount in riyals.',
    ],
    recapPoints: [
      'First find the amount of the discount.',
      'Subtract it to find the new price.',
      'A discount should make the price smaller.',
    ],
    modelSummary:
      'Anchor percentages like 10%, 25%, and 50% unlock almost any percentage problem cleanly.',
    extensionNote:
      'Notice 20% discount leaves 80% of the price — both ways agree!',
  }),
];
