import type {
  Point,
  PracticeGenerator,
  SolidName,
} from '../../curriculum/types';
import {
  buildUniqueChoices,
  createObjectiveGenerator,
} from '../generator-helper';
import { polyhedralCounts } from '../../math/geometry';

const SQUARE_NET_CELLS: readonly Point[] = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 2, y: 0 },
  { x: 3, y: 0 },
  { x: 1, y: 1 },
  { x: 1, y: -1 },
];

export const genL37A = createObjectiveGenerator({
  objectiveId: 'L37-A',
  build: (ctx, rng) => {
    const triangles: { kind: string; verts: Point[]; label: string }[] = [
      {
        kind: 'isosceles',
        verts: [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 2, y: 5 },
        ],
        label: 'Isosceles triangle',
      },
      {
        kind: 'scalene',
        verts: [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 1, y: 3 },
        ],
        label: 'Scalene triangle',
      },
      {
        kind: 'isosceles',
        verts: [
          { x: 0, y: 0 },
          { x: 6, y: 0 },
          { x: 3, y: 4 },
        ],
        label: 'Isosceles triangle',
      },
    ];
    const picked = rng.pick(triangles);
    return {
      prompt: `Classify this triangle by its side lengths.`,
      model: {
        solver: 'polygon',
        args: { vertices: picked.verts, query: 'triangle-by-sides' },
      },
      choices: buildUniqueChoices(
        { label: picked.label, value: { kind: 'text', value: picked.kind } },
        [
          {
            label: 'Equilateral triangle',
            value: { kind: 'text', value: 'equilateral' },
          },
          {
            label: 'Isosceles triangle',
            value: { kind: 'text', value: 'isosceles' },
          },
          {
            label: 'Scalene triangle',
            value: { kind: 'text', value: 'scalene' },
          },
        ],
        rng,
      ),
      stimulus: {
        kind: 'polygon',
        id: `poly-37a-${ctx.index}`,
        label: 'Triangle side classification',
        instructions: 'Compare side lengths to see how many sides are equal.',
        mode: 'guided',
        showAnswer: false,
        vertices: picked.verts,
        labels: ['A', 'B', 'C'],
        showSideLengths: true,
        showAngleMarks: false,
      },
      hints: [
        'Equilateral = 3 equal sides, Isosceles = 2 equal sides, Scalene = 0 equal sides.',
        'Check the side lengths shown on the triangle.',
      ],
      solution: [
        {
          text: `Comparing side lengths classifies it as ${picked.kind}.`,
          equation: picked.kind,
        },
      ],
    };
  },
});

export const genL37B = createObjectiveGenerator({
  objectiveId: 'L37-B',
  build: (ctx, rng) => {
    const quads: { kind: string; verts: Point[]; label: string }[] = [
      {
        kind: 'square',
        verts: [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 4, y: 4 },
          { x: 0, y: 4 },
        ],
        label: 'Square',
      },
      {
        kind: 'rectangle',
        verts: [
          { x: 0, y: 0 },
          { x: 6, y: 0 },
          { x: 6, y: 3 },
          { x: 0, y: 3 },
        ],
        label: 'Rectangle',
      },
      {
        kind: 'parallelogram',
        verts: [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 7, y: 3 },
          { x: 2, y: 3 },
        ],
        label: 'Parallelogram',
      },
      {
        kind: 'trapezium',
        verts: [
          { x: 0, y: 0 },
          { x: 6, y: 0 },
          { x: 4, y: 3 },
          { x: 1, y: 3 },
        ],
        label: 'Trapezium',
      },
    ];
    const picked = rng.pick(quads);
    return {
      prompt: `Identify the specific quadrilateral type shown.`,
      model: {
        solver: 'polygon',
        args: { vertices: picked.verts, query: 'quadrilateral-type' },
      },
      choices: buildUniqueChoices(
        { label: picked.label, value: { kind: 'text', value: picked.kind } },
        quads
          .filter((q) => q.kind !== picked.kind)
          .map((q) => ({
            label: q.label,
            value: { kind: 'text', value: q.kind },
          })),
        rng,
      ),
      stimulus: {
        kind: 'polygon',
        id: `poly-37b-${ctx.index}`,
        label: 'Quadrilateral figure',
        instructions:
          'Inspect parallel sides, equal side lengths, and right angles.',
        mode: 'guided',
        showAnswer: false,
        vertices: picked.verts,
        labels: ['A', 'B', 'C', 'D'],
        showSideLengths: true,
        showAngleMarks: true,
      },
      hints: [
        'Count how many pairs of opposite sides are parallel and check for 90° corners.',
        'A rectangle has 4 right angles; a parallelogram has 2 parallel pairs without right angles.',
      ],
      solution: [
        {
          text: `Side lengths and angles identify the shape as a ${picked.kind}.`,
          equation: picked.kind,
        },
      ],
    };
  },
});

