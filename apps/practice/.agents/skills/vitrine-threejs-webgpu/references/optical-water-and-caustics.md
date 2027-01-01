# Optical Water and Refractive Media

Use the interface, ray path and motion that matter to the subject. TSL fragments here
assume `three@0.187.0`, a shared simulation clock and ascending `smoothstep` edges.

## 1. Layer Model & Explicit Render Order

One arrangement for a bounded view with a consistent order along the rays follows. Object
sorting cannot resolve intersecting layers or a camera crossing the interface. Check both
sides and the depth values each pass reads. Split the passes or use another representation
where the order changes.

| Layer                      | Material                         | Blend    | `depthWrite` | `renderOrder` |
| -------------------------- | -------------------------------- | -------- | ------------ | ------------- |
| Bed, rocks (with caustics) | Lit receiver with refracted flux | opaque   | true         | 0             |
| Underwater god rays        | Basic                            | additive | false        | 3             |
| Water surface              | Basic (optical shader)           | normal   | false        | 4             |
| Cutaway walls / glass      | Basic, `DoubleSide`              | normal   | false        | 6             |
| Spray, mist, foam sprites  | Sprite                           | normal   | false        | 8             |

## 2. Wave phase, displacement and normals

For a height field, evaluate visible displacement and contact in the same coordinate system
at corresponding times. In `positionNode`, derive the sampling point from the undeformed
`positionLocal` and the appropriate transform. The example below assumes vertical displacement
only. Horizontal chop can require inversion or a shared parameter coordinate. Size the mesh
to the silhouette and interaction, and consider moving unresolved slopes into the lobe.

For gravity-capillary waves in uniform depth `h`, a linear dispersion relation is
`ω² = (g k + γ k³ / ρ) tanh(k h)` for `k = 2π / λ`, surface tension `γ` and density `ρ`.
A deep-water metre-scale gravity wave has phase speed `ω/k ≈ 1.25 m/s`. A wave packet
travels at group speed `dω/dk`, half the phase speed in the deep gravity limit. Compare
crest tracking with envelope travel. A constant advection current adds `kVector · current`
to angular frequency. A fixed-depth spectral field will not resolve shoaling at a beach.

For a small analytic patch the height and slope can share the same phase. The horizontal
wave vector has units rad/m and `omega` uses rad/s. Sum heights and gradients before
normalization. This component has vertical displacement only.

```ts
import { cos, dot, sin } from 'three/tsl';
import type * as THREE from 'three/webgpu';

function component(
  q: THREE.Node<'vec2'>,
  t: THREE.Node<'float'>,
  k: THREE.Node<'vec2'>,
  omega: number,
  amplitude: number,
) {
  const phase = dot(q, k).sub(t.mul(omega));
  return {
    height: sin(phase).mul(amplitude),
    gradient: k.mul(cos(phase).mul(amplitude)),
  };
}
```

For summed gradient `(gx,gz)` the world normal is `normalize(vec3(−gx,1,−gz))` on an
XZ patch. For sampled heights, choose derivative spacing from the world texel footprint
and compare at half spacing. For lateral displacement use the full parametric tangents
and [invert the query](deformation-and-contact.md). Check shadow and reflection passes use
the same boundary. A normal with an arbitrary slope multiplier can contradict visible relief.

## 3. Fresnel, Beer-Lambert Absorption & Screen-Space Refraction

- **Interface.** For air into water (`IOR ≈ 1.333`), a Schlick approximation is
  `F ≈ 0.0204 + (1 − 0.0204)(1 − cosθ)⁵` using the incident cosine. Check the reflected environment
  and roughness if it looks too dark. From inside, account for total internal reflection.
- **Path.** In a homogeneous medium the transmittance per channel is
  `T = exp(−σt · distance)`. Use length along the ray with compatible units.
  Vertical depth is a proxy near normal incidence. For a flat, parallel bed, the slanted
  length is `depth / cosθt` with the refracted angle to the normal. Compare oblique and overhead
  views before tuning extinction.
- **Composite.** With a constant effective source function, the transmitted background plus
  medium contribution can be approximated by `bed · T + source · (1 − T)`. The source depends
  on illumination and scattering. A rich volumetric light field can require integration.
- **Screen-space approximation.** Reduce offsets near shallow boundaries. Check sampled depth
  against the interface so foreground silhouettes cannot masquerade as submerged surfaces.
  Clamping alone cannot supply missing offscreen information. This short example assumes a
  valid sample and a suitable view orientation.

