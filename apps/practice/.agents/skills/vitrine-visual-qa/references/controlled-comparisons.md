# Controlled comparisons on a live stage

Use this optional experiment to investigate a visible claim. The same page runs A, B, then a fresh attempt at A. A repeat can expose a moving clock, retained simulation state, random effects, uninitialized history or a stale frame. It cannot guarantee that the intended variable was isolated.

## Establish a comparable baseline

Decide which feature the comparison can establish. For example, compare the travel and
width of a reflected strip under a known angular sweep. Use the same geometry, source
extent, motion, display transform and output size. Hold back a second angle. A measured
sample can adjudicate physical appearance. A slower, converged render can isolate the
cost of a rendering approximation. Two live builds at matched cost can reveal a useful
engineering trade. A difference image alone cannot establish preference.

For a change in method, compare both **quality at equal cost** and **cost at comparable
quality** when possible. Include an adversarial transition likely to reveal a shortcut and
a normal-speed view. A more expensive candidate can establish an upper reference even if
it cannot ship. Record missing coverage, uncontrolled variables and any regression. Use
the evidence available without forcing unrelated works onto one score.

## Choose the observation

Pick an action and predict where its effect could appear. For example, change the orientation of a blocker. Watch the receiving surface and a second surface outside the expected shadow. An indirect path or automatic exposure might legitimately affect both.

Inspect `window.__STAGE__.actions()` in the target page. Reuse the available controls. For a first check on a stage with `setShot`, save this JSON as `/tmp/compare.json`. The two takes deliberately choose the same shot to check basic repeatability.

```json
{
  "a": [["setShot", 1]],
  "b": [["setShot", 1]],
  "frames": [0, 8, 24],
  "regions": {
    "center": [0.25, 0.25, 0.5, 0.5],
    "edge": [0, 0.2, 0.1, 0.6]
  }
}
```

```sh
node skills/vitrine-visual-qa/scripts/capture_stage.mjs \
  --url http://localhost:5173/scenes/example --out /tmp/qa \
  --viewport 1280x720 --compare /tmp/compare.json
```

Change the URL to the actual page. For a standalone installation use the path to this skill's `scripts/capture_stage.mjs`. The CLI needs Node 22+ and Chrome. Keep the skill's `scripts/` directory intact. By default it uses a local Chrome debugging pipe for large lossless frames. Passing `--port` or setting `CDP_PORT` selects the WebSocket transport, which can hit a message-size limit on large PNGs. It uses the [Stage Protocol](stage-protocol.md) and does not require an image library, server for the results, or additional scene UI.

Open `/tmp/qa/comparison/index.html`. Drag the split, flip between A and B, then inspect **Repeat A** and **Repeat drift ×4**. Select the region and frame to check the readings. The frame link addresses that selection with a fragment such as `#frame=14&region=receiver` on the same report. Keep the folder together to share the viewer, original PNGs and `comparison.json`. Use separate output directories to retain multiple runs. Check recorded stage values before sharing.

To compare with a photograph, choose the region that contains the cue and use **Choose local image** above the detail crops. A and B follow the selected region. The reference shows the entire supplied image at its own aspect ratio. A photograph cropped to a similar feature size can make a seam, a penumbra or a reflection easier to judge. It stays in the browser tab. It is absent from the saved report and the pixel measurements.

## Vary a condition

In this illustrative plan, replace the action names, arguments and regions with ones that fit the work. A tracked region is simply a list of rectangles in sample order. It can come from a scouting take, a projected point or a hand-marked feature. There is no automatic tracker.

```json
{
  "setup": [["setShot", 1]],
  "a": [["setAngle", 0.2]],
  "b": [["setAngle", 0.3]],
  "observe": ["getPose"],
  "frames": [0, 4, 12],
  "stepSeconds": 0.02,
  "regions": {
    "receiver": [0.2, 0.4, 0.35, 0.2],
    "feature": [
      [0.6, 0.3, 0.05, 0.05],
      [0.59, 0.31, 0.05, 0.05],
      [0.56, 0.32, 0.05, 0.05]
    ]
  }
}
```

