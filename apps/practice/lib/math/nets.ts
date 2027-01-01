import type {
  AnswerValue,
  NetFace,
  NetTemplate,
  Point,
  ProblemArguments,
} from '../curriculum/types';
import { geoEps, POLYHEDRAL_MESHES, validateSimplePolygon } from './geometry';
import { rational } from './rational';

function makeStripNet(
  id: string,
  shape: 'cube' | 'cuboid',
  a: number,
  b: number,
  c: number,
): NetTemplate {
  const x0 = 0;
  const x1 = a;
  const x2 = a + b;
  const x3 = 2 * a + b;
  const x4 = 2 * a + 2 * b;
  const rect = (
    faceId: string,
    left: number,
    right: number,
    bot: number,
    top: number,
  ): NetFace => ({
    id: faceId,
    vertices: [
      { x: left, y: bot },
      { x: right, y: bot },
      { x: right, y: top },
      { x: left, y: top },
    ],
  });

  return {
    id,
    shape,
    faces: [
      rect('A', x0, x1, 0, c),
      rect('B', x1, x2, 0, c),
      rect('C', x2, x3, 0, c),
      rect('D', x3, x4, 0, c),
      rect('E', a, a + b, c, c + a),
      rect('F', a, a + b, -a, 0),
    ],
    hinges: [
      { aFaceId: 'A', aEdge: 1, bFaceId: 'B', bEdge: 3 },
      { aFaceId: 'B', aEdge: 1, bFaceId: 'C', bEdge: 3 },
      { aFaceId: 'C', aEdge: 1, bFaceId: 'D', bEdge: 3 },
      { aFaceId: 'B', aEdge: 2, bFaceId: 'E', bEdge: 0 },
      { aFaceId: 'B', aEdge: 0, bFaceId: 'F', bEdge: 2 },
    ],
  };
}

export const NET_TEMPLATES: Readonly<Record<string, NetTemplate>> = {
  'cube-cross': makeStripNet('cube-cross', 'cube', 1, 1, 1),
  'cuboid-2x3x4': makeStripNet('cuboid-2x3x4', 'cuboid', 2, 3, 4),
  'triangular-prism-345-l2': {
    id: 'triangular-prism-345-l2',
    shape: 'triangular-prism',
    faces: [
      {
        id: 'R3',
        vertices: [
          { x: 0, y: 0 },
          { x: 3, y: 0 },
          { x: 3, y: 2 },
          { x: 0, y: 2 },
        ],
      },
      {
        id: 'R4',
        vertices: [
          { x: 3, y: 0 },
          { x: 7, y: 0 },
          { x: 7, y: 2 },
          { x: 3, y: 2 },
        ],
      },
      {
        id: 'R5',
        vertices: [
          { x: 7, y: 0 },
          { x: 12, y: 0 },
          { x: 12, y: 2 },
          { x: 7, y: 2 },
        ],
      },
      {
        id: 'Ttop',
        vertices: [
          { x: 3, y: 2 },
          { x: 7, y: 2 },
          { x: 3, y: 5 },
        ],
      },
      {
        id: 'Tbottom',
        vertices: [
          { x: 3, y: 0 },
          { x: 3, y: -3 },
          { x: 7, y: 0 },
        ],
      },
    ],
    hinges: [
      { aFaceId: 'R3', aEdge: 1, bFaceId: 'R4', bEdge: 3 },
      { aFaceId: 'R4', aEdge: 1, bFaceId: 'R5', bEdge: 3 },
      { aFaceId: 'R4', aEdge: 2, bFaceId: 'Ttop', bEdge: 0 },
      { aFaceId: 'R4', aEdge: 0, bFaceId: 'Tbottom', bEdge: 2 },
    ],
  },
};

type Vec3 = readonly [number, number, number];

export interface FoldedNetFace {
  id: string;
  vertices: readonly Vec3[];
}

interface FaceTransform {
  origin: Vec3;
  u: Vec3;
  v: Vec3;
}

function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scale3(v: Vec3, factor: number): Vec3 {
  return [v[0] * factor, v[1] * factor, v[2] * factor];
}

function subtract3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function unit3(v: Vec3): Vec3 {
  const length = Math.hypot(...v);
  if (!length) throw new RangeError('A net hinge must have positive length.');
  return scale3(v, 1 / length);
}

