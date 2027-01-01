import type { PracticeGenerator } from '../../curriculum/types';
import {
  buildUniqueChoices,
  createObjectiveGenerator,
} from '../generator-helper';

export const genL41A = createObjectiveGenerator({
  objectiveId: 'L41-A',
  build: (ctx, rng) => {
    const x = rng.int(1, 9);
    const y = rng.int(1, 9);
    return {
      prompt: `Read the coordinates (x, y) of point A marked on the first-quadrant grid (comma-separated: x, y).`,
      model: {
        solver: 'coordinates',
        args: {
          points: [{ x, y }],
          query: 'read',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'x', at: 0 },
        },
      },
      stimulus: {
        kind: 'coordinates',
        id: `coord-41a-${ctx.index}`,
        label: 'First quadrant coordinates',
        instructions:
          'Move along the horizontal x-axis first, then up the vertical y-axis.',
        mode: 'guided',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [{ id: 'A', point: { x, y } }],
        mirror: null,
      },
      hints: [
        'Along the corridor first (x-coordinate), then up the stairs (y-coordinate).',
        `Read down to the x-axis (${x}) and across to the y-axis (${y}).`,
      ],
      solution: [
        {
          text: `Point A sits at x = ${x}, y = ${y}, written (${x}, ${y}).`,
          equation: `${x}, ${y}`,
        },
      ],
    };
  },
});

export const genL41B = createObjectiveGenerator({
  objectiveId: 'L41-B',
  build: (ctx, rng) => {
    const x = rng.int(2, 9);
    const y = rng.int(1, 9);
    return {
      prompt: `Plot or enter the point (${x}, ${y}) on the first-quadrant coordinate grid.`,
      model: {
        solver: 'coordinates',
        args: {
          points: [{ x, y }],
          query: 'plot',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'x', at: 0 },
        },
      },
      stimulus: {
        kind: 'coordinates',
        id: `coord-41b-${ctx.index}`,
        label: `Plot (${x}, ${y})`,
        instructions: `Place point P at x = ${x}, y = ${y}.`,
        mode: 'guided',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [],
        mirror: null,
      },
      hints: [
        `Start at (0, 0), move right ${x} units along the x-axis.`,
        `Move straight up ${y} units to mark (${x}, ${y}).`,
      ],
      solution: [
        {
          text: `Coordinates (${x}, ${y}) go right ${x} and up ${y}.`,
          equation: `(${x}, ${y})`,
        },
      ],
    };
  },
});

export const genL41C = createObjectiveGenerator({
  objectiveId: 'L41-C',
  build: (ctx, rng) => {
    const kind = ctx.index % 4;
    const pt =
      kind === 0
        ? { x: 0, y: 0 }
        : kind === 1
          ? { x: rng.int(1, 8), y: 0 }
          : kind === 2
            ? { x: 0, y: rng.int(1, 8) }
            : { x: rng.int(1, 8), y: rng.int(1, 8) };
    const ans =
      kind === 0
        ? 'origin'
        : kind === 1
          ? 'x-axis'
          : kind === 2
            ? 'y-axis'
            : 'interior';
    const labels: Record<string, string> = {
      origin: 'At the origin (0, 0)',
      'x-axis': 'On the horizontal x-axis',
      'y-axis': 'On the vertical y-axis',
      interior: 'Inside the first quadrant interior',
    };
    return {
      prompt: `Where does the point (${pt.x}, ${pt.y}) lie on the coordinate grid?`,
      model: {
        solver: 'coordinates',
        args: {
          points: [pt],
          query: 'axis-category',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'x', at: 0 },
        },
      },
      choices: buildUniqueChoices(
        { label: labels[ans], value: { kind: 'text', value: ans } },
        (['origin', 'x-axis', 'y-axis', 'interior'] as const)
          .filter((k) => k !== ans)
          .map((k) => ({
            label: labels[k],
            value: { kind: 'text', value: k },
          })),
        rng,
      ),
      stimulus: {
        kind: 'coordinates',
        id: `coord-41c-${ctx.index}`,
        label: 'Axis & origin position',
        instructions: 'Notice which coordinate is zero.',
        mode: 'guided',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [{ id: 'P', point: pt }],
        mirror: null,
      },
      hints: [
        'Points on the x-axis always have y = 0; points on the y-axis always have x = 0.',
        'Both zero gives the origin (0, 0).',
      ],
      solution: [
        {
          text: `(${pt.x}, ${pt.y}) lies ${labels[ans].toLowerCase()}.`,
          equation: ans,
        },
      ],
    };
  },
});

