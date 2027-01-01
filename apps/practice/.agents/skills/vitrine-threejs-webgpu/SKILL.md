---
name: vitrine-threejs-webgpu
description: 'Design, implement or debug real-time 3D in Three.js WebGPU and TSL. Use for photographic rendering, materials, hybrid lighting, volumes, water, deformation and contact, stylized shading, physics, animation or GPU cost.'
---

# Three.js WebGPU and rendering

Start from the effect that needs to survive in the delivered image. A focused shader question
may only need one reference. For a larger work, locate the uncertain connection between
geometry, light, material and motion before choosing an implementation.

## Choose a representation by its observable error

- **Shape and focus** — Establish scale, viewing range and the projected size of the detail.
  A ridge can affect silhouette, contact, visibility or a reflected line even if its front
  face is subpixel. Move a broad reflection across it. Test the shadow or reflected view
  before reducing geometry to normal detail.
- **Light and finish** — Use a reference with comparable source extent and viewing angle.
  Fix exposure while varying light direction and then view direction independently. Separate
  diffuse color, transmission, occlusion, reflection and the display transform. An isolated
  change should explain the response on other surfaces too.
- **Motion and storage** — Identify where each signal lives and when it was evaluated.
  A mark moves with the material, a shadow follows a light path and a history sample depends
  on the eye. Reuse a value while the inputs that determine it remain compatible. Check the
  first frame after a cut, disocclusion or abrupt parameter change.
- **Scale and integration** — Use consistent physical units, sample over the relevant
  footprint and preserve the quantity that matters when filtering. Mean normal, slope
  variance, opacity and optical depth answer different questions. Compare to a finer
  spatial or temporal integration until the disputed feature stabilizes.

When an isolated effect looks right but the scene fails in motion, follow a recognizable
feature into its other representations. Where do the visible edge, its reflection, its
support and the next frame first disagree? [Detail and continuity](references/detail-and-continuity.md)
covers changes in scale, visibility, repeated geometry, cached views and adaptive quality.

For a difficult detail, try the most informative small comparison. Hold the camera and tone
curve fixed, isolate a path or disable an approximation, and inspect both a predicted change
and an unaffected region. Test the result on a view, light or motion withheld from tuning.
If a more capable implementation is available, compare it at equivalent framing, timing
and delivery cost. Reconsider which shortcut, bake or resource can now be removed.

## Follow the rendering problem

- [Photographic calibration](references/lookdev-calibration.md) — perspective, source extent,
  reflectance, exposure, reference renders and diagnosis of soft or unstable images.
- [Hybrid light transport](references/hybrid-light-transport.md) — irradiance, live shadows on
  rendered backgrounds, moving bounce, visibility behind partitions and off-camera contributors.
- [Surface structure and filtering](references/tsl-surface-and-bump.md) — material coordinates,
  procedural gradients, slope statistics, fabrication, deposits and decals.
- [Participating media](references/participating-media.md) — optical integration, near and
  cached self-shadow, scattering, motion, safe skipping and history.
- [Deformation and contact](references/deformation-and-contact.md) — inverse queries, folds,
  forces, delayed probes, impact, slip, transfer and recovery.
- [Water and refractive media](references/optical-water-and-caustics.md) — wave spectra,
  interfaces, optical depth, caustics and breaking boundaries.
- [Atmosphere and particles](references/clouds-atmosphere-and-particles.md) — environment
  illumination, weather, shafts, precipitation and compute particles.
- [Multiple views and offscreen targets](references/multipass-and-offscreen.md) — mirrors,
  monitors, portals, clipping and pass dependencies.
- [Post, shadows and loading](references/post-and-shadows.md) — display output, AA, temporal
  artifacts, shadow coverage, asset loading and performance diagnosis.
- [Stylized shading](references/npr-and-stylized.md) — tonal design, ramps, outlines and hatching.
- [Specialized worlds and products](references/specialized-worlds-and-products.md) — audio FFT,
  large coordinates, architectural views and product close-ups.
- [Rigid bodies and controllers](references/physics-rapier.md) — Rapier integration,
  colliders, stepping, continuous collision and lifetime.
- [Character animation](references/character-animation-retargeting.md) — retargeting,
  transitions, planted contacts, swing clearance and IK.

## Adapt to the installed runtime

Check the target's resolved Three.js package, types, backend and supported features. Match
version-sensitive calls to that code and its release documentation. A method name can persist
while units, spaces, frame scheduling or output semantics change. Validate the behavior with
a small known input. For example, observe which side of an asymmetric image appears in a
mirror, how a gray ramp passes through output encoding, or how a paused frame redraws.

[Renderer bootstrap](references/renderer-bootstrap.md) and the
[r187 implementation notes](references/three-r187.md) document the environment used for the
bundled examples. Use `scripts/check_webgpu.mjs --help` for static checks. Investigate
cost and migration warnings against the installed code and a live measurement. A new API
can change the cost model. Keep the project's required behavior and delivery limits.

For production, confirm the selected backend after initialization. Keep physical quantities
in compatible units and color encodings. Make capture time controllable when replay matters.
Profile cold start, live motion, peak transitions and resource lifetimes separately. Distinguish
CPU submission, GPU render and compute work, readback and delivered frame pacing. Release
owned resources after their last use, including work completing after an unmount.

## Related skills

`vitrine-director` covers composition and scope. `vitrine-blender` covers source assets.
`vitrine-soundscape` covers acoustic response. `vitrine-visual-qa` covers live comparisons,
optics and delivery. Each is optional.
