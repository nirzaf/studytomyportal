# Deformed surfaces, contact queries and persistent marks

Use when geometry looks right but a supported object, pick, shadow, splash, sound or deposited
mark disagrees with it. Find which **surface, time and footprint** each consumer samples.
A normal map can carry a highlight. Only a displaced boundary changes where a tool lands.

## Query the surface the viewer sees

For a sheet parameterized in metres by `q = (u,v)`, consider the local surface

```text
P(q,t) = (u + Dx(q,t), H(q,t), v + Dz(q,t))
F(q,t) = q + Dxz(q,t)
J      = I + ∂Dxz/∂q
```

For a vertical query targeting horizontal position `p`, solve `F(q,t) = p`, then evaluate
`P(q,t)`. Sampling `H(p,t)` alone assumes no lateral movement. Include the same anchor,
periodic wrapping, displacement amplitude, LOD blending and time as the drawn mesh. Convert
the _ray_ into local space for a tilted sheet. A world vertical line may be oblique locally.

- **Small deformation** — Iterate `q ← p − Dxz(q,t)` from the target or a valid prior
  solution. Contraction in a neighborhood is a sufficient local condition. Measure the
  forward residual `|F(q,t) − p|` in metres after the last iteration. Low residual does
  not identify which overlapping branch was hit. Use unwrapped coordinates across a seam
  and wrap only the field lookup, or use a periodic residual.
- **Stronger deformation** — A damped Newton step solves `J Δq = F(q,t) − p` and subtracts
  a fraction of `Δq` when it reduces the residual. Near singularities, a tiny residual can
  still mean a large error in height. Bound the iterations and select a fallback by purpose.
  For an arbitrary ray solve `P(q,t) = origin + s direction` for `u,v,s` or raycast
  displaced triangles. A CPU raycast of the undeformed GPU base mesh misses the deformation.
- **Folds and overhangs** — Index actual displaced triangles or samples in world cells.
  For picking choose the nearest valid forward intersection. For deposition use the first
  reachable face along the trajectory. For support consider the loaded branch and prior
  contact. A top-weighted neighborhood can stabilize a broad support estimate but may put
  a precise impact in midair. Inspect front and back separately. Record misses explicitly.
- **Orientation** — Use `normalize(∂v P × ∂u P)` for the upward face in this parameterization.
  Apply the normal matrix for nonuniform object scales and check mirrored transforms. Where
  invertible, `∇p H = J⁻ᵀ ∇q H`. Dividing each slope by its own stretch ignores cross shear.
  `det J` measures signed **projected** area change. Compression can suggest buckling or
  breaking. It does not establish contact, pressure or physical surface area.

**Numerical probe** — Let `Dx = 0.25u`, `Dz = 0`, `H = 0.5u`. A vertical query at `x = 1 m`
hits `u = 0.8 m`, height 0.4 m, slope 0.4. The naive query is 0.1 m high. Now try
`x = u³ − u` and `H = u` in normalized units. At `x = 0` three branches have zero residual.
A downward ray from above hits `u = 1`. A surface-bound mark at `u = 0` stays on its own
branch. No iteration count can resolve this choice without the query semantics.

## Match consumer bandwidth and time

- **Support pose** — Distribute samples over the footprint. Fit `y = a + bx + cz` in a
  centered local frame by weighted least squares for heave and slope. Averages over opposite
  edges also work when coverage is regular. Reject invalid support and handle collinear or
  missing samples. Smooth a camera response separately from the geometric contact.
- **Forces** — For a buoyant body, a column model uses `Fi ≈ ρ g Ai submergedDepth_i`
  upward, with projected area `Ai` and depth bounded by the column height. Add damping
  relative to the moving support where immersed. Sum forces and moments `(xi − COM) × Fi`
  at a stable simulation step. A single averaged height loses torque. Check rest displacement
  and apply a one-sided input to verify the sign. For a solid support use contact constraints
  or impulses instead. A one-way sample does not simulate energy returned to the field.
- **Fine contact** — A sharp pick or fast impact may require more bands and tighter timing
  than pose. A small ripple can live in the shading path until it visibly shifts the hit.
  Compare a full-field query to the reduced one before discarding a band.
