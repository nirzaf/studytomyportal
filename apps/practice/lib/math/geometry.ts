import type {
  AnswerValue,
  Point,
  ProblemArguments,
  Rational,
  SolidName,
  UnitCode,
} from '../curriculum/types';
import { decimalStringToRational, rational } from './rational';

const BASE_EPS = 1e-9;

export function geoEps(...magnitudes: number[]): number {
  let maxMag = 1;
  for (const m of magnitudes) {
    const am = Math.abs(m);
    if (am > maxMag) maxMag = am;
  }
  return BASE_EPS * maxMag;
}

function approxEq(a: number, b: number, ...mags: number[]): boolean {
  return Math.abs(a - b) <= geoEps(a, b, ...mags);
}

function assertFinitePoint(p: Point, path = 'point'): Point {
  if (
    !p ||
    typeof p.x !== 'number' ||
    typeof p.y !== 'number' ||
    !Number.isFinite(p.x) ||
    !Number.isFinite(p.y)
  ) {
    throw new RangeError(`${path} must have finite coordinates`);
  }
  return p;
}

function pointToRational(value: number, path: string): Rational {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${path} must be finite`);
  }
  if (Number.isInteger(value)) {
    return rational(value, 1);
  }
  const fixed = Number(value.toFixed(6));
  return decimalStringToRational(String(fixed), path);
}

function segmentsIntersect(
  a1: Point,
  a2: Point,
  b1: Point,
  b2: Point,
): boolean {
  const cross = (p: Point, q: Point, r: Point) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const scale = Math.max(
    1,
    Math.abs(a1.x),
    Math.abs(a1.y),
    Math.abs(a2.x),
    Math.abs(a2.y),
    Math.abs(b1.x),
    Math.abs(b1.y),
    Math.abs(b2.x),
    Math.abs(b2.y),
  );
  const eps = BASE_EPS * scale * scale;

  const onSeg = (p: Point, q: Point, r: Point) =>
    r.x >= Math.min(p.x, q.x) - BASE_EPS * scale &&
    r.x <= Math.max(p.x, q.x) + BASE_EPS * scale &&
    r.y >= Math.min(p.y, q.y) - BASE_EPS * scale &&
    r.y <= Math.max(p.y, q.y) + BASE_EPS * scale;

  const d1 = cross(b1, b2, a1);
  const d2 = cross(b1, b2, a2);
  const d3 = cross(a1, a2, b1);
  const d4 = cross(a1, a2, b2);

  if (
    ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) &&
    ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps))
  ) {
    return true;
  }
  if (Math.abs(d1) <= eps && onSeg(b1, b2, a1)) return true;
  if (Math.abs(d2) <= eps && onSeg(b1, b2, a2)) return true;
  if (Math.abs(d3) <= eps && onSeg(a1, a2, b1)) return true;
  if (Math.abs(d4) <= eps && onSeg(a1, a2, b2)) return true;
  return false;
}

/**
 * Validates that vertices form a simple, nondegenerate closed polygon with no repeated terminal vertex,
 * zero-length edges, consecutive collinear edges, or self-intersections.
 */
export function validateSimplePolygon(
  vertices: readonly Point[],
  options: { requireRectilinear?: boolean } = {},
): readonly Point[] {
  if (vertices.length < 3) {
    throw new RangeError('Polygon requires at least 3 vertices');
  }
  const pts = vertices.map((p, i) => assertFinitePoint(p, `vertices[${i}]`));
  const n = pts.length;
  const maxMag = Math.max(
    1,
    ...pts.flatMap((p) => [Math.abs(p.x), Math.abs(p.y)]),
  );
  const eps = BASE_EPS * maxMag;
  const crossEps = BASE_EPS * maxMag * maxMag;

  // Reject duplicate vertices (including repeated terminal vertex)
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      if (
        Math.abs(pts[i].x - pts[j].x) <= eps &&
        Math.abs(pts[i].y - pts[j].y) <= eps
      ) {
        throw new RangeError('Polygon must not contain duplicate vertices');
      }
    }
  }

  for (let i = 0; i < n; i += 1) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const dx = next.x - curr.x;
    const dy = next.y - curr.y;
    if (Math.abs(dx) <= eps && Math.abs(dy) <= eps) {
      throw new RangeError('Polygon must not contain zero-length edges');
    }

    if (options.requireRectilinear) {
      if (Math.abs(dx) > eps && Math.abs(dy) > eps) {
        throw new RangeError(
          'Rectilinear polygon edges must be horizontal or vertical',
        );
      }
    }

    // No consecutive collinear edges
    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const cross = dx1 * dy - dy1 * dx;
    if (Math.abs(cross) <= crossEps) {
      throw new RangeError(
        'Polygon must not contain consecutive collinear edges',
      );
    }
  }

  // No non-adjacent edge intersections
  for (let i = 0; i < n; i += 1) {
    const a1 = pts[i];
    const a2 = pts[(i + 1) % n];
    for (let j = i + 2; j < n; j += 1) {
      if (i === 0 && j === n - 1) continue;
      const b1 = pts[j];
      const b2 = pts[(j + 1) % n];
      if (segmentsIntersect(a1, a2, b1, b2)) {
        throw new RangeError('Polygon edges must not intersect');
      }
    }
  }

  return pts;
}

export function polygonShoelaceArea(vertices: readonly Point[]): number {
  const pts = validateSimplePolygon(vertices);
  let sum = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

export function solvePerimeter(
  args: ProblemArguments['perimeter'],
  unit: UnitCode = 'none',
): AnswerValue {
  if (unit !== 'none' && unit !== args.unit) {
    throw new RangeError('perimeter contextual unit mismatch');
  }
  const pts = validateSimplePolygon(args.vertices, {
    requireRectilinear: true,
  });
  let total = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    total += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
  }
  return {
    kind: 'rational',
    value: pointToRational(total, 'perimeter'),
    unit: args.unit,
  };
}

export function solveArea(
  args: ProblemArguments['area'],
  unit: UnitCode = 'none',
): AnswerValue {
  if (unit !== 'none' && unit !== args.unit) {
    throw new RangeError('area contextual unit mismatch');
  }
  const area = polygonShoelaceArea(args.vertices);
  return {
    kind: 'rational',
    value: pointToRational(area, 'area'),
    unit: args.unit,
  };
}

export function solveLineRelation(
  args: ProblemArguments['lineRelation'],
): AnswerValue {
  const a = assertFinitePoint(args.a, 'args.a');
  const b = assertFinitePoint(args.b, 'args.b');
  const epsA = geoEps(a.x, a.y);
  const epsB = geoEps(b.x, b.y);
  if (Math.abs(a.x) <= epsA && Math.abs(a.y) <= epsA) {
    throw new RangeError('Direction vector a must be nonzero');
  }
  if (Math.abs(b.x) <= epsB && Math.abs(b.y) <= epsB) {
    throw new RangeError('Direction vector b must be nonzero');
  }
  const scale = Math.max(1, Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y));
  const eps = BASE_EPS * scale;
  const cross = a.x * b.y - a.y * b.x;
  if (Math.abs(cross) <= eps) {
    return { kind: 'text', value: 'parallel' };
  }
  const dot = a.x * b.x + a.y * b.y;
  if (Math.abs(dot) <= eps) {
    return { kind: 'text', value: 'perpendicular' };
  }
  return { kind: 'text', value: 'neither' };
}

const POLYGON_NAMES: Readonly<Record<number, string>> = {
  3: 'triangle',
  4: 'quadrilateral',
  5: 'pentagon',
  6: 'hexagon',
  7: 'heptagon',
  8: 'octagon',
  9: 'nonagon',
  10: 'decagon',
};

function squaredSideLengths(pts: readonly Point[]): number[] {
  return pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    return dx * dx + dy * dy;
  });
}

function edgeVectors(pts: readonly Point[]): Point[] {
  return pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return { x: q.x - p.x, y: q.y - p.y };
  });
}

function isParallelVec(u: Point, v: Point): boolean {
  const scale = Math.max(1, Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y));
  return Math.abs(u.x * v.y - u.y * v.x) <= BASE_EPS * scale;
}

function isPerpendicularVec(u: Point, v: Point): boolean {
  const scale = Math.max(1, Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y));
  return Math.abs(u.x * v.x + u.y * v.y) <= BASE_EPS * scale;
}

function countSymmetryLines(pts: readonly Point[]): number {
  const n = pts.length;
  let cx = 0;
  let cy = 0;
  for (const p of pts) {
    cx += p.x;
    cy += p.y;
  }
  cx /= n;
  cy /= n;

  const maxMag = Math.max(
    1,
    ...pts.flatMap((p) => [Math.abs(p.x - cx), Math.abs(p.y - cy)]),
  );
  const eps = BASE_EPS * maxMag * 10;

  // Candidate directions from centroid to each vertex and each edge midpoint
  const candidateAngles: number[] = [];
  const addDirection = (dx: number, dy: number) => {
    if (Math.hypot(dx, dy) <= eps) return;
    let theta = Math.atan2(dy, dx);
    if (theta < 0) theta += Math.PI;
    if (theta >= Math.PI - 1e-8) theta -= Math.PI;
    if (!candidateAngles.some((a) => Math.abs(a - theta) <= 1e-7)) {
      candidateAngles.push(theta);
    }
  };

  for (let i = 0; i < n; i += 1) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    addDirection(p.x - cx, p.y - cy);
    addDirection((p.x + q.x) / 2 - cx, (p.y + q.y) / 2 - cy);
  }

  // Also test perpendiculars to edge directions (important for rectangles/rhombuses)
  for (let i = 0; i < n; i += 1) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    addDirection(-(q.y - p.y), q.x - p.x);
  }

  const edgeSet = new Set<string>();
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    const a = Math.min(i, j);
    const b = Math.max(i, j);
    edgeSet.add(`${a}-${b}`);
  }

  let validCount = 0;
  for (const theta of candidateAngles) {
    const ux = Math.cos(theta);
    const uy = Math.sin(theta);
    const perm: number[] = [];
    let ok = true;

    for (let i = 0; i < n; i += 1) {
      const vx = pts[i].x - cx;
      const vy = pts[i].y - cy;
      const proj = vx * ux + vy * uy;
      const rx = cx + (2 * proj * ux - vx);
      const ry = cy + (2 * proj * uy - vy);

      const matchIdx = pts.findIndex(
        (target) =>
          Math.abs(target.x - rx) <= eps && Math.abs(target.y - ry) <= eps,
      );
      if (matchIdx === -1) {
        ok = false;
        break;
      }
      perm.push(matchIdx);
    }

    if (!ok || new Set(perm).size !== n) continue;
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      const a = Math.min(perm[i], perm[j]);
      const b = Math.max(perm[i], perm[j]);
      if (!edgeSet.has(`${a}-${b}`)) {
        ok = false;
        break;
      }
    }
    if (ok) validCount += 1;
  }

  return validCount;
}

function classifyQuadrilateral(pts: readonly Point[]): string {
  const lens = squaredSideLengths(pts);
  const vecs = edgeVectors(pts);
  const allSidesEqual =
    approxEq(lens[0], lens[1], ...lens) &&
    approxEq(lens[1], lens[2], ...lens) &&
    approxEq(lens[2], lens[3], ...lens);
  const allRight =
    isPerpendicularVec(vecs[0], vecs[1]) &&
    isPerpendicularVec(vecs[1], vecs[2]) &&
    isPerpendicularVec(vecs[2], vecs[3]) &&
    isPerpendicularVec(vecs[3], vecs[0]);

  const opp02Parallel = isParallelVec(vecs[0], vecs[2]);
  const opp13Parallel = isParallelVec(vecs[1], vecs[3]);

  if (allSidesEqual && allRight) return 'square';
  if (allRight) return 'rectangle';
  if (allSidesEqual) return 'rhombus';
  if (opp02Parallel && opp13Parallel) return 'parallelogram';
  if (opp02Parallel !== opp13Parallel) return 'trapezium';

  const kiteA =
    approxEq(lens[0], lens[1], ...lens) && approxEq(lens[2], lens[3], ...lens);
  const kiteB =
    approxEq(lens[1], lens[2], ...lens) && approxEq(lens[3], lens[0], ...lens);
  if (kiteA || kiteB) return 'kite';

  return 'quadrilateral';
}

export function solvePolygon(args: ProblemArguments['polygon']): AnswerValue {
  const pts = validateSimplePolygon(args.vertices);
  const n = pts.length;
  const lens = squaredSideLengths(pts);
  const vecs = edgeVectors(pts);

  switch (args.query) {
    case 'name': {
      const name = POLYGON_NAMES[n];
      if (!name) {
        throw new RangeError(
          `Polygon name dictionary only supports 3..10 sides (got ${n})`,
        );
      }
      return { kind: 'text', value: name };
    }
    case 'triangle-by-sides': {
      if (n !== 3)
        throw new RangeError('triangle-by-sides requires 3 vertices');
      const [a, b, c] = lens;
      const ab = approxEq(a, b, a, b, c);
      const bc = approxEq(b, c, a, b, c);
      const ca = approxEq(c, a, a, b, c);
      if (ab && bc) return { kind: 'text', value: 'equilateral' };
      if (ab || bc || ca) return { kind: 'text', value: 'isosceles' };
      return { kind: 'text', value: 'scalene' };
    }
    case 'triangle-by-angles': {
      if (n !== 3) {
        throw new RangeError('triangle-by-angles requires 3 vertices');
      }
      const sorted = [...lens].sort((x, y) => x - y);
      const sumTwo = sorted[0] + sorted[1];
      const longest = sorted[2];
      const eps = geoEps(sumTwo, longest) * 10;
      if (Math.abs(longest - sumTwo) <= eps) {
        return { kind: 'text', value: 'right' };
      }
      if (longest > sumTwo + eps) {
        return { kind: 'text', value: 'obtuse' };
      }
      return { kind: 'text', value: 'acute' };
    }
    case 'quadrilateral-type': {
      if (n !== 4) {
        throw new RangeError('quadrilateral-type requires 4 vertices');
      }
      return { kind: 'text', value: classifyQuadrilateral(pts) };
    }
    case 'regular': {
      const baseLen = lens[0];
      const equalSides = lens.every((l) => approxEq(l, baseLen, ...lens));
      if (!equalSides) return { kind: 'boolean', value: false };
      // Compute cos(exterior angle) at each vertex; must all be equal
      const cosines = vecs.map((u, i) => {
        const v = vecs[(i + 1) % n];
        const lenProd = Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y);
        return (u.x * v.x + u.y * v.y) / lenProd;
      });
      const baseCos = cosines[0];
      const equalAngles = cosines.every((c) => Math.abs(c - baseCos) <= 1e-7);
      return { kind: 'boolean', value: equalAngles };
    }
    case 'parallel-pairs': {
      let count = 0;
      for (let i = 0; i < n; i += 1) {
        for (let j = i + 1; j < n; j += 1) {
          if (isParallelVec(vecs[i], vecs[j])) count += 1;
        }
      }
      return { kind: 'rational', value: rational(count, 1), unit: 'none' };
    }
    case 'perpendicular-pairs': {
      let count = 0;
      for (let i = 0; i < n; i += 1) {
        for (let j = i + 1; j < n; j += 1) {
          if (isPerpendicularVec(vecs[i], vecs[j])) count += 1;
        }
      }
      return { kind: 'rational', value: rational(count, 1), unit: 'none' };
    }
    case 'symmetry-lines': {
      return {
        kind: 'rational',
        value: rational(countSymmetryLines(pts), 1),
        unit: 'none',
      };
    }
  }
}

export interface PolyhedralMesh {
  vertices: readonly (readonly [number, number, number])[];
  faces: readonly (readonly number[])[];
}

export const POLYHEDRAL_MESHES: Readonly<
  Record<
    'cube' | 'cuboid' | 'triangular-prism' | 'square-pyramid' | 'tetrahedron',
    PolyhedralMesh
  >
> = {
  cube: {
    vertices: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 0],
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
    faces: [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ],
  },
  cuboid: {
    vertices: [
      [0, 0, 0],
      [2, 0, 0],
      [2, 3, 0],
      [0, 3, 0],
      [0, 0, 4],
      [2, 0, 4],
      [2, 3, 4],
      [0, 3, 4],
    ],
    faces: [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ],
  },
  'triangular-prism': {
    vertices: [
      [0, 0, 0],
      [3, 0, 0],
      [3, 4, 0],
      [0, 0, 2],
      [3, 0, 2],
      [3, 4, 2],
    ],
    faces: [
      [0, 2, 1],
      [3, 4, 5],
      [0, 1, 4, 3],
      [1, 2, 5, 4],
      [2, 0, 3, 5],
    ],
  },
  'square-pyramid': {
    vertices: [
      [0, 0, 0],
      [2, 0, 0],
      [2, 2, 0],
      [0, 2, 0],
      [1, 1, 2],
    ],
    faces: [
      [0, 3, 2, 1],
      [0, 1, 4],
      [1, 2, 4],
      [2, 3, 4],
      [3, 0, 4],
    ],
  },
  tetrahedron: {
    vertices: [
      [0, 0, 0],
      [1, 0, 0],
      [0.5, 0.8660254, 0],
      [0.5, 0.2886751, 0.8164966],
    ],
    faces: [
      [0, 2, 1],
      [0, 1, 3],
      [1, 2, 3],
      [2, 0, 3],
    ],
  },
};

export function polyhedralCounts(
  name: Exclude<SolidName, 'cylinder' | 'cone' | 'sphere'>,
): { faces: number; edges: number; vertices: number } {
  const mesh = POLYHEDRAL_MESHES[name];
  const edges = new Set<string>();
  const vertices = new Set<number>();
  for (const face of mesh.faces) {
    for (let i = 0; i < face.length; i += 1) {
      const u = face[i];
      const v = face[(i + 1) % face.length];
      vertices.add(u);
      vertices.add(v);
      const a = Math.min(u, v);
      const b = Math.max(u, v);
      edges.add(`${a}-${b}`);
    }
  }
  const F = mesh.faces.length;
  const E = edges.size;
  const V = vertices.size;
  if (V - E + F !== 2) {
    throw new Error(`Euler characteristic V-E+F=2 failed for ${name}`);
  }
  return { faces: F, edges: E, vertices: V };
}

export function solveSolid(args: ProblemArguments['solid']): AnswerValue {
  if (args.query === 'name') {
    return { kind: 'text', value: args.name };
  }

  if (
    args.name === 'cylinder' ||
    args.name === 'cone' ||
    args.name === 'sphere'
  ) {
    const flat = args.name === 'cylinder' ? 2 : args.name === 'cone' ? 1 : 0;
    if (args.query === 'flat-surfaces') {
      return { kind: 'rational', value: rational(flat, 1), unit: 'none' };
    }
    if (args.query === 'curved-surfaces') {
      return { kind: 'rational', value: rational(1, 1), unit: 'none' };
    }
    throw new RangeError(
      `Curved solid ${args.name} does not support polyhedral ${args.query}`,
    );
  }

  const counts = polyhedralCounts(args.name);
  switch (args.query) {
    case 'faces':
    case 'flat-surfaces':
      return {
        kind: 'rational',
        value: rational(counts.faces, 1),
        unit: 'none',
      };
    case 'edges':
      return {
        kind: 'rational',
        value: rational(counts.edges, 1),
        unit: 'none',
      };
    case 'vertices':
      return {
        kind: 'rational',
        value: rational(counts.vertices, 1),
        unit: 'none',
      };
    case 'curved-surfaces':
      return { kind: 'rational', value: rational(0, 1), unit: 'none' };
  }
}

export function solveCoordinates(
  args: ProblemArguments['coordinates'],
): AnswerValue {
  const pts = args.points.map((p, i) => assertFinitePoint(p, `points[${i}]`));
  assertFinitePoint(args.vector, 'args.vector');
  if (typeof args.mirror.at !== 'number' || !Number.isFinite(args.mirror.at)) {
    throw new RangeError('args.mirror.at must be finite');
  }

  switch (args.query) {
    case 'read': {
      if (pts.length !== 1) {
        throw new RangeError('coordinates read requires exactly 1 point');
      }
      return {
        kind: 'tuple',
        values: [
          {
            kind: 'rational',
            value: pointToRational(pts[0].x, 'point.x'),
            unit: 'none',
          },
          {
            kind: 'rational',
            value: pointToRational(pts[0].y, 'point.y'),
            unit: 'none',
          },
        ],
      };
    }
    case 'plot': {
      if (pts.length === 0) {
        throw new RangeError('coordinates plot requires at least 1 point');
      }
      return { kind: 'points', values: pts, ordered: true };
    }
    case 'missing-rectangle': {
      if (pts.length !== 3) {
        throw new RangeError(
          'missing-rectangle requires 3 consecutive corners',
        );
      }
      const [p0, p1, p2] = pts;
      const v1 = { x: p1.x - p0.x, y: p1.y - p0.y };
      const v2 = { x: p2.x - p1.x, y: p2.y - p1.y };
      const eps1 = geoEps(v1.x, v1.y);
      const eps2 = geoEps(v2.x, v2.y);
      const v1Zero = Math.abs(v1.x) <= eps1 && Math.abs(v1.y) <= eps1;
      const v2Zero = Math.abs(v2.x) <= eps2 && Math.abs(v2.y) <= eps2;
      if (v1Zero || v2Zero) {
        throw new RangeError('missing-rectangle edges must be nonzero');
      }
      const v1Axis = Math.abs(v1.x) <= eps1 || Math.abs(v1.y) <= eps1;
      const v2Axis = Math.abs(v2.x) <= eps2 || Math.abs(v2.y) <= eps2;
      if (!v1Axis || !v2Axis || !isPerpendicularVec(v1, v2)) {
        throw new RangeError(
          'missing-rectangle requires orthogonal axis-aligned consecutive edges',
        );
      }
      const missing: Point = {
        x: p0.x + p2.x - p1.x,
        y: p0.y + p2.y - p1.y,
      };
      return { kind: 'points', values: [missing], ordered: true };
    }
    case 'rectangle': {
      if (pts.length !== 1) {
        throw new RangeError('coordinates rectangle requires 1 origin point');
      }
      if (args.vector.x <= 0 || args.vector.y <= 0) {
        throw new RangeError(
          'coordinates rectangle requires positive width and height vector',
        );
      }
      const o = pts[0];
      const w = args.vector.x;
      const h = args.vector.y;
      return {
        kind: 'points',
        values: [
          { x: o.x, y: o.y },
          { x: o.x + w, y: o.y },
          { x: o.x + w, y: o.y + h },
          { x: o.x, y: o.y + h },
        ],
        ordered: true,
      };
    }
    case 'side-length': {
      if (pts.length !== 2) {
        throw new RangeError('side-length requires 2 points');
      }
      const dx = Math.abs(pts[1].x - pts[0].x);
      const dy = Math.abs(pts[1].y - pts[0].y);
      const eps = geoEps(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
      if ((dx > eps && dy > eps) || (dx <= eps && dy <= eps)) {
        throw new RangeError(
          'side-length requires two distinct axis-aligned points',
        );
      }
      return {
        kind: 'rational',
        value: pointToRational(dx + dy, 'sideLength'),
        unit: 'none',
      };
    }
    case 'axis-category': {
      if (pts.length !== 1) {
        throw new RangeError('axis-category requires 1 point');
      }
      const p = pts[0];
      const eps = geoEps(p.x, p.y);
      if (Math.abs(p.x) <= eps && Math.abs(p.y) <= eps) {
        return { kind: 'text', value: 'origin' };
      }
      if (Math.abs(p.y) <= eps) {
        return { kind: 'text', value: 'x-axis' };
      }
      if (Math.abs(p.x) <= eps) {
        return { kind: 'text', value: 'y-axis' };
      }
      return { kind: 'text', value: 'interior' };
    }
    case 'translate': {
      if (pts.length === 0) {
        throw new RangeError('translate requires at least 1 point');
      }
      return {
        kind: 'points',
        values: pts.map((p) => ({
          x: p.x + args.vector.x,
          y: p.y + args.vector.y,
        })),
        ordered: true,
      };
    }
    case 'reflect': {
      if (pts.length === 0) {
        throw new RangeError('reflect requires at least 1 point');
      }
      const h = args.mirror.at;
      return {
        kind: 'points',
        values: pts.map((p) =>
          args.mirror.axis === 'x'
            ? { x: 2 * h - p.x, y: p.y }
            : { x: p.x, y: 2 * h - p.y },
        ),
        ordered: true,
      };
    }
    case 'reflect-distance': {
      if (pts.length !== 1) {
        throw new RangeError('reflect-distance requires 1 point');
      }
      if (args.mirror.axis !== 'x') {
        throw new RangeError('reflect-distance requires a vertical mirror (x)');
      }
      const p = pts[0];
      const diff = p.x - args.mirror.at;
      const eps = geoEps(p.x, args.mirror.at);
      const dist = Math.abs(diff) <= eps ? 0 : Math.abs(diff);
      const side =
        Math.abs(diff) <= eps ? 'on-mirror' : diff < 0 ? 'left' : 'right';
      return {
        kind: 'tuple',
        values: [
          {
            kind: 'rational',
            value: pointToRational(dist, 'reflectDistance'),
            unit: 'cm',
          },
          { kind: 'text', value: side },
        ],
      };
    }
  }
}
