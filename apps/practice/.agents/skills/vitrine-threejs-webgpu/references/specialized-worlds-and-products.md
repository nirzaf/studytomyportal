# Specialized Worlds & Products in WebGPU + TSL

These examples target Three.js r187. Match representation, unit conventions and
tool support to the work. The same signal may drive different outputs at different rates.

## 1. Audio-reactive motion and offline analysis

A replayable visual control signal needs a defined input, analysis clock, window alignment
and sampling convention. Two display rates can observe different transients even when the
smoothing equation accounts for elapsed time.

- **Band definition** — At 48 kHz and FFT size 1024, bins are 46.875 Hz apart. A longer
  window increases frequency resolution at the expense of timing. Exclude DC when measuring
  a sub-bass band. Choose linear power for energy, or an explicit display mapping for
  artistic control. Averaging encoded decibel bytes gives a different response.
- **Matching a live analyser** — To approximate `AnalyserNode` without inherited smoothing,
  align sample rate, channel downmix and window endpoints. Set `smoothingTimeConstant = 0`.
  For a Blackman window use `0.42 − 0.5 cos(2πn/N) + 0.08 cos(4πn/N)`. Normalize the
  magnitude by `N`, convert to dB and use the configured min/max range and quantization
  if matching byte output. Compare the actual response to a known tone and a short pulse.
- **Attack and release** — For a constant target over the interval and `τ > 0`, use
  `x += (target − x) · (−expm1(−dt/τ))`. Choose attack or release by the direction of
  change. Splitting an interval gives the same response only while the target and time
  constant stay fixed. For repeatable analysis update on fixed audio sample boundaries.
- **Playback** — Store time-stamped bands or `{ sampleRate, hopSamples, originSample, bands }`
  with the window time convention. At stepped time `t` interpolate at
  `(t · sampleRate − originSample) / hopSamples` with defined behavior outside the track.
  Account for onset latency and avoid smoothing twice. Compare a cue on the control track,
  the driven image and the muxed soundtrack. Reusing the same track and clock reproduces
  the controls. Image identity also depends on simulation, history, backend and encoding.

## 2. Vast and cosmic scale

Depth quantization and position precision are separate problems.

- For supported WebGPU targets, reversed depth with a floating depth attachment maps near
  toward 1 and far toward 0. This can preserve much better **relative** precision at large
  ranges. Verify the actual format, projection, depth reconstruction, clipping and effects
  that sample depth. Coplanar surfaces still conflict.
- At about 10,000 km from the origin, adjacent metre-scale float32 positions can be one
  metre apart. Preserve world anchors at higher precision and subtract a shared origin
  before sending local coordinates to the GPU. Choose the recenter threshold from the
  smallest visible separation. The following example assumes root-level objects and a
  camera with an identity parent transform.

```ts
export class FloatingOrigin {
  readonly origin = new THREE.Vector3();
  private bodies: { obj: THREE.Object3D; worldPos: [number, number, number] }[] = [];
  register(obj: THREE.Object3D, x: number, y: number, z: number) {
    this.bodies.push({ obj, worldPos: [x, y, z] });
  }
  sync(camera: THREE.PerspectiveCamera, cam: [number, number, number], threshold = 2000) {
    const dx = cam[0] - this.origin.x,
      dy = cam[1] - this.origin.y,
      dz = cam[2] - this.origin.z;
    if (dx * dx + dy * dy + dz * dz > threshold * threshold)
      this.origin.set(cam[0], cam[1], cam[2]);
    camera.position.set(cam[0] - this.origin.x, cam[1] - this.origin.y, cam[2] - this.origin.z);
    for (const b of this.bodies)
      b.obj.position.set(
        b.worldPos[0] - this.origin.x,
        b.worldPos[1] - this.origin.y,
        b.worldPos[2] - this.origin.z,
      );
  }
}
```

- **Planetary streaming:** pair `reversedDepthBuffer` + `FloatingOrigin` with LOD elevation/imagery
  tiles projected into camera-relative meters before upload, bounded by frame time and graceful
  offline fallback.
- **Deep space & limb halo:** use true `#000000` (`--allow-black-backdrop` in `image_audit.py`),
  one razor-sharp solar `DirectionalLight` + subtle cool earthshine `HemisphereLight('#4f84c4', '#060910', 0.14)`.
  For an additive Rayleigh limb shell at `1.018 × R_planet`:
  `fresnel = pow(1 - max(dot(normalize(normalView), normalize(positionViewDirection)), 0), 3.8)`,
  `daySide = smoothstep(-0.2, 0.55, dot(normalize(normalWorld), normalize(uSunDir)))`,
  `limbMat.colorNode = color('#4da3ff').mul(fresnel.mul(daySide).mul(2.4))` (`AdditiveBlending`, `depthWrite: false`).

