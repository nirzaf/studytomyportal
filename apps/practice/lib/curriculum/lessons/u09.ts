import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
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
} from '../../practice/generators/u09';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L27',
    objectives: [
      {
        id: 'L27-A',
        text: 'Convert between mm, cm, m, and km whole-number metric lengths.',
        prerequisiteIds: ['L13-A'],
        wrongReasoning:
          'Dividing instead of multiplying when moving to a smaller unit (2 m written as 0.02 cm).',
        correction:
          'Smaller units need more of them: multiply when converting to smaller units, divide for larger units.',
        generator: genL27A,
      },
      {
        id: 'L27-B',
        text: 'Convert decimal metric lengths using place-value scaling.',
        prerequisiteIds: ['L27-A', 'L13-B'],
        wrongReasoning:
          'Miscounting zeros between m->cm (×100) and km->m (×1,000).',
        correction:
          'Centi- = hundredth (100 cm = 1 m); kilo- = thousand (1,000 m = 1 km).',
        generator: genL27B,
      },
      {
        id: 'L27-C',
        text: 'Compare lengths given in mixed metric units.',
        prerequisiteIds: ['L27-A'],
        wrongReasoning:
          'Comparing raw numbers without converting to the same unit first.',
        correction:
          'Always convert both lengths into identical units before comparing with <, =, >.',
        generator: genL27C,
      },
    ],
    vocabulary: [
      { term: 'Millimetre / Centimetre', definition: '1 cm = 10 mm.' },
      { term: 'Metre', definition: '1 m = 100 cm = 1,000 mm.' },
      { term: 'Kilometre', definition: '1 km = 1,000 m.' },
    ],
    manipulatives: [
      {
        kind: 'measurement',
        id: 'l27-ms',
        label: 'Metric Ruler Scale',
        instructions: 'Compare mm, cm, and m intervals.',
        mode: 'explore',
        showAnswer: false,
        instrument: 'ruler',
        min: { n: 0, d: 1 },
        max: { n: 20, d: 1 },
        step: { n: 2, d: 1 },
        start: { n: 0, d: 1 },
        value: { n: 12, d: 1 },
        unit: 'cm',
      },
    ],
    hookText:
      'A desk is 120 centimetres long. Would it fit along a wall with 1.5 metres of space?',
    priorKnowledge:
      'One metre is 100 centimetres. Unit labels tell you the size of each step.',
    learnerAims: [
      'I can convert between millimetres, centimetres, metres and kilometres.',
      'I can compare lengths by putting them in the same unit.',
    ],
    modelSteps: [
      'Identify the unit you have and the unit you want.',
      'Use the matching conversion factor. A smaller unit needs a larger count for the same length.',
      'Check the unit on the answer and convert both lengths before comparing.',
    ],
    recapPoints: [
      'Ten millimetres make a centimetre.',
      'One hundred centimetres make a metre.',
      'One thousand metres make a kilometre.',
    ],
    modelSummary:
      'Smaller units produce larger numbers (multiply); larger units produce smaller numbers (divide).',
    extensionNote:
      'Notice how prefix milli- means 1/1,000, centi- means 1/100, and kilo- means ×1,000.',
  }),
  buildStandardLesson({
    id: 'L28',
    objectives: [
      {
        id: 'L28-A',
        text: 'Convert between kg and g, and between l and ml, including decimal fractions.',
        prerequisiteIds: ['L13-B', 'L27-A'],
        wrongReasoning:
          'Using factor 100 instead of 1,000 for kilograms or litres.',
        correction: 'Both 1 kg = 1,000 g and 1 l = 1,000 ml use factor 1,000.',
        generator: genL28A,
      },
      {
        id: 'L28-B',
        text: 'Convert grams to kilograms and millilitres to litres cleanly.',
        prerequisiteIds: ['L28-A'],
        wrongReasoning: 'Writing 250 g as 2.5 kg instead of 0.25 kg.',
        correction: 'Divide grams by 1,000: 250 ÷ 1,000 = 0.25 kg.',
        generator: genL28B,
      },
      {
        id: 'L28-C',
        text: 'Solve total capacity and mass word problems requiring unit conversion.',
        prerequisiteIds: ['L28-A', 'L28-B'],
        wrongReasoning: 'Reporting ml total when the question asks for litres.',
        correction:
          'Multiply first, then divide by 1,000 to convert ml into litres.',
        generator: genL28C,
      },
    ],
    vocabulary: [
      {
        term: 'Mass (g, kg)',
        definition: 'Amount of matter measured on scales (1 kg = 1,000 g).',
      },
      {
        term: 'Capacity (ml, l)',
        definition: 'Maximum liquid volume a container holds (1 l = 1,000 ml).',
      },
      {
        term: 'Scale interval',
        definition: 'Value represented between adjacent tick marks on a dial.',
      },
    ],
    manipulatives: [
      {
        kind: 'measurement',
        id: 'l28-ms',
        label: 'Capacity Jug & Mass Dial',
        instructions: 'Read marked and unmarked intervals between 0 and 4.',
        mode: 'explore',
        showAnswer: false,
        instrument: 'vessel',
        min: { n: 0, d: 1 },
        max: { n: 4, d: 1 },
        step: { n: 1, d: 2 },
        start: { n: 0, d: 1 },
        value: { n: 3, d: 2 },
        unit: 'l',
      },
    ],
    hookText:
      'One jug says 1.5 litres and another says 1,200 millilitres. Which holds more?',
    priorKnowledge: 'A kilogram is 1,000 grams. A litre is 1,000 millilitres.',
    learnerAims: [
      'I can convert between kilograms and grams, and litres and millilitres.',
      'I can read a measuring scale and record the correct unit.',
    ],
    modelSteps: [
      'Check whether you are measuring mass or capacity.',
      'To change to grams or millilitres, multiply by 1,000; to change back, divide by 1,000.',
      'On a scale, use the numbered marks to work out the size of one gap, then read the pointer.',
    ],
    recapPoints: [
      'Mass and capacity use different units.',
      'A kilo and a litre each divide into 1,000 of their smaller units.',
      'Count the gaps between numbered marks, not the marks.',
    ],
    modelSummary: 'Kilo- and milli- both pivot around 1,000.',
    extensionNote:
      'Read dial intervals carefully by dividing the main gap by the number of equal spaces.',
  }),
  buildStandardLesson({
    id: 'L29',
    objectives: [
      {
        id: 'L29-A',
        text: 'Use the approximate equivalence 5 miles ≈ 8 km to convert distances.',
        prerequisiteIds: ['L27-A', 'L20-A'],
        wrongReasoning:
          'Swapping 5 and 8, making miles appear longer in smaller numbers than km.',
        correction:
          'A mile is longer than a kilometre: 5 miles is roughly 8 km (more km than miles).',
        generator: genL29A,
      },
      {
        id: 'L29-B',
        text: 'Convert using approximate mass (1 lb ≈ 450 g) and capacity (1 UK pint ≈ 568 ml) equivalences.',
        prerequisiteIds: ['L28-A'],
        wrongReasoning:
          'Treating approximate imperial conversions as exact metric powers of ten.',
        correction: 'Apply the stated conversion factor explicitly.',
        generator: genL29B,
      },
      {
        id: 'L29-C',
        text: 'Convert between inches and feet (1 ft = 12 in).',
        prerequisiteIds: ['L14-A'],
        wrongReasoning: 'Using 10 instead of 12 inches per foot.',
        correction: 'Imperial feet group 12 inches per foot.',
        generator: genL29C,
      },
    ],
    vocabulary: [
      {
        term: 'Imperial units',
        definition:
          'Traditional measures such as inches, feet, miles, pounds, and UK pints.',
      },
      {
        term: 'Approximate (≈)',
        definition:
          'Close enough for practical estimation without exact equality.',
      },
      {
        term: 'Supplied factor',
        definition: 'Explicit conversion ratio stated in a problem.',
      },
    ],
    manipulatives: [
      {
        kind: 'number-line',
        id: 'l29-nl',
        label: 'Miles vs Kilometres Scale',
        instructions: 'Notice every 5 miles aligns approximately with 8 km.',
        mode: 'explore',
        showAnswer: false,
        min: { n: 0, d: 1 },
        max: { n: 40, d: 1 },
        step: { n: 8, d: 1 },
        points: [{ id: 'km', value: { n: 16, d: 1 }, label: '16 km ≈ 10 mi' }],
      },
    ],
    hookText:
      'A walking route sign says five miles. About how many kilometres should you expect to walk?',
    priorKnowledge:
      'A conversion describes the same distance, mass or capacity in a different unit.',
    learnerAims: [
      'I can estimate kilometres from miles using a known equivalence.',
      'I can tell when a conversion is an estimate rather than exact.',
    ],
    modelSteps: [
      'Choose the conversion that matches the quantity, such as about eight kilometres for five miles.',
      'If the number of groups changes, scale both sides by the same amount.',
      'Say about for an approximate conversion, and keep the correct unit on the answer.',
    ],
    recapPoints: [
      'Five miles is about eight kilometres.',
      'Scale the quantities on both sides by the same factor.',
      'Do not report a rounded rule as an exact measurement.',
    ],
    modelSummary:
      'Check whether the unit gets larger or smaller, then multiply or divide by the conversion factor.',
    extensionNote:
      'Notice 1 UK pint (568 ml) is just over half a litre (500 ml).',
  }),
  buildStandardLesson({
    id: 'L30',
    objectives: [
      {
        id: 'L30-A',
        text: 'Calculate Qatari riyal (QAR) multi-item bills accurately with decimals.',
        prerequisiteIds: ['L24-A', 'L14-A'],
        wrongReasoning:
          'Forgetting to multiply price by quantity for repeated items.',
        correction:
          'Compute quantity × unit price for every line item before adding.',
        generator: genL30A,
      },
      {
        id: 'L30-B',
        text: 'Calculate exact change in QAR from notes and coins.',
        prerequisiteIds: ['L30-A', 'L24-A'],
        wrongReasoning:
          'Subtracting note minus item upside down or misaligning halalas.',
        correction:
          'Align decimal points (e.g. 50.00 − total) or count up cleanly to the tendered note.',
        generator: genL30B,
      },
      {
        id: 'L30-C',
        text: 'Verify money calculations by estimating and checking units in QAR.',
        prerequisiteIds: ['L30-A'],
        wrongReasoning:
          'Misreading decimal dirhams vs halalas (1 QAR = 100 dirhams/halalas).',
        correction:
          'Write every money sum to two decimal places when checking change.',
        generator: genL30C,
      },
    ],
    vocabulary: [
      {
        term: 'Qatari Riyal (QAR)',
        definition: 'Currency with 1 QAR = 100 minor units (halalas/dirhams).',
      },
      {
        term: 'Tendered amount',
        definition: 'Money handed over at checkout before receiving change.',
      },
      { term: 'Change', definition: 'Amount returned: tendered − total bill.' },
    ],
    manipulatives: [
      {
        kind: 'money',
        id: 'l30-mon',
        label: 'QAR Checkout Model',
        instructions: 'Verify item totals and exact QAR change.',
        mode: 'explore',
        showAnswer: false,
        currency: 'QAR',
        pricesMinor: [1250, 850],
        quantities: [2, 1],
        tenderMinor: 5000,
      },
    ],
    hookText:
      'A pencil case costs 12.50 riyals and a ruler costs 4.75 riyals. You pay 20 riyals in cash. What change should you get?',
    priorKnowledge:
      'Line up decimal points to add or subtract money. A riyal has a hundred dirhams.',
    learnerAims: [
      'I can add prices to find a total cost.',
      'I can work out the change from a payment.',
    ],
    modelSteps: [
      'Write all prices to two decimal places.',
      'Add the prices to find the total, then subtract it from the amount paid.',
      'Check by adding the cost and the change. You should get the amount paid.',
    ],
    recapPoints: [
      'Line up decimal points.',
      'Change is the payment minus the cost.',
      'Use the currency label and two decimal places.',
    ],
    modelSummary:
      'Sum price × quantity first; subtract from tendered QAR keeping two decimal places.',
    extensionNote:
      'Counting up from the bill total to QAR 50 or QAR 100 makes mental change lightning-fast!',
  }),
];
