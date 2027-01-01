# Detail across scales and views

Use the part that fails in the delivered view. A repeating edge, a moving contact or a
disappearing shadow can expose an error that the total frame time and a still both miss.
These tests apply wherever a representation changes, including continuous approximations.

## A pattern changes character with distance

Consider a row of fluted panels. Close up, the ribs turn around a corner and hide the next
face. Farther away, a bright band travels over the row. At a distance, the spacing may be
invisible while the finish still gives the building its characteristic sheen.

- **Locate the structure.** Project adjacent crests and the gap between them into the
  buffer doing the sampling. Use the separation across the ridges. Long lines can be
  many pixels long and less than a pixel apart. Check a glancing view, a reflection and
  the shadow receiver if visible. Each has a different footprint.
- **Keep registration.** Derive the ridge location and orientation from the same fitted
  course, including offsets at joints and the last partial piece. If geometry hands over
  to shading, compare a marked crest in both at one pose. Two plausible patterns half a
  cycle apart can cancel during a blend. Applying the full relief in both geometry and
  shading can exaggerate it where they overlap.
- **Choose what survives.** Trace the outline, the fraction of light passing through the
  gaps and the width and direction of the moving highlight. Replace unresolved detail
  with a response measured over its footprint. An average normal can erase a polished
  band. An opaque flat substitute for slats can close an opening that still lights a room.
  See [surface filtering](tsl-surface-and-bump.md) for slopes and material coordinates.

Render the same short move with each candidate held fixed, then allow the changeover.
Compare against a finer reference reduced to the same output. If both fixed versions
hold up, inspect timing, registration and transition weights. If one already fails,
widening the blend only spreads the error. A single representation can be the best choice.

## Repetition reverses a cue

Distinguish quantities attached to the part from those set by its surroundings. Mirroring
a relief may be correct while mirroring the baked direction of the key light reverses the
shading. For an orthogonal local-to-world transform `R`, the local direction toward a
world light `l` is `transpose(R) l`. A bake for another direction needs a compatible
symmetry, a way to evaluate the new direction or a new bake. The same issue arises in
repeated volumes. Check across the join with the light fixed and move the pattern through
it. Inspect density separately from directional illumination and external occlusion.

Use a stable identity for any persistent difference between repeated parts. An instance
slot can refer to a new part after culling or sorting. Hold the visible part still and
remove a neighbor from the draw list. An unexplained change of wear, phase or tint points
to indexing or an unintended shared input.

## A view change edits the world

Track a moving object through an interval outside the main view. Which observations can
still reveal it? A shadow, reflected silhouette, sound or delayed disturbance can arrive
while the object itself is invisible. Cull work for each use according to its own support.
Include displacement, motion between updates and filter reach in bounds where relevant.
Compare with a conservative uncropped run to locate a missed contributor.

On return, distinguish what the world remembers from what the previous camera saw.
An analytic motion may only need the correct time. A path-dependent response may need
continued simulation, replay from a checkpoint or an equivalent evolution. Check the
phase and the trace left behind. Rebuild view history where correspondence fails.
An unrelated resize or extra reflection draw should not advance the event a second time.

For an update built over several frames, change a driver again before the first update
finishes. Look for a mix of old and new rows, probes or lighting. Identify which inputs
each result represents before publishing it. One option is to display a complete coarse
response while refining the replacement. A progressive solver can instead retain valid
contributions. Check the first response, any late completion and the settled result.

For a cached view, determine which current rays and samples it can answer. A pure rotation
about the same eye can reuse directions inside a wider projection for an unchanged scene.
Allow for jitter, distortion and the filter footprint near the border. Translation can
reveal an unseen surface even when every corner projects inside. A moving contributor can
invalidate a stationary sample. Compare a fresh view at the first uncovered edge and on
a changing interior patch. See [multiple views](multipass-and-offscreen.md).

## Detail changes under load

Separate a short compilation or upload stall from sustained rendering pressure. Compare
the same movement at fixed quality, under load and after recovery. Record the lens, actual
target sizes, sample counts and time of each change where available. A buffer resize can
itself cause a stall and trigger the next reduction. Try different entry and recovery
conditions if quality oscillates. Check whether recovering detail introduces a second hitch.

Spend the available time on the cue the viewer follows. Fewer light samples might leave
motion intact but shift a thin shadow. Reducing resolution could preserve the shadow and
lose the glint that defines the subject. Compare those losses at equal display size. If
the budget changes, retest the full result and remove unnecessary transitions.