function rotateAroundAxis(value: Vec3, axis: Vec3, radians: number): Vec3 {
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  return add3(
    add3(scale3(value, cosine), scale3(cross3(axis, value), sine)),
    scale3(axis, dot3(axis, value) * (1 - cosine)),
  );
}

function mapFacePoint(transform: FaceTransform, point: Point): Vec3 {
  return add3(
    transform.origin,
    add3(scale3(transform.u, point.x), scale3(transform.v, point.y)),
  );
}

function pointsEqual(a: Point, b: Point): boolean {
  return Math.abs(a.x - b.x) < 1e-8 && Math.abs(a.y - b.y) < 1e-8;
}

/**
 * Maps a 2D net into 3D by rotating each child face around its shared hinge.
 * `progress` is 0 for the authored flat net and 1 for the fully folded solid.
 */
export function foldNetFaces(
  template: NetTemplate,
  progress: number,
): readonly FoldedNetFace[] {
  if (!Number.isFinite(progress)) {
    throw new RangeError('Net fold progress must be finite.');
  }
  if (template.faces.length === 0) return [];
  const t = Math.max(0, Math.min(1, progress));
  const facesById = new Map(template.faces.map((face) => [face.id, face]));
  const transforms = new Map<string, FaceTransform>([
    [template.faces[0].id, { origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0] }],
  ]);
  const queue = [template.faces[0].id];

  while (queue.length) {
    const parentId = queue.shift()!;
    const parent = facesById.get(parentId)!;
    const parentTransform = transforms.get(parentId)!;
    for (const hinge of template.hinges) {
      const forward = hinge.aFaceId === parentId;
      const reverse = hinge.bFaceId === parentId;
      if (!forward && !reverse) continue;
      const childId = forward ? hinge.bFaceId : hinge.aFaceId;
      if (transforms.has(childId)) continue;
      const child = facesById.get(childId);
      if (!child)
        throw new RangeError(`Net hinge references missing face ${childId}.`);
      const parentEdgeIndex = forward ? hinge.aEdge : hinge.bEdge;
      const childEdgeIndex = forward ? hinge.bEdge : hinge.aEdge;
      const parentStart = parent.vertices[parentEdgeIndex];
      const parentEnd =
        parent.vertices[(parentEdgeIndex + 1) % parent.vertices.length];
      const childStart = child.vertices[childEdgeIndex];
      const childEnd =
        child.vertices[(childEdgeIndex + 1) % child.vertices.length];
      if (!(
        (pointsEqual(parentStart, childStart) &&
          pointsEqual(parentEnd, childEnd)) ||
        (pointsEqual(parentStart, childEnd) &&
          pointsEqual(parentEnd, childStart))
      )) {
        throw new RangeError(
          `Net hinge ${parentId}/${childId} does not share its authored edge.`,
        );
      }

      const edgeX = parentEnd.x - parentStart.x;
      const edgeY = parentEnd.y - parentStart.y;
      const centroid = child.vertices.reduce(
        (sum, point) => ({
          x: sum.x + point.x / child.vertices.length,
          y: sum.y + point.y / child.vertices.length,
        }),
        { x: 0, y: 0 },
      );
      const side =
        edgeX * (centroid.y - parentStart.y) -
        edgeY * (centroid.x - parentStart.x);
      const axis = unit3(
        subtract3(
          mapFacePoint(parentTransform, parentEnd),
          mapFacePoint(parentTransform, parentStart),
        ),
      );
      const foldAngle = (side >= 0 ? 1 : -1) * (Math.PI / 2) * t;
      const u = rotateAroundAxis(parentTransform.u, axis, foldAngle);
      const v = rotateAroundAxis(parentTransform.v, axis, foldAngle);
      const childStartTarget = pointsEqual(childStart, parentStart)
        ? mapFacePoint(parentTransform, parentStart)
        : mapFacePoint(parentTransform, parentEnd);
      const origin = subtract3(
        childStartTarget,
        add3(scale3(u, childStart.x), scale3(v, childStart.y)),
      );
      transforms.set(childId, { origin, u, v });
      queue.push(childId);
    }
  }

  if (transforms.size !== template.faces.length) {
    throw new RangeError(
      'Every net face must be connected to the root by a hinge.',
    );
  }
  return template.faces.map((face) => ({
    id: face.id,
    vertices: face.vertices.map((point) =>
      mapFacePoint(transforms.get(face.id)!, point),
    ),
  }));
}

interface CellBasis {
  u: Vec3;
  v: Vec3;
  n: Vec3;
}

