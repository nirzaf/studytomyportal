# Clouds, Atmosphere, and Particles

Choose a sky, atmospheric depth model or particle field from what is visible in the scene.
The TSL examples target `three@0.187.0` and assume a controllable clock for motion.

## 1. Physical Sky (`SkyMesh`) & Procedural PMREM Environments

```ts
import { SkyMesh } from 'three/addons/objects/SkyMesh.js';

const sky = new SkyMesh();
sky.scale.setScalar(10000);
sky.turbidity.value = 3.5;
sky.rayleigh.value = 1.8;
sky.mieCoefficient.value = 0.005;
sky.mieDirectionalG.value = 0.82;
sky.cloudCoverage.value = 0; // disable built-in clouds when using deterministic custom clouds
sky.sunPosition.value.setFromSphericalCoords(
  1,
  THREE.MathUtils.degToRad(90 - 14),
  THREE.MathUtils.degToRad(135),
);

// Bake PMREM in an isolated env scene with sun disc hidden (prevents ringing), then reparent sky:
const skyEnv = new THREE.Scene();
skyEnv.add(sky);
sky.showSunDisc.value = 0;
const pmrem = new THREE.PMREMGenerator(renderer); // requires await renderer.init() first
const envTarget = pmrem.fromScene(skyEnv, 0.02); // caller disposes envTarget
pmrem.dispose();
sky.showSunDisc.value = 1;
scene.add(sky);
scene.environment = envTarget.texture;
```

A PMREM is a filtered radiance distribution. Hiding an intense source during convolution
can reduce ringing if the source has a separate direct-light representation. Check the
sun glint and broad sky reflection separately. Match source direction and angular extent
across the visible sky, highlights and shadows. When the sky evolves, compare a stale
reflection with an updated one before choosing a refresh cadence or interpolating probes.

At night, set the relative brightness of the sky, emitters and lit surfaces with exposure
locked. Check the shadow side and reflected sources before tinting the whole frame. In a
studio, a large emissive card can shape a highlight without a visible backdrop.

## 2. Background and aerial perspective

Choose the surroundings that explain what the subject reflects. A screen-space gradient can
serve an intentional studio setup, while a moving observer may need parallax, a visible horizon
or just the correct distant luminance. Check what appears in indirect views. An environment
map, clear color, geometry or sky can solve different parts of the problem. If 8-bit gradients
band, try display-space dither after encoding (`references/post-and-shadows.md` §1–§2).

For homogeneous aerosol extinction `σ` in inverse metres, the contrast of a distant dark
target in uniform airlight scales as `exp(−σd)`. The distance to 2% contrast is approximately
`3.912 / σ`. This assumes a particular observation model. Check the actual shader's fog
curve before treating a parameter as extinction. For varying density integrate along the
ray. Check the same landmark behind two openings and in a reflection.

## 3. Formation and transport

Choose a representation by the observable change. A skyline layer can use a depth-ordered
card with filtered transmission. Sideways travel reveals parallax. A flight through an edge
can expose a paper-thin layer and missing self-shadow. A thin plume can instead use advected
particles with optical depth per footprint. Use a volume when the changing path length matters.

Separate the large mass from weathering at its boundary. Compare the silhouette, underside
and openings with a reference in similar weather. Airflow can shear with height. Match the
direction and lag of related motion without making every layer move at one speed. Follow a
moving gap across the sky, through direct light on a receiver and in a glossy reflection.
A cloud can block the sun while the camera still sees clear sky elsewhere.

Use [participating media](participating-media.md) for a constant-segment integrator,
near and cached light transport, phase convention, bounded flow and temporal validation.
When GPU time is tight, isolate field generation, shadow updates and primary integration.
Measure the worst backlit silhouette as well as the average frame.

## 4. Light shafts

Identify the scattering material, source and blocker. Integrate light visibility in the
medium between eye and opaque depth. The bright column corresponds to illuminated particles,
including clear-looking air with small nonzero extinction. Move the blocker to check that
the beam changes shape. A beam through a dark space should not wash out the receiver.

For a distant effect with limited parallax, a depth-faded cone or crossed sheets can
approximate the projection. Compare an end-on view and a lateral crossing for doubled
brightness, hard intersections and disappearing faces. With additive blending, check
whether the blend stage already multiplies by opacity. Applying the same mask twice
changes the falloff. Switch representations if the observer can enter the shaft.

## 5. GPU Compute Particles + Top-Down Precipitation Occlusion

Gate storage buffers + `compute()` behind `backend.isWebGPUBackend` (provide reduced CPU/instanced
fallback for WebGL2 if targeted). For near-vertical precipitation with one topmost static
blocker, a height map can isolate exposed surfaces. Wind-driven paths, overhangs, multiple levels
and moving coverings may need directional depth, swept intersections or local geometry queries.
Check a sheltered control next to the exposed area. For the height map, render occluders once
from a top-down `OrthographicCamera` into `HalfFloatType` `occlHeightTex` (writing
`vec4(positionWorld.y, 0, 0, 1)`, cleared to `-1e4`) and sample in compute via explicit LOD
**`textureLevel(occlHeightTex, occUV, float(0)).r`** (WGSL compute forbids implicit derivatives):

