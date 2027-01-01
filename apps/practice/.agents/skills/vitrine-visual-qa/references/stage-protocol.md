# Stage Protocol

The bundled driver uses `window.__STAGE__` by default. Preserve the capabilities the
caller needs when adapting a different engine or capture path. The timing conventions
below describe these examples. Verify the effective clock and the frame actually returned.

With a compatible adapter, `node <skill-dir>/scripts/capture_stage.mjs` supports stills,
performance and remount checks. Section 7 gives a separate stepped video example.

## 1. Contract (`StageController`)

```ts
export type DirectorAction = (...args: unknown[]) => unknown;

export interface StageController {
  readonly sceneId: string;
  getCanvas(): HTMLCanvasElement | null;
  getRenderer?(): unknown; // e.g. WebGPURenderer for trackTimestamp p95 & renderer.info.memory audits
  setManualLoop(enabled: boolean): void;
  stepFrame(dtSeconds?: number): Promise<void>;
  setTimeScale(scale: number): void;
  setPaused(paused: boolean): void;
  setHudVisible(visible: boolean): void;
  setParticlesVisible?(visible: boolean): void; // hide snow/rain/sparks during temporal flicker scans
  reset(): void | Promise<void>;
  call(action: string, ...args: unknown[]): unknown;
  actions(): string[];
}

export function installStage(stage: StageController, globalKey = '__STAGE__'): () => void {
  const w = window as unknown as Record<string, unknown>;
  w[globalKey] = stage;
  return () => {
    if (w[globalKey] === stage) delete w[globalKey];
  };
}
```

## 2. Method Semantics

| Method                    | Intended behavior in this example                                                          | Failure to avoid                                          |
| ------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `getRenderer?()`          | Return live renderer instance for `trackTimestamp` p95 & `renderer.info.memory` audits     | Allocate a renderer or mutate render state                |
| `setManualLoop(true)`     | Cancel rAF / `setAnimationLoop`; keep all state                                            | Reset elapsed time or reallocate resources                |
| `setManualLoop(false)`    | Reset wall-clock reference (`last = performance.now()`) then restart loop                  | Apply paused gap as one huge `dt`                         |
| `stepFrame(dt)`           | Advance by the agreed interval, render and signal when the requested image can be captured | Use wall time for simulation or leave a paused view stale |
| `setTimeScale(s)`         | Scale simulation `dt` only                                                                 | Scale camera director tracks driven by the capture script |
| `setPaused(p)`            | Pass `dt = 0` to simulation, still render                                                  | Stop rendering (screenshots go stale)                     |
| `setParticlesVisible?(v)` | Toggle transient particle layers (snow, rain, sparks) for clean temporal flicker scans     | Dispose GPU particle buffers or alter lights              |
| `reset()`                 | Restore frame zero, unit playback, unpaused state, initial pose and random seed            | Re-download assets                                        |
| `call(name, ...args)`     | Route to action map; return `undefined` on unknown names                                   | Throw on unknown names                                    |

The sample adapters clamp the input to 0.1 s. Split larger intervals if elapsed time
matters. Check simulation time directly when the host changes playback rate or pauses.
A scheduled callback or a completed GPU submission alone cannot establish which frame
the compositor captured. Toggle a visible marker at a known step in a diagnostic take
and verify its first appearance in the retrieved frames.

For existing adapters, verify what a reset actually restores. A UI reset may leave an elapsed
clock, PRNG, simulation buffer, asynchronous work or camera damping alive. The optional
[controlled comparison](controlled-comparisons.md) repeats a baseline to expose visible drift.
Its optional `events` use integer step indices. The video cue example below uses seconds.

## 3. Readiness Handshake, Clean Mode & Director Actions

1. Expose the stage when ready, or return `null` from `getCanvas()` until the first render is possible.
2. Poll until the expected scene and stepper are present and the stage reports a ready canvas.
   The capture CLI checks the displayed width to allow a capped drawing buffer. Inspect both
   dimensions before assessing sharpness. A frame grab can include upsampling or compositing.
