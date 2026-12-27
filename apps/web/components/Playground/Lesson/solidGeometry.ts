// Wireframe models for the solids explorer. Vertices are real coordinates and
// edges are listed or derived from them, so a test can count both and check
// them against the faces, vertices and edges the lesson table gives.

export type Point3 = [number, number, number]
export type Wireframe = { vertices: Point3[]; edges: [number, number][] }

const PHI = (1 + Math.sqrt(5)) / 2

/** Joins every pair of vertices at the shortest distance: right for regular solids. */
function shortestEdges(vertices: Point3[]): Wireframe {
  const dist = (a: Point3, b: Point3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  let min = Infinity
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) min = Math.min(min, dist(vertices[i], vertices[j]))
  }
  const edges: [number, number][] = []
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      if (Math.abs(dist(vertices[i], vertices[j]) - min) < 1e-6) edges.push([i, j])
    }
  }
  return { vertices, edges }
}

/** A prism on a regular n-sided base, or a pyramid when apex is set. */
function prism(sides: number, height: number, stretch: [number, number] = [1, 1]): Wireframe {
  const base: Point3[] = Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * i) / sides + Math.PI / sides
    return [Math.cos(angle) * stretch[0], -height / 2, Math.sin(angle) * stretch[1]]
  })
  const top = base.map(([x, , z]) => [x, height / 2, z] as Point3)
  const edges: [number, number][] = []
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides
    edges.push([i, next], [sides + i, sides + next], [i, sides + i])
  }
  return { vertices: [...base, ...top], edges }
}

function pyramid(sides: number): Wireframe {
  const base: Point3[] = Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * i) / sides + Math.PI / sides
    return [Math.cos(angle), -0.6, Math.sin(angle)]
  })
  const edges: [number, number][] = []
  for (let i = 0; i < sides; i++) edges.push([i, (i + 1) % sides], [i, sides])
  return { vertices: [...base, [0, 0.9, 0]], edges }
}

const signs = [-1, 1]

export const WIREFRAMES: Record<string, Wireframe> = {
  cube: shortestEdges(signs.flatMap(x => signs.flatMap(y => signs.map(z => [x * 0.8, y * 0.8, z * 0.8] as Point3)))),
  cuboid: prism(4, 1, [1.25, 0.7]),
  tetrahedron: shortestEdges([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(p => p.map(c => c * 0.7) as Point3)),
  octahedron: shortestEdges([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]),
  dodecahedron: shortestEdges([
    ...signs.flatMap(x => signs.flatMap(y => signs.map(z => [x, y, z] as Point3))),
    ...signs.flatMap(a => signs.flatMap(b => [
      [0, a / PHI, b * PHI] as Point3, [a / PHI, b * PHI, 0] as Point3, [a * PHI, 0, b / PHI] as Point3,
    ])),
  ].map(p => p.map(c => c * 0.6) as Point3)),
  icosahedron: shortestEdges(signs.flatMap(a => signs.flatMap(b => [
    [0, a, b * PHI] as Point3, [a, b * PHI, 0] as Point3, [a * PHI, 0, b] as Point3,
  ])).map(p => p.map(c => c * 0.6) as Point3)),
  'triangular-prism': prism(3, 1.4),
  'square-pyramid': pyramid(4),
  'pentagonal-prism': prism(5, 1.2),
}

/** Orthographic view after turning the solid by yaw (around the vertical) and a fixed tilt. */
export function project(points: Point3[], yawDegrees: number, tiltDegrees = 22) {
  const yaw = (yawDegrees * Math.PI) / 180
  const tilt = (tiltDegrees * Math.PI) / 180
  return points.map(([x, y, z]) => {
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw)
    const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw)
    const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt)
    const depth = y * Math.sin(tilt) + z1 * Math.cos(tilt)
    return { x: x1, y: -y1, depth }
  })
}
