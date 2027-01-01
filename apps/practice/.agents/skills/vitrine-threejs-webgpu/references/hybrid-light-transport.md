# Hybrid lighting for static and moving receivers

Use when a room loses contrast in the shade, a moved light leaves its old footprint, or an
off-camera object disappears from a reflection. Choose a representation per **light path**.
A fixed luminaire can illuminate a moving receiver. A static reflector can require a new view
every frame.

## Separate what the renderer stores

For a diffuse test patch, scene-linear outgoing radiance is
`Lo = Le + (ρ / π) · (Edirect + Eindirect)`. Here `ρ` is diffuse reflectance, `E` is irradiance
integrated over the receiving hemisphere with its cosine factor, and `Le` is emission. A glossy
or coated material also redistributes energy between lobes. Use the material's BRDF for that.

- **A visibility map** describes clear paths from a source. Reuse it for changes in power
  while the light projection and occluders stay fixed. For a narrow emitter, compare static
  and dynamic depths in the same projection at each shadow tap and then filter visibility.
  Multiplying two already blurred masks changes the penumbra where shadows overlap.
- **An irradiance bake** already contains the receiver orientation and incoming light.
  Apply diffuse reflectance once at shading time. A scalar RGB value per texel cannot respond
  to a new surface normal as a directional representation can. Use directional coefficients,
  retain live direct lighting or accept that approximation when the residual is small.
- **An outgoing radiance bake** includes receiver color and potentially other terms. Feeding
  it through another diffuse evaluation tints it twice. A photograph with painted highlights
  also fixes the view. Identify what was baked before assigning a texture slot.
- **A probe field** can supply indirect light to moving or uncharted receivers. Interpolate
  only among reachable samples. Depth moments, a visibility query, separate spatial cells
  or a boundary mask can reduce light leaking through thin walls. Renormalize after rejection.
  Define a fallback for zero valid weight. Rotating a surface should select a different
  direction from an irradiance probe if the lighting is directional.

In Three.js r187, `NodeMaterial.setupLightMap` supplies `materialLightMap` as irradiance.
`PhysicalLightingModel.indirectDiffuse` still evaluates the diffuse BRDF and energy sharing.
Use a linear irradiance texture, its actual UV channel and matching decode. For an external
atlas on the second glTF UV set, confirm `geometry.attributes.uv1`, `texture.channel = 1` and
orientation against an asymmetric test chart. Check `flipY` at decode time for ImageBitmap.
Verify the export still contains that UV set after optimization.

**Calibration** — For an ideal Lambertian card with `ρ = 0.5` under `E = π`, expect
`Lo = 0.5` before exposure. A map containing `E / π` needs its scale restored if the receiver
expects `E`. Use a diffuse-only diagnostic shader for this exact test. In the production
material compare the response as the card reflectance changes with every other term fixed.
Check duplicate sky irradiance from environment lighting and duplicate crevice darkening from AO.

## Partition by what can change

Suppose a perforated luminaire casts a pattern over a moving drawer.

- Share the aperture geometry or transmission field across its appearance, the shadow or
  projector and any indirect bake. Sample each at its own footprint. The apparent emitter
  size and aperture-to-receiver distance determine how the projection softens. Keep any
  artistic redirection explicit so moving the housing updates the intended paths.
- For a fixed housing, separate direct source visibility from diffuse interreflection on
  static surfaces. Exclude the moving object from the static occluder bake. Give it local
  shadowing and sample the light field at its current pose. This still misses light the
  drawer blocks on secondary paths. Inspect the open and closed extremes before paying for
  an update. A small changing cavity may justify a local solve or a few measured states.
- With fixed geometry and materials, a linear light response can use unit-source bases
  `E(x,t) = Σ a_i(t) B_i(x)`. RGB weighting assumes independent spectral channels. Keep
  direct, bounced and emissive terms identifiable. Changing a source direction, opening a
  partition or recoloring a strong reflector can change the basis itself. Interpolating two
  hard shadows can create two silhouettes. Recompute sharp visibility where this reads.
- Estimate storage from occupied texels, format, layers and mips. A 2048² RGBA16F atlas
  costs 32 MiB at level zero, about 42.7 MiB with a full mip chain. One atlas per emitter
  can cost more than evaluating a few live lights. Compare receiver error and GPU time.

**Isolation test** — Lock view, white balance, exposure and adaptation. Choose a directly
lit patch, a shaded face oriented toward the lit patch, and a control behind a sealed divider.
Disable only secondary light. Check that the direct shadow edge stays put, the shaded face
loses the expected color and the control stays stable. Swap the reflector's diffuse color,
keep source radiance fixed, and recompute affected terms. An unchanged bounce can expose
a stale bake. The direct patch can also lose some indirect fill. Use linear pass outputs to
attribute the change and restore the final display transform for perceptual judgment.

## Cast a live shadow onto a rendered background

For a locked view or a short camera move, an offline renderer can supply the static
surroundings. Decide which contribution a moving object can block. A useful test is
a matte receiver crossed by a shadow while other light still reaches it.

1. Share the camera pose, projection, crop, world units, receiver geometry and source
   direction between the offline and live renderers. Check a near corner and a distant
   edge at both ends of the move. Exclude the live object and its shadow from the bake.
