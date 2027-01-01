import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL09A,
  genL09B,
  genL09C,
  genL10A,
  genL10B,
  genL10C,
} from '../../practice/generators/u04';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L09',
    objectives: [
      {
        id: 'L09-A',
        text: 'Subtract whole numbers with more than 4 digits using formal column subtraction and exchange.',
        prerequisiteIds: ['L08-A'],
        wrongReasoning:
          'Subtracting the smaller digit from the larger digit upside-down (3 − 8 written as 5).',
        correction:
          'Always subtract top minus bottom; if top < bottom, exchange 1 from the next column left.',
        generator: genL09A,
      },
      {
        id: 'L09-B',
        text: 'Solve missing-number subtraction problems using inverse operations.',
        prerequisiteIds: ['L09-A'],
        wrongReasoning: 'Confusing □ − b = c (add) with a − □ = c (subtract).',
        correction:
          'Draw a bar model showing which value is the whole before adding or subtracting.',
        generator: genL09B,
      },
      {
        id: 'L09-C',
        text: 'Use inverse addition to verify formal subtraction answers.',
        prerequisiteIds: ['L08-A', 'L09-A'],
        wrongReasoning:
          'Checking a − b = c by computing a + b instead of b + c.',
        correction:
          'Add the subtrahend and your difference to make sure they reconstruct the minuend.',
        generator: genL09C,
      },
    ],
    vocabulary: [
      {
        term: 'Minuend',
        definition:
          'The starting whole number from which another number is subtracted.',
      },
      { term: 'Subtrahend', definition: 'The amount being taken away.' },
      {
        term: 'Exchange',
        definition:
          'Breaking 1 unit from a higher column into 10 units of the column to its right.',
      },
    ],
    manipulatives: [
      {
        kind: 'column',
        id: 'l09-col',
        label: 'Column Subtraction Grid',
        instructions: 'Exchange cleanly across columns when subtracting.',
        mode: 'explore',
        showAnswer: false,
        op: 'subtract',
        operands: [
          { n: 64215, d: 1 },
          { n: 27849, d: 1 },
        ],
        visibleStep: 2,
      },
    ],
    hookText:
      'You saved 402 riyals and spent 187. How much is left? The zero makes this a good exchange problem.',
    priorKnowledge:
      'One hundred can be exchanged for ten tens, and one ten for ten ones.',
    learnerAims: [
      'I can subtract whole numbers using columns.',
      'I can explain how to exchange across an empty column.',
    ],
    modelSteps: [
      'Line up the numbers and start with the ones.',
      'When you do not have enough, exchange from the next place that can give some value; show each exchange.',
      'Subtract each column, then add the difference back to check.',
    ],
    recapPoints: [
      'Subtract matching place values.',
      'An exchange changes the parts, not the total value.',
      'Add the difference back to check.',
    ],
    modelSummary:
      'When a column has too few on top, exchange 1 ten from the left column first.',
    extensionNote:
      'Try subtracting across double zeros (e.g. 50,004 − 18,367) carefully.',
  }),
  buildStandardLesson({
    id: 'L10',
    objectives: [
      {
        id: 'L10-A',
        text: 'Solve two-step addition and subtraction word problems in QAR and measure contexts.',
        prerequisiteIds: ['L08-A', 'L09-A'],
        wrongReasoning:
          'Stopping after step 1 and forgetting the second operation.',
        correction:
          'Re-read the question prompt after step 1 to verify whether another step remains.',
        generator: genL10A,
      },
      {
        id: 'L10-B',
        text: 'Compare totals from two multi-step situations and calculate their difference.',
        prerequisiteIds: ['L07-C', 'L10-A'],
        wrongReasoning:
          'Subtracting partial amounts before summing each complete route or group.',
        correction:
          'Compute each group total first, then find the difference between totals.',
        generator: genL10B,
      },
      {
        id: 'L10-C',
        text: 'Work backwards through multi-step additions and subtractions to recover starting unknowns.',
        prerequisiteIds: ['L08-B', 'L09-B'],
        wrongReasoning:
          'Replaying forward operations in reverse instead of inverting each operation.',
        correction:
          'Invert each step from end to start: subtract additions and add subtractions.',
        generator: genL10C,
      },
    ],
    vocabulary: [
      {
        term: 'Multi-step',
        definition: 'A problem requiring two or more calculations in sequence.',
      },
      {
        term: 'Inverse',
        definition: 'The opposite operation that undoes another operation.',
      },
      {
        term: 'Net change',
        definition: 'The combined effect of increases and decreases.',
      },
    ],
    manipulatives: [
      {
        kind: 'money',
        id: 'l10-mon',
        label: 'QAR Budget Tracker',
        instructions: 'Track money spent and rebates received in QAR.',
        mode: 'explore',
        showAnswer: false,
        currency: 'QAR',
        pricesMinor: [24000],
        quantities: [1],
        tenderMinor: 85000,
      },
    ],
    hookText:
      'Your class collected stickers on Monday and Tuesday, then gave some away. How many are left?',
    priorKnowledge:
      'Adding combines amounts. Subtracting finds what remains or how far apart two amounts are.',
    learnerAims: [
      'I can choose the operations for a two-step problem.',
      'I can write and check an answer with the right unit.',
    ],
    modelSteps: [
      'Underline the question and name the quantity it asks for.',
      'Find any missing intermediate total before you do the final operation.',
      'Read the question again and check that the final number answers it, with the right unit.',
    ],
    recapPoints: [
      'Work out what the question asks.',
      'Find the missing middle amount first.',
      'Check the final answer and its unit.',
    ],
    modelSummary:
      'Break multi-step stories into clear intermediate values and check every step backwards.',
    extensionNote:
      'Sketch a bar model before writing numbers so addition vs subtraction stays unmistakable.',
  }),
];
