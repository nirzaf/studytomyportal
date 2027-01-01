import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL41A,
  genL41B,
  genL41C,
  genL42A,
  genL42B,
  genL42C,
} from '../../practice/generators/u13';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L41',
    objectives: [
      {
        id: 'L41-A',
        text: 'Read ordered coordinate pairs (x, y) accurately in the first quadrant.',
        prerequisiteIds: ['L02-A'],
        wrongReasoning:
          'Swapping x and y by reading vertically before horizontally.',
        correction:
          'Always read horizontal x first ("along the corridor"), then vertical y ("up the stairs").',
        generator: genL41A,
      },
      {
        id: 'L41-B',
        text: 'Plot points at specified integer coordinates in the first quadrant.',
        prerequisiteIds: ['L41-A'],
        wrongReasoning: 'Counting from 1 instead of starting from (0, 0).',
        correction:
          'Always begin counting right and up from the origin (0, 0).',
        generator: genL41B,
      },
      {
        id: 'L41-C',
        text: 'Classify points lying at the origin, on axes, or in the interior.',
        prerequisiteIds: ['L41-A'],
        wrongReasoning: 'Assuming (0, 4) lies on the x-axis.',
        correction:
          'Points with x = 0 stay on the vertical y-axis; points with y = 0 stay on the x-axis.',
        generator: genL41C,
      },
    ],
    vocabulary: [
      {
        term: 'Origin (0, 0)',
        definition: 'Point where the x-axis and y-axis intersect.',
      },
      {
        term: 'Ordered pair (x, y)',
        definition:
          'Coordinates naming horizontal position x before vertical position y.',
      },
      {
        term: 'First quadrant',
        definition: 'Region where both x >= 0 and y >= 0.',
      },
    ],
    manipulatives: [
      {
        kind: 'coordinates',
        id: 'l41-coord',
        label: 'First Quadrant Grid',
        instructions: 'Read and plot points along x first, then y.',
        mode: 'explore',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [{ id: 'A', point: { x: 4, y: 7 } }],
        mirror: null,
      },
    ],
    hookText:
      'Imagine a treasure map with a numbered grid. How can you describe exactly where the treasure is?',
    priorKnowledge:
      'The axes meet at the origin. Horizontal means across and vertical means up or down.',
    learnerAims: [
      'I can read a point as an ordered pair.',
      'I can plot a point in the first quadrant.',
    ],
    modelSteps: [
      'Start at the origin and read the first number along the horizontal axis.',
      'Use the second number on the vertical axis.',
      'Place the dot where the two readings meet and write the pair in the same order.',
    ],
    recapPoints: [
      'The first coordinate is across.',
      'The second coordinate is up.',
      'A pair changes if you swap its numbers.',
    ],
    modelSummary:
      'x comes before y alphabetically — along the horizontal axis first, up the vertical axis second.',
    extensionNote:
      'Compare (2, 7) and (7, 2) on the grid to see why order strictly matters!',
  }),
  buildStandardLesson({
    id: 'L42',
    objectives: [
      {
        id: 'L42-A',
        text: 'Deduce missing vertices of axis-aligned rectangles and squares from given coordinates.',
        prerequisiteIds: ['L41-A', 'L37-B'],
        wrongReasoning:
          'Guessing coordinates visually without matching parallel opposite sides.',
        correction:
          'Vertical edges share the same x-value; horizontal edges share the same y-value.',
        generator: genL42A,
      },
      {
        id: 'L42-B',
        text: 'Construct all four rectangle vertices from a corner, width, and height.',
        prerequisiteIds: ['L42-A'],
        wrongReasoning:
          'Forgetting to hold y fixed along the bottom edge or x fixed along vertical edges.',
        correction:
          'Add width to x on right corners; add height to y on top corners.',
        generator: genL42B,
      },
      {
        id: 'L42-C',
        text: 'Calculate axis-aligned segment lengths using coordinate differences.',
        prerequisiteIds: ['L41-A'],
        wrongReasoning:
          'Counting grid points instead of grid intervals between corners.',
        correction: 'Subtract the differing coordinates: x2 − x1 or y2 − y1.',
        generator: genL42C,
      },
    ],
    vocabulary: [
      {
        term: 'Axis-aligned',
        definition: 'Edges lying parallel to the x-axis or y-axis.',
      },
      {
        term: 'Opposite vertices',
        definition:
          'Diagonal corners sharing complementary pairs of x and y values.',
      },
      {
        term: 'Coordinate difference',
        definition: 'Positive spacing between two aligned vertices.',
      },
    ],
    manipulatives: [
      {
        kind: 'coordinates',
        id: 'l42-coord',
        label: 'Polygon Vertices Grid',
        instructions: 'Align opposite vertical and horizontal sides cleanly.',
        mode: 'explore',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [
          { id: 'A', point: { x: 2, y: 2 } },
          { id: 'B', point: { x: 7, y: 2 } },
          { id: 'C', point: { x: 7, y: 6 } },
        ],
        mirror: null,
      },
    ],
    hookText:
      'You know three corners of a rectangular garden on a map. Can you find the missing fourth corner?',
    priorKnowledge:
      'For a horizontal side, the vertical coordinate stays the same. For a vertical side, the horizontal coordinate stays the same.',
    learnerAims: [
      'I can use coordinates to draw a shape.',
      'I can find a missing corner by checking the sides.',
    ],
    modelSteps: [
      'Plot the points that you have.',
      'Trace the sides and find which coordinate must stay the same.',
      'Use both neighbouring sides to locate the missing point and check the shape.',
    ],
    recapPoints: [
      'Plot the known corners first.',
      'Use matching coordinates for horizontal and vertical sides.',
      'Check the missing point against both neighbours.',
    ],
    modelSummary: 'Horizontal segments share y; vertical segments share x.',
    extensionNote:
      'Use coordinate differences to verify perimeter and area directly without counting squares!',
  }),
];
