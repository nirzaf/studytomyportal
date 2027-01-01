import type { PracticeGenerator } from '../../curriculum/types';
import { createObjectiveGenerator } from '../generator-helper';

export const genL43A = createObjectiveGenerator({
  objectiveId: 'L43-A',
  build: (ctx, rng) => {
    const mirrorAt = rng.int(4, 6);
    const px = mirrorAt - rng.int(1, 3);
    const py = rng.int(2, 8);
    const refX = 2 * mirrorAt - px;
    return {
      prompt: `Reflect point P(${px}, ${py}) across the vertical mirror line x = ${mirrorAt}. Enter the image point (x, y).`,
      model: {
        solver: 'coordinates',
        args: {
          points: [{ x: px, y: py }],
          query: 'reflect',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'x', at: mirrorAt },
        },
      },
      stimulus: {
        kind: 'coordinates',
        id: `coord-43a-${ctx.index}`,
        label: 'Vertical mirror reflection',
        instructions:
          'Measure horizontal distance from the point to the mirror line, then step equally past it.',
        mode: 'guided',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [{ id: 'P', point: { x: px, y: py } }],
        mirror: { axis: 'x', at: mirrorAt },
      },
      hints: [
        `Vertical reflection keeps the y-coordinate (${py}) unchanged.`,
        `Distance from ${px} to mirror line x = ${mirrorAt} is ${mirrorAt - px}; step ${mirrorAt - px} units past x = ${mirrorAt}.`,
      ],
      solution: [
        {
          text: `Reflected point is (${refX}, ${py}).`,
          equation: `(${refX}, ${py})`,
        },
      ],
    };
  },
});

export const genL43B = createObjectiveGenerator({
  objectiveId: 'L43-B',
  build: (ctx, rng) => {
    const mirrorY = rng.int(4, 6);
    const x1 = rng.int(1, 4);
    const y1 = mirrorY - rng.int(1, 3);
    const x2 = x1 + rng.int(2, 3);
    const y2 = mirrorY - rng.int(1, 2);
    const r1 = { x: x1, y: 2 * mirrorY - y1 };
    const r2 = { x: x2, y: 2 * mirrorY - y2 };
    return {
      prompt: `Reflect segment A(${x1}, ${y1}) to B(${x2}, ${y2}) across the horizontal mirror line y = ${mirrorY}. Enter A', B' as "(x1, y1), (x2, y2)".`,
      model: {
        solver: 'coordinates',
        args: {
          points: [
            { x: x1, y: y1 },
            { x: x2, y: y2 },
          ],
          query: 'reflect',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'y', at: mirrorY },
        },
      },
      stimulus: {
        kind: 'coordinates',
        id: `coord-43b-${ctx.index}`,
        label: 'Horizontal reflection',
        instructions:
          'A horizontal mirror line flips vertically across y = ' +
          mirrorY +
          '.',
        mode: 'guided',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [
          { id: 'A', point: { x: x1, y: y1 } },
          { id: 'B', point: { x: x2, y: y2 } },
        ],
        mirror: { axis: 'y', at: mirrorY },
      },
      hints: [
        'Horizontal mirror reflection leaves x-coordinates unchanged.',
        `Reflect each point perpendicular distance above/below y = ${mirrorY}.`,
      ],
      solution: [
        {
          text: `Images are (${r1.x}, ${r1.y}) and (${r2.x}, ${r2.y}).`,
          equation: `(${r1.x}, ${r1.y}), (${r2.x}, ${r2.y})`,
        },
      ],
    };
  },
});

export const genL43C = createObjectiveGenerator({
  objectiveId: 'L43-C',
  build: (ctx, rng) => {
    const mirrorAt = rng.int(4, 6);
    const px =
      ctx.index % 2 === 0 ? mirrorAt - rng.int(1, 3) : mirrorAt + rng.int(1, 3);
    const py = rng.int(2, 8);
    const dist = Math.abs(px - mirrorAt);
    const side = px < mirrorAt ? 'left' : 'right';
    return {
      prompt: `Point P(${px}, ${py}) lies near a vertical mirror at x = ${mirrorAt}. Enter its perpendicular distance in cm and side ("left", "right", or "on-mirror"), comma-separated.`,
      model: {
        solver: 'coordinates',
        args: {
          points: [{ x: px, y: py }],
          query: 'reflect-distance',
          vector: { x: 0, y: 0 },
          mirror: { axis: 'x', at: mirrorAt },
        },
      },
      grading: {
        parts: [
          {
            form: 'integer',
            requiredUnit: 'cm',
            decimalPlaces: null,
            requiredNumerator: null,
            requiredDenominator: null,
            absoluteTolerance: { n: 0, d: 1 },
            parts: [],
            marks: 1,
          },
          {
            form: 'canonical-text',
            requiredUnit: null,
            decimalPlaces: null,
            requiredNumerator: null,
            requiredDenominator: null,
            absoluteTolerance: { n: 0, d: 1 },
            parts: [],
            marks: 1,
          },
        ],
      },
      hints: [
        `Subtract x-values to measure horizontal distance from x = ${mirrorAt}.`,
        `Values smaller than ${mirrorAt} sit to the left; larger sit to the right.`,
      ],
      solution: [
        {
          text: `Distance is ${dist} cm to the ${side}.`,
          equation: `${dist} cm, ${side}`,
        },
      ],
    };
  },
});

