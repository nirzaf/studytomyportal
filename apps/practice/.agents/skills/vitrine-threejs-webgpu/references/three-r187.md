# Three.js r187 integration notes

This page describes an existing runtime, including the assumptions behind its static checks.
Use it for matching projects or migration work. Check the resolved package, shader and
adapter when a signature, cost or rendering convention differs. Keep the target project's
dependency selection intact unless a dependency change belongs to the task.

## 1. Renderer, clock and pipeline

Full `computePixelBudgetDpr`, `createRenderer`, `ResizeObserver`, shared clock, and `NodeMaterial`
examples are in [renderer bootstrap](renderer-bootstrap.md).

- **Async `init()` and backend check** — `await renderer.init()` before `render()`, `compute()`,
  `hasFeature()`, `initTexture()`, or `ktx2Loader.detectSupport(renderer)`. Detect WebGPU via
  `backend.isWebGPUBackend` after initialization. The presence of `navigator.gpu` alone
  cannot establish the active backend. Handle unmount during initialization.
- **Sync post-init calls** — `renderAsync()`, `hasFeatureAsync()`, `initTextureAsync()` are deprecated
  since r181. In r187 `computeAsync()` initializes if needed and calls `compute()`.
  Once initialized, `compute()` avoids an extra promise. Measure GPU completion separately.
- **Stepped capture** — Drive shader time from the same timeline as the simulation.
  The live example caps a large delta. For exact playback, consume the requested
  interval in suitable steps and check the time actually reached.
- **Atomic resize** — `renderer.setDrawingBufferSize(w, h, dpr)` can avoid two reallocations.
  Distinguish a change to the framing from a change in sample density. Check the projection,
  dependent targets and validity of old history after either change.
- **Pipeline sharing** — Per-object literals can specialize the shader. Compare pipeline
  counts and startup time with shared materials, uniforms or instance attributes.
- **Vertex coordinates** — In this version `NodeMaterial` assigns the result of
  `positionNode` to `positionLocal` after skinning, batching and instancing. A world
  position can drive a distance or wind sample. Return the result in the local space
  expected at that stage. For a world-space offset, transform the vector by the inverse
  linear part of the remaining model transform. Translation applies to points. Test a
  rotated, translated and nonuniformly scaled copy to catch a second transform.

## 2. Output and data

For standard encoded base color or emissive images, set `SRGBColorSpace`. For linear
normal, roughness, occlusion, coverage and light transport data use the matching numerical
encoding. Check HDR metadata. When explicitly calling `renderOutput()`, set
`renderPipeline.outputColorTransform = false` to avoid repeating the output transform.
AgX is one option. For 8-bit gradients test TPDF after encoding and inspect the darks.

## 3. Resource ownership & performance

Example teardown for owned resources. Exclude shared resources from per-mount disposal and
release each unique resource once. Look for growth in `renderer.info.memory` across remounts.

1. `setAnimationLoop(null)`, cancel timers/rAF, `cancelled = true`, disconnect `ResizeObserver`/listeners.
2. Dispose `renderPipeline`, `scenePass`, effect nodes, `reflector`, `RenderTarget`s, `pmremTarget`,
   `ktx2Loader` (and per-scene `dracoLoader` unless singleton-pooled), `mixer.stopAllAction()` +
   `uncacheClip` + `uncacheRoot` + `skeleton.dispose()`, Rapier controllers + `world.free()`, audio, storage buffers.
3. Traverse scene: dispose owned geometries, textures and `bitmap.close()` (`texture.dispose()`
   does not close `ImageBitmap`), materials, owned `environment`/`background`; `scene.clear()`.
4. `renderer.dispose()` (only if `init()` resolved) and remove canvas.

Budget from the requested hardware and presentation. At 60 Hz the entire frame interval is
16.67 ms. Subtract work already on the critical path. For an omnidirectional shadow map,
account for six cube faces per refresh. For a static light and static casters,
[manual shadow updates](https://threejs.org/docs/pages/LightShadow.html) can amortize that
cost. Check the first shadow, subsequent invalidations and actual passes on the target.
A new technique may have a different cost model.

With timestamp support, use `{ trackTimestamp: true }` and
`await renderer.resolveTimestampsAsync(THREE.TimestampQuery.RENDER)` to inspect render-pass
cost in `renderer.info.render.timestamp`. Check compute and live frame pacing separately.

## 4. Static analysis for this profile

Run the checker from the project root. Use the installed path to this skill.

```bash
node <skill-dir>/scripts/check_webgpu.mjs src --json
```

The scanner reads standalone WGSL, recognizable shader literals, direct ESM imports
and common aliases. It cannot resolve every scope, computed value or generated shader.
Confirm the emitted source and compiler diagnostics. Cost estimates, possible UV
dependencies, GLSL portability and r187 migration advice are warnings. Use `--strict`
when those warnings should also fail the run.

| Old / remembered                        | In this profile (`r187`)                                   |
| --------------------------------------- | ---------------------------------------------------------- |
| `tslFn` / `uniforms([...])`             | `Fn` / `uniformArray([...])`                               |
| `timerLocal()`, `timerGlobal()`         | `time` (exists, but prefer `uElapsed` for determinism)     |
| `storageObject` / manual StorageBuffer  | `instancedArray(count, 'vec3')`                            |
| `reflector({ resolution })`             | `reflector({ resolutionScale })`                           |
| `renderAsync`, `hasFeatureAsync`        | `await init()` then sync `render`, `hasFeature`, `compute` |
| `PostProcessing` / `PCFSoftShadowMap`   | `RenderPipeline` / `PCFShadowMap` + `shadow.radius`        |
| `directionToFaceDirection`              | `negateOnBackSide`                                         |
| `directionToColor` / `colorToDirection` | `packNormalToRGB` / `unpackRGBToNormal`                    |

### High-Impact Pitfalls

- **Transition edges** — [WGSL](https://www.w3.org/TR/WGSL/#smoothstep-builtin) defines a
  falling curve for descending edges. Equal constant edges are a shader creation error.
  For a [GLSL fallback](https://docs.gl/sl4/smoothstep), use increasing edges and
  `.oneMinus()` in TSL for a falling curve. The CPU helper
  [`MathUtils.smoothstep(x, min, max)`](https://threejs.org/docs/pages/MathUtils.html)
  takes the sample first. Check endpoints and midpoint on each supported backend.
- **Flat procedural bump** — UV offsets leave a position-only field unchanged. One
  solution uses a [surface gradient](tsl-surface-and-bump.md).
- **Mirrored reflections** — For this reflector, overriding the default UV with
  `screenUV` loses the horizontal flip. Preserve the default or account for its
  orientation exactly once. Check an asymmetric landmark in the reflected view.
- **Cold-start stalls** — Share materials, measure noise generation and overlap fetches with
  PMREM. If compilation mutates the active target or scene, serialize compilation per target.
- **Jank.** Isolate CPU work, GPU passes and compositing before cutting detail. Compare at
  matched camera, phase and drawing-buffer resolution. Check whether the cheaper result survives
  motion at presentation size.
