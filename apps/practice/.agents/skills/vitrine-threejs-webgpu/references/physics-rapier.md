# Rigid-Body Physics & Collisions (Rapier3D WASM)

Examples of rigid-body simulation, static terrain collision, kinematic character
controllers and impulse-driven motion in Three.js WebGPU (`three@0.187.0`) using
`@dimforge/rapier3d-compat` (`0.14.x` baseline; `1 unit = 1 m`, `g = -9.81 m/s²`).

- The `@dimforge/rapier3d-compat` build packages WASM for convenient offline use. For
  cross-platform solver comparisons inspect the deterministic build for the intended release.
  Match inputs, floating-point conversions and object insertion order. Deterministic physics
  alone cannot establish bit-identical image capture.

- Verify exact exported symbols against installed `node_modules/@dimforge/rapier3d-compat/rapier.d.ts`.

## 1. WASM Bootstrap & Metric World Setup

Guard async `RAPIER.init()` with a module singleton promise and unmount `cancelled` flag:

```ts
import RAPIER from '@dimforge/rapier3d-compat';

let rapierInit: Promise<void> | null = null;
export const ensureRapier = () => (rapierInit ??= RAPIER.init());

export async function createPhysicsWorld(gravity = { x: 0, y: -9.81, z: 0 }, fixedDt = 1 / 60) {
  await ensureRapier();
  const world = new RAPIER.World(gravity);
  world.integrationParameters.dt = fixedDt;
  world.integrationParameters.numSolverIterations = 8; // default 4; 8 stabilizes tall stacks
  return world;
}
```

This example uses metres. Match collision geometry, gravity, speeds, margins and sleep
thresholds to the same unit system. Check a known drop from rest against
`t = sqrt(2h / |g|)` without drag. Separate the lifetime of a shared simulation from the
views that observe it.

## 2. Fixed-Timestep Accumulator, Visual Interpolation & Determinism

This live example bounds catch-up work and interpolates the last two solved states. It
discards time beyond the cap and displays motion one tick behind the simulation. Allow
for that offset when matching an impact to sound. For exact elapsed-time replay, consume
all requested time, subdividing as needed. Choose a step by testing an actual fast contact.

```ts
export class FixedStepPhysics {
  private acc = 0;
  private bodies: {
    body: RAPIER.RigidBody;
    mesh: THREE.Object3D;
    p0: THREE.Vector3;
    p1: THREE.Vector3;
    q0: THREE.Quaternion;
    q1: THREE.Quaternion;
  }[] = [];
  constructor(
    public world: RAPIER.World,
    readonly fixedDt = 1 / 60,
    readonly maxSubsteps = 4,
  ) {
    this.world.integrationParameters.dt = fixedDt;
  }
  update(dt: number, beforeStep?: (stepDt: number) => void) {
    this.acc += Math.min(Math.max(dt, 0), this.fixedDt * this.maxSubsteps);
    let steps = 0;
    // Absorb roundoff near a tick boundary.
    while (this.acc + 1e-9 >= this.fixedDt && steps < this.maxSubsteps) {
      for (const b of this.bodies) {
        b.p0.copy(b.p1);
        b.q0.copy(b.q1);
      }
      beforeStep?.(this.fixedDt);
      this.world.step();
      for (const b of this.bodies) {
        const t = b.body.translation(),
          r = b.body.rotation();
        b.p1.set(t.x, t.y, t.z);
        b.q1.set(r.x, r.y, r.z, r.w);
      }
      this.acc = Math.max(0, this.acc - this.fixedDt);
      steps++;
    }
    const alpha = Math.min(1, this.acc / this.fixedDt);
    for (const b of this.bodies) {
      b.mesh.position.lerpVectors(b.p0, b.p1, alpha);
      b.mesh.quaternion.slerpQuaternions(b.q0, b.q1, alpha);
    }
  }
}
```

**Reset and replay** — Teleporting a body can leave contact state behind. Restart from
a verified snapshot or rebuild the world with the same inputs, creation order and random
stream. Reset the accumulator and previous transforms. Compare a contact trace before
checking motion blur, rendering history or frame hashes.

## 3. Collider Selection, CCD & Anti-Jitter Tuning

