import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL04A,
  genL04B,
  genL04C,
  genL05A,
  genL05B,
  genL05C,
  genL06A,
  genL06B,
  genL06C,
} from '../../practice/generators/u02';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L04',
    objectives: [
      {
        id: 'L04-A',
        text: 'Interpret and compare positive and negative integers in temperature and elevation contexts.',
        prerequisiteIds: ['L02-A'],
        wrongReasoning: 'Assuming -15 is greater than -4 because 15 > 4.',
        correction:
          'Negative numbers grow smaller the further left they lie below zero.',
        generator: genL04A,
      },
      {
        id: 'L04-B',
        text: 'Count forwards and backwards through zero on a number line.',
        prerequisiteIds: ['L04-A'],
        wrongReasoning:
          'Counting -1, 0, -1 instead of crossing cleanly through 0.',
        correction:
          'Count steps to 0 first, then use remaining steps on the opposite side.',
        generator: genL04B,
      },
      {
        id: 'L04-C',
        text: 'Find differences between positive and negative integers across zero.',
        prerequisiteIds: ['L04-B'],
        wrongReasoning:
          'Subtracting magnitudes (8 - 3 = 5) instead of adding both distances from 0 (8 + 3 = 11).',
        correction: 'Sum the distance below zero and the distance above zero.',
        generator: genL04C,
      },
    ],
    vocabulary: [
      {
        term: 'Negative number',
        definition: 'A number less than zero, written with a minus sign.',
      },
      {
        term: 'Difference',
        definition: 'The distance between two numbers on a number line.',
      },
      { term: 'Sea level', definition: 'Zero metres elevation reference.' },
    ],
    manipulatives: [
      {
        kind: 'number-line',
        id: 'l04-nl',
        label: 'Signed Number Line',
        instructions:
          'Cross 0 cleanly when moving between positive and negative integers.',
        mode: 'explore',
        showAnswer: false,
        min: { n: -15, d: 1 },
        max: { n: 15, d: 1 },
        step: { n: 5, d: 1 },
        points: [
          { id: 'lo', value: { n: -6, d: 1 }, label: '-6°C' },
          { id: 'hi', value: { n: 8, d: 1 }, label: '+8°C' },
        ],
      },
    ],
    hookText:
      'A thermometer says minus two degrees before school and three degrees at lunchtime. How many degrees did it rise?',
    priorKnowledge:
      'On a number line, moving right makes the number greater and moving left makes it smaller.',
    learnerAims: [
      'I can order positive and negative integers on a number line.',
      'I can count the distance between integers on either side of zero.',
    ],
    modelSteps: [
      'Mark zero and use equal gaps on both sides.',
      'Plot negative numbers to the left and positive numbers to the right.',
      'Count the jumps between the two marks, not the marks themselves.',
    ],
    recapPoints: [
      'Zero separates positive and negative numbers.',
      'Farther right means greater.',
      'Distance counts jumps, including jumps through zero.',
    ],
    modelSummary:
      'Zero acts as a mirror gateway separating positive counts from negative counts.',
    extensionNote:
      'Try finding three different temperature pairs that share a 15°C gap across zero.',
  }),
  buildStandardLesson({
    id: 'L05',
    objectives: [
      {
        id: 'L05-A',
        text: 'Read and write Roman numerals from 1 up to 1,000 (M).',
        wrongReasoning:
          'Writing 4 as IIII or 90 as LXXXX instead of subtractive pairs.',
        correction:
          'Use IV (4), IX (9), XL (40), XC (90), CD (400), and CM (900).',
        generator: genL05A,
      },
      {
        id: 'L05-B',
        text: 'Convert Roman numerals into standard Hindu-Arabic whole numbers.',
        prerequisiteIds: ['L05-A'],
        wrongReasoning:
          'Adding every letter blindly when a smaller numeral comes before a larger one.',
        correction:
          'Subtract whenever a smaller symbol sits immediately left of a larger symbol.',
        generator: genL05B,
      },
      {
        id: 'L05-C',
        text: 'Verify whether a Roman numeral string follows standard subtractive syntax.',
        prerequisiteIds: ['L05-B'],
        wrongReasoning: 'Allowing invalid pairs such as IC (99) or VX (5).',
        correction:
          'Only I before V/X, X before L/C, and C before D/M are allowed.',
        generator: genL05C,
      },
    ],
    vocabulary: [
      {
        term: 'Subtractive notation',
        definition:
          'Placing a smaller numeral before a larger one to subtract (e.g. IX = 9).',
      },
      {
        term: 'Additive notation',
        definition:
          'Adding numerals in non-increasing order from left to right.',
      },
      { term: 'Canonical', definition: 'The single standard valid form.' },
    ],
    manipulatives: [
      {
        kind: 'roman',
        id: 'l05-rom',
        label: 'Roman Numeral Tokens',
        instructions:
          'Split numerals into valid additive and subtractive groups.',
        mode: 'explore',
        showAnswer: false,
        text: 'CMXLIV',
        selectedTokenIndex: 0,
      },
    ],
    hookText:
      'You spot IV on a clock face. It is not a letter code: it shows a number.',
    priorKnowledge:
      'You can build a number by adding symbol values, just as you add place-value parts.',
    learnerAims: [
      'I can read and write common Roman numerals.',
      'I can explain when to subtract a smaller symbol.',
    ],
    modelSteps: [
      'Learn the values of the individual symbols first.',
      'Usually add the symbols. For a standard smaller-before-larger pair, subtract the smaller.',
      'Check that the pair is allowed; use IV and IX, not any pair you like.',
    ],
    recapPoints: [
      'Learn the symbol values.',
      'Most symbols add when read in order.',
      'Subtract only in standard pairs such as IV or IX.',
    ],
    modelSummary:
      'Encode hundreds, tens, and ones separately using standard I, V, X, L, C, D, M tiles.',
    extensionNote: 'Notice why 99 is written XCIX (90 + 9) rather than IC.',
  }),
  buildStandardLesson({
    id: 'L06',
    objectives: [
      {
        id: 'L06-A',
        text: 'Identify the constant term-to-term rule of an arithmetic sequence.',
        prerequisiteIds: ['L04-B'],
        wrongReasoning: 'Forgetting the minus sign on decreasing sequences.',
        correction:
          'Check whether numbers increase (+) or decrease (-) from left to right.',
        generator: genL06A,
      },
      {
        id: 'L06-B',
        text: 'Find missing terms inside increasing or decreasing linear sequences.',
        prerequisiteIds: ['L06-A'],
        wrongReasoning: 'Changing the step size when crossing zero.',
        correction: 'Keep the exact same step every jump, even through zero.',
        generator: genL06B,
      },
      {
        id: 'L06-C',
        text: 'Generate linear number sequences from a starting term and constant step.',
        prerequisiteIds: ['L06-B'],
        wrongReasoning: 'Stopping one term short or applying the step twice.',
        correction:
          'Write the starting number first, then apply the step once per next position.',
        generator: genL06C,
      },
    ],
    vocabulary: [
      {
        term: 'Linear sequence',
        definition:
          'An ordered list changing by a constant step between consecutive terms.',
      },
      { term: 'Term', definition: 'Each individual number in a sequence.' },
      {
        term: 'Term-to-term rule',
        definition:
          'The fixed amount added or subtracted to reach the next term.',
      },
    ],
    manipulatives: [
      {
        kind: 'sequence',
        id: 'l06-seq',
        label: 'Sequence Step Jumps',
        instructions: 'Track constant jumps between terms.',
        mode: 'explore',
        showAnswer: false,
        terms: [14, 9, 4, null, -6],
        showJumps: true,
      },
    ],
    hookText:
      'A row of seats is numbered 3, 7, 11, 15. What number would come next?',
    priorKnowledge:
      'Subtraction tells you how far apart two neighbouring numbers are.',
    learnerAims: [
      'I can find the rule in a sequence with equal steps.',
      'I can use that rule to find a missing term.',
    ],
    modelSteps: [
      'Subtract the first term from the second to find the step.',
      'Check that the same step works for another pair.',
      'Add the step to move forward. To move backwards, undo it.',
    ],
    recapPoints: [
      'Compare neighbouring terms.',
      'Check that the step stays the same.',
      'Undo the step to find a term before one you know.',
    ],
    modelSummary:
      'The step between any two adjacent terms stays identical throughout the sequence.',
    extensionNote:
      'Can a sequence starting at +17 with step -5 ever land exactly on 0?',
  }),
];
