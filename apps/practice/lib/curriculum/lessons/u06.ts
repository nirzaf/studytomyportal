import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL13A,
  genL13B,
  genL13C,
  genL14A,
  genL14B,
  genL14C,
  genL15A,
  genL15B,
  genL15C,
  genL16A,
  genL16B,
  genL16C,
} from '../../practice/generators/u06';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L13',
    objectives: [
      {
        id: 'L13-A',
        text: 'Multiply and divide whole numbers by 10, 100, and 1,000.',
        prerequisiteIds: ['L01-B'],
        wrongReasoning:
          'Simply appending zeros when multiplying decimals or shifting the wrong direction.',
        correction:
          'Shift every digit left when multiplying and right when dividing.',
        generator: genL13A,
      },
      {
        id: 'L13-B',
        text: 'Multiply and divide decimals by 10, 100, and 1,000 using place-value shifts.',
        prerequisiteIds: ['L13-A'],
        wrongReasoning: 'Writing 3.4 × 10 = 3.40 by appending a zero.',
        correction:
          'Move digits across columns: 3 ones and 4 tenths become 3 tens and 4 ones (34).',
        generator: genL13B,
      },
      {
        id: 'L13-C',
        text: 'Deduce missing powers of ten in scaling equations.',
        prerequisiteIds: ['L13-A'],
        wrongReasoning: 'Confusing ×100 with ×10 when digits move two columns.',
        correction:
          'Count the column shift: 1 shift = 10, 2 shifts = 100, 3 shifts = 1,000.',
        generator: genL13C,
      },
    ],
    vocabulary: [
      {
        term: 'Power of ten',
        definition:
          'Numbers such as 10, 100, and 1,000 formed by multiplying tens.',
      },
      {
        term: 'Column shift',
        definition: 'Moving digits left or right across place-value columns.',
      },
      {
        term: 'Inverse scaling',
        definition: 'Undoing multiplication by 10/100/1000 with division.',
      },
    ],
    manipulatives: [
      {
        kind: 'place-value',
        id: 'l13-pv',
        label: 'Place Value Shift Board',
        instructions: 'Watch digits slide left on ×10 and right on ÷10.',
        mode: 'explore',
        showAnswer: false,
        value: { n: 345, d: 10 },
        columns: [3, 2, 1, 0, -1, -2],
        highlightedExponent: 0,
      },
    ],
    hookText:
      'A sports club orders 10 packets of 36 cones. How many cones arrive?',
    priorKnowledge:
      'In place value, the next column to the left is worth ten times as much.',
    learnerAims: [
      'I can multiply a whole number or decimal by 10, 100 or 1,000.',
      'I can divide by a power of ten and explain the place-value changes.',
    ],
    modelSteps: [
      'Say how many factors of ten you are using.',
      'When you multiply, move each digit that many places left; to divide, move right.',
      'Use zeros to show empty places where needed, and check with the opposite operation.',
    ],
    recapPoints: [
      'Each step left makes a digit worth ten times as much.',
      'Each step right makes it worth one tenth as much.',
      'Zeros can hold empty places; they are not the rule.',
    ],
    modelSummary:
      'Digits glide left (×) or right (÷) while the decimal point stays fixed.',
    extensionNote:
      'Notice that dividing by 1,000 and multiplying by 10 is equivalent to dividing by 100.',
  }),
  buildStandardLesson({
    id: 'L14',
    objectives: [
      {
        id: 'L14-A',
        text: 'Multiply up to 4-digit by 1-digit and 3-digit by 2-digit numbers formally.',
        prerequisiteIds: ['L13-A'],
        wrongReasoning:
          'Forgetting the placeholder 0 on the tens row in long multiplication.',
        correction:
          'Multiplying by the tens digit produces tens, so start the second row with 0.',
        generator: genL14A,
      },
      {
        id: 'L14-B',
        text: 'Solve multi-digit multiplication word problems accurately.',
        prerequisiteIds: ['L14-A'],
        wrongReasoning:
          'Forgetting to add carried tens after multiplying the next digit.',
        correction: 'Multiply first, then add the carried value immediately.',
        generator: genL14B,
      },
      {
        id: 'L14-C',
        text: 'Find missing factors in multiplication equations using division.',
        prerequisiteIds: ['L14-A'],
        wrongReasoning: 'Multiplying both numbers when solving □ × b = p.',
        correction: 'Divide the product by the known factor.',
        generator: genL14C,
      },
    ],
    vocabulary: [
      {
        term: 'Partial product',
        definition:
          'Result of multiplying by a single digit (ones or tens) before adding.',
      },
      {
        term: 'Long multiplication',
        definition:
          'Written multiplication by a two-digit number using two partial-product rows.',
      },
      {
        term: 'Product',
        definition: 'The result of multiplying factors together.',
      },
    ],
    manipulatives: [
      {
        kind: 'arrays',
        id: 'l14-arr',
        label: 'Area Model Multiplication',
        instructions:
          'Split factors into tens and ones to inspect partial products.',
        mode: 'explore',
        showAnswer: false,
        rows: 10,
        columns: 12,
        rowPartitions: [6, 4],
        columnPartitions: [10, 2],
        remainder: 0,
      },
    ],
    hookText:
      'Each coach has 48 seats. How can you find the total seats on 23 coaches?',
    priorKnowledge: 'Use multiplication facts and partition 23 into 20 and 3.',
    learnerAims: [
      'I can multiply a multi-digit number by a one-digit number.',
      'I can use partial products to multiply by a two-digit number.',
    ],
    modelSteps: [
      'Line up digits by place value.',
      'Multiply by the ones first. Then multiply by the tens, keeping the place values.',
      'Add the partial products and compare with an estimate.',
    ],
    recapPoints: [
      'Multiply one place at a time.',
      'The tens digit represents groups of ten.',
      'Add the partial products and estimate to check.',
    ],
    modelSummary:
      'Align partial products carefully and never omit the tens-row zero.',
    extensionNote:
      'Always sanity-check products with a rounded estimate before finalising.',
  }),
  buildStandardLesson({
    id: 'L15',
    objectives: [
      {
        id: 'L15-A',
        text: 'Divide up to 4-digit numbers by a 1-digit number using short division.',
        prerequisiteIds: ['L14-A'],
        wrongReasoning:
          'Leaving out internal zeros in quotients like 4,024 ÷ 4 = 16 instead of 1,006.',
        correction:
          'Record a 0 in every digit column where the divisor fits 0 times.',
        generator: genL15A,
      },
      {
        id: 'L15-B',
        text: 'Interpret quotients and remainders in formal short division.',
        prerequisiteIds: ['L15-A'],
        wrongReasoning:
          'Allowing a remainder larger than or equal to the divisor.',
        correction:
          'The remainder must always satisfy 0 <= remainder < divisor.',
        generator: genL15B,
      },
      {
        id: 'L15-C',
        text: 'Use inverse reasoning to solve missing divisor or dividend equations.',
        prerequisiteIds: ['L15-A'],
        wrongReasoning:
          'Multiplying dividend and quotient when finding a missing divisor.',
        correction: 'In dividend ÷ □ = quotient, divide dividend by quotient.',
        generator: genL15C,
      },
    ],
    vocabulary: [
      { term: 'Dividend', definition: 'The whole quantity being divided.' },
      { term: 'Divisor', definition: 'The number dividing into the dividend.' },
      {
        term: 'Remainder',
        definition: 'The whole amount left over after equal grouping.',
      },
    ],
    manipulatives: [
      {
        kind: 'arrays',
        id: 'l15-arr',
        label: 'Division Groups & Remainder',
        instructions:
          'Split items into equal groups and observe any remainder.',
        mode: 'explore',
        showAnswer: false,
        rows: 4,
        columns: 6,
        rowPartitions: [4],
        columnPartitions: [6],
        remainder: 2,
      },
    ],
    hookText:
      'Four teams share 95 cones equally. How many does each team get, and how many are left?',
    priorKnowledge:
      'Multiplication can tell you how many equal groups fit. For example, four times five is twenty.',
    learnerAims: [
      'I can use short division to find a whole-number quotient.',
      'I can find and check a remainder.',
    ],
    modelSteps: [
      'Start at the largest place. Divide by the divisor.',
      'Exchange any left-over value into the next column and combine it with the next digit.',
      'At the ones place, record the remainder. Check quotient times divisor plus remainder.',
    ],
    recapPoints: [
      'Divide from left to right.',
      'Exchange left-over value into the next place.',
      'The final remainder must be less than the divisor.',
    ],
    modelSummary:
      'Work left to right, writing 0 whenever a digit cannot make a full group.',
    extensionNote:
      'Verify every short division answer using quotient × divisor + remainder = dividend.',
  }),
  buildStandardLesson({
    id: 'L16',
    objectives: [
      {
        id: 'L16-A',
        text: 'Decide when a context remainder requires rounding up or rounding down.',
        prerequisiteIds: ['L15-B'],
        wrongReasoning:
          'Leaving leftover people behind or counting incomplete packed boxes as full.',
        correction:
          'Ask whether leftovers force an extra container (round up) or must be discarded (round down).',
        generator: genL16A,
      },
      {
        id: 'L16-B',
        text: 'Evaluate expressions respecting multiplication/division before addition/subtraction.',
        prerequisiteIds: ['L14-A', 'L15-A'],
        wrongReasoning:
          'Working strictly left-to-right on 8 + 3 × 4 to get 44 instead of 20.',
        correction:
          'Compute multiplication and division before addition and subtraction.',
        generator: genL16B,
      },
      {
        id: 'L16-C',
        text: 'Express remainders as exact fractions or decimals when dividing continuous quantities.',
        prerequisiteIds: ['L15-B'],
        wrongReasoning:
          'Rounding ribbon or liquid lengths instead of dividing the remainder.',
        correction: 'Divide the remainder by the divisor: r/d.',
        generator: genL16C,
      },
    ],
    vocabulary: [
      {
        term: 'Order of operations',
        definition:
          'Rules specifying multiplication/division before addition/subtraction.',
      },
      {
        term: 'Round up / down',
        definition:
          'Choosing the ceiling or floor quotient depending on context.',
      },
      {
        term: 'Exact quotient',
        definition:
          'A fraction or decimal quotient sharing even remainders completely.',
      },
    ],
    manipulatives: [
      {
        kind: 'arrays',
        id: 'l16-arr',
        label: 'Contextual Remainder Model',
        instructions: 'Inspect how leftover units affect the practical answer.',
        mode: 'explore',
        showAnswer: false,
        rows: 5,
        columns: 6,
        rowPartitions: [5],
        columnPartitions: [6],
        remainder: 3,
      },
    ],
    hookText:
      'Twenty-nine pupils need taxis that each hold four. What should you do with the pupil left over?',
    priorKnowledge:
      'Division tells you how many full groups you have and what is left.',
    learnerAims: [
      'I can decide what to do with a remainder in a word problem.',
      'I can use the correct order of operations in a calculation.',
    ],
    modelSteps: [
      'Work out the whole groups and the remainder.',
      'Use the question to decide: keep it, ignore it or round the number of groups up.',
      'For a mixed calculation, do brackets first, then multiplication or division, then addition or subtraction.',
    ],
    recapPoints: [
      'Read what the answer counts.',
      'Round up only when the left-over amount needs another group.',
      'For equal-priority operations, work left to right.',
    ],
    modelSummary:
      'Context dictates whether a remainder adds one, drops off, or becomes a fraction.',
    extensionNote:
      'Watch out for order-of-operations traps where × appears after +!',
  }),
];
