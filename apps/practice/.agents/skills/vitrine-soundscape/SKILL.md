---
name: vitrine-soundscape
description: 'Design and debug spatial Web Audio for browser 3D. Use for responsive ambience, impact and travel sounds, synthesis or recording, moving listeners, propagation, playback controls, offline synchronization and mix verification.'
---

# Sound grounded in the scene

Decide what the listener should infer and whose perspective they hear. A grounded effect
can follow a strike through the vibrating body and the room. Compare with a recording at
a similar distance and orientation. For expressive sound, check that the intended cue
survives the mix, including a deliberate silence or a shift away from the camera.

## Motion and contact

- For movement cues use actual motion after collision handling, constraints and animation. For gait,
  accumulate travel relative to the support during contact. A blocked command can still run
  a motor while producing no new footfalls. A conveyor can move the listener without a step.
  If a rig supplies precise contacts, check them against the visible foot and surface.
- Distinguish impact, loaded sliding and release. A resolved impulse can drive an onset.
  Slip speed and load can drive friction continuously. The resonating body can keep ringing
  after release. If the same strike drives multiple effects, preserve its timing, position
  and strength across them. A shared contact event is one way to do this.
- Correlate continuous motion at relevant scales. For wind, separate the broad pressure bed
  from local excitations at edges and openings. Condition both on the same airflow, with
  appropriate delays and bandwidth. Listen for a loop period and unrelated modulation.

With an embodied listener, compare the same command on a clear path and against a wall.
At the stop, new footfalls and step-driven camera motion should cease together.

## Propagation and perspective

A nearby source behind a wall can sound more distant than one across an opening. Follow the
direct path, transmitted energy and reflected paths separately. With a portal approximation,
sum listener-to-opening and opening-to-source distances along reachable paths, localize the
arrival toward the visible opening and attenuate or filter by obstruction. Blend competing
arrivals smoothly as visibility changes. A single ray may switch abruptly at an edge.
For propagation in air near room temperature, `pathLength / 343` seconds is a starting delay
in metres. Avoid duplicating a delay already in a recording or impulse response.

Hold the source fixed. Turn in place, then move across an opening and back. Separate a
change of bearing from a change in the acoustic path. For an extended source, listen
near both ends. The nearest audible section can be far from the object's center. A cut
can change what reaches the listener without retriggering the source. For events already
in flight see [arrival timing](references/web-audio-profile.md#listen-across-a-cut).

## Playback and delivery

Compare recording, synthesis or other candidates at matched perceived loudness. Listen
through a change in motion, perspective or overlap that could expose the difference.
Match the project's sound preference and controls. Browser activation and audio state are
distinct. Request resume in an eligible gesture where necessary. Confirm actual playback,
respect mute before unlock, and avoid duplicate starts after interruption. Route sources
through common mute and output protection. Check fades, short attacks and re-entry. Limit
or smooth continuous updates according to motion and observed scheduling cost.

Map simulation time to the audio clock at a known pair of times. Re-anchor on pause, seek,
rate change or resume. Ignore stale delayed events after a reset. For capture, use the same
event sequence and account for propagation, graph latency, reverb tails and encoder delay.
Compare a known impact frame with the decoded transient. Measure final loudness and true peak
against the delivery requirement. Stop owned sources, timers, streams and listeners on
teardown and release the context only if owned.

- [Acoustic synthesis](references/acoustic-synthesis.md) includes buffers, filters, modal
  synthesis, spatial routing, a controller and offline audio examples.
- [Web Audio profile](references/web-audio-profile.md) gives an example bus, envelopes,
  trim, spatial settings and verification commands. Adapt to the installed tools and
  target playback conditions.
- For related visual work, `vitrine-threejs-webgpu` and `vitrine-visual-qa` are optional.