function negVec(v: Vec3): Vec3 {
  return [-v[0], -v[1], -v[2]];
}

function vecKey(v: Vec3): string {
  return `${v[0]},${v[1]},${v[2]}`;
}

function sameVec(a: Vec3, b: Vec3): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

function sameBasis(a: CellBasis, b: CellBasis): boolean {
  return sameVec(a.u, b.u) && sameVec(a.v, b.v) && sameVec(a.n, b.n);
}

export interface CubeFoldResult {
  valid: boolean;
  normals: ReadonlyMap<string, Vec3>;
}

/**
 * Folds six unit-square cells into a 3D cube via BFS basis propagation.
 */
export function foldCubeCells(cells: readonly Point[]): CubeFoldResult {
  if (cells.length !== 6) {
    return { valid: false, normals: new Map() };
  }
  const key = (p: Point) => `${p.x},${p.y}`;
  const cellMap = new Map<string, Point>();
  for (const p of cells) {
    if (!Number.isSafeInteger(p.x) || !Number.isSafeInteger(p.y)) {
      return { valid: false, normals: new Map() };
    }
    const k = key(p);
    if (cellMap.has(k)) {
      return { valid: false, normals: new Map() };
    }
    cellMap.set(k, p);
  }

  const root = cells[0];
  const rootKey = key(root);
  const visited = new Map<string, CellBasis>([
    [
      rootKey,
      {
        u: [1, 0, 0],
        v: [0, 1, 0],
        n: [0, 0, 1],
      },
    ],
  ]);
  const queue: string[] = [rootKey];

  const steps: readonly {
    dx: number;
    dy: number;
    transform: (b: CellBasis) => CellBasis;
  }[] = [
    { dx: 1, dy: 0, transform: (b) => ({ u: negVec(b.n), v: b.v, n: b.u }) },
    { dx: -1, dy: 0, transform: (b) => ({ u: b.n, v: b.v, n: negVec(b.u) }) },
    { dx: 0, dy: 1, transform: (b) => ({ u: b.u, v: negVec(b.n), n: b.v }) },
    { dx: 0, dy: -1, transform: (b) => ({ u: b.u, v: b.n, n: negVec(b.v) }) },
  ];

  while (queue.length > 0) {
    const currKey = queue.shift()!;
    const curr = cellMap.get(currKey)!;
    const basis = visited.get(currKey)!;
    for (const step of steps) {
      const nextPt: Point = { x: curr.x + step.dx, y: curr.y + step.dy };
      const nk = key(nextPt);
      if (!cellMap.has(nk)) continue;
      const nextBasis = step.transform(basis);
      const existing = visited.get(nk);
      if (existing) {
        if (!sameBasis(existing, nextBasis)) {
          return { valid: false, normals: new Map() };
        }
      } else {
        visited.set(nk, nextBasis);
        queue.push(nk);
      }
    }
  }

  if (visited.size !== 6) {
    return { valid: false, normals: new Map() };
  }

  const normalSet = new Set<string>();
  const normals = new Map<string, Vec3>();
  for (const [k, b] of visited) {
    normalSet.add(vecKey(b.n));
    normals.set(k, b.n);
  }
  if (normalSet.size !== 6) {
    return { valid: false, normals: new Map() };
  }

  return { valid: true, normals };
}

function pointInPolygon(p: Point, poly: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function faceCentroid(vertices: readonly Point[]): Point {
  let sx = 0;
  let sy = 0;
  for (const v of vertices) {
    sx += v.x;
    sy += v.y;
  }
  return { x: sx / vertices.length, y: sy / vertices.length };
}

function faceEdgeLengths(vertices: readonly Point[]): number[] {
  return vertices.map((v, i) => {
    const w = vertices[(i + 1) % vertices.length];
    return Math.hypot(w.x - v.x, w.y - v.y);
  });
}

function faceArea2D(vertices: readonly Point[]): number {
  let s = 0;
  for (let i = 0; i < vertices.length; i += 1) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

export function netSurfaceArea(template: NetTemplate): number {
  return template.faces.reduce((acc, f) => acc + faceArea2D(f.vertices), 0);
}

function strictSegmentsCross(
  a1: Point,
  a2: Point,
  b1: Point,
  b2: Point,
): boolean {
  const cross = (p: Point, q: Point, r: Point) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const eps = geoEps(a1.x, a1.y, a2.x, a2.y, b1.x, b1.y, b2.x, b2.y) * 10;
  const d1 = cross(b1, b2, a1);
  const d2 = cross(b1, b2, a2);
  const d3 = cross(a1, a2, b1);
  const d4 = cross(a1, a2, b2);
  return (
    ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) &&
    ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps))
  );
}

