# Participating media, cached visibility and temporal stability

Use this for an illuminated medium with changing depth, motion or self-shadow. First determine
which measurement matters. A distant layer may only need coverage, direction and parallax.
A camera entering a plume exposes the near boundary, optical path, interior visibility and
the relation between its own lighting and the shadow it casts.

## Form, coordinates and motion

Start with a silhouette at the largest legible scale. A source distribution, height profile,
union of anisotropic lobes, simulated density or an authored volume can supply a coarse field.
Inspect projected coverage and gaps before erosion. Reserve fine noise for breakup near a
boundary or unresolved structure. Changing the noise seed every frame destroys identity.

- A useful separation is a signed shape field `d` and a nonnegative density `ρ`. With
  negative interior, one possible edge is `ρ = profile · (1 − smoothstep(−w,w,d+e))`,
  where `w > 0` and erosion `e` uses the same units as `d`. Band-limit the erosion to
  the footprint of a voxel, view ray or light ray. The same boundary can need different
  filtering for each.
- Backtrace a world sample `x` to the reference field. For uniform velocity, use
  `q = x − v t`. For a velocity depending on position, integrate backward or approximate
  with a midpoint step. Evaluate the large shape, fine modulation and self-visibility at
  compatible positions. Shear, stretching, entrainment and dissipation affect different
  scales. A warp preserves appearance cheaply but need not conserve mass.
- For a bounded, nonperiodic field, pad the domain or taper displacement before its edge.
  A clamped border voxel can turn into an opaque sheet. For continuous transport carrying
  sources across boundaries, inject and retire density or use an appropriate moving grid.
- Co-moving transport is exact for a rigid translation in uniform directional illumination
  with no new blockers. Rotation changes the light direction in local coordinates. A strong
  warp changes column density. Keep external occlusion in world or light space and measure
  the drift of the cached self-shadow against a short direct integration.

## Integrate a known interval

Normalize the world ray `o + t d`. Clip against the medium, `t ≥ 0` and opaque geometry.
For a reconstructed world hit `P` on this ray, use `dot(P − o, d)`. Device depth and axial
view depth are different quantities. When transforming a ray to local space, carry the
original world-distance parameter or convert step lengths back to metres. A scaled box
should behave like the equivalent density field authored at world scale.

With extinction `σt = σa + σs` in inverse metres, source per metre `j` and piecewise
constant coefficients, `Tseg = exp(−σt ds)`. If `S = j / σt`, an exact constant segment
adds `Tin · (1 − Tseg) · S`. For independent emission, the limit at `σt = 0` is
`Tin · j · ds`. A CPU reference for one channel follows.

```js
function integrate(segments, background) {
  let L = 0,
    T = 1;
  for (const { sigma, ds, j } of segments) {
    const a = -Math.expm1(-sigma * ds);
    L += T * j * (sigma === 0 ? ds : a / sigma);
    T *= 1 - a;
  }
  return { L, T, pixel: L + T * background };
}
```

In a shader use `1 − exp(−u)` with a small-`u` series `u · (1 − u/2 + u²/6)` where
cancellation matters. March front to back. Jitter the evaluation **inside** each interval,
retain its length and shorten the last interval to the actual exit. If loop bounds cap the
work, account for long diagonals. A fixed sample count can span the ray at lower resolution.
Dropping the tail turns a dense view transparent. Early termination is safe only relative
to the error allowed from remaining illumination and bright backgrounds.

**Checks** — With `σt = ln(2) / m`, `S = 2`, `background = 6` and length 2 m, expect
`T = 0.25`, `L = 1.5`, `pixel = 3`. Subdivide unevenly and start the camera inside.
A clear, emitting segment with `j = 3` and length 0.2 m adds 0.6. Two overlapping media
share the interval and sum their coefficients and sources. Two disjoint intervals compose
as `L = Lnear + Tnear Lfar` and `T = Tnear Tfar`. Sort by ray distance.

## Resolve light where the optical depth changes fastest

For single scattering, `j = σs ∫ Li(ω) p(ω→eye) dω + emission`. For a compact directional
source, use incident radiance integrated over its solid angle, visibility through external
blockers, medium transmission toward the light, and the phase function. No surface cosine
applies to a volume sample. For Henyey–Greenstein use
`p(μ) = (1−g²) / (4π (1+g²−2gμ)^(3/2))` with `|g| < 1`. If the ray points from the eye
to the sample and the light vector points from the sample to the source, their dot product
is `μ`. Positive `g` peaks when looking toward the light. With `g = 0`, expect `1/(4π)`.

A useful cost trade is a short, detailed light march and a coarser visibility cache.

1. Bake optical depth toward a dominant source using increasing segment lengths. Choose a
   mip from each light footprint in voxel units. A widening cone is a spatial filter. Check
   a hard occluder separately if its shadow must remain sharp. Sampling only inside dense
   matter omits the shadows needed for shafts in the air between volumes.
