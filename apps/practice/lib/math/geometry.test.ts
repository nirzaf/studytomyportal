import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  polyhedralCounts,
  solveArea,
  solveCoordinates,
  solveLineRelation,
  solvePerimeter,
  solvePolygon,
  solveSolid,
} from './geometry';

test('perimeter, area, lineRelation, polygon, and solid solvers', () => {
  assert.deepEqual(
    solvePerimeter({
      vertices: [
        { x: 0, y: 0 },
        { x: 8, y: 0 },
        { x: 8, y: 5 },
        { x: 0, y: 5 },
      ],
      unit: 'cm',
    }),
    { kind: 'rational', value: { n: 26, d: 1 }, unit: 'cm' },
  );
  assert.deepEqual(
    solveArea({
      vertices: [
        { x: 0, y: 0 },
        { x: 9, y: 0 },
        { x: 9, y: 4 },
        { x: 0, y: 4 },
      ],
      unit: 'cm2',
    }),
    { kind: 'rational', value: { n: 36, d: 1 }, unit: 'cm2' },
  );
  // Reject bow-tie self-crossing polygon
  assert.throws(
    () =>
      solveArea({
        vertices: [
          { x: 0, y: 0 },
          { x: 4, y: 4 },
          { x: 4, y: 0 },
          { x: 0, y: 4 },
        ],
        unit: 'cm2',
      }),
    RangeError,
  );

  assert.deepEqual(
    solveLineRelation({ a: { x: 1, y: 0 }, b: { x: 0, y: 1 } }),
    { kind: 'text', value: 'perpendicular' },
  );
  assert.deepEqual(
    solveLineRelation({ a: { x: 1, y: 1 }, b: { x: 2, y: 1 } }),
    { kind: 'text', value: 'neither' },
  );

  assert.deepEqual(
    solvePolygon({
      vertices: [
        { x: 0, y: 0 },
        { x: 6, y: 0 },
        { x: 6, y: 3 },
        { x: 0, y: 3 },
      ],
      query: 'quadrilateral-type',
    }),
    { kind: 'text', value: 'rectangle' },
  );
  assert.deepEqual(
    solvePolygon({
      vertices: [
        { x: 0, y: 0 },
        { x: 6, y: 0 },
        { x: 6, y: 3 },
        { x: 0, y: 3 },
      ],
      query: 'symmetry-lines',
    }),
    { kind: 'rational', value: { n: 2, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(
    solvePolygon({
      vertices: [
        { x: 0, y: 0 },
        { x: 4, y: 0 },
        { x: 4, y: 4 },
        { x: 0, y: 4 },
      ],
      query: 'symmetry-lines',
    }),
    { kind: 'rational', value: { n: 4, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(
    solvePolygon({
      vertices: [
        { x: 0, y: 0 },
        { x: 3, y: 4 },
        { x: 8, y: 4 },
        { x: 5, y: 0 },
      ],
      query: 'regular',
    }),
    { kind: 'boolean', value: false },
  );

  assert.deepEqual(polyhedralCounts('triangular-prism'), {
    faces: 5,
    edges: 9,
    vertices: 6,
  });
  assert.deepEqual(polyhedralCounts('cube'), {
    faces: 6,
    edges: 12,
    vertices: 8,
  });
  assert.deepEqual(polyhedralCounts('square-pyramid'), {
    faces: 5,
    edges: 8,
    vertices: 5,
  });
  assert.deepEqual(polyhedralCounts('tetrahedron'), {
    faces: 4,
    edges: 6,
    vertices: 4,
  });
  assert.throws(
    () => solveSolid({ name: 'cylinder', query: 'edges' }),
    RangeError,
  );
});

test('coordinate solvers handle reading, rectangle completion, reflection, and translation', () => {
  assert.deepEqual(
    solveCoordinates({
      points: [
        { x: 1, y: 1 },
        { x: 5, y: 1 },
        { x: 5, y: 4 },
      ],
      query: 'missing-rectangle',
      vector: { x: 0, y: 0 },
      mirror: { axis: 'x', at: 0 },
    }),
    { kind: 'points', values: [{ x: 1, y: 4 }], ordered: true },
  );
  assert.deepEqual(
    solveCoordinates({
      points: [{ x: 2, y: 2 }],
      query: 'reflect',
      vector: { x: 0, y: 0 },
      mirror: { axis: 'x', at: 5 },
    }),
    { kind: 'points', values: [{ x: 8, y: 2 }], ordered: true },
  );
  assert.deepEqual(
    solveCoordinates({
      points: [{ x: 0, y: 7 }],
      query: 'axis-category',
      vector: { x: 0, y: 0 },
      mirror: { axis: 'x', at: 0 },
    }),
    { kind: 'text', value: 'y-axis' },
  );
  assert.deepEqual(
    solveCoordinates({
      points: [{ x: 4, y: 5 }],
      query: 'translate',
      vector: { x: 3, y: -2 },
      mirror: { axis: 'x', at: 0 },
    }),
    { kind: 'points', values: [{ x: 7, y: 3 }], ordered: true },
  );
});