export const genL37C = createObjectiveGenerator({
  objectiveId: 'L37-C',
  build: (ctx, rng) => {
    const cases: { verts: Point[]; rel: string; label: string }[] = [
      {
        verts: [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 5, y: 3 },
          { x: 0, y: 3 },
        ],
        rel: 'perpendicular-pairs',
        label: 'perpendicular edge pairs',
      },
      {
        verts: [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 7, y: 3 },
          { x: 2, y: 3 },
        ],
        rel: 'parallel-pairs',
        label: 'parallel edge pairs',
      },
    ];
    const picked = rng.pick(cases);
    const isPerp = picked.rel === 'perpendicular-pairs';
    return {
      prompt: `How many ${picked.label} does this quadrilateral have?`,
      model: {
        solver: 'polygon',
        args: {
          vertices: picked.verts,
          query: isPerp ? 'perpendicular-pairs' : 'parallel-pairs',
        },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'polygon',
        id: `poly-37c-${ctx.index}`,
        label: 'Edge pair check',
        instructions:
          'Count pairs of edges meeting at 90° (perpendicular) or staying equally apart (parallel).',
        mode: 'guided',
        showAnswer: false,
        vertices: picked.verts,
        labels: ['A', 'B', 'C', 'D'],
        showSideLengths: false,
        showAngleMarks: isPerp,
      },
      hints: [
        isPerp
          ? 'In a rectangle, each of the 4 corners joins 1 horizontal side and 1 vertical side at 90°.'
          : 'Opposite sides of a parallelogram stay parallel forever.',
        'Count distinct pairs carefully.',
      ],
      solution: [
        {
          text: isPerp
            ? 'A rectangle has 4 perpendicular corner edge pairs.'
            : 'A parallelogram has 2 pairs of parallel opposite sides.',
          equation: isPerp ? '4' : '2',
        },
      ],
    };
  },
});