function inferNonCubeMeshShape(
  template: NetTemplate,
): NetTemplate['shape'] | null {
  const faces = template.faces;
  const counts = faces.map((f) => f.vertices.length);

  if (faces.length === 6 && counts.every((c) => c === 4)) {
    const allSquares = faces.every((f) => {
      const lens = faceEdgeLengths(f.vertices);
      return lens.every((l) => Math.abs(l - lens[0]) <= geoEps(l, lens[0]));
    });
    if (allSquares) return 'cube';
    const allRects = faces.every((f) => {
      const v = f.vertices;
      for (let i = 0; i < 4; i += 1) {
        const a = v[i];
        const b = v[(i + 1) % 4];
        const c = v[(i + 2) % 4];
        const dot = (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y);
        if (Math.abs(dot) > geoEps(a.x, b.x, c.x)) return false;
      }
      return true;
    });
    if (allRects) return 'cuboid';
    return null;
  }

  if (faces.length === 5) {
    const tris = counts.filter((c) => c === 3).length;
    const quads = counts.filter((c) => c === 4).length;
    if (tris === 2 && quads === 3) return 'triangular-prism';
    if (tris === 4 && quads === 1) return 'square-pyramid';
    return null;
  }

  if (faces.length === 4 && counts.every((c) => c === 3)) {
    return 'tetrahedron';
  }
  return null;
}

/**
 * Validates that a NetTemplate is topologically sound:
 * - simple nondegenerate face polygons
 * - no overlapping face interiors in the 2D net
 * - hinges form a spanning tree connecting faces along equal-length reversed edges
 * - unfolding matches a valid polyhedral mesh of its shape
 */
