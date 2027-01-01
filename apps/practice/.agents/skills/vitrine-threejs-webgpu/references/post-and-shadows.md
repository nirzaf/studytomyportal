# Post-Processing, Shadows, Asset Loading & Perf Triage

Implementation example for `three@0.187.0`. Use a controllable shader clock for replay.
Adapt the graph to the installed release and the actual input and output color spaces.

## 1. Linear lighting, optical filtering and output encoding

Run radiance-domain operations on scene-linear values. A LUT can expect linear, log or
display-encoded values. Match its documented domain. This example targets 8-bit sRGB.
It calls `renderOutput()` explicitly and disables the automatic output transform. The AO
multiplication below is a whole-image approximation. See the indirect-light option below
for scenes with distinct illumination paths.

```ts
import * as THREE from 'three/webgpu';
import {
  abs,
  clamp,
  float,
  interleavedGradientNoise,
  max,
  metalness,
  mix,
  mrt,
  normalView,
  output,
  pass,
  renderOutput,
  roughness,
  screenCoordinate,
  sign,
  sqrt,
  vec2,
  vec3,
  vec4,
  velocity,
} from 'three/tsl';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { traa } from 'three/addons/tsl/display/TRAANode.js';

const scenePass = pass(scene, camera, { samples: 0 }); // disable MSAA when using TRAA/SMAA
scenePass.setMRT(
  mrt({ output, normal: normalView, velocity, metalrough: vec2(metalness, roughness) }),
);
const beauty = scenePass.getTextureNode('output');
const depth = scenePass.getTextureNode('depth');
const normal = scenePass.getTextureNode('normal');
const vel = scenePass.getTextureNode('velocity');

// The inexpensive AO composite also darkens directly lit and emissive pixels.
const aoPass = ao(depth, normal, camera);
const aaLinear = traa(vec4(beauty.rgb.mul(aoPass.r), beauty.a), depth, vel, camera);
const bloomPass = bloom(aaLinear, 1 / 3, 0.45, 0);
bloomPass.highPassFn = ({ input }) => input;
const hdr = vec4(mix(aaLinear.rgb, bloomPass.rgb, float(0.03)), aaLinear.a);

// 2. Tone map + sRGB OETF (ONCE) -> 3. Display-space TPDF ±1 LSB dither
const display = renderOutput(hdr);
const u = interleavedGradientNoise(screenCoordinate.xy).mul(2).sub(1);
const tpdf = sign(u).mul(float(1).sub(sqrt(max(float(1).sub(abs(u)), float(0)))));
const dithered = clamp(display.rgb.add(vec3(tpdf.mul(1 / 255))), float(0), float(1));

const renderPipeline = new THREE.RenderPipeline(renderer);
renderPipeline.outputColorTransform = false;
renderPipeline.outputNode = vec4(dithered, display.a);
```

- **Scatter** — Three.js r187 `BloomNode` still attenuates dark values at a threshold
  of zero. Its default smooth width of 0.01 passes half the input at linear luminance
  0.005. The example bypasses that gate before graph construction. With white tints, the five mip weights sum to three. The gain of one
  third targets unit response to a **constant** signal. Mix a fraction of this blur into
  the sharp image. Check dark and bright constants and compare the integrated response
  to a small off-center emitter at several subpixel offsets. Multiresolution sampling,
  edges, tint and clipping can still change total energy. For a stricter comparison use
  a normalized point-spread function, adequate padding and linear integration.
- **AO** — Screen-space AO misses off-camera blockers. To target the indirect contribution
  in this profile, compute AO from an independent depth and normal prepass, then supply
  `scenePass.contextNode = builtinAOContext(aoPass.getTextureNode().sample(screenUV).r)`.
  Remove the whole-image multiply. Check an emitter, a directly lit card and a shaded
  crevice separately. A bake that already contains the occlusion can make extra AO redundant.
- **Dither** — In an encoded 8-bit image a triangular perturbation of ±1 code step can
  reduce visible bands. The sample remaps a roughly uniform signal. Inspect its spatial
  pattern after compression. Applying the same magnitude before the sRGB transfer can
  exaggerate noise in dark regions.

## 2. Display Nodes Catalog (`three@0.187.0`)