export const genL38A = createObjectiveGenerator({
  objectiveId: 'L38-A',
  build: (ctx, rng) => {
    const polygons: { verts: Point[]; name: string; label: string }[] = [
      {
        verts: [
          { x: 0, y: 0 },
          { x: 3, y: 0 },
          { x: 1, y: 3 },
        ],
        name: 'triangle',
        label: 'Triangle (3 sides)',
      },
      {
        verts: [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 4, y: 3 },
          { x: 0, y: 3 },
        ],
        name: 'quadrilateral',
        label: 'Quadrilateral (4 sides)',
      },
      {
        verts: [
          { x: 1, y: 0 },
          { x: 3, y: 0 },
          { x: 4, y: 2 },
          { x: 2, y: 4 },
          { x: 0, y: 2 },
        ],
        name: 'pentagon',
        label: 'Pentagon (5 sides)',
      },
      {
        verts: [
          { x: 1, y: 0 },
          { x: 3, y: 0 },
          { x: 4, y: 2 },
          { x: 3, y: 4 },
          { x: 1, y: 4 },
          { x: 0, y: 2 },
        ],
        name: 'hexagon',
        label: 'Hexagon (6 sides)',
      },
    ];
    const picked = rng.pick(polygons);
    return {
      prompt: `Name this polygon by counting its straight sides.`,
      model: {
        solver: 'polygon',
        args: { vertices: picked.verts, query: 'name' },
      },
      choices: buildUniqueChoices(
        { label: picked.label, value: { kind: 'text', value: picked.name } },
        polygons
          .filter((p) => p.name !== picked.name)
          .map((p) => ({
            label: p.label,
            value: { kind: 'text', value: p.name },
          })),
        rng,
      ),
      stimulus: {
        kind: 'polygon',
        id: `poly-38a-${ctx.index}`,
        label: 'Polygon identification',
        instructions: 'Count every straight edge around the closed shape.',
        mode: 'guided',
        showAnswer: false,
        vertices: picked.verts,
        labels: [],
        showSideLengths: false,
        showAngleMarks: false,
      },
      hints: [
        '3 = triangle, 4 = quadrilateral, 5 = pentagon, 6 = hexagon.',
        'Mark one vertex and count edges all the way around.',
      ],
      solution: [
        {
          text: `Counting ${picked.verts.length} straight edges identifies a ${picked.name}.`,
          equation: picked.name,
        },
      ],
    };
  },
});

export const genL38B = createObjectiveGenerator({
  objectiveId: 'L38-B',
  build: (ctx, rng) => {
    const isReg = ctx.index % 2 === 0;
    const verts: Point[] = isReg
      ? [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 4, y: 4 },
          { x: 0, y: 4 },
        ]
      : [
          { x: 0, y: 0 },
          { x: 6, y: 0 },
          { x: 6, y: 3 },
          { x: 0, y: 3 },
        ];
    return {
      prompt: `Is this quadrilateral a regular polygon?`,
      model: { solver: 'polygon', args: { vertices: verts, query: 'regular' } },
      choices: buildUniqueChoices(
        {
          label: isReg ? 'Regular (all sides & angles equal)' : 'Irregular',
          value: { kind: 'boolean', value: isReg },
        },
        [
          {
            label: isReg ? 'Irregular' : 'Regular (all sides & angles equal)',
            value: { kind: 'boolean', value: !isReg },
          },
        ],
        rng,
      ),
      stimulus: {
        kind: 'polygon',
        id: `poly-38b-${ctx.index}`,
        label: 'Regular vs irregular check',
        instructions:
          'A regular polygon requires BOTH all sides equal and all interior angles equal.',
        mode: 'guided',
        showAnswer: false,
        vertices: verts,
        labels: ['A', 'B', 'C', 'D'],
        showSideLengths: true,
        showAngleMarks: true,
      },
      hints: [
        'Check whether all four sides have equal length AND all angles are equal.',
        'A square is regular; a non-square rectangle has unequal side lengths so it is irregular.',
      ],
      solution: [
        {
          text: isReg
            ? 'All sides are 4 units and all corners are 90°, so it is regular.'
            : 'Adjacent sides have different lengths (6 and 3), so it is irregular.',
          equation: String(isReg),
        },
      ],
    };
  },
});

