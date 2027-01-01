---
name: vitrine-visual-qa
description: 'Evaluate live real-time 3D, compare visual references, diagnose optical or temporal defects and verify delivery. Use for perceptual review, camera motion, matched captures, WebGPU performance, replay and video mastering.'
---

# Visual review and delivery

Judge the delivered experience in its intended conditions. Use the requested format,
viewing context and project limits to decide what to measure. Technical checks locate
defects. A visual judgment needs actual frames or footage. If direct inspection is
unavailable, separate what supplied material establishes from what remains unverified.

## Perceptual review

- **Attention** — Compare unlabelled views at the intended size. Record the first feature
  that attracts attention and the first detail that breaks credibility. A half-second look
  exposes scale, silhouettes, value structure and competing highlights. Review again at
  normal pace and on close inspection. Use a physical reference for photographic questions
  and the relevant artistic target for expressive choices.
- **Coverage** — Include the views the work actually offers. For a Vitrine scene, inspect
  live WebGPU with the default HUD at desktop and wide/short `1440×700`, an alternate or
  operator view and the critical area close up. Revisit transitions in both directions.
  A diagnostic view without blur can isolate a seam. Review the fix with final optics.
  If the best still depends on timing, [test when viewers can see it](references/perceptual-qa-and-lenses.md#test-the-opportunity-to-see).
- **Comparison** — Match near and far perspective, apparent feature size, light direction
  and extent, timing, display transform and output scale as far as the claim requires.
  Keep materially different conditions visible in the conclusion. Test a view or action
  outside the tuning set. A new method can improve one quality and regress another.
- **Decision** — Separate what changed on screen, what likely caused it and why it
  matters to this work. A revision can improve one relationship while destroying
  another. [Check both in context](references/perceptual-qa-and-lenses.md#review-a-revision).
  If the baseline is inaccessible, use an independent reference and narrow the claim to
  what was observed. Inspect the finished result after a fix or removal.

## Diagnose the discrepancy

Follow the observable through source asset, simulation, lighting, integration, display
and delivery. Inspect the earliest stage where it diverges. A second renderer can expose
a shading error and share a geometry error. Use a different kind of evidence when needed.

- **Perspective** — For a rectilinear camera, `vFOV = 2 atan(H / (2f))` with active sensor
  height `H` and focal length `f`. Match camera center at multiple depths, then crop, shift
  and distortion. Matching a single silhouette with a zoom can conceal depth errors.
- **Response** — Change the suspected driver alone. Observe a responding feature and an
  unaffected control. Repeat the baseline. Use an opposite direction or a no-contact path
  when the altered condition also changes visibility. A cut can reset the image without
  erasing the physical history of a surface.
- **Motion** — Compare world error, projected travel and event timing separately. Follow
  a detail across consecutive frames, including the transition and the first settled
  frame. Check shutter and playback cadence at delivery speed. Averages can hide one
  missing highlight or a single frame of stale geometry.
- **Cost** — Check the actual backend, drawing buffer, intermediate resolution and final
  image. Separate first load, interactive frame pacing, GPU work, memory and resource
  lifetime. Frame-stepped capture cannot establish live responsiveness.

For a recurring fault, [test the boundary that exposes it](references/capture-profile.md#turn-a-fix-into-a-regression-test).
Keep the observation useful when the underlying technique changes.

Use the observation that can distinguish the competing causes. A quick sketch may need one
comparison. A high-fidelity claim can require independent visual evidence, replay, matched
cost and a result that survives a new condition.

## References and tools

- [Perception, optics and motion](references/perceptual-qa-and-lenses.md) covers framing,
  depth of field, judder and shutter integration.
- [Controlled comparisons](references/controlled-comparisons.md) covers matched observations,
  pulse and recovery, tracked regions, local photo review, drift and cost.
- [Capture profile](references/capture-profile.md) covers event timing through edits,
  audit commands, measurement limits and delivery targets.
- [Stage protocol](references/stage-protocol.md) covers deterministic stepping, adapters
  and cue plans for the bundled driver.
- [Mastering](references/ffmpeg-mastering.md) covers encoding, color, audio and verification.

For the bundled adapters see `scripts/capture_stage.mjs --help`, `scripts/image_audit.py --help`
and `scripts/contact_sheet.py --help`. The example mastering profile targets SDR MP4.
For timing across codecs use `--profile frames` with the contact sheet tool or inspect
presentation times in another harness.
