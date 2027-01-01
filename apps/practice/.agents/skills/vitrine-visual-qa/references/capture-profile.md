# Vitrine capture and delivery profile

These examples describe the bundled tools. Resolve paths relative to the installed skill
when outside the repository. The host project and requested medium determine the acceptance
criteria. A different capture system can supply equivalent evidence. Keep the distinction
between a camera diagnostic, a runtime measurement and a finished deliverable.

## Technical diagnostics

Replace `skills/vitrine-visual-qa/` with `<skill-dir>/` when installed externally:

```bash
# 1. Targeted lossless PNGs + console/GPU check + WebGPU p95 + 3x remount leak probe
node skills/vitrine-visual-qa/scripts/capture_stage.mjs \
  --url http://localhost:5173/scenes/<slug> --out /tmp/qa --shots hud,wide-hud,1,2,3 --perf --remount

# 2. Pixel hygiene (add --allow-black-backdrop for deep space / intentional dark-void studios)
python3 skills/vitrine-visual-qa/scripts/image_audit.py /tmp/qa/shot_1.png

# 3. Optional temporal flicker scan when shimmer, shadow acne, or z-fighting is suspected
node skills/vitrine-visual-qa/scripts/capture_stage.mjs \
  --url http://localhost:5173/scenes/<slug> --out /tmp/qa --shots 1 --temporal 60 --hide-particles
python3 skills/vitrine-visual-qa/scripts/image_audit.py /tmp/qa/shot_1.png \
  --temporal-dir /tmp/qa/temporal --ignore-isolated-pixels --heatmap /tmp/qa/flicker.png
```

Use the following profile to interpret the example audits. A clipped light, a black background or
a fast motion may be intentional. Inspect where a warning occurred and use the target's actual
delivery and hardware requirements.

| Backstop                    | Example target                                                                              | Notes                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Console / GPU errors**    | `0` errors; `isWebGPU: true` on WebGPU targets                                              | Silent WebGL fallback is a blocker                                           |
| **Frame pacing (`--perf`)** | `p95 <= 16.7 ms` (60 fps target)                                                            | Compare rAF callback spacing, animation timestamps and available GPU timings |
| **Pixel & banding**         | `<= 0.5%` clip, darkest corner `>= 3` (unless allowed), smooth-gradient banding `<= 0.35`   | `image_audit.py` flags `INSUFFICIENT_SAMPLE` if no smooth lines exist        |
| **Temporal stability**      | Oscillating flicker `<= 0.25%` outside excluded ROIs                                        | Hide snow/rain/sparks via `setParticlesVisible(false)`                       |
| **Disposal (`--remount`)**  | `geometries` & `textures` return to baseline across `3×` mount/unmount                      | Zero upward trend in GPU memory or JS heap                                   |
| **Audio (when shipped)**    | True peak `<= -1.0 dBTP`, zero clicks (`ffmpeg -i mix.wav -af ebur128=peak=true -f null -`) | Ambient `-24` to `-18 LUFS`; music/social `-14 LUFS`                         |

`--perf` requires a confirmed WebGPU backend by default. The report uses `false` for
recognized WebGL and `null` when the stage exposes no recognized backend. Use `--allow-webgl`
to collect timings without requiring WebGPU. Browser support alone cannot identify the active renderer.

If live rendering is unavailable, identify the missing views or measurements. Report what
can be established from supplied frames, a build or a relevant static check. Leave live
appearance and motion unverified.

## Turn a fix into a regression test

Reproduce the fault with the shortest meaningful change of state. Prefer an observation
that would fail on the earlier work, even if a new implementation removes the original
code path. If the earlier version is unavailable, introduce a harmless offset in a local
test or use a known counterexample to see whether the check can detect it.

- **Clipping at a particular aspect** — Vary the viewport through the layout change.
  Project the landmarks that define the subject using the final camera and compare them
  with the actual visible area and control bounds. An anchor inside the frame can still
  be hidden. Check occlusion in the delivered image. Try a buffer resize without a layout
  change to distinguish an aspect error from a quality adjustment.