3. Wait for critical resources to finish. Set `setManualLoop(true)` and `await stage.reset()`
   before setting the initial controls. For an existing adapter set pause and speed explicitly.
   A reset can discard choices supplied in the URL. For
   warm-up, a positive `stepFrame(dt)` consumes simulation time. Use `stepFrame(0)` if appropriate
   for a redraw and check histories that can change even when time is stopped.
4. **Clean mode (`?clean=1`):** hide every DOM overlay from first paint (not via timeout), and
   support optional `&shot=N`. `setHudVisible(false)` is the runtime equivalent.
5. When using `setShot(n)` for repeatable cuts, snap pose, target and projection and clear damping
   that could perturb the first frame. The comparison driver can use any existing actions. It
   does not need a shot system.
6. **Determinism inside scene:** advance solely by `stepFrame`'s `dt` (`elapsed += dt · timeScale`);
   zero wall-clock reads (`performance.now()`, `Date.now()`, `Clock.getDelta()`, built-in shader
   `time`); reseed PRNG and fixed-step physics accumulators in `reset()`; use offline pre-analyzed
   FFT JSON for audio-reactive scenes.

## 4. JSON Cue Plan Schema

```json
{
  "initialShot": 1,
  "duration": 15,
  "cues": [
    { "at": 0.2, "call": "triggerGust" },
    { "at": 4.5, "shot": 2 },
    { "at": 6.3, "duration": 4.0, "orbit": [45, -6], "easing": "smoothstep" },
    { "at": 9.0, "timeScale": 0.5 },
    { "at": 10.6, "shot": 1 },
    { "at": 10.6, "timeScale": 1.0 }
  ]
}
```

- `cues[].at` fires on frame `round(at · fps)` before that frame's `stepFrame`.
- `cues[].orbit` (`[dx, dy]` px over `duration`, `easing`: `smoothstep` | `linear`) dispatches
  canvas-center mouse drag events (prefer an `orbitBy` director action when available).
- Check action availability, `0 <= at < duration` and whether the rounded step exists in the
  capture. Inspect [projected movement](perceptual-qa-and-lenses.md) near peak easing speed.

## 5. Adapter: Vanilla Three.js (and Generic rAF)

```ts
export function mountStage(opts: {
  id: string;
  renderer: THREE.WebGPURenderer;
  update: (dt: number, elapsed: number) => void;
  render: () => void;
  actions: Record<string, DirectorAction>;
  hud: HTMLElement;
  onReset: () => void | Promise<void>;
  onParticlesVisible?: (v: boolean) => void;
}) {
  let elapsed = 0,
    last = performance.now(),
    timeScale = 1,
    paused = false;
  const step = (dt: number) => {
    const sim = paused ? 0 : Math.min(Math.max(dt, 0), 0.1) * timeScale;
    elapsed += sim;
    opts.update(sim, elapsed);
    opts.render();
  };
  const tick = (now: number) => {
    step((now - last) / 1000);
    last = now;
  };
  opts.renderer.setAnimationLoop(tick);
  return installStage({
    sceneId: opts.id,
    getCanvas: () => opts.renderer.domElement,
    getRenderer: () => opts.renderer,
    setManualLoop: (on) => {
      if (!on) last = performance.now();
      opts.renderer.setAnimationLoop(on ? null : tick);
    },
    stepFrame: async (dt = 1 / 60) => {
      step(dt);
      await new Promise<void>((r) => requestAnimationFrame(() => r()));
    },
    setTimeScale: (s) => (timeScale = s),
    setPaused: (p) => (paused = p),
    setHudVisible: (v) => (opts.hud.style.display = v ? '' : 'none'),
    setParticlesVisible: opts.onParticlesVisible,
    reset: () => {
      elapsed = 0;
      paused = false;
      timeScale = 1;
      last = performance.now();
      return opts.onReset();
    },
    call: (n, ...a) => opts.actions[n]?.(...a),
    actions: () => Object.keys(opts.actions),
  });
}
```

For a custom loop, cancel the pending callback on entry to manual mode. On resume,
rebase the clock to the current time or treat the next timestamp as the new origin.
Subtracting a zero timestamp from an absolute timestamp can create a large first step.