2. Store scene-linear outgoing radiance with the key visible (`full`) and with only its
   direct contribution to the receiver removed (`base`). A direct-light pass can supply
   the difference. Switching off the entire lamp can also remove its bounce. Inspect the
   difference on a surface reached only by indirect light. It should be near zero.
3. For a narrow source, use `base + V * (full - base)` at the receiver, where `V` is the
   fraction of the remaining direct light that reaches it past the moving object.
   Check `V = 0` and `V = 1` against both endpoints. Where the static set already blocks
   all direct light the two endpoints agree. If two soft shadows intersect, evaluate
   joint visibility over the source or compare the approximation to a reference.
4. Match the live object's incident light with a local probe and the same key. Check
   that the probe does not add a second copy of the key. Composite in a
   [common linear space](https://threejs.org/manual/pages/color-management.html) and apply
   one display transform. A pair of tone-mapped plates supports an appearance match only.
   Decoding sRGB leaves the baked tone curve in place.

For camera translation, intersect each camera ray with the actual receiver or a validated
depth proxy, then project that point through the source camera. Extra image margin handles
crop changes. It cannot recover a newly exposed surface behind a foreground post. Test
depth boundaries, occlusion by static surfaces, reflections and focus at the widest travel
and aspect. Use another view or live geometry where those errors remain visible. A static
pair also omits changes in indirect light caused by the moving object.

## A bounded estimate of moving diffuse bounce

Useful when a localized source sweeps across colored surfaces and the spill is readable.
For a weak, broad contribution a local probe, measured fill or no added term may suffice.
A reflective shadow map provides a compact sampling domain when the source sees the surfaces.

1. Render from the source. Reconstruct a visible patch `y`, geometric normal `ny`, diffuse
   reflectance `ρy` and _direct_ incident irradiance `Ey` including beam falloff. Exclude
   sky, specular highlights and the previous indirect result. For an area light, one view
   represents only one source sample.
2. Approximate the patch as a diffuse emitter. Set `Ly = ρy · Ey / π`. For receiver `x`
   with normal `nx`, let `d = |y − x|` and `w = (y − x) / d`. Its irradiance contribution is
   `ΔEx ≈ Ly · max(nx·w,0) · max(ny·(−w),0) · V(x,y) · Ay / d²`.
   `Ay` is **world area**, e.g. the area of the reconstructed texel footprint. Reject
   footprints spanning depth discontinuities. Near a patch, split or integrate its finite
   solid angle. The point approximation diverges as distance vanishes.
3. Sum patches directly, or average `ΔEx / p_i` over draws with discrete probability `p_i`
   of selecting patch `i`. A flux-weighted representation may already include area. Doubling
   shadow-map resolution should leave integrated spill approximately unchanged. This test
   catches an omitted area factor even when color looks plausible.
4. Evaluate visibility **from patch to receiver**. The source depth map only establishes
   the first segment. Ray tests against local occluders, conservative cell connectivity or
   a distance field can bound leaks. Include recently opened and closed barriers. Reduce
   the contribution near unreliable samples if the alternative is light through solids.
5. Evaluate on receivers or a small directional grid around the lit footprint. For a grid,
   store incoming directional contributions and apply the receiver cosine when evaluating
   at its normal, or preintegrate for a known set of normals. Avoid applying the cosine twice.
   In WebGPU, write the next grid separately from the sampled one. Tag it with the source
   and geometry revisions, retire stale updates and blend only compatible history.

A colorless metal should contribute little diffuse color. Move the beam between a painted
patch and that metal, then occlude the path to the shaded receiver alone. If the spill
persists, inspect source buffers, secondary visibility and temporal reuse separately.

## Reflections and visibility across passes

Estimate the acceptable parallax error by tracking a reflected edge across a lateral move.
A rough lobe may tolerate a filtered local probe. For a box-like enclosure, intersect the
reflected ray with the proxy box and sample the cubemap in the direction from its capture
center to that hit. The approximation fails on strong depth discontinuities and moving
subjects. Screen traces miss off-screen and hidden contributors. Blend to a defined fallback
where coverage ends. A sharp planar mirror can justify a mirrored view with a clip plane.

Build visibility for each view. The mirrored eye can see a different side of a sill. A
shadow caster can lie outside both camera frusta. When a reflection breaks into rectangles,
visualize depth and object ID before changing the BRDF. Disable culling for the affected pass,
inspect overlapping coplanar surfaces, and compare both sides of the transition. Fix a
visibility bound without opening a physical hole in the model. Integrate haze over actual
ray intervals in each medium on the relevant path. Avoid fogging the same segment twice.

See [offscreen passes](multipass-and-offscreen.md) for clipping and resource lifetime and
[photographic calibration](lookdev-calibration.md) for camera and material ambiguity.

## Source notes

[OpenAI's Afterlight development account](https://developers.openai.com/blog/building-afterlight-with-astra), _Building a photorealistic browser game with
GPT-6.3 Astra_, describes the separate sky and bounce data, probes, moving light and reflected
doorway in a WebGL 2 scene. The patch estimator and r187 integration above are adaptations.
The account leaves the exact estimator unspecified.