export const genL38C = createObjectiveGenerator({
  objectiveId: 'L38-C',
  build: (ctx, rng) => {
    const shapes: { verts: Point[]; name: string; lines: number }[] = [
      {
        verts: [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 4, y: 4 },
          { x: 0, y: 4 },
        ],
        name: 'square',
        lines: 4,
      },
      {
        verts: [
          { x: 0, y: 0 },
          { x: 6, y: 0 },
          { x: 6, y: 3 },
          { x: 0, y: 3 },
        ],
        name: 'rectangle',
        lines: 2,
      },
      {
        verts: [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 2, y: 5 },
        ],
        name: 'isosceles triangle',
        lines: 1,
      },
    ];
    const picked = rng.pick(shapes);
    return {
      prompt: `How many lines of reflective symmetry does this ${picked.name} have?`,
      model: {
        solver: 'polygon',
        args: { vertices: picked.verts, query: 'symmetry-lines' },
      },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'polygon',
        id: `poly-38c-${ctx.index}`,
        label: 'Symmetry lines',
        instructions:
          'Count mirror fold lines where one half maps onto the other.',
        mode: 'guided',
        showAnswer: false,
        vertices: picked.verts,
        labels: [],
        showSideLengths: true,
        showAngleMarks: false,
      },
      hints: [
        'Test vertical, horizontal, and diagonal fold lines.',
        `Check whether folding along a diagonal matches edges cleanly.`,
      ],
      solution: [
        {
          text: `This ${picked.name} has ${picked.lines} line(s) of symmetry.`,
          equation: `${picked.lines}`,
        },
      ],
    };
  },
});

export const genL39A = createObjectiveGenerator({
  objectiveId: 'L39-A',
  build: (ctx, rng) => {
    const polyhedra: Exclude<SolidName, 'cylinder' | 'cone' | 'sphere'>[] = [
      'cube',
      'cuboid',
      'tetrahedron',
      'triangular-prism',
      'square-pyramid',
    ];
    const name = rng.pick(polyhedra);
    const query = rng.pick(['faces', 'edges', 'vertices'] as const);
    const counts = polyhedralCounts(name);
    const ans = counts[query];
    return {
      prompt: `How many ${query} does a ${name.replace('-', ' ')} have?`,
      model: { solver: 'solid', args: { name, query } },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'solid',
        id: `sol-39a-${ctx.index}`,
        label: `3D ${name}`,
        instructions: `Count the ${query} of the 3D solid.`,
        mode: 'guided',
        showAnswer: false,
        name,
        view: 'solid',
        dimensions: { width: 2, depth: 2, height: 2 },
        netTemplateId: null,
        netCells: [],
      },
      hints: [
        `Remember Euler's check for polyhedra: Faces + Vertices − Edges = 2.`,
        `Count base ${query} first, then side/top ${query}.`,
      ],
      solution: [
        {
          text: `A ${name.replace('-', ' ')} has ${ans} ${query}.`,
          equation: `${ans}`,
        },
      ],
    };
  },
});

export const genL39B = createObjectiveGenerator({
  objectiveId: 'L39-B',
  build: (ctx, rng) => {
    const curved: ('cylinder' | 'cone' | 'sphere')[] = [
      'cylinder',
      'cone',
      'sphere',
    ];
    const name = rng.pick(curved);
    const query = ctx.index % 2 === 0 ? 'flat-surfaces' : 'curved-surfaces';
    const flatCount = name === 'cylinder' ? 2 : name === 'cone' ? 1 : 0;
    const ans = query === 'flat-surfaces' ? flatCount : 1;
    return {
      prompt: `How many ${query === 'flat-surfaces' ? 'flat circular faces' : 'curved surfaces'} does a ${name} have?`,
      model: { solver: 'solid', args: { name, query } },
      grading: { form: 'integer' },
      stimulus: {
        kind: 'solid',
        id: `sol-39b-${ctx.index}`,
        label: `${name} surface count`,
        instructions: 'Distinguish flat circular faces from curved surfaces.',
        mode: 'guided',
        showAnswer: false,
        name,
        view: 'solid',
        dimensions: { width: 2, depth: 2, height: 2 },
        netTemplateId: null,
        netCells: [],
      },
      hints: [
        'A cylinder has 2 flat circular bases and 1 curved wrapper; a cone has 1 flat circular base and 1 curved surface.',
        'A sphere has 0 flat faces and 1 continuous curved surface.',
      ],
      solution: [
        {
          text: `A ${name} has ${ans} ${query.replace('-', ' ')}.`,
          equation: `${ans}`,
        },
      ],
    };
  },
});

