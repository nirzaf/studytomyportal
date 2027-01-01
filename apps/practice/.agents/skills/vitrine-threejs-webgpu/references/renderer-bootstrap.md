# Renderer Bootstrap, Shared Clock & NodeMaterial Starter

Verified against `three@0.187.0` (`three/webgpu` and `three/tsl`).

## 1. Pixel-Budget DPR & `WebGPURenderer` Bootstrap

Bounds fillrate cleanly across HiDPI 2×/3×, ultrawide, and 4K displays while keeping 1:1 CSS
crispness on 1× screens. This example floors the ratio at 1 on those screens. Remove or
lower that floor for a hard pixel cap and check the actual drawing-buffer dimensions.

```ts
import * as THREE from 'three/webgpu';

export function computePixelBudgetDpr(
  cssW: number,
  cssH: number,
  maxDpr = 2,
  pixelBudget = 3_800_000, // ~QHD+ desktop; ~1.5M on mobile
) {
  const nativeDpr =
    typeof window !== 'undefined' && window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
  const area = Math.max(1, cssW || 1) * Math.max(1, cssH || 1);
  const budgetDpr = Math.sqrt(pixelBudget / area);
  return Math.max(Math.min(nativeDpr, 1), Math.min(nativeDpr, maxDpr, budgetDpr));
}

export async function createRenderer(
  host: HTMLElement,
  opts: {
    forceWebGL?: boolean;
    trackTimestamp?: boolean;
    maxDpr?: number;
    pixelBudget?: number;
  } = {},
) {
  const maxDpr = opts.maxDpr ?? 2;
  const pixelBudget = opts.pixelBudget ?? 3_800_000;
  const renderer = new THREE.WebGPURenderer({
    antialias: true,
    powerPreference: 'high-performance',
    forceWebGL: opts.forceWebGL ?? false, // set true only when explicitly verifying WebGL2 fallback
    trackTimestamp: opts.trackTimestamp ?? false, // GPU timestamp queries for profiling/QA
  });
  const dpr = computePixelBudgetDpr(host.clientWidth, host.clientHeight, maxDpr, pixelBudget);
  renderer.setDrawingBufferSize(host.clientWidth, host.clientHeight, dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping; // or ACESFilmicToneMapping / NeutralToneMapping
  renderer.toneMappingExposure = 1.0;

  await renderer.init(); // REQUIRED before render(), compute(), hasFeature(), initTexture(), KTX2.detectSupport()
  const isWebGPU = Boolean((renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend);
  renderer.onDeviceLost = (info) => {
    console.error(`[gpu] ${info.api} device lost: ${info.message}`);
    // Tear down and rebuild renderer + GPU resources; never keep rendering on a lost device.
  };
  host.appendChild(renderer.domElement);
  return { renderer, isWebGPU };
}
```

- Handle unmount during initialization. Prevent late attachment and release owned resources
  on settlement, including the failure path. Dispose a successfully initialized renderer
  once, after its last use.
- Detect WebGPU strictly via `backend.isWebGPUBackend` after `init()` (never `'gpu' in navigator`).
  Verify the features needed by the selected path. If the host permits another backend,
  check the fallback explicitly. Report an unmet backend requirement when applicable.

## 2. Shared Deterministic Clock & `ResizeObserver`

For this stepped-capture profile, drive time-dependent shaders from a clock the host can
pause, reset and step. The live example below limits a frame delta. In manual mode advance
from the supplied simulation steps and reset dependent histories. A shared clock by itself
cannot guarantee identical pixels.

```ts
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';

export const uElapsed = uniform(0);
const timer = new THREE.Timer();
let elapsed = 0;

renderer.setAnimationLoop((now) => {
  if (document.visibilityState !== 'visible') return;
  timer.update(now);
  const dt = Math.min(timer.getDelta(), 0.1); // clamp tab-switch spikes
  elapsed += dt;
  uElapsed.value = elapsed;
  update(dt, elapsed);
  renderer.render(scene, camera); // or renderPipeline.render()
});

const ro = new ResizeObserver(([entry]) => {
  const { width: w, height: h } = entry.contentRect;
  if (w < 1 || h < 1) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const dpr = computePixelBudgetDpr(w, h, maxDpr, pixelBudget);
  renderer.setDrawingBufferSize(w, h, dpr); // atomic: avoids setPixelRatio + setSize double resize
  resizeOffscreenTargets(w, h, dpr);
});
ro.observe(host);
```

## 3. `NodeMaterial` Basics & Pipeline Sharing

```ts
import * as THREE from 'three/webgpu';
import { color, float, mix, mx_fractal_noise_float, positionLocal, uniform, vec3 } from 'three/tsl';

const uWet = uniform(0.0); // animate via uWet.value (zero WGSL recompile)
const mat = new THREE.MeshStandardNodeMaterial();
mat.colorNode = mix(color('#6b5a48'), color('#2e261e'), uWet); // hex parsed sRGB -> linear
mat.roughnessNode = mix(float(0.85), float(0.18), uWet);
mat.metalnessNode = float(0);
const height = mx_fractal_noise_float(positionLocal.mul(40.0), 3, 2.0, 0.5);
mat.normalNode = proceduralBumpNormal(height, 0.004); // see tsl-surface-and-bump.md
// The final model transform still applies to the displaced local position.
const sway = positionLocal.x.add(uElapsed).sin().mul(0.02).mul(positionLocal.y);
mat.positionNode = positionLocal.add(vec3(sway, 0, 0));
mat.emissiveNode = color('#ff8a3c').mul(2.5); // linear HDR > 1 before tone mapping
```

- Use `Fn(([a, b]) => ...)` + `.toVar()` to cache expensive intermediates.
- **Material examples** — Choose `MeshBasicNodeMaterial` for unlit effects,
  `MeshStandardNodeMaterial` for common PBR surfaces or `MeshPhysicalNodeMaterial`
  for additional lobes. Check which lighting the graph already supplies.
- **Pipeline sharing** — Per-object literals such as `float(seed)` can specialize a shader.
  Compare compilation counts with instance attributes or shared uniforms. A specialized
  shader can still pay off when it removes enough work in a hot path.
- `scene.backgroundNode` takes linear TSL color (dither post-`renderOutput()`, never here);
  `scene.environment` takes PMREM; `scene.fogNode = fog(color, factor)`.