```ts
const depthFade = smoothstep(float(0.0), float(0.6), depth);
const refractUV = clamp(
  screenUV.add(nWater.xz.mul(uRefractStrength).mul(depthFade)),
  vec2(0.002),
  vec2(0.998),
); // ~0.02–0.04
const refractedBed = viewportSharedTexture(refractUV).rgb;
const body = refractedBed.mul(T).add(uInscatterColor.mul(vec3(1).sub(T)));
```

For an underwater view with water against air the critical angle is approximately 48.6°.
For either side let `η = ni / nt` and orient the interface normal against the incident
ray. If `1 − η²(1 − cos² θi) < 0`, use total internal reflection. Otherwise evaluate both
paths with consistent Fresnel weights. Check the actual medium at the camera and each
intersection when a moving surface crosses the lens. A flat camera-height threshold can
switch the whole image on the wrong frame.

An opaque composite of the already transmitted background and reflection needs one coverage
operation. Blending the same background again via material alpha creates a ghost bed.
A steep or breaking interface can need multiple intersections or a separate traced region.

## 4. Planar reflection in the r187 adapter

```ts
const refl = reflector({ resolutionScale: 0.6, bounces: false }); // r180+: resolutionScale
waterMesh.add(refl.target); // for XZ-authored geometry set refl.target.rotation.x = -Math.PI / 2 first
const distAtten = smoothstep(float(4), float(40), camDist).oneMinus();
refl.uvNode = clamp(
  screenUV.flipX().add(vec2(gx, gz).mul(0.011).mul(distAtten)),
  vec2(0.002),
  vec2(0.998),
);
const reflected = refl.rgb.mul(uReflectionGain); // teardown: refl.dispose()
```

Overriding `refl.uvNode` without `.flipX()` mirrors reflections left-to-right; clamping to `[0.002, 0.998]`
bounds the UV but can smear the border. Inspect the validity of displaced coordinates.

## 5. Refracted flux and receiver depth

A moving network of bright lines is a consequence of the ray mapping. A moving curved
interface, textured glass or polished relief can concentrate or spread an incident beam.
Test whether the bright structure follows the same geometry and source seen elsewhere.

**Reference construction.** For a small patch of true area `dAs`, incoming beam irradiance
`E⊥` measured normal to its direction, unit direction `l` toward the source and outward unit
normal `n`, the patch intercepts `dΦ = E⊥ max(n·l,0) Vsource dAs`. Refract the incoming
direction `−l`. Weight the flux by interface power transmission, path attenuation and
downstream visibility. At a second interface, intersect it and update direction and
transmission again. A closed lens needs both surfaces.

- Trace the corners of a patch onto a receiver. Over a small footprint of true area `dAr`,
  the mean delivered irradiance is `dΦtransmitted / dAr`. The actual receiver area already
  accounts for its obliquity. If using a projected atlas, convert area to the receiving
  surface or transport directional flux and apply its cosine there. Avoid applying both.
- For parameter coordinates `q = (u,v)` and receiver mapping `R(q)`, the footprint is
  `|∂u R × ∂v R| du dv`. In a plane with orthonormal axes this reduces to the absolute
  determinant. The ratio must use the incident area measure appropriate to the source.
  Rest UV area alone may differ from the area of a displaced patch.
- Accumulate overlapping paths additively. Subdivide near folds, misses and visibility
  discontinuities. A zero-area footprint is singular in the point-source model. Integrate
  a finite emitter or distribute flux over a normalized pixel footprint. An arbitrary gain
  cap can be useful for art direction but loses energy. For a glossy receiver retain
  incident direction per branch where the BRDF needs it.
- Replace the corresponding unfocused lighting contribution. Adding bright lines over a
  fully lit surface creates energy. For direct diffuse response use the material's
  reflectance and light visibility. A moving illumination pattern belongs to the light
  path, separate from the color texture.

**Multiple receiving depths.** Project the same bundle onto several planes. Remove the
mean refracted beam's lateral drift before storing each slice. For planes at height `y`
and nominal transmitted travel direction `b`, store in coordinates `xz − b.xz · y / b.y`
when `b.y` is safely away from zero. Apply the same transform to the receiver and
interpolate the adjacent slices by depth. Pad atlas tiles at sampled mips. Use separate
layers or per-slice mip generation if filtering crosses boundaries. A moving opaque object
still needs downstream occlusion. A scalar field alone will light surfaces hidden from the
rays. Strongly crossing beams or grazing geometry may need more slices or explicit hits.

**Checks** — Flatten the interface under a uniform beam. The pattern should vanish.
For a receiver catching the whole bundle, compare `Σ E_i A_i` with the transmitted flux
as tessellation, depth resolution and source width change. Account for rays crossing the
test boundary. Then move the source, block one path and slide a receiver through two slices.
Look for leaked light, seam jumps and peaks locked to the surface texture. For a distant
decorative approximation, test the same moves before accepting its errors.

