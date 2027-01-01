# Procedural relief, surface detail and marks

For Three.js r187 with `three/tsl` and `three/webgpu`. Pick the representation that preserves the
feature under a change of view, light, scale or pose.

## Separate the pattern from the light

Replace the pattern briefly with a grid of known spacing in the same coordinates. Inspect a front
face, a steep return and a moving part. Move the light separately. A repeated stripe can have
several explanations.

| Observation                                                            | Next experiment                                                                                                                                                                                   |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Squares become long streaks on a side wall                             | Inspect the projection and the local scale. Try a chart following the surface, a different projection or a volumetric field. Check at near-normal incidence to exclude perspective foreshortening |
| The grid stays square but the same bright line crosses unrelated parts | Inspect base color, layer masks and roughness separately. Decide whether the parts came from one continuous block or were assembled from distinct stock                                           |
| The mark slides as a part moves                                        | Check whether the field follows the material, the moving object, the world or the eye. A skinned part may need rest coordinates or UVs                                                            |
| A grazing highlight vanishes as resolution increases                   | Test a known slope. Check the derivative calculation, any numerical floor in scene units and filtering before changing the light                                                                  |
| A highlight shimmers when pulling away                                 | Compare a supersampled crop. A sharp step, an unfiltered octave, changing visibility and an unresolved distribution of normals have different remedies                                            |

## Procedural bump in physical units

In Three.js r187, `bumpMap()` offsets texture coordinates. A function of position alone
is unchanged by those offsets. For a continuous height field, a surface gradient can use
differences of position and height across neighboring fragments.

In Vitrine, import `proceduralBumpNormal` from `@engine/three/procedural-bump`. For a standalone
shader, this is the same implementation.

```ts
import {
  abs,
  cross,
  dFdx,
  dFdy,
  dot,
  faceDirection,
  float,
  length,
  max,
  normalize,
  normalView,
  positionView,
  sign,
} from 'three/tsl';
import type * as THREE from 'three/webgpu';

/**
 * View-space shading normal from a procedural height field (Mikkelsen, 2010).
 * reliefMeters scales the slope of a unit-height field in a metric scene.
 * Filter unresolved frequencies in the field before taking derivatives.
 */
export function proceduralBumpNormal(
  heightNode: THREE.Node<'float'>,
  reliefMeters: number | THREE.Node<'float'> = 0.012,
): THREE.Node<'vec3'> {
  const scale = typeof reliefMeters === 'number' ? float(reliefMeters) : reliefMeters;
  const dPx = dFdx(positionView);
  const dPy = dFdy(positionView);
  const vN = normalize(normalView);

  const r1 = cross(dPy, vN);
  const r2 = cross(vN, dPx);
  const fDet = dot(dPx, r1).mul(faceDirection);

  const dHdx = dFdx(heightNode).mul(scale);
  const dHdy = dFdy(heightNode).mul(scale);
  const vGrad = sign(fDet).mul(r1.mul(dHdx).add(r2.mul(dHdy)));

  // Both terms scale with pixel area. A fixed area floor erases relief in macro views.
  const divisor = max(abs(fDet), length(vGrad).div(1.1));
  const slope = vGrad.div(divisor.equal(0).select(float(1), divisor));
  return normalize(vN.sub(slope));
}
```

- **Verify the scale.** For a plane facing the eye with `h = 0.4 x + 0.2 y` in view-space meters
  and unit strength, expect `normalize(−0.4, −0.2, 1)`. Change magnification and resolution. Both
  the gradient numerator and the area determinant shrink with area. Bounding their ratio preserves
  the slope. The example limits its magnitude to 1.1 and falls back to the input normal at zero
  determinant. A steeper silhouette may call for geometry.
- **Distinguish amplitude from a mask.** The helper takes the derivative of the height, then
  scales the slope. To include the ridge where a raised coating ends, vary the height itself.
  To fade only the strength of existing relief, vary the slope multiplier.
- **Check the coordinate frame.** Geometric normals work for projection weights or dust
  deposition. In r187, `normalView` and `normalWorld` depend on the material evaluation
  context. Use `normalWorldGeometry` for an explicit unperturbed
  world direction. Verify nonuniform scaling, back faces and deformations in the intended view.
- **Filter the field.** A quad derivative estimates a slope, but cannot recover a signal already
  aliased by sampling. Fade or integrate high frequencies using their projected footprint.
  Inspect the reflection as the detail crosses a pixel.

## Specular filtering across scales

Averaging normals erases unresolved variation. A narrow highlight can turn into a flashing
point or vanish at a mip boundary. Separate the slope the pixel resolves from the distribution
of slopes inside it. This applies to brushed metal, machined ridges and a moving surface.

1. In a common orthonormal tangent frame store `(sx, sy, sx², sy²)` in linear channels.
   For a height normal `n` with positive tangent-space `nz`, slopes are `−n.xy / nz`.
   Grazing or folded normals may need a different distribution. Keep signed values and
   sufficient precision. Build mips **after** forming the products, with the same footprint
   and weighting for all four channels.
2. Recover `m = E[s]` and `v = max(0, E[s²] − m²)` componentwise. Use `normalize(−mx,−my,1)`
   for direction. For anisotropic spread also store `E[sx sy]` and subtract `mx my`. Rotate
   each covariance into the same frame before summing independent bands. Changing slope
   amplitude by `a` scales the first moment by `a` and the second by `a²`. Correlated bands
   need cross terms or moments of the combined signal.
3. Calibrate additional width against a supersampled reflection. In the r187 GGX path,
   perceptual roughness `r` gives width `α = r²`. If fitting variance to **squared width**,
   a possible isotropic fit is `rEff = (r⁴ + k · (vx + vy))^(1/4)`, bounded to the supported
   range. Estimate `k` on a known finish and light. GGX has long tails, so this is a fit,
   with a calibration range specific to the material. Verify the base material's geometric AA and minimum
   width. Count a frequency once across the authored roughness, normal derivatives, mip
   variance and any unresolved spectral tail.
