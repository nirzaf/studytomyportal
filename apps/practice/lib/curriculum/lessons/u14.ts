import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL43A,
  genL43B,
  genL43C,
  genL44A,
  genL44B,
  genL44C,
} from '../../practice/generators/u14';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L43',
    objectives: [
      {
        id: 'L43-A',
        text: 'Reflect single points across vertical mirror lines (x = k) on a grid.',
        prerequisiteIds: ['L41-A'],
        wrongReasoning:
          'Shifting by a fixed offset or changing y when reflecting across a vertical mirror.',
        correction:
          'Perpendicular distance to a vertical mirror x = k leaves y fixed and reflects x -> 2k − x.',
        generator: genL43A,
      },
      {
        id: 'L43-B',
        text: 'Reflect segments and shapes across horizontal mirror lines (y = k).',
        prerequisiteIds: ['L43-A'],
        wrongReasoning:
          'Translating the shape instead of flipping orientation perpendicular to the mirror.',
        correction:
          'Keep x unchanged and step equal distance to the opposite side of y = k.',
        generator: genL43B,
      },
      {
        id: 'L43-C',
        text: 'Find perpendicular distances and relative sides from mirror lines without a grid.',
        prerequisiteIds: ['L43-A'],
        wrongReasoning:
          'Forgetting to take absolute difference when point x < mirror k.',
        correction: 'Distance = |x − k|; left means x < k, right means x > k.',
        generator: genL43C,
      },
    ],
    vocabulary: [
      {
        term: 'Reflection',
        definition:
          'A mirror transformation reversing orientation while preserving exact size and shape.',
      },
      {
        term: 'Mirror line',
        definition:
          'Line of reflection equidistant from every original vertex and its image.',
      },
      {
        term: 'Perpendicular distance',
        definition: 'Shortest 90° distance from a vertex to the mirror line.',
      },
    ],
    manipulatives: [
      {
        kind: 'coordinates',
        id: 'l43-coord',
        label: 'Mirror Reflection Grid',
        instructions:
          'Count perpendicular squares to the mirror line and repeat on the other side.',
        mode: 'explore',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [{ id: 'P', point: { x: 3, y: 6 } }],
        mirror: { axis: 'x', at: 5 },
      },
    ],
    hookText:
      'Look at a letter in a mirror. What changes, and what stays the same distance from the mirror?',
    priorKnowledge:
      'A line of symmetry can split a shape into parts that match when folded.',
    learnerAims: [
      'I can reflect points and shapes across a mirror line.',
      'I can check that each reflected point is the same distance from the line.',
    ],
    modelSteps: [
      'Choose a corner and count straight across to the mirror line at a right angle.',
      'Continue the same distance on the other side and plot its image.',
      'Repeat for every corner. Join the reflected points in the same order.',
    ],
    recapPoints: [
      'Measure at a right angle to the mirror line.',
      'Matching points are the same distance from the line.',
      'A point on the mirror line stays where it is.',
    ],
    modelSummary:
      'Every vertex and its reflected image sit equidistant on opposite sides of the mirror line.',
    extensionNote:
      'Notice a point sitting directly ON the mirror line stays fixed in place under reflection!',
  }),
  buildStandardLesson({
    id: 'L44',
    objectives: [
      {
        id: 'L44-A',
        text: 'Translate a single point right, left, up, and down on a coordinate grid.',
        prerequisiteIds: ['L41-B'],
        wrongReasoning:
          'Subtracting when shifting right/up or confusing horizontal and vertical directions.',
        correction:
          'Right adds to x, left subtracts from x; up adds to y, down subtracts from y.',
        generator: genL44A,
      },
      {
        id: 'L44-B',
        text: 'Translate polygon vertices consistently without rotation or resizing.',
        prerequisiteIds: ['L44-A'],
        wrongReasoning:
          'Translating only one vertex and leaving other vertices unshifted.',
        correction:
          'Apply the exact same (dx, dy) vector to every single vertex.',
        generator: genL44B,
      },
      {
        id: 'L44-C',
        text: 'Describe and reverse translations using arithmetic without a grid.',
        prerequisiteIds: ['L44-A'],
        wrongReasoning:
          'Applying the forward translation vector a second time instead of reversing it.',
        correction:
          'Subtract dx and dy from the final image coordinates to recover the start point.',
        generator: genL44C,
      },
    ],
    vocabulary: [
      {
        term: 'Translation',
        definition:
          'Sliding every point of a figure by the same horizontal and vertical distances.',
      },
      {
        term: 'Translation vector',
        definition: 'Pair of horizontal (dx) and vertical (dy) shifts.',
      },
      {
        term: 'Congruent',
        definition:
          'Identical in shape and side lengths after rigid transformation.',
      },
    ],
    manipulatives: [
      {
        kind: 'coordinates',
        id: 'l44-coord',
        label: 'Coordinate Translation Grid',
        instructions: 'Slide each vertex horizontally and vertically.',
        mode: 'explore',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [{ id: 'A', point: { x: 2, y: 3 } }],
        mirror: null,
      },
    ],
    hookText:
      "Slide a chess piece's paper outline across a board without turning it. How would you describe the move?",
    priorKnowledge: 'A position on a grid can change across, up or both.',
    learnerAims: [
      'I can describe a translation using horizontal and vertical moves.',
      'I can translate every point of a shape without turning or resizing it.',
    ],
    modelSteps: [
      'Read the horizontal and vertical parts of the move.',
      'Move one corner by that amount, then repeat the same move for all the other corners.',
      'Join the new corners in the same order. Check that the shape and its facing direction are unchanged.',
    ],
    recapPoints: [
      'A translation is a slide.',
      'Move every point the same way.',
      'The shape does not turn, flip or resize.',
    ],
    modelSummary:
      'Translation slides without flipping or rotating: add (dx, dy) to each vertex.',
    extensionNote:
      'Two vertices translated together keep their exact original distance and segment slope.',
  }),
];