export const genL39C = createObjectiveGenerator({
  objectiveId: 'L39-C',
  build: (ctx, rng) => {
    const solids: SolidName[] = [
      'triangular-prism',
      'square-pyramid',
      'tetrahedron',
      'cylinder',
      'cone',
    ];
    const name = rng.pick(solids);
    return {
      prompt: `Identify the 3D solid shown in the 3D diagram.`,
      model: { solver: 'solid', args: { name, query: 'name' } },
      choices: buildUniqueChoices(
        {
          label: name
            .replace('-', ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          value: { kind: 'text', value: name },
        },
        solids
          .filter((s) => s !== name)
          .map((s) => ({
            label: s.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            value: { kind: 'text', value: s },
          })),
        rng,
      ),
      stimulus: {
        kind: 'solid',
        id: `sol-39c-${ctx.index}`,
        label: 'Identify 3D solid',
        instructions:
          'Inspect the base shape and how faces taper or run parallel.',
        mode: 'guided',
        showAnswer: false,
        name,
        view: 'solid',
        dimensions: { width: 2, depth: 2, height: 2 },
        netTemplateId: null,
        netCells: [],
      },
      hints: [
        'Prisms have two parallel congruent ends; pyramids taper to a single apex.',
        'Check whether surfaces are flat polygons or curved.',
      ],
      solution: [
        {
          text: `The 3D solid shown is a ${name.replace('-', ' ')}.`,
          equation: name,
        },
      ],
    };
  },
});

export const genL40A = createObjectiveGenerator({
  objectiveId: 'L40-A',
  build: (ctx, rng) => {
    const bank: {
      templateId: string;
      shape: 'cube' | 'cuboid' | 'triangular-prism';
      label: string;
    }[] = [
      { templateId: 'cube-cross', shape: 'cube', label: 'Cube' },
      { templateId: 'cuboid-2x3x4', shape: 'cuboid', label: 'Cuboid' },
      {
        templateId: 'triangular-prism-345-l2',
        shape: 'triangular-prism',
        label: 'Triangular prism',
      },
    ];
    const picked = bank[ctx.index % bank.length];
    return {
      prompt: `Which 3D solid does this unfolded net fold to form?`,
      model: {
        solver: 'net',
        args: {
          shape: picked.shape,
          templateId: picked.templateId,
          cells: picked.shape === 'cube' ? SQUARE_NET_CELLS : [],
          query: 'solid',
          targetFaceId: 'A',
        },
      },
      bankKey: picked.templateId,
      choices: buildUniqueChoices(
        { label: picked.label, value: { kind: 'text', value: picked.shape } },
        bank
          .filter((b) => b.shape !== picked.shape)
          .map((b) => ({
            label: b.label,
            value: { kind: 'text', value: b.shape },
          })),
        rng,
      ),
      stimulus: {
        kind: 'solid',
        id: `sol-40a-${ctx.index}`,
        label: `Net ${picked.templateId}`,
        instructions: 'Examine the 2D faces to identify the folded 3D solid.',
        mode: 'guided',
        showAnswer: false,
        name: picked.shape,
        view: 'net',
        dimensions: { width: 2, depth: 3, height: 4 },
        netTemplateId: picked.templateId,
        netCells: picked.shape === 'cube' ? SQUARE_NET_CELLS : [],
      },
      hints: [
        'Count the faces and check their 2D shapes (all congruent squares, rectangles, or triangles + rectangles).',
        'Imagine folding the side flaps up 90° around the base face.',
      ],
      solution: [
        {
          text: `This net folds into a ${picked.label.toLowerCase()}.`,
          equation: picked.shape,
        },
      ],
    };
  },
});

export const genL40B = createObjectiveGenerator({
  objectiveId: 'L40-B',
  build: (ctx, rng) => {
    const faceIds = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
    const oppMap: Record<(typeof faceIds)[number], string> = {
      A: 'C',
      B: 'D',
      C: 'A',
      D: 'B',
      E: 'F',
      F: 'E',
    };
    const targetFaceId = rng.pick(faceIds);
    const ans = oppMap[targetFaceId];
    return {
      prompt: `When the cross cube net (strip A-B-C-D with wings E above B and F below B) folds into a cube, which face is opposite face ${targetFaceId}?`,
      model: {
        solver: 'net',
        args: {
          shape: 'cube',
          templateId: 'cube-cross',
          cells: SQUARE_NET_CELLS,
          query: 'opposite-face',
          targetFaceId,
        },
      },
      grading: { form: 'canonical-text' },
      choices: buildUniqueChoices(
        { label: `Face ${ans}`, value: { kind: 'text', value: ans } },
        faceIds
          .filter((f) => f !== ans && f !== targetFaceId)
          .slice(0, 3)
          .map((f) => ({
            label: `Face ${f}`,
            value: { kind: 'text', value: f },
          })),
        rng,
      ),
      stimulus: {
        kind: 'solid',
        id: `sol-40b-${ctx.index}`,
        label: 'Cube net opposite faces',
        instructions:
          'Opposite faces in a straight strip are separated by one intermediate face.',
        mode: 'guided',
        showAnswer: false,
        name: 'cube',
        view: 'net',
        dimensions: { width: 1, depth: 1, height: 1 },
        netTemplateId: 'cube-cross',
        netCells: SQUARE_NET_CELLS,
      },
      hints: [
        'Keep face B flat as the bottom base and fold adjacent faces A, C, D, E, F upright.',
        'Two squares separated by exactly one square in a straight strip become opposite!',
      ],
      solution: [
        {
          text: `Folding around base B puts face ${ans} opposite face ${targetFaceId}.`,
          equation: `${targetFaceId} <-> ${ans}`,
        },
      ],
    };
  },
});

export const genL40C = createObjectiveGenerator({
  objectiveId: 'L40-C',
  build: (ctx, rng) => {
    const validSix: Point[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
      { x: 2, y: 1 },
      { x: 0, y: -1 },
    ];
    const invalidSix: Point[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
      { x: 4, y: 0 },
      { x: 1, y: 1 },
    ];
    const isValid = ctx.index % 2 === 0;
    const cells = isValid ? validSix : invalidSix;
    return {
      prompt: `Decide whether this 6-square arrangement folds into a closed cube without overlapping faces.`,
      model: {
        solver: 'net',
        args: {
          shape: 'cube',
          templateId: 'cube-cross',
          cells,
          query: 'valid',
          targetFaceId: 'A',
        },
      },
      choices: buildUniqueChoices(
        {
          label: isValid ? 'Valid cube net' : 'Not a cube net (faces collide)',
          value: { kind: 'boolean', value: isValid },
        },
        [
          {
            label: isValid
              ? 'Not a cube net (faces collide)'
              : 'Valid cube net',
            value: { kind: 'boolean', value: !isValid },
          },
        ],
        rng,
      ),
      stimulus: {
        kind: 'solid',
        id: `sol-40c-${ctx.index}`,
        label: 'Cube net validity check',
        instructions: 'Track whether any two squares land on the same face.',
        mode: 'guided',
        showAnswer: false,
        name: 'cube',
        view: 'net',
        dimensions: { width: 1, depth: 1, height: 1 },
        netTemplateId: 'cube-cross',
        netCells: cells,
      },
      hints: [
        'Five squares in a straight line always overlap the 5th square onto the 1st square!',
        'A valid cube net has 6 distinct faces folding to all 6 box orientations.',
      ],
      solution: [
        {
          text: isValid
            ? 'All 6 squares fold cleanly onto distinct cube faces.'
            : 'Five squares in a row cause overlapping faces, so it cannot fold into a cube.',
          equation: String(isValid),
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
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
];
