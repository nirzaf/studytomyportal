import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  foldNetFaces,
  foldCubeCells,
  NET_TEMPLATES,
  netSurfaceArea,
  oppositeFace,
  solveNet,
  validateNet,
} from './nets';

test('hinged net folds preserve every shared edge from flat through 3D', () => {
  for (const template of Object.values(NET_TEMPLATES)) {
    const flat = foldNetFaces(template, 0);
    assert.equal(flat.length, template.faces.length);
    for (let faceIndex = 0; faceIndex < template.faces.length; faceIndex += 1) {
      const face = template.faces[faceIndex];
      for (
        let vertexIndex = 0;
        vertexIndex < face.vertices.length;
        vertexIndex += 1
      ) {
        const point = flat[faceIndex].vertices[vertexIndex];
        assert.ok(Math.abs(point[0] - face.vertices[vertexIndex].x) < 1e-8);
        assert.ok(Math.abs(point[1] - face.vertices[vertexIndex].y) < 1e-8);
        assert.ok(Math.abs(point[2]) < 1e-8);
      }
    }

    const folded = foldNetFaces(template, 1);
    for (const hinge of template.hinges) {
      const aSource = template.faces.find((face) => face.id === hinge.aFaceId)!;
      const bSource = template.faces.find((face) => face.id === hinge.bFaceId)!;
      const a = folded.find((face) => face.id === hinge.aFaceId)!;
      const b = folded.find((face) => face.id === hinge.bFaceId)!;
      const a0 = aSource.vertices[hinge.aEdge];
      const a1 = aSource.vertices[(hinge.aEdge + 1) % aSource.vertices.length];
      const b0 = bSource.vertices[hinge.bEdge];
      const b1 = bSource.vertices[(hinge.bEdge + 1) % bSource.vertices.length];
      const edgeVertex = (
        source: typeof aSource,
        foldedFace: typeof a,
        point: { x: number; y: number },
      ) => {
        const index = source.vertices.findIndex(
          (vertex) =>
            Math.abs(vertex.x - point.x) < 1e-8 &&
            Math.abs(vertex.y - point.y) < 1e-8,
        );
        return foldedFace.vertices[index];
      };
      for (const endpoint of [a0, a1]) {
        const av = edgeVertex(aSource, a, endpoint);
        const bv = edgeVertex(bSource, b, endpoint);
        assert.ok(
          Math.hypot(av[0] - bv[0], av[1] - bv[1], av[2] - bv[2]) < 1e-7,
        );
      }
      assert.ok(pointsMatchEither(a0, a1, b0, b1));
    }
    const normals = new Set(
      folded.map((face) => {
        const [a, b, c] = face.vertices;
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n = [
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0],
        ].map((value) => Math.round(value * 1e6) / 1e6);
        return n.join(',');
      }),
    );
    assert.equal(
      normals.size,
      template.faces.length,
      `${template.id} has unfolded or overlapping faces`,
    );
  }
});

function pointsMatchEither(
  a0: { x: number; y: number },
  a1: { x: number; y: number },
  b0: { x: number; y: number },
  b1: { x: number; y: number },
): boolean {
  const same = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.abs(a.x - b.x) < 1e-8 && Math.abs(a.y - b.y) < 1e-8;
  return (same(a0, b0) && same(a1, b1)) || (same(a0, b1) && same(a1, b0));
}

test('net templates have valid reversed hinges, surface areas, and mesh correspondences', () => {
  assert.equal(validateNet(NET_TEMPLATES['cube-cross']), true);
  assert.equal(validateNet(NET_TEMPLATES['cuboid-2x3x4']), true);
  assert.equal(validateNet(NET_TEMPLATES['triangular-prism-345-l2']), true);

  assert.equal(netSurfaceArea(NET_TEMPLATES['cube-cross']), 6);
  assert.equal(netSurfaceArea(NET_TEMPLATES['cuboid-2x3x4']), 52);
  assert.equal(netSurfaceArea(NET_TEMPLATES['triangular-prism-345-l2']), 36);

  const totalHinges =
    NET_TEMPLATES['cube-cross'].hinges.length +
    NET_TEMPLATES['cuboid-2x3x4'].hinges.length +
    NET_TEMPLATES['triangular-prism-345-l2'].hinges.length;
  assert.equal(totalHinges, 14);
});

test('cube net folding validates cross, rejects 2x3, preserves under rotation/translation, and finds opposite faces', () => {
  const cross = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 3, y: 0 },
    { x: 1, y: 1 },
    { x: 1, y: -1 },
  ];
  assert.equal(foldCubeCells(cross).valid, true);

  // Rotate 90 deg and translate by (3, 4)
  const rotatedTranslated = cross.map((p) => ({ x: -p.y + 3, y: p.x + 4 }));
  assert.equal(foldCubeCells(rotatedTranslated).valid, true);

  const twoByThree = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ];
  assert.equal(foldCubeCells(twoByThree).valid, false);

  // Disconnected and duplicate cells rejected
  assert.equal(
    foldCubeCells([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
      { x: 1, y: 1 },
      { x: 10, y: 10 },
    ]).valid,
    false,
  );
  assert.equal(
    foldCubeCells([
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: -1 },
    ]).valid,
    false,
  );

  assert.equal(oppositeFace('cube-cross', 'A'), 'C');
  assert.equal(oppositeFace('cube-cross', 'B'), 'D');
  assert.equal(oppositeFace('cube-cross', 'E'), 'F');

  assert.deepEqual(
    solveNet({
      shape: 'triangular-prism',
      templateId: 'triangular-prism-345-l2',
      cells: [],
      query: 'solid',
      targetFaceId: '',
    }),
    { kind: 'text', value: 'triangular-prism' },
  );
});