```ts
const pos = instancedArray(COUNT, 'vec3'),
  vel = instancedArray(COUNT, 'vec3'),
  births = instancedArray(COUNT, 'uint');
const update = Fn(() => {
  const i = instanceIndex,
    p = pos.element(i),
    v = vel.element(i);
  const terminal = vec3(0, -1.0, 0).add(uWind); // snow ~-1 m/s; rain ~-9; embers ~+1.5
  v.assign(mix(v, terminal.add(flutter(p)), float(1).sub(uDt.div(0.5).negate().exp())));
  p.addAssign(v.mul(uDt));
  // Wrap XZ safely for negative wind via fract()
  p.x.assign(fract(p.x.add(BOX.half).div(BOX.span)).mul(BOX.span).sub(BOX.half));
  p.z.assign(fract(p.z.add(BOX.half).div(BOX.span)).mul(BOX.span).sub(BOX.half));
  const occlY = textureLevel(
    occlHeightTex,
    vec2(p.x.add(BOX.half).div(BOX.span), p.z.add(BOX.half).div(BOX.span)),
    float(0),
  ).r;
  If(p.y.lessThan(BOX.floor).or(p.y.lessThanEqual(occlY)), () => {
    const n = births.element(i);
    n.addAssign(uint(1));
    const key = i
      .mul(uint(1597334677))
      .bitXor(n.mul(uint(3812015801)))
      .bitXor(uSeed);
    p.y.assign(BOX.top);
    p.x.assign(
      hash(key.bitXor(uint(0x68bc21eb)))
        .sub(0.5)
        .mul(BOX.span),
    );
    p.z.assign(
      hash(key.bitXor(uint(0x02e5be93)))
        .sub(0.5)
        .mul(BOX.span),
    );
  });
})().compute(COUNT);
```

Here `uSeed` is a fixed unsigned uniform such as `uniform(7, 'uint')`. Initialize positions,
velocities and per-particle birth counts on reset. Advance the example once per positive
simulation step. The same principle applies to alternate spawn domains and random generators.
Keep IDs, birth counters and stream selection in integer arithmetic until conversion to
a sample. A growing floating-point seed eventually loses low bits, even with a prime stride.
Unsigned mixing wraps and can collide. Check long-run spatial occupancy, correlations across
axes, and replay after a reset with extra zero-time draws. Compare at equal simulation ticks.
The example retains velocity at wrap. Reset it as well if a birth represents a new emitter.

- **Rendering:** `SpriteNodeMaterial({ transparent: true, depthWrite: false })`, `positionNode = pos.toAttribute()`,
  `sprites = new THREE.Sprite(mat); sprites.count = COUNT; sprites.frustumCulled = false`. Rain uses
  velocity-stretched `InstancedMesh` quads (`alpha 0.15–0.3`). Use `AdditiveBlending` for emissives
  when the layer adds light. Extinguishing particles can use `NormalBlending` with correct ordering
  or a transmittance-aware composite.
- **Soft particles** — For a conventional perspective depth texture, try
  `sceneZ = perspectiveDepthToViewZ(viewportDepthTexture(screenUV).x, cameraNear, cameraFar)`;
  `softFade = clamp(positionView.z.sub(sceneZ).div(0.25), 0, 1)`.

| Particle             | Terminal v                            | Size                               | Motion                                            |
| -------------------- | ------------------------------------- | ---------------------------------- | ------------------------------------------------- |
| Rain / Snow          | `6–9` / `0.8–1.5 m/s` down            | `1–3` / `2–10 mm`                  | `2–5 cm` streaks / `0.2–0.5 m` flutter `0.5–1 Hz` |
| Dust / Ember / Smoke | `0.01–0.05` / `0.5–2` up / `0.3–1` up | `10–100 µm` / `1–3 mm` / `0.1→2 m` | Brownian / cools red `1–3 s` / expands & fades    |

## 6. Blackbody Fire/Smoke & Budgets

Planckian sRGB anchors: `1000 K #ff3800` (coal), `1900 K #ff8300` (ember), `2500 K #ffa148` (wood
flame), `3200 K #ffbb78` (core), `5500 K #ffecdf` (sun), `6500 K #fff9fb` (arc). Scale HDR fire
emissive `6 → 0.2` across `age01`, transition to `#3a3530` `NormalBlending` smoke (`alpha 0.1–0.3`,
grow `4–10×`) after `age01 ≈ 0.6`, and pair with a `uElapsed`-flickered practical `PointLight`
(`1–2 m`, `±15%`).

Profile overdraw where the view crosses dense layers. Compare GPU cost at fixed simulation
count while varying sprite area, then at fixed area while varying count. Fade or clip near
particles according to the optical footprint. Inspect the delivery resolution for popping
after changing the offscreen scale.