## 6. Wave spectra and unresolved detail

A few directional modes can be sufficient for a bounded surface. A broad range of wavelengths
may justify cascaded inverse FFTs. Measure cost per cascade and the geometric footprint it
actually affects. A fine grid covering an entire horizon spends precision far from the eye.

- **Sampling** — A periodic domain of length `L` and `N` samples has spacing `L/N`, wave
  number bins `2π/L` and axial Nyquist limit `πN/L`. Convert a continuous power density
  to per-bin power with the bin area, accounting for one/two-sided conventions and transform
  normalization. Enforce Hermitian symmetry for real output. Treat DC and self-conjugate
  bins explicitly. Compare RMS height and slope when changing domain size or FFT resolution.
- **Overlap** — For independent bands partition power, e.g. `P1 = wP` and `P2 = (1−w)P`.
  Coefficient amplitudes scale with the square root of power. For two copies of the same
  complex realization, partition the amplitude instead. At a 50/50 blend of independent
  equal-power signals, linear weights of 0.5 halve variance. Track the cross term for
  partially correlated bands. Preserve phase across spatial LODs or geometry can swim.
- **Derivatives** — For a spatial basis `exp(i k·q)` multiply a height coefficient by
  `i kx` and `i kz` before inversion for phase-aligned slopes. Generate lateral derivatives
  from the same displacement coefficients. Verify signs with a single sinusoid. Packing
  two real transforms into one complex transform can reduce bandwidth. Check a scalar
  reference first. Loop quantization of angular frequencies trades dispersion for closure.
- **Representation** — Put resolvable silhouette and contact in displacement. Carry finer
  directional response in slopes. Transfer variation below the pixel footprint into
  [specular width](tsl-surface-and-bump.md#specular-filtering-across-scales). For a height
  power spectrum the slope power of a mode scales with `|k|²`. Removing short waves can
  leave height almost unchanged and erase most of a glint. Test a slow pullback against a
  supersampled crop for a dark ring, moving band or glitter that sticks to the camera.

For a combined displacement, form the Jacobian of the total mapping if cross-band
folding matters. Per-band determinants do not simply add.

## 7. Boundaries, spray and recovery

**Distinguish formation from persistence.** Compression can seed whitecaps in open water.
A narrow strip along every collider misses the timing of wave impact. Intersect the moving
surface with the actual receiver, mask inaccessible faces and use incident relative velocity
or measured flux to drive ejection. A high but receding crest can wet a surface with little
new spray. A dry face beyond an overhang can stay dry. A heightfield alone cannot represent
an overturning sheet. A local resolved patch, mesh or particles can cover that regime.

- Re-query [contact](deformation-and-contact.md) at landing time. Carry floating bubbles
  with transport and let them age. Retain liquid on solids in receiver coordinates. Separate
  mobile film, absorption and drainage if the wet edge is legible. Check a glancing reflection
  during contact and after retreat. Darkening albedo alone misses the surface lobe.
- An analytic ring can follow a localized impact using distance from the actual hit, phase
  speed for the carrier and group speed for its envelope. Prevent the ring from crossing
  an impermeable wall. For reflected ripples or changing depth a local wave solver may be
  cheaper than handling every boundary analytically. Couple it to the outer field with an
  absorbing margin and compare reflected energy with a larger domain.
- For currents, advect detail in a continuous flow field. If cycling coordinates to limit
  stretch, offset two samples and crossfade near their resets. Check an anchored eddy and
  material drifting through it. A falling sheet should meet its receiving surface at the
  same position and time as the splash. Use the deformed edge for any cutaway sidewall.

**Limits** — Set forcing to zero, run a near miss, then a normal impact and a grazing pass.
Compare the incident and sheltered sides, and revisit after release. For a one-way driven
response state clearly which bodies can affect the field. A convincing local splash does
not demonstrate two-way coupling.

## Source notes

_Physically Based Rendering_, fourth edition, describes transmittance in participating
media. The following examples come from distinct parts of [AnyWater, revision `1cee9b08e344`](https://github.com/apekshik/anywater/tree/1cee9b08e3442ab40cca994e403ec5f08f35542e).

- The live ocean adapts Humpalumps' Ultra Water. `web/vendor/sea.js` lines 4–11 and
  114–179 cover attribution, shared phase for displacement and derivatives, and
  per-band compression and recovery.
- The film uses six depth slices, derivatives of rest coordinates and a gain limit in
  `film/encounter/photons.js` lines 26–54. `film/encounter/irradiance.glsl` lines 1–20
  interpolate along the beam and shape contrast. The flux test above provides an
  independent measure of this approximation.