export const genL44A = createObjectiveGenerator({
  objectiveId: 'L44-A',
  build: (ctx, rng) => {
    const px = rng.int(2, 5);
    const py = rng.int(2, 5);
    const dx = rng.pick([-2, -1, 1, 2, 3, 4]);
    const dy = rng.pick([-2, -1, 1, 2, 3, 4]);
    const dirX = dx >= 0 ? `${dx} right` : `${Math.abs(dx)} left`;
    const dirY = dy >= 0 ? `${dy} up` : `${Math.abs(dy)} down`;
    return {
      prompt: `Translate point P(${px}, ${py}) by ${dirX} and ${dirY}. Enter the new coordinates (x, y).`,
      model: {
        solver: 'coordinates',
        args: {
          points: [{ x: px, y: py }],
          query: 'translate',
          vector: { x: dx, y: dy },
          mirror: { axis: 'x', at: 0 },
        },
      },
      stimulus: {
        kind: 'coordinates',
        id: `coord-44a-${ctx.index}`,
        label: 'Point translation',
        instructions: 'Add horizontal shift to x and vertical shift to y.',
        mode: 'guided',
        showAnswer: false,
        xMin: 0,
        xMax: 10,
        yMin: 0,
        yMax: 10,
        gridVisible: true,
        points: [{ id: 'P', point: { x: px, y: py } }],
        mirror: null,
      },
      hints: [
        `Right adds to x, left subtracts from x.`,
        `Up adds to y, down subtracts from y.`,
      ],
      solution: [
        {
          text: `(${px} + (${dx}), ${py} + (${dy})) = (${px + dx}, ${py + dy}).`,
          equation: `(${px + dx}, ${py + dy})`,
        },
      ],
    };
  },
});

export const genL44B = createObjectiveGenerator({
  objectiveId: 'L44-B',
  build: (ctx, rng) => {
    const a = { x: rng.int(1, 4), y: rng.int(1, 4) };
    const b = { x: a.x + 2, y: a.y + 1 };
    const dx = rng.int(1, 3);
    const dy = rng.int(1, 3);
    return {
      prompt: `Translate both vertices A(${a.x}, ${a.y}) and B(${b.x}, ${b.y}) right ${dx} and up ${dy}. Enter "(x1, y1), (x2, y2)".`,
      model: {
        solver: 'coordinates',
        args: {
          points: [a, b],
          query: 'translate',
          vector: { x: dx, y: dy },
          mirror: { axis: 'x', at: 0 },
        },
      },
      hints: [
        `Apply the exact same translation (+${dx}, +${dy}) to BOTH A and B.`,
        'Notice shape size and orientation never change under translation.',
      ],
      solution: [
        {
          text: `A'(${a.x + dx}, ${a.y + dy}), B'(${b.x + dx}, ${b.y + dy}).`,
          equation: `(${a.x + dx}, ${a.y + dy}), (${b.x + dx}, ${b.y + dy})`,
        },
      ],
    };
  },
});

export const genL44C = createObjectiveGenerator({
  objectiveId: 'L44-C',
  build: (ctx, rng) => {
    const pStart = { x: rng.int(3, 6), y: rng.int(3, 6) };
    const dx = rng.pick([-2, 2, 3]);
    const dy = rng.pick([-2, 1, 3]);
    const pEnd = { x: pStart.x + dx, y: pStart.y + dy };
    return {
      prompt: `Point A(${pEnd.x}, ${pEnd.y}) resulted from translating a point ${dx >= 0 ? `${dx} right` : `${Math.abs(dx)} left`} and ${dy >= 0 ? `${dy} up` : `${Math.abs(dy)} down`}. Reverse the translation to find the starting coordinates (x, y).`,
      model: {
        solver: 'coordinates',
        args: {
          points: [pEnd],
          query: 'translate',
          vector: { x: -dx, y: -dy },
          mirror: { axis: 'x', at: 0 },
        },
      },
      hints: [
        'Undo a translation by reversing the horizontal and vertical shifts.',
        `Compute (${pEnd.x} - (${dx}), ${pEnd.y} - (${dy})).`,
      ],
      solution: [
        {
          text: `Starting position was (${pStart.x}, ${pStart.y}).`,
          equation: `(${pStart.x}, ${pStart.y})`,
        },
      ],
    };
  },
});

export const generators: readonly PracticeGenerator[] = [
  genL43A,
  genL43B,
  genL43C,
  genL44A,
  genL44B,
  genL44C,
];