4. Compare an integrated lobe profile, width and peak under the same light while moving the
   camera across the LOD transition. For slopes `±0.2` equally weighted along one axis,
   mean slope is zero and variance 0.04. Halving the relief gives variance 0.01. A fixed
   lobe width across those cases indicates lost moments or a saturating roughness floor.

Before transferring a filtered width to another material, identify which variable its
shader expects. Supplying a squared width to a perceptual roughness input changes the
shape of the highlight even with identical slope statistics.

## Projection and material structure

Triplanar sampling can cover an irregular solid. The built-in
`triplanarTexture(texX, texY, texZ, scale, p, n)`
defaults to local position and normal and blends the yz, zx and xy projections. Keep position,
normal and scale in compatible coordinates. Increasing the exponent of custom weights
`pow(abs(n), sharpness)` narrows the transition after normalization. Watch for visible joins.

A continuous 3D density can be a better fit for a cut material. An authored chart can preserve
the direction of machining, woven fibers or text around a bend. For tangent-space normals on
different projections, transform into a common frame before blending. A height field can also
be blended before differentiation. Check whether a changing blend weight creates a spurious ridge.

## Surface history and finish

Reason from fabrication, use and exposure. A protected finish can remain clean. A worn edge can
polish, chip, corrode or expose a different substrate. A curvature map locates candidates for
wear. Contact and access can distinguish a handle from an equally sharp edge inside a housing.

- A deposit driven by gravity can depend on orientation **and** the path to the surface. Test a
  sheltered patch. Ambient occlusion alone may miss a thin roof or stain an unreachable cavity.
- A liquid can darken a porous substrate, create a second reflecting interface or collect in low
  points. Inspect the reflection of a known source at normal and grazing angles. A roughness
  change alone cannot create a raised meniscus or move a reflection to a new surface.
- Several channels can share one cause. Try different coverage and falloff for color, relief,
  roughness and film. Avoid counting a microstructure in both the normals and the roughness term
  if the latter already represents that range of scales.

### Assembly-scale detail

For repeated manufactured units, derive joint location, edge profile and part ID from the
physical layout. Apply per-part grain orientation or firing variation inside each unit. Let
runoff, handling and repairs cross units only along reachable paths. Use metric noise for
finer variation. A decal can replace a printed marking. A cavity with an exposed return
or a shadow moving across its lip usually needs depth.

Take a grazing sweep with a broad neutral light. Compare the unlit base, geometric normal,
shading normal, roughness and isolated specular pass at the same pixels. A white stripe fixed
in base color cannot turn away with the source. Remove baked highlights from material inputs
or acquire a cross-polarized reference when possible. Real highlights can overlap paint and
roughness changes. Test their motion before removing color information.

## Short-lived marks

A few marks on one stationary horizontal receiver can use uniform slots with
`(worldX, worldZ, radius, simulationTime)`. Here a nonpositive radius means an unused slot.
The edge breakup and fade times are illustrative.

```ts
let mask: THREE.Node<'float'> = float(0);
for (const s of slots) {
  const age = uElapsed.sub(s.w);
  const life = smoothstep(float(0), float(0.25), age).mul(
    smoothstep(float(6.25), float(10.25), age).oneMinus(),
  );
  const r = max(s.z, float(1e-4)); // guards unused s.z = 0 so smoothstep(low, high) never violates low < high
  const edgeN = mx_fractal_noise_float(positionWorld.mul(9.0), 2, 2.0, 0.5).mul(0.25);
  const d = length(vec2(positionWorld.x, positionWorld.z).sub(vec2(s.x, s.y)));
  const shape = smoothstep(r.mul(0.55), r, d.add(edgeN.mul(r)))
    .oneMinus()
    .mul(step(float(1e-4), s.z));
  mask = max(mask, shape.mul(life));
}
```

A horizontal projection can duplicate a mark on the next floor or smear it down a vertical
face. Limit the recipients, store coordinates on the receiver or choose another representation.
For a moving rigid part use its local frame. For many interacting marks a field with its own
resolution and update rate may be cheaper. Separate [impact, transfer and recovery](deformation-and-contact.md).

`DecalGeometry` projects onto a mesh and can distort around corners. Check depth
precision, viewing angle, motion and draw order before
biasing depth. A visible gap under grazing light can be more distracting than the original seam.
A static projection needs additional work to follow skinning. Geometry can supply real thickness
when an edge, shadow or occlusion reveals it.

Profile the material in its real passes. For an expensive shared height function, reuse the same
node or a local `.toVar()` in the appropriate `Fn` scope. Inspect generated code when duplication
matters. A short uniform loop, a texture lookup and another draw have different costs.

## Source notes

- Mikkelsen's surface gradient method is described in _Surface Gradient–Based Bump Mapping
  Framework_, JCGT 9(3), 2020. Three.js r187 examples refer to `BumpMapNode`, `Normal`,
  `TriplanarTextures` and `DecalGeometry`.
- [OpenAI's Afterlight development account](https://developers.openai.com/blog/building-afterlight-with-astra) distinguishes ceramic color from glaze and
  places damage according to the structure of the building.
- [AnyWater, revision `1cee9b08e344`](https://github.com/apekshik/anywater/tree/1cee9b08e3442ab40cca994e403ec5f08f35542e), adapts Humpalumps' Ultra Water. `web/vendor/sea.js`
  lines 4–11, 155–179 and 355–369 describe the source, the slope moments and their use
  with unresolved energy and screen derivatives in a custom width model.