- **GPU to CPU** — If only a handful of values are needed, evaluate them in one small
  compute buffer or strip and read asynchronously. Keep consumers on GPU where practical.
  Attach the simulation generation, tick, coordinate origin, query ID and originating pose.
  Limit in-flight work. A busy queue can coalesce continuous pose probes. Preserve discrete
  inputs with their own times or resolve them against a CPU proxy. Discard superseded results
  without rolling state backward.

At speed `v`, a stale position can drift roughly `|v| Δt` before acceleration. A 50 ms delay
at 4 m/s is 20 cm. Project both candidate hits with the **same** camera at the comparison
time. A small pixel error can hide a large depth error. If latency matters, choose a local
analytic query, conservative sweep, prediction with correction, or synchronized sampling for
offline capture. Log the sample tick and completion tick separately.

## Resolve contact before generating consequences

Consider a roller pressing a moving sheet. Two frames at the same roller height can show
different marks because the material passing through the contact has changed.

1. **Reach** — Find contact on the actual receiver, respecting obstacles and sidedness.
   Sweep over the tick or bracket and refine a crossing if both bodies can move. A negative
   signed gap at the end misses a pass that entered and left within the step. Check a near
   miss and a pass behind a barrier.
2. **Approach** — Orient `n` out of the receiver. At the hit, use
   `vrel = vdriver − vreceiver`, `closing = max(0, −dot(vrel,n))` and
   `slip = vrel − dot(vrel,n)n`. Include angular velocity at the contact point and surface
   deformation. The derivative of height at fixed world position can differ from material
   velocity. In a wave field even a moving geometric sample may only approximate fluid flow.
3. **Transfer** — For an onset use one resolved impulse or a calibrated speed proxy.
   Maintain stable contact IDs or hysteresis to avoid retriggering on solver jitter.
   For sustained transfer integrate a rate based on actual contact area, load, slip or
   exposure over contact time. Sweeping a brush footprint between samples prevents gaps.
   Covering the same path twice can saturate a finite-capacity receiver.
4. **Release** — Store retained change in receiver coordinates, such as material UV with
   disjoint islands, rest triangles plus barycentrics or a moving local field. A world-space
   stain on a conveyor slides through the material. Shared mirrored UVs duplicate marks.
   Transport loose material separately. For a ballistic secondary particle, intersect its
   trajectory with the boundary at the **new** time and position before depositing anything.

For a rate `s` and linear decay `k > 0` held constant over `dt`, the exact scalar update is
`x ← x exp(−k dt) + (s/k) (−expm1(−k dt))`. For `k = 0` add `s dt`. A half-life `h` gives
`k = ln(2)/h`. Apply a discrete impulse once and split the interval at that time. A timestamp
can replace a full field when individual marks only age in place. Differentiate temporary
surface gloss from a slower change to the substrate if the material supports both.

For ejected material, compare a high receding boundary with one approaching at the same
height. Only the latter may deliver a substantial impulse. Recheck the receiving surface
at landing, especially if the elapsed flight time spans a significant part of its motion.

## Validate persistence independently of the camera

- Replay a miss, a slow sustained touch, a fast strike and release. Compare a touched patch
  with an untouched neighbor at identical final pose and elapsed time. Repeated redraws at
  frozen simulation time should introduce no new event. Compare two time steps at equal
  simulation times. For a pure half-life model expect half the starting value after `h`.
- A cut can invalidate screen history and leave the sheet unchanged. A seek may need a
  checkpoint including the random stream, event queue and deposits. A reset increments the
  generation so an old GPU result cannot restore an obsolete mark. Inspect the first frame.
- For replay validation compare displaced positions in metres, projected tracks in pixels,
  and contact times in ticks or milliseconds. Then inspect shading separately. Matching a
  recorded near field says little about the far field, unrecorded interactions or live cost.

## Source notes

[AnyWater, revision `1cee9b08e344`](https://github.com/apekshik/anywater/tree/1cee9b08e3442ab40cca994e403ec5f08f35542e), demonstrates three distinct paths.

- `web/fft.js` lines 63–98 and 144–153 invert lateral displacement approximately on three
  bands and reduce live probes to camera height and orientation.
- `interactions/physics.mjs` lines 3–40, 57–79 and 80–120 cover upper-biased spatial
  sampling, column forces with substeps, impact and re-entry on recorded geometry.
- `README.md` lines 51–61 define the playback scope. `verification/surface.json` and
  `verification/camera.json` report separate geometry and projection checks.

The branch selection tests, delayed-result handling and roller example extend these ideas.
