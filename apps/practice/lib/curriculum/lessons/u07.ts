import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL17A,
  genL17B,
  genL17C,
  genL18A,
  genL18B,
  genL18C,
  genL19A,
  genL19B,
  genL19C,
  genL20A,
  genL20B,
  genL20C,
  genL21A,
  genL21B,
  genL21C,
  genL22A,
  genL22B,
  genL22C,
} from '../../practice/generators/u07';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L17',
    objectives: [
      {
        id: 'L17-A',
        text: 'Identify and construct equivalent fractions by scaling numerator and denominator equally.',
        wrongReasoning:
          'Adding the same number to top and bottom instead of multiplying.',
        correction:
          'Equivalent fractions scale by multiplication or division, never by addition.',
        generator: genL17A,
      },
      {
        id: 'L17-B',
        text: 'Simplify fractions to lowest terms using common factors.',
        prerequisiteIds: ['L17-A', 'L11-C'],
        wrongReasoning:
          'Stopping before dividing out the highest common factor.',
        correction:
          'Check if numerator and denominator still share any factor greater than 1.',
        generator: genL17B,
      },
      {
        id: 'L17-C',
        text: 'Recognise families of equivalent fractions around a simplest fraction.',
        prerequisiteIds: ['L17-B'],
        wrongReasoning:
          'Thinking larger denominators automatically represent larger amounts.',
        correction:
          'Compare values on fraction bars or reduce both fractions first.',
        generator: genL17C,
      },
    ],
    vocabulary: [
      {
        term: 'Equivalent fractions',
        definition: 'Different fractions representing the exact same value.',
      },
      {
        term: 'Simplest form',
        definition:
          'A fraction whose numerator and denominator share only common factor 1.',
      },
      {
        term: 'Scale factor',
        definition:
          'Multiplier applied equally to both numerator and denominator.',
      },
    ],
    manipulatives: [
      {
        kind: 'fraction-bars',
        id: 'l17-fb',
        label: 'Equivalent Fraction Bars',
        instructions: 'Compare bars split into different equal partitions.',
        mode: 'explore',
        showAnswer: false,
        bars: [
          { id: 'a', value: { n: 2, d: 3 }, partitions: 3 },
          { id: 'b', value: { n: 4, d: 6 }, partitions: 6 },
        ],
        wholeWidth: 420,
      },
    ],
    hookText:
      'You colour half a strip. Can a friend colour the same length using fourths instead?',
    priorKnowledge:
      'A fraction describes how many equal parts you have out of all the equal parts in a whole.',
    learnerAims: [
      'I can generate an equivalent fraction.',
      'I can simplify a fraction without changing its value.',
    ],
    modelSteps: [
      'Picture the same whole and the same shaded length.',
      'Multiply the top and bottom by the same positive whole number. To simplify, divide both by a factor they share.',
      'To simplify, divide both numbers by a common factor until no common factor greater than one remains.',
    ],
    recapPoints: [
      'Equivalent fractions have the same value.',
      'Change the numerator and denominator by the same factor.',
      'A simplified fraction has no shared factor greater than one.',
    ],
    modelSummary:
      'Multiply or divide top and bottom by the exact same non-zero whole number.',
    extensionNote:
      'Notice how simplifying first often makes fraction comparison effortless.',
  }),
  buildStandardLesson({
    id: 'L18',
    objectives: [
      {
        id: 'L18-A',
        text: 'Compare fractions whose denominators are multiples of the same number.',
        prerequisiteIds: ['L17-A'],
        wrongReasoning: 'Saying 1/8 > 1/4 because 8 > 4.',
        correction:
          'Larger denominators cut the whole into smaller slices; convert to a common denominator.',
        generator: genL18A,
      },
      {
        id: 'L18-B',
        text: 'Order lists of fractions cleanly using common denominators.',
        prerequisiteIds: ['L18-A'],
        wrongReasoning:
          'Comparing numerators without aligning denominators first.',
        correction:
          'Rewrite all fractions with a shared common denominator before sorting.',
        generator: genL18B,
      },
      {
        id: 'L18-C',
        text: 'Compare fractions in measurement contexts using benchmarks and common denominators.',
        prerequisiteIds: ['L18-A'],
        wrongReasoning:
          'Confusing < and > when comparing fractions close to one half.',
        correction:
          'Convert both fractions to the same denominator or compare against 1/2.',
        generator: genL18C,
      },
    ],
    vocabulary: [
      {
        term: 'Common denominator',
        definition:
          'A shared denominator used so numerators can be compared directly.',
      },
      {
        term: 'Benchmark fraction',
        definition: 'Familiar reference points such as 0, 1/2, and 1.',
      },
      {
        term: 'Numerator',
        definition: 'The top number counting how many equal parts are taken.',
      },
    ],
    manipulatives: [
      {
        kind: 'fraction-bars',
        id: 'l18-fb',
        label: 'Fraction Comparison Bars',
        instructions: 'Line up wholes of identical width to compare sizes.',
        mode: 'explore',
        showAnswer: false,
        bars: [
          { id: 'x', value: { n: 3, d: 4 }, partitions: 4 },
          { id: 'y', value: { n: 5, d: 8 }, partitions: 8 },
        ],
        wholeWidth: 420,
      },
    ],
    hookText:
      'Two friends have equal-sized cereal bars. One eats two thirds and the other eats three quarters. Who eats more?',
    priorKnowledge:
      'You can rename a fraction using an equivalent fraction with the same value.',
    learnerAims: [
      'I can compare fractions with the same denominator.',
      'I can order fractions by using equivalent fractions or a benchmark.',
    ],
    modelSteps: [
      'Check whether the fractions have a common denominator.',
      'If not, find equivalent fractions with a common denominator, or compare both with a known benchmark such as one half.',
      'Compare the numerators after the parts have the same size, or use the benchmark to explain the order.',
    ],
    recapPoints: [
      'Same denominator means compare numerators.',
      'Equivalent fractions give equal-sized parts for a common denominator.',
      'A benchmark only decides the order if the comparison separates the fractions.',
    ],
    modelSummary:
      'Align denominators first — then larger numerators directly mean larger fractions.',
    extensionNote:
      'Check if numerators match too: if numerators match, smaller denominator wins!',
  }),
  buildStandardLesson({
    id: 'L19',
    objectives: [
      {
        id: 'L19-A',
        text: 'Convert improper fractions into mixed numbers.',
        prerequisiteIds: ['L17-A', 'L15-B'],
        wrongReasoning:
          'Writing remainder over numerator instead of original denominator.',
        correction:
          'Divide numerator by denominator; remainder stays over the denominator.',
        generator: genL19A,
      },
      {
        id: 'L19-B',
        text: 'Convert mixed numbers into improper fractions.',
        prerequisiteIds: ['L19-A'],
        wrongReasoning: 'Multiplying whole × numerator + denominator.',
        correction:
          'Multiply whole × denominator, add numerator, and keep the denominator.',
        generator: genL19B,
      },
      {
        id: 'L19-C',
        text: 'Express improper quantities cleanly in practical contexts.',
        prerequisiteIds: ['L19-A'],
        wrongReasoning:
          'Forgetting to simplify the fractional remainder after finding wholes.',
        correction:
          'Extract whole units first, then simplify any leftover fraction.',
        generator: genL19C,
      },
    ],
    vocabulary: [
      {
        term: 'Improper fraction',
        definition:
          'A fraction whose numerator is greater than or equal to its denominator.',
      },
      {
        term: 'Mixed number',
        definition: 'A whole number combined with a proper fraction.',
      },
      {
        term: 'Proper fraction',
        definition:
          'A fraction strictly less than 1 (numerator < denominator).',
      },
    ],
    manipulatives: [
      {
        kind: 'fraction-bars',
        id: 'l19-fb',
        label: 'Mixed & Improper Bars',
        instructions:
          'See how whole bars plus leftovers match an improper numerator.',
        mode: 'explore',
        showAnswer: false,
        bars: [{ id: 'm', value: { n: 7, d: 4 }, partitions: 4 }],
        wholeWidth: 420,
      },
    ],
    hookText:
      'You have seven quarter-pizza slices. How many whole pizzas and extra slices is that?',
    priorKnowledge:
      'Four quarters make one whole. Every extra set of four quarters makes another whole.',
    learnerAims: [
      'I can change a mixed number to an improper fraction.',
      'I can change an improper fraction to a mixed number.',
    ],
    modelSteps: [
      'Look at the denominator to see how many parts make one whole.',
      'To make an improper fraction, multiply the whole-number part by the denominator, then add the numerator.',
      'To make a mixed number, divide the numerator by the denominator. Use the quotient for the wholes and the remainder for the numerator.',
    ],
    recapPoints: [
      'The denominator tells how many parts make one whole.',
      'A mixed number separates the wholes from the spare parts.',
      'The two forms represent the same amount.',
    ],
    modelSummary:
      'Wholes = numerator ÷ denominator; remainder sits over the same denominator.',
    extensionNote:
      'Improper fractions make multiplying mixed numbers effortless later in L22!',
  }),
  buildStandardLesson({
    id: 'L20',
    objectives: [
      {
        id: 'L20-A',
        text: 'Calculate unit and non-unit fractions of whole quantities.',
        prerequisiteIds: ['L15-A'],
        wrongReasoning:
          'Multiplying by the denominator and dividing by the numerator.',
        correction:
          'Divide by the denominator first to get one part, then multiply by the numerator.',
        generator: genL20A,
      },
      {
        id: 'L20-B',
        text: 'Solve measurement fraction-of-quantity problems.',
        prerequisiteIds: ['L20-A'],
        wrongReasoning: 'Stopping at 1/d instead of multiplying by n.',
        correction:
          'Verify whether you found the unit fraction or all n parts.',
        generator: genL20B,
      },
      {
        id: 'L20-C',
        text: 'Apply fractions of amounts to QAR budgets and practical quantities.',
        prerequisiteIds: ['L20-A'],
        wrongReasoning:
          'Forgetting the unit (QAR or m) when reporting answers.',
        correction: 'Attach the problem unit to the final value.',
        generator: genL20C,
      },
    ],
    vocabulary: [
      {
        term: 'Unit fraction',
        definition: 'A fraction with numerator 1 (e.g. 1/5).',
      },
      {
        term: 'Bar model',
        definition:
          'Diagram dividing a whole bar into equal parts to represent fractions of an amount.',
      },
      {
        term: 'Operator "of"',
        definition:
          'Finding a fraction of a quantity via division by denominator and multiplication by numerator.',
      },
    ],
    manipulatives: [
      {
        kind: 'fraction-bars',
        id: 'l20-fb',
        label: 'Fraction of Quantity Bar',
        instructions: 'Divide the whole amount equally into denominator parts.',
        mode: 'explore',
        showAnswer: false,
        bars: [{ id: 'q', value: { n: 3, d: 5 }, partitions: 5 }],
        wholeWidth: 420,
      },
    ],
    hookText:
      'There are 24 markers. You need three eighths of them for a poster. How many markers is that?',
    priorKnowledge: 'Find one share by splitting the whole into equal groups.',
    learnerAims: [
      'I can find one fraction part of an amount.',
      'I can find several parts of an amount and explain the result.',
    ],
    modelSteps: [
      'Use the denominator to decide the number of equal groups.',
      'Divide the whole amount by that number to find one group.',
      'Multiply the size of one group by the numerator and label the answer.',
    ],
    recapPoints: [
      'Divide by the denominator.',
      'Multiply by the numerator.',
      'Check that a fraction less than one gives less than the full positive amount.',
    ],
    modelSummary: 'Divide by bottom, multiply by top.',
    extensionNote:
      'Check by multiplying your answer back — it must stay smaller than the whole if the fraction is proper.',
  }),
  buildStandardLesson({
    id: 'L21',
    objectives: [
      {
        id: 'L21-A',
        text: 'Add and subtract fractions whose denominators are multiples of the same number.',
        prerequisiteIds: ['L17-A', 'L18-A'],
        wrongReasoning:
          'Adding both numerators AND both denominators (1/4 + 3/8 = 4/12).',
        correction:
          'Convert to a common denominator first, then add/subtract ONLY the numerators.',
        generator: genL21A,
      },
      {
        id: 'L21-B',
        text: 'Add related fractions giving answers greater than 1.',
        prerequisiteIds: ['L21-A', 'L19-A'],
        wrongReasoning: 'Leaving denominators unaligned when crossing 1 whole.',
        correction:
          'Match denominators first, then simplify or convert totals > 1.',
        generator: genL21B,
      },
      {
        id: 'L21-C',
        text: 'Solve measurement problems by adding or subtracting related fractions.',
        prerequisiteIds: ['L21-A'],
        wrongReasoning: 'Omitting units when adding or subtracting lengths.',
        correction:
          'Always keep matching units and simplify the final fraction.',
        generator: genL21C,
      },
    ],
    vocabulary: [
      {
        term: 'Related denominators',
        definition: 'Denominators where one is a multiple of the other.',
      },
      {
        term: 'Sum of fractions',
        definition: 'Combined total found over a common denominator.',
      },
      {
        term: 'Difference of fractions',
        definition: 'Amount left after subtracting over a common denominator.',
      },
    ],
    manipulatives: [
      {
        kind: 'fraction-bars',
        id: 'l21-fb',
        label: 'Adding Fraction Bars',
        instructions:
          'Split coarse bars into finer equal pieces before adding.',
        mode: 'explore',
        showAnswer: false,
        bars: [
          { id: 'b1', value: { n: 1, d: 3 }, partitions: 3 },
          { id: 'b2', value: { n: 5, d: 6 }, partitions: 6 },
        ],
        wholeWidth: 420,
      },
    ],
    hookText:
      'You use two eighths of a roll of tape in the morning and three eighths later. How much have you used?',
    priorKnowledge:
      'You can add counts of equal-sized pieces without changing the size of a piece.',
    learnerAims: [
      'I can add or subtract fractions with the same denominator.',
      'I can use equivalent fractions before adding or subtracting when needed.',
    ],
    modelSteps: [
      'Check whether the pieces have the same size: look at the denominators.',
      'If needed, find equivalent fractions with the same denominator.',
      'Add or subtract the numerators. Keep the common denominator and simplify if possible.',
    ],
    recapPoints: [
      'Only combine equal-sized parts.',
      'Keep the common denominator.',
      'Check whether your answer can be simplified.',
    ],
    modelSummary:
      'Make denominators match, operate on numerators, and simplify.',
    extensionNote:
      'Notice how simplifying after adding often reveals friendly halves or quarters.',
  }),
  buildStandardLesson({
    id: 'L22',
    objectives: [
      {
        id: 'L22-A',
        text: 'Multiply proper fractions by whole numbers.',
        prerequisiteIds: ['L19-A'],
        wrongReasoning:
          'Multiplying BOTH numerator and denominator by the whole number.',
        correction:
          'Multiplying by k creates k copies of the same-sized parts — multiply only the numerator.',
        generator: genL22A,
      },
      {
        id: 'L22-B',
        text: 'Multiply mixed numbers by whole numbers.',
        prerequisiteIds: ['L19-B', 'L22-A'],
        wrongReasoning:
          'Multiplying the whole part by k while forgetting the fraction part.',
        correction:
          'Multiply both parts or convert to an improper fraction first.',
        generator: genL22B,
      },
      {
        id: 'L22-C',
        text: 'Solve repeated-quantity problems involving multiplying fractions by whole numbers.',
        prerequisiteIds: ['L22-A'],
        wrongReasoning:
          'Confusing repeated addition with dividing by the denominator.',
        correction:
          'Repeated daily amounts multiply directly by the number of days.',
        generator: genL22C,
      },
    ],
    vocabulary: [
      {
        term: 'Repeated addition',
        definition: 'Multiplying a fraction by k is adding k equal copies.',
      },
      {
        term: 'Improper conversion',
        definition:
          'Rewriting a mixed number as a single fraction before multiplying.',
      },
      {
        term: 'Mixed product',
        definition: 'Result expressed in simplest or mixed form.',
      },
    ],
    manipulatives: [
      {
        kind: 'fraction-bars',
        id: 'l22-fb',
        label: 'Repeated Fraction Copies',
        instructions: 'See how scaling numerator multiplies copies cleanly.',
        mode: 'explore',
        showAnswer: false,
        bars: [{ id: 'c', value: { n: 3, d: 5 }, partitions: 5 }],
        wholeWidth: 420,
      },
    ],
    hookText:
      'You pour one quarter of a litre into each of three bottles. How much have you poured altogether?',
    priorKnowledge:
      'Multiplication repeats the same amount a given number of times.',
    learnerAims: [
      'I can multiply a fraction by a whole number.',
      'I can simplify the product and recognise when it is more than one.',
    ],
    modelSteps: [
      'Write the repeated fraction as a sum.',
      'Multiply the numerator by the number of copies. Keep the denominator.',
      'Simplify the answer where possible. If there are enough parts, count the wholes.',
    ],
    recapPoints: [
      'Multiply the count of parts.',
      'The denominator keeps the part size fixed.',
      'A fraction product can be greater than one.',
    ],
    modelSummary:
      'Multiply only the numerator (or convert mixed numbers to improper fractions first).',
    extensionNote:
      'Compare both methods on 2 1/4 × 3: (2×3 + 3/4) vs (9/4 × 3 = 27/4 = 6 3/4).',
  }),
];