export function validateNet(template: NetTemplate): boolean {
  if (template.faces.length === 0) return false;
  const faceMap = new Map<string, NetFace>();
  for (const face of template.faces) {
    if (faceMap.has(face.id)) return false;
    try {
      validateSimplePolygon(face.vertices);
    } catch {
      return false;
    }
    faceMap.set(face.id, face);
  }

  // Check pairwise non-overlap in 2D
  for (let i = 0; i < template.faces.length; i += 1) {
    const fa = template.faces[i];
    const ca = faceCentroid(fa.vertices);
    for (let j = i + 1; j < template.faces.length; j += 1) {
      const fb = template.faces[j];
      const cb = faceCentroid(fb.vertices);
      if (pointInPolygon(ca, fb.vertices) || pointInPolygon(cb, fa.vertices)) {
        return false;
      }
      for (let ea = 0; ea < fa.vertices.length; ea += 1) {
        const a1 = fa.vertices[ea];
        const a2 = fa.vertices[(ea + 1) % fa.vertices.length];
        for (let eb = 0; eb < fb.vertices.length; eb += 1) {
          const b1 = fb.vertices[eb];
          const b2 = fb.vertices[(eb + 1) % fb.vertices.length];
          if (strictSegmentsCross(a1, a2, b1, b2)) return false;
        }
      }
    }
  }

  // Check every hinge joins equal-length reversed boundary edges and forms a tree
  const adj = new Map<string, string[]>();
  for (const f of template.faces) adj.set(f.id, []);

  for (const hinge of template.hinges) {
    const fa = faceMap.get(hinge.aFaceId);
    const fb = faceMap.get(hinge.bFaceId);
    if (!fa || !fb || fa.id === fb.id) return false;
    if (
      hinge.aEdge < 0 ||
      hinge.aEdge >= fa.vertices.length ||
      hinge.bEdge < 0 ||
      hinge.bEdge >= fb.vertices.length
    ) {
      return false;
    }
    const a1 = fa.vertices[hinge.aEdge];
    const a2 = fa.vertices[(hinge.aEdge + 1) % fa.vertices.length];
    const b1 = fb.vertices[hinge.bEdge];
    const b2 = fb.vertices[(hinge.bEdge + 1) % fb.vertices.length];

    const eps = geoEps(a1.x, a1.y, a2.x, a2.y, b1.x, b1.y, b2.x, b2.y) * 10;
    const reversedMatch =
      Math.abs(a1.x - b2.x) <= eps &&
      Math.abs(a1.y - b2.y) <= eps &&
      Math.abs(a2.x - b1.x) <= eps &&
      Math.abs(a2.y - b1.y) <= eps;
    if (!reversedMatch) return false;

    adj.get(fa.id)!.push(fb.id);
    adj.get(fb.id)!.push(fa.id);
  }

  // Spanning tree check
  if (template.hinges.length !== template.faces.length - 1) return false;
  const seen = new Set<string>([template.faces[0].id]);
  const q = [template.faces[0].id];
  while (q.length > 0) {
    const curr = q.shift()!;
    for (const nxt of adj.get(curr) ?? []) {
      if (!seen.has(nxt)) {
        seen.add(nxt);
        q.push(nxt);
      }
    }
  }
  if (seen.size !== template.faces.length) return false;

  // Verify shape matches inferred polyhedron and mesh correspondence
  const inferred = inferNonCubeMeshShape(template);
  if (inferred !== template.shape) return false;

  const mesh = POLYHEDRAL_MESHES[template.shape];
  if (mesh.faces.length !== template.faces.length) return false;

  // For cubes with unit-square faces on integer grid, double-check 3D fold
  if (template.shape === 'cube') {
    const cells = template.faces.map((f) => {
      const minX = Math.min(...f.vertices.map((v) => v.x));
      const minY = Math.min(...f.vertices.map((v) => v.y));
      return { x: minX, y: minY };
    });
    if (cells.every((c) => Number.isInteger(c.x) && Number.isInteger(c.y))) {
      return foldCubeCells(cells).valid;
    }
  }

  // Match face-to-mesh correspondence via hinge tree traversal against mesh face adjacency
  const meshFaceAdj = buildMeshFaceAdjacency(mesh.faces);
  const templateHingesByFace = new Map<
    string,
    { localEdge: number; otherFaceId: string; otherEdge: number }[]
  >();
  for (const f of template.faces) templateHingesByFace.set(f.id, []);
  for (const h of template.hinges) {
    templateHingesByFace.get(h.aFaceId)!.push({
      localEdge: h.aEdge,
      otherFaceId: h.bFaceId,
      otherEdge: h.bEdge,
    });
    templateHingesByFace.get(h.bFaceId)!.push({
      localEdge: h.bEdge,
      otherFaceId: h.aFaceId,
      otherEdge: h.aEdge,
    });
  }

  const rootFace = template.faces[0];
  const rootLengths = faceEdgeLengths(rootFace.vertices);

  for (let mIdx = 0; mIdx < mesh.faces.length; mIdx += 1) {
    const mVerts = mesh.faces[mIdx];
    if (mVerts.length !== rootFace.vertices.length) continue;
    for (let rot = 0; rot < mVerts.length; rot += 1) {
      const assignment = new Map<string, { meshFace: number; offset: number }>([
        [rootFace.id, { meshFace: mIdx, offset: rot }],
      ]);
      const usedMeshFaces = new Set<number>([mIdx]);
      const dfsQueue = [rootFace.id];
      let validMapping = true;

      while (dfsQueue.length > 0 && validMapping) {
        const fid = dfsQueue.shift()!;
        const f = faceMap.get(fid)!;
        const { meshFace, offset } = assignment.get(fid)!;
        const mv = mesh.faces[meshFace];
        const fLens = faceEdgeLengths(f.vertices);

        for (const link of templateHingesByFace.get(fid)!) {
          const meshEdgeIdx = (link.localEdge + offset) % mv.length;
          const neighborMesh = meshFaceAdj.get(meshFace)![meshEdgeIdx];
          if (!neighborMesh) {
            validMapping = false;
            break;
          }
          const otherFace = faceMap.get(link.otherFaceId)!;
          const nmv = mesh.faces[neighborMesh.faceIndex];
          if (nmv.length !== otherFace.vertices.length) {
            validMapping = false;
            break;
          }

          // Check edge length consistency on the shared edge
          const otherLen = faceEdgeLengths(otherFace.vertices)[link.otherEdge];
          if (Math.abs(fLens[link.localEdge] - otherLen) > 1e-6) {
            validMapping = false;
            break;
          }

          const newOffset =
            (neighborMesh.edgeIndex - link.otherEdge + nmv.length) % nmv.length;

          const prev = assignment.get(link.otherFaceId);
          if (prev) {
            if (
              prev.meshFace !== neighborMesh.faceIndex ||
              prev.offset !== newOffset
            ) {
              validMapping = false;
              break;
            }
          } else {
            if (usedMeshFaces.has(neighborMesh.faceIndex)) {
              validMapping = false;
              break;
            }
            usedMeshFaces.add(neighborMesh.faceIndex);
            assignment.set(link.otherFaceId, {
              meshFace: neighborMesh.faceIndex,
              offset: newOffset,
            });
            dfsQueue.push(link.otherFaceId);
          }
        }
      }

      if (
        validMapping &&
        assignment.size === template.faces.length &&
        rootLengths.length > 0
      ) {
        return true;
      }
    }
  }

  return false;
}