export const genL42A = createObjectiveGenerator({
  objectiveId: 'L42-A',
  build: (ctx, rng) => {
    const x0 = rng.int(1, 5);
    const y0 = rng.int(1, 5);
    const w = rng.int(2, 4);
    const h = rng.int(2, 4);
    const pts = [
      { x: x0, y: y0 },
      { x: x0 + w, y: y0 },
      { x: x0 + w, y: y0 + h },
    ];
    return {
      prompt: `Three corners of an axis-aligned rectangle in order are (${pts[0].x}, ${pts[0].y}), (${pts[1].x}, ${pts[1].y}), and (${pts[2].x}, ${pts[2].y}). Find the missing fourth corner (x, y).`,
      model: {
        solver: 'coordinates',
        args: {
          points: pts,
          query: 'missing-rectangle',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'x', at: 0 },
        },
      },
      stimulus: {
        kind: 'coordinates',
        id: `coord-42a-${ctx.index}`,
        label: 'Missing rectangle vertex',
        instructions: 'Opposite sides are parallel to the x-axis and y-axis.',
        mode: 'guided',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: pts.map((p, i) => ({ id: ['A', 'B', 'C'][i], point: p })),
        mirror: null,
      },
      hints: [
        'In an axis-aligned rectangle, the missing corner shares its x-coordinate with one corner and its y-coordinate with the other.',
        `Match x = ${x0} and y = ${y0 + h}.`,
      ],
      solution: [
        {
          text: `The missing vertex completing the rectangle is (${x0}, ${y0 + h}).`,
          equation: `(${x0}, ${y0 + h})`,
        },
      ],
    };
  },
});

export const genL42B = createObjectiveGenerator({
  objectiveId: 'L42-B',
  build: (ctx, rng) => {
    const x0 = rng.int(1, 4);
    const y0 = rng.int(1, 4);
    const w = rng.int(2, 5);
    const h = rng.int(2, 5);
    return {
      prompt: `A rectangle has bottom-left corner (${x0}, ${y0}), width ${w}, and height ${h}. List its four corners in order from (${x0}, ${y0}) anti-clockwise: (x1, y1), (x2, y2), (x3, y3), (x4, y4).`,
      model: {
        solver: 'coordinates',
        args: {
          points: [{ x: x0, y: y0 }],
          query: 'rectangle',
          vector: { x: w, y: h },
          mirror: { axis: 'x', at: 0 },
        },
      },
      hints: [
        `Bottom-right shifts right by ${w} -> (${x0 + w}, ${y0}).`,
        `Top corners shift up by ${h} -> (${x0 + w}, ${y0 + h}) and (${x0}, ${y0 + h}).`,
      ],
      solution: [
        {
          text: `Vertices: (${x0}, ${y0}), (${x0 + w}, ${y0}), (${x0 + w}, ${y0 + h}), (${x0}, ${y0 + h}).`,
          equation: null,
        },
      ],
    };
  },
});

export const genL42C = createObjectiveGenerator({
  objectiveId: 'L42-C',
  build: (ctx, rng) => {
    const horizontal = ctx.index % 2 === 0;
    const a = horizontal
      ? { x: rng.int(1, 4), y: rng.int(2, 7) }
      : { x: rng.int(2, 7), y: rng.int(1, 4) };
    const len = rng.int(3, 6);
    const b = horizontal ? { x: a.x + len, y: a.y } : { x: a.x, y: a.y + len };
    return {
      prompt: `Find the side length between coordinate corners (${a.x}, ${a.y}) and (${b.x}, ${b.y}).`,
      model: {
        solver: 'coordinates',
        args: {
          points: [a, b],
          query: 'side-length',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'x', at: 0 },
        },
      },
      grading: { form: 'integer' },
      hints: [
        horizontal
          ? 'Notice the y-coordinates match — subtract the x-coordinates.'
          : 'Notice the x-coordinates match — subtract the y-coordinates.',
        'Length is always positive.',
      ],
      solution: [
        {
          text: `Distance = ${len} grid units.`,
          equation: `${len}`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL41A,
  genL41B,
  genL41C,
  genL42A,
  genL42B,
  genL42C,
];
