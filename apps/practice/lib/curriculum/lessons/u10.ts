import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL31A,
  genL31B,
  genL31C,
  genL32A,
  genL32B,
  genL32C,
  genL33A,
  genL33B,
  genL33C,
  genL34A,
  genL34B,
  genL34C,
} from '../../practice/generators/u10';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L31',
    objectives: [
      {
        id: 'L31-A',
        text: 'Measure and calculate the perimeter of rectangles in cm and m.',
        prerequisiteIds: ['L08-A', 'L27-A'],
        wrongReasoning:
          'Adding only width + height (half-perimeter) or multiplying width × height (area).',
        correction:
          'Perimeter walks all the way around all 4 edges: 2 × (w + h).',
        generator: genL31A,
      },
      {
        id: 'L31-B',
        text: 'Calculate the perimeter of composite rectilinear shapes.',
        prerequisiteIds: ['L31-A'],
        wrongReasoning: 'Missing unlabelled shorter steps along an L-shape.',
        correction:
          'Check that all horizontal steps sum to total width and vertical steps sum to total height.',
        generator: genL31B,
      },
      {
        id: 'L31-C',
        text: 'Solve perimeter word problems with matching length units.',
        prerequisiteIds: ['L31-A'],
        wrongReasoning:
          'Using area units (m2) instead of length units (m) for perimeter.',
        correction: 'Perimeter is a 1D distance, measured in cm or m.',
        generator: genL31C,
      },
    ],
    vocabulary: [
      {
        term: 'Perimeter',
        definition:
          'Total distance around the outer boundary of a closed 2D shape.',
      },
      {
        term: 'Rectilinear',
        definition: 'Polygon whose edges meet exclusively at right angles.',
      },
      {
        term: 'Composite shape',
        definition: 'Shape formed by combining two or more simpler rectangles.',
      },
    ],
    manipulatives: [
      {
        kind: 'rectilinear',
        id: 'l31-rect',
        label: 'Rectilinear Perimeter Grid',
        instructions: 'Trace every boundary edge around the L-shape.',
        mode: 'explore',
        showAnswer: false,
        vertices: [
          { x: 0, y: 0 },
          { x: 8, y: 0 },
          { x: 8, y: 3 },
          { x: 4, y: 3 },
          { x: 4, y: 6 },
          { x: 0, y: 6 },
        ],
        unit: 'cm',
        gridVisible: true,
        fullCells: [],
        halfCells: [],
      },
    ],
    hookText:
      'You want to put ribbon around an L-shaped card. How can you find the length you need when one side is not labelled?',
    priorKnowledge:
      'Perimeter is the distance all the way around the outside of a shape.',
    learnerAims: [
      'I can find missing sides of a rectilinear shape.',
      'I can calculate the perimeter of a rectilinear shape.',
    ],
    modelSteps: [
      'Trace the outside edges and mark the missing lengths.',
      'Compare the full horizontal or vertical length with the parts that make it up.',
      'Add each outside edge once and use a length unit such as centimetres.',
    ],
    recapPoints: [
      'Perimeter measures the outside edge.',
      'Parallel side lengths can help you find missing parts.',
      'Use centimetres, not square centimetres.',
    ],
    modelSummary:
      'Perimeter adds every exterior edge; keep track of unlabelled steps on composite shapes.',
    extensionNote:
      'Notice why an L-shape with one corner cut in still has the same perimeter as its bounding rectangle!',
  }),
  buildStandardLesson({
    id: 'L32',
    objectives: [
      {
        id: 'L32-A',
        text: 'Calculate the area of rectangles in cm2 and m2 using A = length × width.',
        prerequisiteIds: ['L14-A', 'L31-A'],
        wrongReasoning:
          'Using perimeter formula 2(l + w) instead of multiplying l × w.',
        correction:
          'Area counts squares inside: multiply row length by number of rows.',
        generator: genL32A,
      },
      {
        id: 'L32-B',
        text: 'Calculate the area of composite rectilinear shapes.',
        prerequisiteIds: ['L32-A', 'L31-B'],
        wrongReasoning:
          'Adding bounding box + cut-out instead of splitting cleanly or subtracting.',
        correction:
          'Either split into two non-overlapping rectangles or subtract the missing corner from the enclosing rectangle.',
        generator: genL32B,
      },
      {
        id: 'L32-C',
        text: 'Estimate the area of irregular shapes by counting whole and half unit squares.',
        prerequisiteIds: ['L32-A'],
        wrongReasoning: 'Counting half-squares as whole 1 cm² squares.',
        correction:
          'Count whole squares as 1 and combine every two half-squares into 1 whole square.',
        generator: genL32C,
      },
    ],
    vocabulary: [
      {
        term: 'Area',
        definition:
          'Amount of 2D surface inside a boundary, measured in square units (cm2, m2).',
      },
      {
        term: 'Composite area',
        definition:
          'Total area found by decomposing into rectangles or subtracting gaps.',
      },
      {
        term: 'Estimated area',
        definition:
          'Approximate surface area found by counting whole and half grid cells.',
      },
    ],
    manipulatives: [
      {
        kind: 'rectilinear',
        id: 'l32-rect',
        label: 'Area Square Grid',
        instructions: 'Count unit squares covering the surface.',
        mode: 'explore',
        showAnswer: false,
        vertices: [
          { x: 0, y: 0 },
          { x: 6, y: 0 },
          { x: 6, y: 4 },
          { x: 0, y: 4 },
        ],
        unit: 'cm',
        gridVisible: true,
        fullCells: [],
        halfCells: [],
      },
    ],
    hookText:
      'A tiled floor has two rectangular parts. How many square tiles will cover it without gaps?',
    priorKnowledge:
      'Array rows and columns help you count squares in a rectangle.',
    learnerAims: [
      'I can find the area of a rectangle.',
      'I can find the area of a shape by splitting it into rectangles.',
    ],
    modelSteps: [
      'Make sure all the lengths use the same unit.',
      'Split the shape into rectangles that do not overlap, then multiply length by width for each.',
      'Add the areas and write the answer in square units.',
    ],
    recapPoints: [
      'Area measures the surface covered.',
      'Split a shape without double counting.',
      'Use square units, such as square centimetres.',
    ],
    modelSummary: 'Area multiplies two perpendicular dimensions (units²).',
    extensionNote:
      'Notice that two shapes can share the exact same perimeter while covering very different areas!',
  }),
  buildStandardLesson({
    id: 'L33',
    objectives: [
      {
        id: 'L33-A',
        text: 'Count and calculate unit cubes building rectangular prisms (cuboids).',
        prerequisiteIds: ['L14-A', 'L32-A'],
        wrongReasoning:
          'Counting only the visible outer cubes and missing hidden interior cubes.',
        correction:
          'Multiply base area (width × depth) by height layers to count all cubes including hidden ones.',
        generator: genL33A,
      },
      {
        id: 'L33-B',
        text: 'Calculate cuboid volumes in cubic centimetres (cm3).',
        prerequisiteIds: ['L33-A', 'L12-C'],
        wrongReasoning:
          'Writing area units (cm2) instead of cubic volume units (cm3).',
        correction: '3D space multiplies 3 dimensions, measured in cm3.',
        generator: genL33B,
      },
      {
        id: 'L33-C',
        text: 'Estimate the volume and cube capacity of boxes to the nearest 10.',
        prerequisiteIds: ['L33-A', 'L03-A'],
        wrongReasoning: 'Adding width + depth + height instead of multiplying.',
        correction:
          'Estimate layer count × layers, then round to the nearest 10.',
        generator: genL33C,
      },
    ],
    vocabulary: [
      {
        term: 'Volume',
        definition:
          'Amount of 3D space occupied by a solid, measured in cubic units (cm3).',
      },
      {
        term: 'Unit cube',
        definition: 'A 1 × 1 × 1 cube representing 1 unit of volume.',
      },
      {
        term: 'Capacity',
        definition:
          'Volume of liquid or objects a container can hold (1,000 cm3 = 1 l).',
      },
    ],
    manipulatives: [
      {
        kind: 'solid',
        id: 'l33-sol',
        label: '3D Unit Cube Model',
        instructions:
          'Count cubes per base layer and multiply by height layers.',
        mode: 'explore',
        showAnswer: false,
        name: 'cuboid',
        view: 'unit-cubes',
        dimensions: { width: 3, depth: 2, height: 3 },
        netTemplateId: null,
        netCells: [],
      },
    ],
    hookText:
      'A box is filled with centimetre cubes. Can you work out the total without counting each cube?',
    priorKnowledge:
      'The length times the width tells how many unit cubes fit in one layer.',
    learnerAims: [
      'I can calculate the volume of a cuboid.',
      'I can relate cubic centimetres to millilitres.',
    ],
    modelSteps: [
      'Find the number of cubes in one layer.',
      'Multiply by the number of equal layers to find the total volume in cubic units.',
      'For capacity, one cubic centimetre holds one millilitre. Use the inside dimensions of a container.',
    ],
    recapPoints: [
      'Volume counts cubic units.',
      'Length times width times height gives the volume of a cuboid.',
      'One cubic centimetre corresponds to one millilitre.',
    ],
    modelSummary:
      'Multiply width × depth × height and remember hidden interior layers.',
    extensionNote:
      'Compare how doubling cube side length from 1 cm to 2 cm multiplies each cube’s volume by 8 (2³)!',
  }),
  buildStandardLesson({
    id: 'L34',
    objectives: [
      {
        id: 'L34-A',
        text: 'Read times accurately on analogue 12-hour clock faces.',
        wrongReasoning:
          'Swapping the hour hand and minute hand, or misreading the 5-minute marks.',
        correction:
          'Short hand gives hour; long hand counts steps of 5 minutes around the dial.',
        generator: genL34A,
      },
      {
        id: 'L34-B',
        text: 'Convert fluently between 12-hour (am/pm) and 24-hour digital clock formats.',
        prerequisiteIds: ['L34-A'],
        wrongReasoning:
          'Subtracting 10 instead of 12 (e.g. reading 15:20 as 5:20 pm instead of 3:20 pm).',
        correction:
          'Afternoon/evening 24-hour times above 12:59 subtract 12 from the hour.',
        generator: genL34B,
      },
      {
        id: 'L34-C',
        text: 'Calculate elapsed duration in minutes between start and arrival times.',
        prerequisiteIds: ['L34-B'],
        wrongReasoning:
          'Treating 1 hour as 100 minutes when subtracting times vertically.',
        correction:
          '1 hour = 60 minutes! Bridge cleanly via the next whole hour.',
        generator: genL34C,
      },
    ],
    vocabulary: [
      {
        term: '24-hour clock',
        definition: 'Format running from 00:00 (midnight) to 23:59.',
      },
      {
        term: 'Elapsed time',
        definition: 'Total duration passing from start to finish.',
      },
      {
        term: 'Minute bridging',
        definition:
          'Counting to the next hour (60 minutes) before adding remaining minutes.',
      },
    ],
    manipulatives: [
      {
        kind: 'clock',
        id: 'l34-clk',
        label: 'Analogue & 24h Clock',
        instructions:
          'Match analogue hand angles to 12-hour and 24-hour times.',
        mode: 'explore',
        showAnswer: false,
        totalMinutes: 925,
        showDigital: false,
        format: '12-hour',
      },
    ],
    hookText:
      'A film starts at 14:45 and runs for 50 minutes. What time does it finish?',
    priorKnowledge:
      'A clock has 60 minutes in an hour. The 24-hour clock labels each hour in a day.',
    learnerAims: [
      'I can read and convert 12-hour and 24-hour times.',
      'I can calculate an elapsed time or finishing time.',
    ],
    modelSteps: [
      'Write both times in the same format.',
      'Count to the next full hour, then count any full hours and remaining minutes.',
      'Add the jumps. If you need the finishing time, move the clock forward by that duration.',
    ],
    recapPoints: [
      'There are 60 minutes in an hour.',
      'Noon is 12:00 and midnight is 00:00.',
      'Count time with jumps, not decimal subtraction.',
    ],
    modelSummary:
      'Time uses base-60 minutes; never borrow 100 when bridging an hour!',
    extensionNote:
      'Notice 12:30 pm is noon + 30 min = 12:30, whereas 12:30 am is midnight + 30 min = 00:30.',
  }),
];
