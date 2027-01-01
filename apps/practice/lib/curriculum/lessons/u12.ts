import type { LessonDefinition } from '../types';
import { buildStandardLesson } from '../lesson-builder';
import {
  genL37A,
  genL37B,
  genL37C,
  genL38A,
  genL38B,
  genL38C,
  genL39A,
  genL39B,
  genL39C,
  genL40A,
  genL40B,
  genL40C,
} from '../../practice/generators/u12';

export const lessons: readonly LessonDefinition[] = [
  buildStandardLesson({
    id: 'L37',
    objectives: [
      {
        id: 'L37-A',
        text: 'Classify triangles as equilateral, isosceles, or scalene using side lengths.',
        prerequisiteIds: ['L35-B'],
        wrongReasoning:
          'Thinking tilted triangles cannot be isosceles or right-angled.',
        correction:
          'Orientation does not change shape — always check side lengths and interior angles.',
        generator: genL37A,
      },
      {
        id: 'L37-B',
        text: 'Identify squares, rectangles, parallelograms, and trapezia from geometric properties.',
        prerequisiteIds: ['L37-A'],
        wrongReasoning:
          'Believing every parallelogram has right angles or that squares are not rectangles.',
        correction:
          'Check parallel pairs, equal sides, and 90° corners carefully.',
        generator: genL37B,
      },
      {
        id: 'L37-C',
        text: 'Identify and count parallel and perpendicular line pairs in polygons.',
        prerequisiteIds: ['L36-A', 'L37-B'],
        wrongReasoning:
          'Confusing parallel lines (never meet) with perpendicular lines (meet at 90°).',
        correction:
          'Parallel = constant gap; perpendicular = 90° right-angle intersection.',
        generator: genL37C,
      },
    ],
    vocabulary: [
      {
        term: 'Parallel',
        definition:
          'Coplanar lines remaining the same distance apart and never intersecting.',
      },
      {
        term: 'Perpendicular',
        definition: 'Lines intersecting cleanly at a 90° right angle.',
      },
      {
        term: 'Isosceles / Scalene',
        definition: 'Triangles with 2 equal sides vs 0 equal sides.',
      },
    ],
    manipulatives: [
      {
        kind: 'polygon',
        id: 'l37-poly',
        label: 'Quadrilateral Inspector',
        instructions:
          'Check edge lengths, right angles, and parallel opposite sides.',
        mode: 'explore',
        showAnswer: false,
        vertices: [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 7, y: 3 },
          { x: 2, y: 3 },
        ],
        labels: ['A', 'B', 'C', 'D'],
        showSideLengths: true,
        showAngleMarks: true,
      },
    ],
    hookText:
      'Look at a bicycle frame and a window frame. What can the different sides and corners tell you about their shapes?',
    priorKnowledge:
      'Count sides and recognise a right angle before naming a shape.',
    learnerAims: [
      'I can classify common triangles and quadrilaterals from their properties.',
      'I can spot parallel and perpendicular lines.',
    ],
    modelSteps: [
      'Count the straight sides and mark any sides of equal length.',
      'Check corners for right angles. Then check which pairs of lines are parallel or perpendicular.',
      'Name the shape from the evidence, even when the picture is turned.',
    ],
    recapPoints: [
      'A triangle has three sides and a quadrilateral has four.',
      'Parallel lines stay the same distance apart.',
      'Perpendicular lines meet at a right angle.',
    ],
    modelSummary:
      'Classify polygons by side equality, angle equality, parallel pairs, and perpendicularity.',
    extensionNote:
      'Every square is simultaneously a rectangle, a rhombus, and a parallelogram!',
  }),
  buildStandardLesson({
    id: 'L38',
    objectives: [
      {
        id: 'L38-A',
        text: 'Name polygons by counting edges (triangle through hexagon).',
        prerequisiteIds: ['L37-A'],
        wrongReasoning: 'Counting curved boundaries as polygon edges.',
        correction:
          'Polygons must be closed 2D figures formed strictly from straight line segments.',
        generator: genL38A,
      },
      {
        id: 'L38-B',
        text: 'Distinguish regular polygons from irregular polygons using equal sides and angles.',
        prerequisiteIds: ['L38-A', 'L37-B'],
        wrongReasoning:
          'Assuming all shapes with equal sides (like a non-square rhombus) or equal angles (like a rectangle) are regular.',
        correction:
          'Regular requires BOTH all sides equal AND all interior angles equal.',
        generator: genL38B,
      },
      {
        id: 'L38-C',
        text: 'Count reflective lines of symmetry in 2D polygons.',
        prerequisiteIds: ['L38-B'],
        wrongReasoning: 'Counting a rectangle diagonal as a line of symmetry.',
        correction:
          'When folded along a diagonal, non-square rectangles do not line up — only 2 lines exist.',
        generator: genL38C,
      },
    ],
    vocabulary: [
      {
        term: 'Regular polygon',
        definition:
          'A polygon with every side equal and every interior angle equal.',
      },
      {
        term: 'Irregular polygon',
        definition:
          'A polygon whose sides or interior angles are not all equal.',
      },
      {
        term: 'Line of symmetry',
        definition:
          'Mirror line dividing a figure into two congruent reflected halves.',
      },
    ],
    manipulatives: [
      {
        kind: 'polygon',
        id: 'l38-poly',
        label: 'Polygon Symmetry Explorer',
        instructions:
          'Test fold lines across horizontal, vertical, and diagonal axes.',
        mode: 'explore',
        showAnswer: false,
        vertices: [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 4, y: 4 },
          { x: 0, y: 4 },
        ],
        labels: ['A', 'B', 'C', 'D'],
        showSideLengths: true,
        showAngleMarks: true,
      },
    ],
    hookText:
      'A tiled path uses squares and hexagons. How can you tell which tiles are regular and which have a line of symmetry?',
    priorKnowledge: 'Polygons are closed shapes with straight sides.',
    learnerAims: [
      'I can name a polygon by its number of sides.',
      'I can test whether a polygon is regular or has line symmetry.',
    ],
    modelSteps: [
      'Count the sides to name the polygon.',
      'Check whether all sides and all angles are equal before calling it regular.',
      'Imagine folding along a line. If all parts line up, it is a line of symmetry.',
    ],
    recapPoints: [
      'Count sides to name a polygon.',
      'Regular means equal sides and equal angles.',
      'A line of symmetry gives matching mirror halves.',
    ],
    modelSummary: 'Regularity demands both equal sides AND equal angles.',
    extensionNote:
      'A regular n-sided polygon always has exactly n lines of reflective symmetry.',
  }),
  buildStandardLesson({
    id: 'L39',
    objectives: [
      {
        id: 'L39-A',
        text: 'Identify faces, edges, and vertices of cubes, cuboids, prisms, and pyramids.',
        prerequisiteIds: ['L38-A'],
        wrongReasoning:
          'Confusing edges (line segments) with vertices (corner points) or flat faces.',
        correction:
          'Count flat polygon faces, straight join edges, and corner vertices checking F + V − E = 2.',
        generator: genL39A,
      },
      {
        id: 'L39-B',
        text: 'Identify flat circular faces and curved surfaces on cylinders, cones, and spheres.',
        prerequisiteIds: ['L39-A'],
        wrongReasoning: 'Calling a curved surface a flat face.',
        correction:
          'A face is flat; cylinders/cones/spheres also have curved surfaces.',
        generator: genL39B,
      },
      {
        id: 'L39-C',
        text: 'Classify 3D solids from 2D visual diagrams.',
        prerequisiteIds: ['L39-A', 'L39-B'],
        wrongReasoning:
          'Confusing a triangular prism with a square-based pyramid or tetrahedron.',
        correction:
          'Prisms keep the same cross-section between two parallel ends; pyramids meet at one apex.',
        generator: genL39C,
      },
    ],
    vocabulary: [
      {
        term: 'Face',
        definition:
          'A flat surface forming part of the boundary of a 3D solid.',
      },
      {
        term: 'Edge',
        definition: 'A straight line segment where two faces meet.',
      },
      { term: 'Vertex', definition: 'A corner point where edges meet.' },
    ],
    manipulatives: [
      {
        kind: 'solid',
        id: 'l39-sol',
        label: '3D Solid Explorer',
        instructions: 'Count faces, edges, and vertices systematically.',
        mode: 'explore',
        showAnswer: false,
        name: 'triangular-prism',
        view: 'solid',
        dimensions: { width: 3, depth: 4, height: 2 },
        netTemplateId: null,
        netCells: [],
      },
    ],
    hookText:
      'Pick up a cereal box. Which parts are flat faces, which are edges, and which are corners?',
    priorKnowledge:
      'A solid is three-dimensional. A flat picture can show more than one of its faces.',
    learnerAims: [
      'I can count faces, edges and vertices on a solid.',
      'I can tell flat faces apart from curved surfaces.',
    ],
    modelSteps: [
      'Look for the flat faces. Some solids also have curved surfaces.',
      'Follow where faces join to find edges; mark the corners so you count them once.',
      'Check unseen parts by turning the model or imagining the other side.',
    ],
    recapPoints: [
      'A face is flat in this lesson.',
      'An edge is where surfaces join.',
      'A vertex is one corner; vertices is the plural.',
    ],
    modelSummary:
      'For solid shapes such as cubes, prisms and pyramids, add the faces and vertices, then subtract the edges. The answer should be 2.',
    extensionNote:
      'Check F + V − E = 2 on a tetrahedron (4 + 4 − 6 = 2) and square pyramid (5 + 5 − 8 = 2)!',
  }),
  buildStandardLesson({
    id: 'L40',
    objectives: [
      {
        id: 'L40-A',
        text: 'Identify 3D solids from unfolded 2D net diagrams across cube, cuboid, and prism templates.',
        prerequisiteIds: ['L39-A'],
        wrongReasoning:
          'Guessing from one single face without counting total faces and matching edge hinges.',
        correction:
          'Count all faces and check which shapes hinge together when folded.',
        generator: genL40A,
      },
      {
        id: 'L40-B',
        text: 'Deduce which faces become opposite when a cube net folds closed.',
        prerequisiteIds: ['L40-A'],
        wrongReasoning:
          'Choosing an adjacent face instead of the opposite face after folding.',
        correction:
          'Pick a base face, fold neighbours 90° upright, and trace two steps along a strip.',
        generator: genL40B,
      },
      {
        id: 'L40-C',
        text: 'Determine whether a 6-square net folds cleanly into a valid cube without overlapping faces.',
        prerequisiteIds: ['L40-A', 'L40-B'],
        wrongReasoning: 'Assuming any 6 connected squares form a cube net.',
        correction:
          'Test mental folding: strips of 5 in a line or 4 around one corner collide and overlap.',
        generator: genL40C,
      },
    ],
    vocabulary: [
      {
        term: 'Net',
        definition:
          'A flat 2D pattern of hinged polygon faces that folds along edges to make a 3D solid.',
      },
      {
        term: 'Opposite face',
        definition:
          'Parallel non-touching faces on opposite sides of a folded box.',
      },
      {
        term: 'Collision',
        definition:
          'Two faces folding onto the same 3D space, making a net invalid.',
      },
    ],
    manipulatives: [
      {
        kind: 'solid',
        id: 'l40-sol',
        label: 'Folding Net Simulator',
        instructions: 'Compare 2D net strips and wings before folding.',
        mode: 'explore',
        showAnswer: false,
        name: 'cube',
        view: 'net',
        dimensions: { width: 1, depth: 1, height: 1 },
        netTemplateId: 'cube-cross',
        netCells: [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 2, y: 0 },
          { x: 3, y: 0 },
          { x: 1, y: 1 },
          { x: 1, y: -1 },
        ],
      },
    ],
    hookText:
      'If you open a cardboard box carefully and lay it flat, what shapes make up the pattern?',
    priorKnowledge: 'Each flat face of a solid appears once in its net.',
    learnerAims: [
      'I can identify a net that folds into a named solid.',
      'I can explain why an arrangement cannot fold into that solid.',
    ],
    modelSteps: [
      'Count the faces and check their shapes.',
      'Imagine folding along the joined edges; each pair of meeting edges must fit.',
      'Check for overlaps or gaps before you choose a solid.',
    ],
    recapPoints: [
      'A net folds from flat into a solid.',
      'Match the edges that will meet.',
      'Count faces, but also check for overlap.',
    ],
    modelSummary:
      'Valid nets have matching hinged edge lengths and fold to six distinct face normals.',
    extensionNote:
      'There are 11 distinct valid cube nets out of 35 hexominoes!',
  }),
];