## 3. First-Person & ArchViz Interiors

Choose the eye position from the observer, stance and motion. Distinguish eye height from
stature. Derive the lens from active sensor area and desired perspective. Test narrow
openings and sightlines with the actual controls. Sliding along axis-aligned walls can use
separate axis tests in a simple layout. For diagonal or fast motion, sweep the support
volume and resolve contacts along the hit planes.

### Diffuse lighting for moving objects

A fixed wall may use a light atlas on disjoint UV charts. Verify orientation, units, decode
and UV set. `lightMap.channel = 1` selects `uv1` in r187 when authored as `TEXCOORD_1`.
Whether the file is PNG, KTX2 or EXR alone does not establish its transfer function or scale.

In Three.js r187, `LightProbeNode` evaluates spherical harmonics using the normal.
Several probes in one scene contribute additively, without spatial interpolation.
The light map also contributes through `IrradianceNode`. If both contain the same
room bounce, restrict it to one path per receiver. A material-specific light set can
supply the local probe only to unbaked props while retaining
the shared direct lights. Another option is a custom irradiance field sampled only by those
materials. Blend compatible coefficients in a common world basis using weights that account
for walls. Check what the environment already supplies to diffuse and glossy lobes.

Toggle the prop field under fixed exposure. An atlas-lit wall receiving the same transport
should stay stable in its own diffuse pass. Move a prop across a threshold and alongside
a sealed divider. Look for a color pop or leaked spill. See
[hybrid lighting](hybrid-light-transport.md) for receiver conventions and dynamic bounce.

## 4. Luxury Products & Hero Mechanicals

### Brushed anisotropic metal (`three@0.187.0` `vec2` contract)

`MeshPhysicalNodeMaterial.anisotropyNode` takes a tangent-space **`vec2`** whose direction is brush
orientation and length (`[0, 1]`) is anisotropy strength. Verify that the tangent basis matches the material. Preserve valid exported tangents or
compute compatible ones from the intended UV set.

```ts
// Radial sunburst watch dial (tangent perpendicular to UV radius)
const radial = normalize(uv().sub(vec2(0.5, 0.5)).add(vec2(1e-5, 0)));
dialMat.anisotropyNode = vec2(radial.y.negate(), radial.x).mul(float(0.85));
// Linear brushed titanium lug:
caseMat.anisotropyNode = vec2(1, 0).mul(float(0.75));
```

### Thin-film AR iridescence & sapphire crystal dispersion

Use `iridescenceThicknessMinimum` / `iridescenceThicknessMaximum` (`iridescenceThicknessRange` is
deprecated in `three@0.187.0`):

```ts
const sapphireMat = new THREE.MeshPhysicalNodeMaterial({
  color: '#ffffff',
  transmission: 1.0,
  ior: 1.77,
  thickness: 0.0025,
  roughness: 0.015,
  dispersion: 0.018,
  iridescence: 0.35,
  iridescenceIOR: 1.38, // MgF2 AR coating
  iridescenceThicknessMinimum: 110,
  iridescenceThicknessMaximum: 160, // blue-violet AR glint (nm)
});
```

### Compound gear trains, escapement tick, tourbillon & exploded view

For an ideal train, one master phase and compound ratios (`ratio = Π(-z_driver / z_driven)`)
preserve meshing across seeks. When simulating backlash or slip, inspect tooth clearance
through a reversal and after a long run.

```ts
export function stepWatchMovement(
  elapsed: number,
  explode: number,
  gears: GearSpec[],
  parts: ExplodePart[],
  tourbillon?: TourbillonRefs,
) {
  // 28,800 vph = 8 Hz discrete beats (22% advance, 78% lock rest)
  const rawBeat = elapsed * 8;
  const stepped = Math.floor(rawBeat) + smooth(0, 0.22, rawBeat - Math.floor(rawBeat));
  const secAngle = -(stepped / (8 * 60)) * Math.PI * 2; // stepped 1 rpm master phase
  for (const g of gears) g.mesh.rotation.z = secAngle * g.ratio + (g.phaseRad ?? 0);
  if (tourbillon) {
    tourbillon.cage.rotation.z = secAngle; // 1 rpm carrier
    tourbillon.balanceWheel.rotation.z = Math.sin(elapsed * Math.PI * 8) * (Math.PI * 1.5); // 4 Hz continuous
    // Willis epicyclic relation (fixed 4th wheel sun, cage parent -> local escapeWheel rotation):
    tourbillon.escapeWheel.rotation.z =
      secAngle * (tourbillon.fixedFourthTeeth / tourbillon.escapePinionTeeth);
  }
  for (const p of parts) p.mesh.position.y = p.restY + p.liftM * smooth(p.t0, p.t1, explode);
}
```