| Key           | Meaning                                                                                                                                                                                         |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `a`, `b`      | Required arrays of `[action, ...arguments]`. An empty array applies no variation. Use explicit states when a reset may preserve the previous toggle                                             |
| `setup`       | Optional calls after every reset and before that take's variation. Useful for a common pose, seed, locked exposure, aligned simulation phase or hiding a stochastic layer                       |
| `events`      | Optional ordered inputs after setup. See [the pulse experiment](#same-inputs-now-different-pasts) for timing and replay.                                                                        |
| `observe`     | Optional names of read-only, no-argument actions returning small JSON-compatible values. Called at each sampled frame. Avoid actions that modify state or consume randomness                    |
| `frames`      | Increasing nonnegative integer step indices, default `[0]`. Intermediate steps are still rendered. No simulation steps are skipped                                                              |
| `stepSeconds` | Requested duration per step, default `1/60`. Range `0…0.1` matches the stage clamp. Zero repeats redraws without advancing the requested simulation time                                        |
| `regions`     | Optional dictionary of normalized `[left, top, width, height]` rectangles or one rectangle for each entry in `frames`. Coordinates start at the top left of the screenshot. `full` is automatic |

## Same inputs now, different pasts

Use optional `events` when the question concerns onset, recovery or a cut. For example, a heated surface could stay bright after power drops. A direct indicator light might go out immediately. Ask which response the reference supports. Here a pulse reaches only B. The call names are illustrative.

```json
{
  "setup": [["setPower", 0]],
  "a": [],
  "b": [],
  "events": [
    { "frame": 3, "b": [["setPower", 1]] },
    { "frame": 13, "b": [["setPower", 0]] }
  ],
  "frames": [2, 3, 12, 14, 32, 72],
  "stepSeconds": 0.02,
  "observe": ["getPower", "getTemperature"]
}
```

- An event runs **before** the named step. The call at 13 runs after 12 steps (0.24 s) and before advancing to 0.26 s. Step 13 runs even though the next screenshot is 14. No extra redraw, warm-up or reset intervenes. The figures assume the requested time step is honored.
- Order events by increasing positive integer frame through the final sample. Use a single entry for simultaneous changes, with calls for `a`, `b` or both. Calls within each list run in order. Initial changes belong in the top-level lists. Repeat A replays A's whole sequence. All action names, including late events in the other take, are checked before the first reset.
- The viewer plots sampled differences for the selected region. Each column is a sample, even for irregular intervals. Select a column to see its time and the most recent event. The plan records arguments. Each take's `applied` entries, when present, record frame numbers and return values since the previous sample. They show which commands ran. Verify the effective input and response separately with observations or visible evidence.

For another useful test, leave the subject alone and visit a different viewpoint in one take before returning to the original pose. Match actual pose, projection, exposure and simulation time. A mark on the subject may persist across a cut. A ghost of the previous image usually implicates view history. Setting `stepSeconds` to zero isolates redraws only on a stage that honors zero time. For a first attempt with existing view controls, try `"events": [{"frame": 2, "b": [["setShot", 2]]}, {"frame": 4, "b": [["setShot", 1]]}]` with samples on both sides of the cut.

## What the capture means

- Each take enters manual mode, awaits `reset()`, requests unpaused playback and unit time scale where supported, hides controls, applies setup and variation in order, then awaits a draw at `dt = 0` plus `--warmup` additional zero-time draws (default 6). Some render histories evolve even at zero simulation time. Use `--warmup 0` to see the first draw.
- The driver awaits every `stepFrame`, including intermediate steps. Seconds in the report are requested simulation time since the initial draw, independent of wall-clock time or any pre-existing phase. Inspect observations for the effective state. The three takes share a page and resources. A scene reset can behave differently from a full reload.
- The comparison always uses composited PNGs at the requested viewport. It does not use a downscaled copy of a canvas readback. `--format` applies to other captures. Add `--shots` explicitly to include standard stills. `--hide-particles` affects `--temporal` only. For comparisons use a setup action when available.
- A camera action can start a transition. Compare an early sample with a later one and inspect the camera pose when exposed. The ordinary `--shots` path advances a single step after selecting a shot. For a moving camera, use a comparison plan with enough steps to reach the intended view. `--settle-ms` waits after mounting. It does not advance a manual camera transition.
- **Capture** gives the screenshot dimensions. **Canvas** gives the backing-store size reported by the stage. An enlarged canvas can fill a 4K window without shading a 4K image. Check the dimensions for every take. An intermediate reflection or post-process pass can still have a lower resolution. Ordinary stills also include `drawingBuffer` and CSS `displaySize` in `report.json` when available.
- All requested actions are checked against `actions()` before the first take. Check role, units and return values separately. Some successful setters return no value. A missing observation, a stale image or three identical frames may call for direct inspection. Renderer exposure, when available, may exclude local or shader-specific adaptations.
- Rectangles cover intersecting pixels with lower bounds rounded down and upper bounds rounded up. The recorded `rect` gives the exact pixel bounds. Each A/B/repeat triplet uses identical bounds at a given sample. Track a feature only when the positions are appropriate for this comparison. For actual displacement, compare projected coordinates or use a fixed region as well.

## Interpret the result

`changeRGB` is the mean of absolute A versus B differences over pixels and RGB channels in 8-bit code values, `0…255`. `driftRGB` uses A versus repeat A. Averages can hide thin seams. The viewer's ×4 difference modes are visual aids and can clip. Numeric values use the original captures.

`aY`, `bY` and `repeatY` are mean relative display luminance in `0…1`. The tool decodes sRGB then uses `0.2126 R + 0.7152 G + 0.0722 B`. This is downstream of the display transform. For physical intensity, clipped highlights or an HDR energy comparison, use a linear intermediate or simulation reading. Inspect the shoulder of a nearly white highlight as well as its core.

- **Drift in the same area as the change** calls for another test. Inspect time, random seeds, history, camera damping, exposure, delayed GPU results and transient effects. A single repeat is insufficient to estimate a noise distribution. Subtracting drift from change has no general causal interpretation.
- **Tiny change in an unexpected area** may be the most useful finding. Inspect occluders, auxiliary views, shared exposure and post-filter support. For a discontinuity try approaching the same boundary in reverse.
- **Perfect repetition** establishes only pixel agreement for the samples taken. Check the target and a control, then compare the result in motion against the intended reference.

## Investigate a moving defect

For a brief instability, bracket the first affected frame and inspect adjacent simulation
states. Replay the passage backward using a reversed camera path with forward simulation
time where dynamics matter. A one-sided pop can be a visibility bound or hysteresis.
Compare static camera with moving field, then moving camera with frozen field.

Measure a fixed region to expose position drift and a tracked region for appearance. For
a bottom-left readback rectangle `(x,y,w,h)` in an image `W×H`, the top-left normalized
region is `[x/W, (H−y−h)/H, w/W, h/H]`. Convert only when origins actually differ. Align
viewport offsets and letterboxing. Inspect the sampled patch at both ends and at the
worst frame. When the feature is occluded, exclude that appearance comparison and test
the visibility event separately.

A useful local statistic is the largest adjacent change in mean patch luminance. For
uneven intervals keep the time stamps. Compare the jump with a repeated take and with a
denser reference on the same path. Motion can cause a real jump. Test a neighboring patch,
disocclusion mask and a single disabled approximation before assigning blame. A stable
display value can hide a clipped linear highlight, so check both signals if possible.

Set thresholds using the same luminance definition as the measurements. A weighted sum of
encoded channel values can differ substantially from the decoded display luminance this
viewer reports, particularly near black.

## Check cost independently

`--perf` samples the live loop separately. `frameTimeP95Ms` measures wall time between animation callbacks, including JavaScript scheduling. `animationIntervalP95Ms` uses the browser's animation timestamps. Neither guarantees presentation of a unique completed image every refresh. `gpuRenderP95Ms` is the renderer's render-pass statistic when timestamp tracking is available. Overlapping or missing passes and separate compute work can make a sum of pass timings misleading.

When these readings disagree, a diagnostic on a stage that submits work synchronously can start with an idle queue, request one manual step, and time `device.queue.onSubmittedWorkDone()` after submission. Await both the step and the fence before the next trial. That measures host time through queue completion under serialized load, including CPU work and notification latency. It changes scheduling. Keep this separate from live playback and avoid a per-frame fence in the normal animation loop.

A successful exit describes the capture and requested technical probes. There is no score for realism. A strong uncontrolled interaction may be easier to study with a short recorded path, a diagnostic render or a pair of manually aligned views.

## Source notes

[Cloud Lab, revision `ca81df11147c`](https://github.com/lovisdotio/cloud-lab/tree/ca81df11147cdfc32b9a65cac83fc8c7dc6e5ba3), `tests/stability.mjs` lines 1–26, follows a small
moving feature with per-frame crop coordinates and a brightness trace in encoded values.