2. At a visible sample `x`, integrate the near interval `[0,b]` with the eroded density.
   Read remaining depth at `x + b · lightDir`. Add the two depths and exponentiate once.
   Reading a full path at `x` counts the near interval twice. When `b` exceeds the exit,
   the far term is zero. Vary `b` through a uniform slab and look for a moving seam.
3. Store a quantity whose filtering matches the intended estimate. Optical depth adds
   along a ray. Across adjacent rays the mean throughput is `E[exp(−τ)]`. Two rays of
   depths 0 and 4 give about 0.509 transmitted on average, versus 0.135 from their mean
   depth. A reciprocal packing `c = 1/(1+kτ)` needs the inverse `τ = (1/c − 1)/k`.
   Filtering the packed values is another approximation. Inspect thin gaps.
4. Upper and lower visibility cones can distinguish skylight from ground return. For soft
   fill from lit neighbors, filter the **product** of occupancy and outgoing signal. A
   bright empty voxel should contribute no mass. Divide by filtered occupancy only when
   estimating the mean over occupied matter. Broader, weaker phase lobes with reduced
   effective attenuation can mimic higher scattering orders. Check a dense interior and
   a backlit rim against a higher-order reference before increasing this fill.

Check the angular integral when substituting a phase function. Some implementations
absorb `1/(4π)` into fitted lighting coefficients. Applying the normalized expression
with those coefficients unchanged can dim the scattered light by a factor of `4π`.

## Update only the affected resources

Derive keys from the stored quantity. A practical dependency graph is

```text
shape      = generator, dimensions, seed, authored inputs
density    = shape revision, erosion, resolved simulation changes
visibility = density revision, extinction, local light direction, integration footprint
radiance   = visibility revision, source spectrum, scattering model, incident environment
history    = compatible view, time, lighting, pixel grid and sampling convention
```

Absolute source power can change without altering depth. A cache storing light color must
respond to that edit. A precomputed **column density** can accept a new uniform extinction
scale at lookup if composition is unchanged. A cache containing baked attenuated fill cannot
do so exactly. If updating in slices, publish a complete revision or track region validity
through mip generation. A sample reading a stale neighbor can pollute several coarser levels.

Same-pixel history can stabilize a stationary view. Under motion, reset it or track the
same feature and reject invalid correspondence. For light transport comparisons, accumulate
linear radiance before nonlinear output encoding. Averaging encoded colors near a bright
edge changes the apparent light level.

- **Spatial cost** — For a WebGPU volume, estimate `Nx Ny Nz · bytesPerVoxel` plus mip,
  staging and ping-pong storage. Time field generation, light refresh and view integration
  separately. Compare steady state with a light-direction change. A cache rebuilt on every
  frame can cost more than short light marches at visible samples.
- **Temporal cost** — A low-resolution pass can store premultiplied `L` and `T`. Reconstruct
  them against full-resolution opaque depth, then composite once. Reject incompatible foreground
  samples. A representative depth weighted by `Tin (1 − Tseg)` can guide reprojection using
  previous view projection and inverse motion. For zero weight, discard that depth. For two
  separated lobes with different velocities a single depth is unreliable. Reduce history or
  split the layers. Reject cuts, disocclusions and stale light. Rescale pre-exposed radiance
  if compatible. Transmittance is independent of exposure.
- **Skipping** — A warped, eroded shape field may overestimate distance to matter. Compare a
  no-skip run against the accelerated path with identical jitter. A conservative occupancy
  hierarchy needs maxima, padding for filter support and bounds on displacement before the
  next rebuild. With uncertain bounds keep the sample schedule and skip expensive lighting
  alone where extinction and emission vanish. A density mip containing an average is unsafe
  as an empty-space bound after thresholding.

Track a small, backlit moving boundary across consecutive frames. Compare first-frame and
settled transmittance with a denser run, then vary one of motion, skipping, history or light
cache independently. A local dropout can be invisible in whole-frame error. Track the
brightness of a crop that moves with the feature. Compare jumps between adjacent frames
and calibrate tolerances against the actual viewing conditions.

## Source notes

[Cloud Lab, revision `ca81df11147c`](https://github.com/lovisdotio/cloud-lab/tree/ca81df11147cdfc32b9a65cac83fc8c7dc6e5ba3), illustrates the following choices.

- `engine/forms.mjs` lines 13–60 and `engine/trace.glsl` lines 36–73 separate a seeded
  scaffold from drift, lift, rotation and erosion.
- `engine/bake.glsl` lines 17–45 and `engine/trace.glsl` lines 76–112 combine packed
  optical depth, two environmental terms and illuminated mass with a short near march.
  The phase lobe omits `1/(4π)` and uses fitted gains.
- `engine/index.mjs` lines 169–225 and `engine/trace.glsl` lines 316–348 keep bounded
  wind outside the light key and reset same-pixel accumulation on camera changes.
  The stored color has already passed through the output curve.
- `tests/stability.mjs` lines 1–26 track a moving crop across adjacent frames.
