# Multipass and Offscreen Rendering

Structure multi-pass WebGPU rendering (`three@0.187.0`)—MRT post-processing, auxiliary data passes,
planar mirrors, secondary cameras, and portals—with clean UV orientation, linear HDR flow, recursion
safety, and bounded VRAM.

## 1. MRT Post-Processing vs. Separate Passes

When several effects need the same data from the same view at the same resolution, consider
sharing a G-buffer with `pass()` and `mrt()`. Allocate only attachments the consumers read.
Bandwidth and multisample storage can dominate. A different view or an effect feeding the
beauty pass can require its own render. See [post and shadows](post-and-shadows.md).

- **Depth/normal pre-pass for indirect-only GTAO:** `prePass = pass(scene, camera)` with
  `mrt({ output: normalView })` → inject `scenePass.contextNode = builtinAOContext(aoTex.sample(screenUV).r)`.
- **Half-res volumetric pass:** `pass.setResolutionScale(0.5)` + depth-aware composite over beauty.
- **Auxiliary camera passes:** top-down height/occlusion maps, planar mirrors, monitors/scopes, portals.

## 2. Cost Model, Capped `RenderTarget` Sizing & Resize

Follow dependencies backward from the requested outputs. A surface outside the main
frustum can feed a visible mirror, a shadow, a portal, a simulation query or a later frame.
Cull a pass only if no live consumer needs its result and leaving the cache unchanged is
valid. A two-sided surface can require separate treatment on each side.

For a one-sided planar mirror with front normal `n`, point `p` and eye `e`, the front side
has `dot(n,e − p) > 0`. Equivalently, `dot(n,p − e) > 0` faces **away**. For an upward
floor at zero, an eye at positive height sees the front. Use the eye of the consuming view.
Check grazing positions for instability, stale output and abrupt changes in recursion.

Choose resolution and refresh by the projected footprint and motion of the result.
Half width and height give one quarter the fragments at fixed coverage. Draw submission,
visibility and vertex costs can stay the same. A static occlusion map can be updated only
on source changes. A moving reflection may need a fresh view every displayed frame. Compare
an off-axis glint and a thin reflected occluder before setting a cap. A possible scale is
`min(targetScale, maxLongEdge / max(drawW,drawH))`.

```ts
// Example long-edge budget for an offscreen color target.
// RGBA16F = 8 B/px -> 1280x720 = ~7.4 MB (~11 MB w/ depth) before multisampling and mipmaps.
const rtSize = (cssW: number, cssH: number, dpr: number, scale = 0.75, maxEdge = 1280) => {
  let w = Math.max(1, Math.round(Math.max(1, cssW) * dpr * scale));
  let h = Math.max(1, Math.round(Math.max(1, cssH) * dpr * scale));
  const long = Math.max(w, h);
  if (long > maxEdge) {
    const k = maxEdge / long;
    w = Math.max(1, Math.round(w * k));
    h = Math.max(1, Math.round(h * k));
  }
  return [w, h] as const;
};
const [w, h] = rtSize(cssWidth, cssHeight, effectiveDpr);
const rt = new THREE.RenderTarget(w, h, {
  type: THREE.HalfFloatType,
  samples: 0,
  minFilter: THREE.LinearFilter,
  magFilter: THREE.LinearFilter,
  depthBuffer: true,
});
// On ResizeObserver: rt.setSize(nw, nh) in place when the attachment layout still matches. Teardown: rt.dispose().
```

## 3. Sampling, UV Orientation, Single Tone-Map & Pass Order

- A view-aligned window or portal can sample the source screen coordinates when projections
  correspond. A physical monitor uses its own UV map. Verify a labeled asymmetric pattern
  through the whole path. In r187 TSL already compensates for ordinary render-target Y
  orientation. Check custom copies and imported images separately.
- Keep intermediate radiance linear until the output transform. An in-world display that
  shows already-graded video needs an explicit decode and display model.