## 6. Adapter: React Three Fiber

With `frameloop="never"`, `advance(timestamp)` renders one frame with `state.clock.elapsedTime = timestamp`:

```tsx
export function StageBridge(props: {
  id: string;
  actions: Record<string, DirectorAction>;
  onHud: (v: boolean) => void;
  onReset: () => void | Promise<void>;
  onParticlesVisible?: (v: boolean) => void;
}) {
  const { gl, advance, setFrameloop, clock } = useThree();
  const s = useRef({ elapsed: 0, timeScale: 1, paused: false }).current;
  const cb = useRef(props);
  cb.current = props;
  useEffect(
    () =>
      installStage({
        sceneId: props.id,
        getCanvas: () => gl.domElement,
        getRenderer: () => gl,
        setManualLoop: (on) => {
          const prev = clock.elapsedTime;
          setFrameloop(on ? 'never' : 'always');
          // Critical: setFrameloop resets clock.elapsedTime to 0; restore to prevent a delta spike.
          clock.elapsedTime = prev;
          if (on) clock.oldTime = prev;
          s.elapsed = prev;
        },
        stepFrame: async (dt = 1 / 60) => {
          s.elapsed += s.paused ? 0 : Math.min(Math.max(dt, 0), 0.1) * s.timeScale;
          advance(s.elapsed);
          await new Promise<void>((r) => requestAnimationFrame(() => r()));
        },
        setTimeScale: (v) => (s.timeScale = v),
        setPaused: (p) => (s.paused = p),
        setHudVisible: (v) => cb.current.onHud(v),
        setParticlesVisible: (v) => cb.current.onParticlesVisible?.(v),
        reset: () => {
          s.elapsed = 0;
          s.paused = false;
          s.timeScale = 1;
          clock.elapsedTime = 0;
          clock.oldTime = 0;
          if (clock.running) clock.start();
          return cb.current.onReset();
        },
        call: (n, ...a) => cb.current.actions[n]?.(...a),
        actions: () => Object.keys(cb.current.actions),
      }),
    [gl, advance, setFrameloop, clock, props.id],
  );
  return null;
}
```

For stepped replay, drive `useFrame` from `delta` or `state.clock.elapsedTime`. Compare
one frame after a fresh reset with the same frame after a paused or half-speed take.
At unit speed a `1/24` second step should advance about 41.67 ms in each case.

## 7. Headless Video Recording Driver (CDP + FFmpeg Pipe)

Use the target browser and verify the active backend. For this example, set the viewport
to `{ width: W, height: H, deviceScaleFactor: 1 }`, open `?clean=1&shot=<initialShot>`
and run the readiness handshake in §3. Warm up only what needs to converge. This loop
captures after each step, so its first image is one step beyond the initial time at unit
speed. For an opening image at time zero, draw at zero first and adjust cue timing.
Pipe the PNGs to FFmpeg as in the [mastering example](ffmpeg-mastering.md).

```js
const cdp = await page.createCDPSession(); // Playwright: page.context().newCDPSession(page)
for (let f = 0; f < totalFrames; f++) {
  for (const c of byFrame.get(f) ?? []) {
    if (c.shot !== undefined)
      await page.evaluate(([k, n]) => window[k].call('setShot', n), [KEY, c.shot]);
    if (c.call)
      await page.evaluate(([k, n, a]) => window[k].call(n, ...a), [KEY, c.call, c.args ?? []]);
    if (c.timeScale !== undefined)
      await page.evaluate(([k, s]) => window[k].setTimeScale(s), [KEY, c.timeScale]);
  }
  // Dispatch eased CDP Input.dispatchMouseEvent tracks (or prefer orbitBy action) here
  await page.evaluate(([k, dt]) => window[k].stepFrame(dt), [KEY, 1 / FPS]);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  if (!ff.stdin.write(Buffer.from(data, 'base64')))
    await new Promise((r) => ff.stdin.once('drain', r));
}
ff.stdin.end();
```

JPEG can accelerate previews. Match the final path to the required precision and color
range. A composited 8-bit screenshot cannot recover scene-linear highlights.