- **Lost contact** — Across the loaded interval, measure a point on the moving object
  relative to the support it touches. Check the resolved geometry independently of the
  intended path. A non-slipping contact and an unobstructed release require different
  observations. Check a reverse approach or a different object size.
- **A pop under pressure** — Repeat the same motion with a short stall, sustained load
  and recovery. Check the first changed frame at each boundary. Compare the live path
  with each quality setting held fixed where possible. Include timing, apparent position
  and the response of an unaffected feature.

Start with the suspected boundary and narrow the failing interval. Inspect a neighborhood
on either side, including combinations such as a turn during a quality change. Derive
tolerances from the scale of the actual defect, repeat variation and the consequences
of missing it. Keep art judgments in the visual comparison. A new design can change
composition, part counts or even the appropriate test.

## Verify the order of visible events

For a claim about timing, distinguish a transition in the model, its projection and
the first frame in which someone can see it. Two separated surfaces can still overlap
from the chosen camera. A thin opening can close again after shutter integration or
downsampling.

- Predict the order from an independent construction, measured path or reference run.
  Sample just before and after each boundary. Try a control where the lead should
  vanish, keeping camera, exposure and playback fixed.
- For a speed change, record the mapping from presentation time to simulation time.
  Locate the event on that mapping before subtracting a cut offset. For a same-rate
  trim starting at master frame `a`, delivered frame `j` samples master frame `a + j`.
  Test the first and last included frames and a frame inside any speed ramp.
- Decode the actual cut. Inspect a narrow region across the gap or track the relevant
  silhouettes. Check adjacent frames and vary the threshold to expose compression noise
  or a bright reflection masquerading as a gap. Compare with the master at matched size.
  Report a range when the first readable frame depends on the threshold. Confirm the
  intended reading at normal speed.

## Deterministic capture and example deliverables

With `window.__STAGE__`, match output pixels, wait for the actual stage and
its assets, enter manual mode, await reset and apply the initial camera and controls. Count any
positive-time warm-up in the timeline. Use `stepFrame(0)` for a redraw when appropriate. Check
which histories still accumulate. Drive animation, audio cues and active simulation from stepped
time with reproducible inputs. Inspect the first **delivered** frame for loading artifacts.

Report the resolution of the rendered image separately from the encoded frame size.
Check a moving fine edge in the working image and the decoded deliverable. Compare an
adaptive pass at its lowest observed resolution with the reference. If an offline path
uses extra samples or a different lens, say which observations apply to the live scene.

The profiles below are examples. Choose the format and framing for the requested medium.

| Deliverable        | Spec                                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Showcase 16:9**  | `1920×1080`, **60 fps CFR**, H.264 **High@4.2**, `yuv420p`, **TV range BT.709** (`setparams` + tags), CRF `16`, `16M/32M`, GOP `2 s`, `+faststart` |
| **Vertical 9:16**  | `1080×1920`, **60 fps CFR**, same H.264/BT.709 profile — review framing at portrait size, including the edges of motion                            |
| **With audio**     | Mux offline WAV: `-c:v copy -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest`                                                                          |
| **Hover / poster** | VP9 WebM (`960×600`, `30 fps`, `lanczos`, CRF `34`, silent, `<= 1.5 MB`) + WebP poster (`q 90`)                                                    |

```bash
python3 skills/vitrine-visual-qa/scripts/contact_sheet.py master.mp4 -o /tmp/sheet.png --expect-fps 60 --expect-size 1920x1080
```

The default `showcase` profile checks MP4 container brands, stream metadata and atom order. A different target can
use `--no-audit` for a contact sheet alone. For a constant-rate cut in any supported codec,
check dimensions and decoded presentation times with the `frames` profile.

```bash
python3 <skill-dir>/scripts/contact_sheet.py cut.mov --audit-only --profile frames \
  --expect-size 2048x858 --expect-fps 24000/1001
```

This reads the full video, checks each decoded frame size and compares each presentation
timestamp (PTS) with `first PTS + frame index / requested frame rate`. The allowed
rounding error is less than one time-base tick. Give fractional rates exactly. Regular timestamps can still contain repeated
pictures. Inspect motion and compare to the intended event sequence. For an intentionally
variable rate, compare against the edit's actual timing map.