For moving concave solids, prefer a compound of convex parts. [Rapier discourages dynamic
triangle meshes](https://rapier.rs/docs/user_guides/javascript/colliders/#triangle-mesh)
because their hollow surfaces can trap other bodies. Check contacts through narrow openings
and under impact when choosing a decomposition.

| Scene role                       | RigidBody type                  | Collider shape                                        | Notes                                                                    |
| -------------------------------- | ------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------ |
| Static terrain, cliff, buildings | `fixed()` (or collider-only)    | `ColliderDesc.trimesh(verts, indices)`                | Bake `mesh.matrixWorld` into `verts` for a world-space collider          |
| Crates, planks, vehicle chassis  | `dynamic()`                     | `ColliderDesc.cuboid(hx, hy, hz)` (or compound parts) | Takes **half-extents** (`w/2, h/2, d/2`)                                 |
| Spheres, wheels, projectiles     | `dynamic()`                     | `ColliderDesc.ball(radius)`                           | Fastest broadphase & contact stability                                   |
| Walking players / NPCs           | `kinematicPositionBased()`      | `ColliderDesc.capsule(halfHeight, radius)`            | `totalH = 2*halfHeight + 2*radius`                                       |
| Pillars, barrels, bottles        | `dynamic()`                     | `ColliderDesc.cylinder(halfHeight, radius)` / capsule | Clean rolling/tipping under impacts                                      |
| Irregular rocks, rubble, props   | `dynamic()`                     | `ColliderDesc.convexHull(points)` or compound cuboids | Guard `null` on degenerate/coplanar clouds → fallback to bounding cuboid |
| Fast projectiles (`v*dt > size`) | `dynamic().setCcdEnabled(true)` | `ball` / `capsule` / `convexHull`                     | Swept CCD prevents tunneling through thin walls                          |

- **Static `trimesh` extraction:** call `mesh.updateWorldMatrix(true, false)`, transform every
  position vertex by `mesh.matrixWorld` into `Float32Array`, copy `geometry.index` (or sequential
  `0..count-1`) into `Uint32Array`, pass to `ColliderDesc.trimesh(verts, indices).setFriction(0.75).setRestitution(0.05)`.
- **Dynamic `convexHull` + world scale:** decompose `mesh.matrixWorld` into `(pos, quat, scale)`,
  multiply hull vertices by `worldScale`, configure `RigidBodyDesc.dynamic().setTranslation(...).setRotation(quat).setCanSleep(true).setLinearDamping(0.15).setAngularDamping(0.25)`,
  and fall back to half-extent `cuboid` if `convexHull(pts)` returns `null`.
- **Stack jitter:** try low restitution (`0.0–0.15`), mass ratios `<= 10:1`, `setCanSleep(true)`,
  subtle damping (`0.1–0.3`) or `numSolverIterations = 8`. Recheck the intended rebound and settling time. For concave
  props (chairs, L-walls, arches), attach multiple offset `ColliderDesc.cuboid(...)` to one `RigidBody`.

## 4. Kinematic Character Controller (Stairs, Slopes & Wall Sliding)

For precise commanded motion, this example uses a capsule and a kinematic controller.
Choose the contact offset for the scale of the geometry. If passive impacts or moving
supports dominate, compare a dynamic controller on the same path.

```ts
const radius = 0.3,
  totalH = 1.75,
  halfH = Math.max(0.05, (totalH - 2 * radius) * 0.5); // 0.575 m
const body = world.createRigidBody(
  RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x, y + totalH * 0.5, z),
);
const collider = world.createCollider(RAPIER.ColliderDesc.capsule(halfH, radius), body);
const ctrl = world.createCharacterController(0.02);
ctrl.setUp({ x: 0, y: 1, z: 0 });
ctrl.setMaxSlopeClimbAngle(THREE.MathUtils.degToRad(45));
ctrl.setMinSlopeSlideAngle(THREE.MathUtils.degToRad(32));
ctrl.enableAutostep(0.3, 0.25, true); // 0.30 m max riser, 0.25 m min tread
ctrl.enableSnapToGround(0.35); // prevents hopping downhill
ctrl.setApplyImpulsesToDynamicBodies(true);

// Inside beforeStep(fixedDt): apply gravity (-18 game-feel / -9.81 sim; -0.5 grounded bias; +6.5 jump)
ctrl.computeColliderMovement(collider, { x: vx * dt, y: vy * dt, z: vz * dt });
const m = ctrl.computedMovement(),
  cur = body.translation();
body.setNextKinematicTranslation({ x: cur.x + m.x, y: cur.y + m.y, z: cur.z + m.z });
```

First-person camera eye height: place at `capsuleCenter.y - totalH * 0.5 + 1.65`, interpolated by
`FixedStepPhysics`'s `alpha` for silk-smooth 120 Hz motion.

## 5. Destruction Rubble Pools & Vehicles

- **Pre-fractured dormancy & `InstancedMesh` sync:** spawn rubble pieces with `.setSleeping(true)`
  (0 solver cost until woken). On radial blast (`dist <= radius`, `falloff = (1 - dist / radius)²`),
  apply `body.applyImpulseAtPoint({ x: dx*I, y: (dy+0.35)*I, z: dz*I }, { x: tx, y: ty - 0.08, z: tz }, true)`
  (off-center lift creates physical tumble). Each frame, loop awake bodies (`if (b.isSleeping()) continue`),
  compose into one `InstancedMesh`, and set `instanceMatrix.needsUpdate = true` only if `anyAwake`.
- **Vehicles:** use Rapier `0.12+`'s `const v = world.createVehicleController(chassisBody)` →
  `addWheel(...)` → `setWheelEngineForce` / `setWheelSteering` → `v.updateVehicle(fixedDt)` inside
  `beforeStep` → `world.removeVehicleController(v)` on teardown (or 4 downward `world.castRay`
  spring-damper impulses for arcade/hover craft).

## 6. WASM ownership

Stop stepping before teardown. Release owned controllers and drop external handle
references. Call `world.free()` once and prevent callbacks from using the freed world.
When creation or disposal can fail midway, protect cleanup with a suitable `finally`.

Compare repeated identical mount, play and unmount cycles after warm-up. Check JS heap,
outstanding listeners, live worlds and linear memory separately. A live WASM memory can
retain previously allocated pages for reuse. A stable high-water mark is useful evidence
alongside handle counts. One increase by itself cannot distinguish a leak from lazy growth.