function buildMeshFaceAdjacency(
  faces: readonly (readonly number[])[],
): Map<number, { faceIndex: number; edgeIndex: number }[]> {
  const edgeToFace = new Map<
    string,
    { faceIndex: number; edgeIndex: number }
  >();
  const adj = new Map<number, { faceIndex: number; edgeIndex: number }[]>();
  for (let fi = 0; fi < faces.length; fi += 1) {
    const face = faces[fi];
    adj.set(fi, new Array(face.length));
    for (let ei = 0; ei < face.length; ei += 1) {
      const u = face[ei];
      const v = face[(ei + 1) % face.length];
      edgeToFace.set(`${u}->${v}`, { faceIndex: fi, edgeIndex: ei });
    }
  }
  for (let fi = 0; fi < faces.length; fi += 1) {
    const face = faces[fi];
    for (let ei = 0; ei < face.length; ei += 1) {
      const u = face[ei];
      const v = face[(ei + 1) % face.length];
      const opp = edgeToFace.get(`${v}->${u}`);
      if (opp) {
        adj.get(fi)![ei] = opp;
      }
    }
  }
  return adj;
}

export function oppositeFace(templateId: string, faceId: string): string {
  const template = NET_TEMPLATES[templateId];
  if (!template) {
    throw new RangeError(`Unknown net template: ${templateId}`);
  }
  if (template.shape !== 'cube') {
    throw new RangeError(
      `oppositeFace requires a cube net template (got ${template.shape})`,
    );
  }
  if (!validateNet(template)) {
    throw new RangeError(`Invalid cube net template: ${templateId}`);
  }
  const cells = template.faces.map((f) => ({
    id: f.id,
    pt: {
      x: Math.min(...f.vertices.map((v) => v.x)),
      y: Math.min(...f.vertices.map((v) => v.y)),
    },
  }));
  const fold = foldCubeCells(cells.map((c) => c.pt));
  if (!fold.valid) {
    throw new RangeError(`Failed to fold cube template ${templateId}`);
  }
  const target = cells.find((c) => c.id === faceId);
  if (!target) {
    throw new RangeError(`Unknown faceId ${faceId} in ${templateId}`);
  }
  const targetNormal = fold.normals.get(`${target.pt.x},${target.pt.y}`)!;
  const opp = cells.find((c) => {
    const n = fold.normals.get(`${c.pt.x},${c.pt.y}`)!;
    return (
      n[0] + targetNormal[0] === 0 &&
      n[1] + targetNormal[1] === 0 &&
      n[2] + targetNormal[2] === 0
    );
  });
  if (!opp) {
    throw new RangeError('No opposite face found');
  }
  return opp.id;
}

export function solveNet(args: ProblemArguments['net']): AnswerValue {
  if (
    args.query === 'valid' &&
    args.shape === 'cube' &&
    args.cells.length > 0
  ) {
    return { kind: 'boolean', value: foldCubeCells(args.cells).valid };
  }
  const template = NET_TEMPLATES[args.templateId];
  if (!template) {
    throw new RangeError(`Unknown net template: ${args.templateId}`);
  }
  const valid = validateNet(template);
  switch (args.query) {
    case 'valid':
      return { kind: 'boolean', value: valid && template.shape === args.shape };
    case 'solid':
      if (!valid) {
        throw new RangeError(`Template ${args.templateId} is invalid`);
      }
      return { kind: 'text', value: template.shape };
    case 'faces':
      if (!valid) {
        throw new RangeError(`Template ${args.templateId} is invalid`);
      }
      return {
        kind: 'rational',
        value: rational(template.faces.length, 1),
        unit: 'none',
      };
    case 'opposite-face':
      return {
        kind: 'text',
        value: oppositeFace(args.templateId, args.targetFaceId),
      };
  }
}