| Effect         | Import (`three/addons/tsl/display/...`) | Signature & key notes                                                                                                                  | Stage             |
| -------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Bloom          | `BloomNode.js` → `bloom`                | `bloom(node, strength, radius, threshold)`; `smoothWidth`; `setResolutionScale()`                                                      | Linear HDR        |
| GTAO           | `GTAONode.js` → `ao`                    | `ao(depthNode, normalNode, camera)`; `radius`, `distanceExponent`, `scale`                                                             | Linear HDR        |
| SSR            | `SSRNode.js` → `ssr`                    | `ssr(color, depth, normal, { metalnessNode, roughnessNode, camera, stochastic: false })`; composite with `blendColor(beauty, ssrPass)` | Linear HDR        |
| Depth of Field | `DepthOfFieldNode.js` → `dof`           | `dof(color, scenePass.getViewZNode(), focusDist, focalLen, bokehScale)`                                                                | Linear HDR        |
| Motion Blur    | `MotionBlur.js` → `motionBlur`          | `motionBlur(color, velocityNode, int(16))`; requires `velocity` MRT                                                                    | Linear HDR        |
| TRAA           | `TRAANode.js` → `traa`                  | `traa(color, depth, velocity, camera)`; `samples: 0`, requires `velocity` MRT                                                          | Linear HDR        |
| SMAA           | `SMAANode.js` → `smaa`                  | `smaa(colorNode)`; crisp edges, zero temporal ghosting; `samples: 0`                                                                   | Linear (pre-sRGB) |
| FXAA           | `FXAANode.js` → `fxaa`                  | `fxaa(displayNode)`; cheap fallback — requires sRGB after `renderOutput()`                                                             | Display sRGB      |
| 3D LUT         | `Lut3DNode.js` → `lut3D`                | `lut3D(displayNode, texture3D(lut.texture3D), lut.size, intensity)` (display LUT example)                                              | Display sRGB      |

## 3. Shadows & `CSMShadowNode`

Enable `renderer.shadowMap.enabled = true`. `PCFSoftShadowMap` was removed from WebGPU `ShadowNode`—use
`THREE.PCFShadowMap` + `light.shadow.radius` (`1–4`); `VSMShadowMap` gives very soft shadows (watch
light bleed); `BasicShadowMap` is hard/fastest.

- A refreshed point-shadow cubemap needs six directions. The Vitrine checker flags this
  configuration in its target profile. Assess whether the light actually needs that angular
  coverage. A spot shadow can serve a bounded beam. Compare contact and remote blockers.
- Fit the projection to relevant casters **and receivers**. Include sources outside the
  main view. For an orthographic span `W` and map width `N` a texel spans `W / N` world
  units before receiver foreshortening. At grazing incidence compare that footprint to the
  finest shadow that must survive. Fit bias to precision and slope. Check both acne and a
  detached contact shadow under motion. Inspect perforations at the light's resolution.
- For a long view a cascade can allocate more samples nearby. In r187 one configuration
  is `new CSMShadowNode(sun, { cascades: 3, maxFar: 120, mode: 'practical' })` from
  `three/addons/csm/CSMShadowNode.js`. Assign it to `sun.shadow.shadowNode`, update frusta
  with `csm.updateFrustums()` after projection changes and check the split while moving.
  Evaluate the added passes against the improvement in the nearest visible shadow.

## 4. Offline Asset Loading & Cold-Start Pipeline (`three@0.187.0`)

**Draco in `three@0.187.0` (Vite-bundled, zero manual `public/draco/`):** `DRACOLoader` exports
`DRACO_GLTF_CONFIG` (`three/addons/loaders/DRACOLoader.js`) referencing Three.js's built-in Vite-hashed
glTF WASM + wrapper assets (`~192 kB` WASM, JS fallback when `typeof WebAssembly !== 'object'`).
Do **not** copy duplicate decoder files into `public/draco/` or call `setDecoderPath('/draco/')` when
using this Vite and Three r187 configuration. Host Basis transcoders locally (`/basis/`) if using KTX2, and call
`ktx2.detectSupport(renderer)` strictly **after** `await renderer.init()`.

