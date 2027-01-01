import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL01A,
  genL01B,
  genL01C,
  genL02A,
  genL02B,
  genL02C,
  genL03A,
  genL03B,
  genL03C,
} from '../../practice/generators/u01';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L01',
    objectives: [
      {
        id: 'L01-A',
        text: 'Read and write whole numbers up to 1,000,000 in numerals and British English words.',
        wrongReasoning:
          'Omitting zero placeholders such as writing 40,215 as 4,215.',
        correction:
          'Use a place-value chart and write a 0 in every empty column.',
        generator: genL01A,
      },
      {
        id: 'L01-B',
        text: 'Identify the place value of any digit in numbers up to 1,000,000.',
        prerequisiteIds: ['L01-A'],
        wrongReasoning:
          'Stating only the face digit (5) instead of its column value (50,000).',
        correction: 'Multiply the digit by the power of ten for its column.',
        generator: genL01B,
      },
      {
        id: 'L01-C',
        text: 'Partition numbers up to 1,000,000 into place-value components.',
        prerequisiteIds: ['L01-B'],
        wrongReasoning:
          'Splitting 304,500 into 300 + 4 + 500 without trailing zeros.',
        correction: 'Keep the exact number of zeros matching each column.',
        generator: genL01C,
      },
    ],
    vocabulary: [
      {
        term: 'Place value',
        definition:
          'The value a digit represents based on its column position.',
      },
      {
        term: 'Partition',
        definition: 'Breaking a number into the sum of its place-value parts.',
      },
      {
        term: 'Placeholder',
        definition:
          'A zero holding an empty column so other digits keep their value.',
      },
    ],
    manipulatives: [
      {
        kind: 'place-value',
        id: 'l01-pv',
        label: 'Million Place Value Chart',
        instructions: 'Read hundred-thousands through ones.',
        mode: 'explore',
        showAnswer: false,
        value: { n: 458216, d: 1 },
        columns: [5, 4, 3, 2, 1, 0],
        highlightedExponent: 4,
      },
    ],
    hookText:
      'At a football match, the crowd counter says 40,215. What job is the zero doing?',
    priorKnowledge:
      'Think of 215 as 200, 10 and 5. The same place-value pattern continues to the left.',
    learnerAims: [
      'I can say and write a whole number up to one million.',
      'I can write a number as a sum of its place values.',
    ],
    modelSteps: [
      'Line up the digits, starting with the ones on the right.',
      'Read the thousands group, then the last three digits.',
      'Write what each non-zero digit is worth, then add the parts to check.',
    ],
    recapPoints: [
      'Each column to the left is worth ten times as much.',
      'A zero keeps an empty place.',
      'Add the parts to check your number.',
    ],
    modelSummary:
      'Each move one column to the left multiplies place value by 10.',
    extensionNote:
      'Try expressing non-standard partitions such as 458,216 = 450,000 + 8,216.',
  }),
  buildStandardLesson({
    id: 'L02',
    objectives: [
      {
        id: 'L02-A',
        text: 'Compare pairs of whole numbers up to 1,000,000 using <, =, and >.',
        prerequisiteIds: ['L01-B'],
        wrongReasoning:
          'Comparing the rightmost digit or largest single digit regardless of place value.',
        correction:
          'Compare digit count first, then check columns from left to right.',
        generator: genL02A,
      },
      {
        id: 'L02-B',
        text: 'Order sets of whole numbers up to 1,000,000 in ascending or descending order.',
        prerequisiteIds: ['L02-A'],
        wrongReasoning: 'Mixing ascending and descending directions mid-list.',
        correction:
          'Underline "ascending" (smallest first) or "descending" (largest first) before sorting.',
        generator: genL02B,
      },
      {
        id: 'L02-C',
        text: 'Find missing digits satisfying whole-number inequality statements.',
        prerequisiteIds: ['L02-A'],
        wrongReasoning:
          'Forgetting whether strictly greater (>) includes equality.',
        correction:
          'Strict > excludes equality; choose the first digit above the bound.',
        generator: genL02C,
      },
    ],
    vocabulary: [
      {
        term: 'Ascending',
        definition: 'Arranged from smallest value to largest value.',
      },
      {
        term: 'Descending',
        definition: 'Arranged from largest value to smallest value.',
      },
      {
        term: 'Inequality',
        definition: 'A statement comparing values with < or >.',
      },
    ],
    manipulatives: [
      {
        kind: 'number-line',
        id: 'l02-nl',
        label: 'Six-digit Comparison Line',
        instructions: 'Further right always represents a greater value.',
        mode: 'explore',
        showAnswer: false,
        min: { n: 100000, d: 1 },
        max: { n: 500000, d: 1 },
        step: { n: 50000, d: 1 },
        points: [
          { id: 'a', value: { n: 245000, d: 1 }, label: '245,000' },
          { id: 'b', value: { n: 318000, d: 1 }, label: '318,000' },
        ],
      },
    ],
    hookText:
      'Two school fairs count their visitors. Which had more: 8,205 or 8,250?',
    priorKnowledge:
      'Digits in the same place are worth the same number of ones, tens or hundreds per digit.',
    learnerAims: [
      'I can compare two whole numbers using <, > or =.',
      'I can put whole numbers in increasing or decreasing order.',
    ],
    modelSteps: [
      'First compare the number of digits, ignoring any leading zeros.',
      'If the digit counts match, compare the columns from left to right.',
      'Stop at the first difference. For an ordered list, repeat this check with each number.',
    ],
    recapPoints: [
      'More digits means a larger whole number when there are no leading zeros.',
      'With the same number of digits, the first difference decides.',
      'Put the open side of the inequality sign towards the larger number.',
    ],
    modelSummary:
      'When two numbers have the same digits on the left, the first differing column decides.',
    extensionNote:
      'Create two 6-digit numbers with a difference as close to 1,000 as possible.',
  }),
  buildStandardLesson({
    id: 'L03',
    objectives: [
      {
        id: 'L03-A',
        text: 'Round whole numbers up to 1,000,000 to the nearest 10, 100, 1,000, 10,000, or 100,000.',
        prerequisiteIds: ['L01-B'],
        wrongReasoning:
          'Looking at the target digit itself instead of the deciding digit one place right.',
        correction:
          'Underline the target place and check the digit immediately to its right.',
        generator: genL03A,
      },
      {
        id: 'L03-B',
        text: 'Determine the smallest and largest whole numbers that round to a given value.',
        prerequisiteIds: ['L03-A'],
        wrongReasoning:
          'Thinking the largest whole number rounding to 4,000 (nearest 1,000) is 4,500.',
        correction:
          '4,500 rounds up to 5,000, so the largest whole number is 4,499.',
        generator: genL03B,
      },
      {
        id: 'L03-C',
        text: 'Select appropriate rounding steps in practical estimation contexts.',
        prerequisiteIds: ['L03-A'],
        wrongReasoning:
          'Rounding different quantities to incompatible scales when comparing.',
        correction:
          'Use the same rounding step across quantities in a comparison.',
        generator: genL03C,
      },
    ],
    vocabulary: [
      {
        term: 'Round',
        definition:
          'Replace an exact value with a nearby multiple for easier estimation.',
      },
      {
        term: 'Lower bound',
        definition: 'The smallest integer that rounds to the given value.',
      },
      {
        term: 'Upper bound',
        definition: 'The largest integer that rounds to the given value.',
      },
    ],
    manipulatives: [
      {
        kind: 'number-line',
        id: 'l03-nl',
        label: 'Midpoint Rounding Scale',
        instructions: 'At or above the midpoint rounds up.',
        mode: 'explore',
        showAnswer: false,
        min: { n: 24000, d: 1 },
        max: { n: 25000, d: 1 },
        step: { n: 500, d: 1 },
        points: [{ id: 'x', value: { n: 24620, d: 1 }, label: '24,620' }],
      },
    ],
    hookText:
      'A charity has raised 347 pounds. Would you describe it as about 300 or about 400 pounds?',
    priorKnowledge:
      'On a number line, a number sits between two neighbouring multiples.',
    learnerAims: [
      'I can round a whole number to a stated place.',
      'I can find whole numbers that round to a given value.',
    ],
    modelSteps: [
      'Find the two multiples of the rounding unit on either side.',
      'Pick the nearer multiple; at the halfway point round to the greater one.',
      'For a group that rounds to the same value, test its two boundary numbers.',
    ],
    recapPoints: [
      'Name the place you are rounding to.',
      'At the halfway point, round up for these whole numbers.',
      'Check both ends of a rounding range.',
    ],
    modelSummary:
      'Every rounding step creates an interval from half a step below to just under half a step above.',
    extensionNote:
      'Notice how rounding to 10,000 changes fewer digits than rounding to 100,000.',
  }),
];