- Evaluate the simulation once at the intended time. Render dependencies before consumers.
  Prevent a pass from sampling an attachment it is writing. Hide a self-referencing surface
  for that view, restrict layers, or read a distinct previous version when intentional.
  Restore visibility, viewport, scissor, clear state and the **previous** target on exit,
  including failure and nested passes.

## 4. Planar Mirrors, Secondary Cameras & Top-Down Occlusion

- **Mirrors** — Reflect the eye and look target as points and the up vector as a direction.
  Account for handedness once. In the r187 `reflector` convention, start a custom UV from
  `screenUV.flipX()`. When reproducing this projection manually, mirror any horizontal
  projection offsets as well (elements 8 and 12 in Three's column-major layout). A camera
  with a different handedness correction may need no UV flip.
- **Monitors** — Determine field of view from the optical device and update rate from motion
  and intended latency. Compare the frame of the physical surface to the image it displays.

- **Top-down orthographic height/occlusion pass** (precipitation occlusion in
  `clouds-atmosphere-and-particles.md` §5): `OrthographicCamera(-half, half, half, -half, 0.1, 60)`
  at `(0, 30, 0)` with `up.set(0, 0, -1)` looking at origin, override material writing
  `vec4(positionWorld.y, 0, 0, 1)` into `512²` `HalfFloatType` RT cleared to `-1e4` (render once).

## 5. Virtual views and oblique clipping

For entry and exit frames with compatible orientation, a virtual camera transform is
`exitWorld · alignment · inverse(entryWorld) · cameraWorld`. For two outward-facing
+Z frames, alignment often includes a half-turn about Y. Check a crossing line, off-axis
eye and asymmetric view offset. Match the full projection before changing the near plane.

For a perspective camera, derive the oblique near plane from the actual depth convention.
Use column vectors and denote the third and fourth **rows** of projection `P` by `rz` and
`rw`. Define the view-space plane `h` so retained points satisfy `h·x ≥ 0` and the eye is
on its negative side. Transform the plane with the inverse transpose of the world-to-view
matrix. Let `a` and `b` be the mapped near and far NDC depths.

1. Start from a fresh, unmodified projection for this view. For the four far clip corners
   `(±1, ±1, b, 1)` compute `q = inverse(P) · corner`. Keep the homogeneous vector without
   dividing by its final component. It satisfies `rw·q = 1`.
2. Choose the corner with maximum `h·q`. If that value is nonpositive or numerically unsafe,
   use an explicit clip test or skip an empty view after verifying visibility.
3. Replace `rz` by `a rw + ((b − a) / (h·q)) h`. On the plane this gives depth `a` and
   the chosen corner stays at `b`. For ordinary WebGPU `(a,b) = (0,1)` the row is
   `h/(h·q)`. For conventional OpenGL `(−1,1)` it is `2h/(h·q) − rw`. For reversed
   zero-to-one depth use `(1,0)` with the matching original projection and far corners.
4. In Three's column-major elements the row occupies indices 2, 6, 10 and 14. Refresh the
   inverse projection. An oblique plane changes far clipping and depth reconstruction.
   Use the actual inverse matrix for downstream positions. Confirm the renderer preserves
   the modified projection and uses matching culling and depth tests.

**Checks** — Substitute the camera's original near plane. The resulting projection should
reproduce the original near and far depths. Test a point just behind the portal, one in
front and an object visible only in a reflection through a doorway. Repeat from the other
side. Orthographic, logarithmic and custom depth paths need their own validation.

## 6. Pass lifetime

Bound recursion by visible benefit and memory. Use a valid terminal image when a recursion
ends. If precompilation changes renderer state, serialize it per target and restore the
previous target even on failure. Match attachment formats, sample counts and render state.
Release owned targets, reflector resources, passes and pipelines after their last use.
Account for histories, depth, MSAA, resolve targets and all concurrently resident views.

## Source notes

The facing convention follows Three.js r187 `ReflectorNode`. The clipping derivation
generalizes Eric Lengyel's _Modifying the Projection Matrix to Perform Oblique Near-Plane
Clipping_ to explicit near and far depth endpoints.