```ts
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

let sharedDraco: DRACOLoader | null = null;
function getSharedDraco(): DRACOLoader {
  if (!sharedDraco) {
    sharedDraco = new DRACOLoader();
    if (typeof WebAssembly === 'object') sharedDraco.setDecoderConfig(DRACO_GLTF_CONFIG);
    sharedDraco.setWorkerLimit(
      Math.max(2, Math.min(4, Math.floor((navigator.hardwareConcurrency || 4) / 2))),
    );
  }
  return sharedDraco; // app singleton: call preload() on hover; never dispose on route teardown
}

export function createAssetLoader(renderer: THREE.WebGPURenderer) {
  const ktx2 = new KTX2Loader().setTranscoderPath('/basis/').detectSupport(renderer); // post-init()
  const gltf = new GLTFLoader()
    .setDRACOLoader(getSharedDraco())
    .setKTX2Loader(ktx2)
    .setMeshoptDecoder(MeshoptDecoder);
  return { gltf, dispose: () => ktx2.dispose() };
}
```

### Cold-start diagnostics

1. **Overlap I/O with GPU setup:** start GLB/texture fetches before synchronous `PMREMGenerator` bakes.
2. **Off-thread `createImageBitmap` gotchas:** decode with `{ imageOrientation: flipY ? 'flipY' : 'from-image', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }`,
   set `tex.flipY = false` on the bitmap path (WebGL2 ignores `texture.flipY` on `ImageBitmap` while
   WebGPU applies it; apply `tex.flipY = flipY` only on `TextureLoader` fallback), set `tex.colorSpace`,
   set **`tex.needsUpdate = true`**, and register `bitmap.close()` in your disposable bag
   (`texture.dispose()` does not release `ImageBitmap` memory).
3. **Generated assets** — Time generation and upload separately. Compare loading, worker
   generation or compute if a synchronous task delays the first usable frame.
4. **Compilation** — In a renderer with shared mutable pass state, serialize calls that
   change the active target. Save the previous target and restore it in `finally`. Check
   the installed renderer's concurrency model before scheduling independent work.
5. **Caching and prefetch** — Match retention to content identity and the host's cache policy.
   A gallery hint should name a resource the selected work actually consumes. Check the
   network trace from a cold card through entry, including fast pointer passes over other
   cards. A missing file, a second fetch with incompatible request options or an eager
   engine import can cost more than the intended saving.

## 5. `LOD`, GPU `InstancedMesh` Wind & `AnimationMixer`

- **LOD** — Derive changeovers from projected error in the views that matter. See
  [detail and continuity](detail-and-continuity.md) for repeated patterns, visibility
  and adaptive quality. A distance threshold also depends on lens and display scale.
- **GPU-animated instances** — A rooted plant can use a bend weight in local coordinates
  with wind sampled at its world position. Check the shadow and expand culling bounds for
  the full sway. Use an instance index for persistent variation only while ordering is stable.
- **Skinned instances** — Check independent poses, shared geometry and ownership at
  teardown. See [character animation](character-animation-retargeting.md).

## 6. Disposal, Pass Budgets & Perf Triage Ladder

Dispose `renderPipeline`, `scenePass`, effect nodes, `lut.texture3D`, `ktx2`, `csm` (via light), and
every `bitmap.close()` before `renderer.dispose()`. Call `draco.dispose()` **only** on per-scene
`DRACOLoader` instances—disposing a singleton `sharedDraco` revokes its worker blob URL without
clearing `decoderPending`, breaking subsequent loads.

### Profile a change before trading away detail

Separate cold start, steady state and exceptional views. Capture the target resolution,
frame pacing, pass timings where available and resource growth. Make one change at a time.

- **Compilation and CPU** — Inspect shader and pipeline counts when per-instance values vary.
  Compare shared nodes or instancing against the original. Move expensive CPU field
  generation off the critical path where possible. Check that a camera crossing or first
  input does not move the stall to a worse moment.
- **Visibility** — Count the actual shadow views and their update cadence. A point light can
  require six views per refresh. Visibility reuse, a restricted projection or a different
  light representation may work. Check the specular source, contact shadows and off-axis
  movement. Removing the shadow can be the most conspicuous change in the scene.
- **Pixels** — Change the main drawing buffer and each offscreen pass separately. Estimate
  the footprint of the smallest reflected edge or thin backlit feature in that pass. Compare
  moving details at intended output size. A rough reflection may hide a lower resolution.
  A calm one can expose it.
- **Sampling** — Compare fewer volume steps, a different normal model or simpler caustics
  against a matched high-quality crop. Inspect temporal stability and interactions with
  the actual geometry. A faster approximation can change phase, shape or energy.

Keep a measured improvement that preserves the distinguishing feature. If a tool or
hardware change removes a bottleneck, retest the richer solution before carrying an
old compromise forward.
