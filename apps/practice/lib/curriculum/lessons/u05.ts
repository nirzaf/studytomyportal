import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL11A,
  genL11B,
  genL11C,
  genL12A,
  genL12B,
  genL12C,
} from '../../practice/generators/u05';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L11',
    objectives: [
      {
        id: 'L11-A',
        text: 'Identify all factors and factor pairs of whole numbers up to 100.',
        prerequisiteIds: ['L07-A'],
        wrongReasoning:
          'Confusing factors (divisors inside the number) with multiples (larger skip-counts).',
        correction:
          'Factors divide a number evenly without remainder and never exceed the number.',
        generator: genL11A,
      },
      {
        id: 'L11-B',
        text: 'Generate and recognise multiples of whole numbers.',
        prerequisiteIds: ['L11-A'],
        wrongReasoning: 'Skipping 1 × n when listing consecutive multiples.',
        correction: 'Start from startIndex × n and add n repeatedly.',
        generator: genL11B,
      },
      {
        id: 'L11-C',
        text: 'Find common factors and common multiples of pairs of numbers.',
        prerequisiteIds: ['L11-A', 'L11-B'],
        wrongReasoning:
          'Missing common factor 1 or stopping before the ceiling for common multiples.',
        correction:
          '1 is always a common factor; list multiples systematically up to the ceiling.',
        generator: genL11C,
      },
    ],
    vocabulary: [
      {
        term: 'Factor',
        definition:
          'A whole number that divides another whole number with zero remainder.',
      },
      {
        term: 'Multiple',
        definition:
          'The product of a given whole number and any positive integer.',
      },
      {
        term: 'Common factor',
        definition: 'A factor shared by two or more whole numbers.',
      },
    ],
    manipulatives: [
      {
        kind: 'factor-grid',
        id: 'l11-fg',
        label: 'Factor & Multiple Grid',
        instructions: 'Test factor pairs in order from 1 upwards.',
        mode: 'explore',
        showAnswer: false,
        max: 36,
        selected: [1, 2, 3, 4, 6, 9, 12, 18, 36],
        modeOfGrid: 'factors',
      },
    ],
    hookText:
      'You have 24 counters. Could you make equal rows of six? Could you make equal rows of five?',
    priorKnowledge:
      'Multiplication groups equal amounts. Division checks whether a grouping leaves a remainder.',
    learnerAims: [
      'I can list factors and multiples of a whole number.',
      'I can find a factor or multiple shared by two numbers.',
    ],
    modelSteps: [
      'For factors, find whole-number pairs that multiply to the target.',
      'For multiples, count in steps of the number.',
      'For a common factor or multiple, check it belongs to both lists.',
    ],
    recapPoints: [
      'Factors divide exactly.',
      'Multiples are made by multiplying.',
      'Common means shared by both numbers.',
    ],
    modelSummary:
      'Every factor pair multiplies back to the original number; multiples climb indefinitely.',
    extensionNote:
      'Which numbers under 50 have an odd number of total factors? Square numbers!',
  }),
  buildStandardLesson({
    id: 'L12',
    objectives: [
      {
        id: 'L12-A',
        text: 'Establish whether numbers up to 100 are prime or composite.',
        prerequisiteIds: ['L11-A'],
        wrongReasoning:
          'Assuming odd numbers like 51, 57, or 91 are automatically prime.',
        correction:
          'Check prime divisors up to √n (2, 3, 5, 7) and remember 1 is not prime.',
        generator: genL12A,
      },
      {
        id: 'L12-B',
        text: 'Recognise and compute square numbers (n²) using arrays and notation.',
        prerequisiteIds: ['L11-A'],
        wrongReasoning: 'Computing 6² as 6 × 2 = 12 instead of 6 × 6 = 36.',
        correction:
          'n² multiplies n by itself (n × n), forming a geometric square.',
        generator: genL12B,
      },
      {
        id: 'L12-C',
        text: 'Recognise and compute cube numbers (n³) up to 10³.',
        prerequisiteIds: ['L12-B'],
        wrongReasoning: 'Computing n³ as n × 3 instead of n × n × n.',
        correction: 'First square n, then multiply by n one more time.',
        generator: genL12C,
      },
    ],
    vocabulary: [
      {
        term: 'Prime number',
        definition:
          'An integer greater than 1 with exactly two factors: 1 and itself.',
      },
      {
        term: 'Composite number',
        definition: 'An integer greater than 1 with more than two factors.',
      },
      {
        term: 'Square & cube numbers',
        definition:
          'Products of a number with itself twice (n²) or three times (n³).',
      },
    ],
    manipulatives: [
      {
        kind: 'arrays',
        id: 'l12-arr',
        label: 'Square Array',
        instructions: 'Equal rows and columns build a square number.',
        mode: 'explore',
        showAnswer: false,
        rows: 5,
        columns: 5,
        rowPartitions: [5],
        columnPartitions: [5],
        remainder: 0,
      },
    ],
    hookText:
      'Can twelve tiles make a filled square? Can sixteen? Use rows to see what changes.',
    priorKnowledge:
      'Recall factor pairs. An equal pair can make a square array.',
    learnerAims: [
      'I can tell whether a number is prime.',
      'I can recognise and calculate square and cube numbers.',
    ],
    modelSteps: [
      'For a prime, check that the number is greater than one and has only the factors one and itself.',
      'For a square, multiply a whole number by itself.',
      'For a cube, multiply three copies of the same whole number.',
    ],
    recapPoints: [
      'One is not prime.',
      'A square uses two equal factors.',
      'A cube uses three equal factors.',
    ],
    modelSummary: '2 is the only even prime; 1 is neither prime nor composite.',
    extensionNote:
      'Remember 51 = 3 × 17, 57 = 3 × 19, 87 = 3 × 29, and 91 = 7 × 13.',
  }),
];
