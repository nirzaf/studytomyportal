# Example Web Audio mix and mastering profile

These settings describe one graph and one delivery target. Choose the time constants, levels,
platform behavior and output format for the actual source, listener and destination. Check
the encoded output. Discard presets that obscure the intended detail.

| Audible symptom                | Possible treatment                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| Sine/square beep for an impact | `2–8 ms` filtered noise transient + resonant body (bandpass Q `4–20` or modal modes) |
| Short 1 s noise loop           | `12 s` equal-power crossfaded noise buffer, random start offset per source           |
| Static wind filter             | Cutoff modulated by 2–3 LFOs at irrational ratios (`f₀`, `f₀·√2`, `f₀·φ`)            |
| `setInterval` rain / same step | Stochastic scheduling; per-hit detune `±3–8%`, gain `±2 dB`, filter `±10%`           |
| Dry output / hard clip         | Space-calibrated stereo convolution IR send; `WaveShaperNode` tanh (`drive ≈ 2.6`)   |

## Master Bus & W3C Compressor Makeup Compensation

```text
sources (synth / clips / streams) → layer gain → panner ─┬──────────────────→ glue compressor
                                                         └→ send → convolver → verb return ─┘
glue (−14 dB, knee 18, ratio 3.2, 8 ms / 220 ms) → high-shelf −4.5 dB @ 6.2 kHz
  → peakProtect (−1.5 dB, knee 0, ratio 20, 1 ms / 50 ms) → trim (−2.5 dB ≈ 0.75) → master → dest
```

Share the audible control path across layers. Size voice allocation against the actual
device and overlap. A compressor may add automatic makeup and still pass transient peaks.
Compare the level before and after each stage with a slow sweep and a short impulse.
Set trim from the measured response. An offline true-peak requirement needs an independent
meter after processing and after final encoding.

## Autoplay and parameter scheduling

Distinguish requested sound state from the platform's permission to play. Request unlock
within an eligible user gesture when required. Resume pending layers once and preserve
their latest settings. Recheck after interruption and handle disposal during unlock.

- **Example envelope** — The [Web Audio exponential ramp](https://www.w3.org/TR/webaudio-1.1/#dom-audioparam-exponentialramptovalueattime)
  rejects a zero target. Use a positive floor for that ramp, then set zero or disconnect
  for silence. The following continuous control uses `setTargetAtTime`, which also accepts
  zero. Hold any ramp in progress. If the host lacks `cancelAndHoldAtTime`, the sampled
  value is an approximation. Listen for clicks during a rapid reversal.

```ts
const now = ctx.currentTime;
const param = gain.gain;
if (typeof param.cancelAndHoldAtTime === 'function') {
  param.cancelAndHoldAtTime(now);
} else {
  const value = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(value, now);
}
param.setTargetAtTime(target, now, rampSeconds / 3); // ≈ 95% at 3τ
```

- Example fade toward `0.0001` (`τ = 0.08 s`), then mute. Fade back to `volume` on unmute. New layers fade up from `0.0001`.
  Removed layers ramp to `0.0001` before `stop()`. For one-shots try `setValueAtTime(0.0001, t)` →
  `linearRampToValueAtTime(peak, t + attack)` → `exponentialRampToValueAtTime(0.0001, t + decay)`.
  For continuous controls, schedule changes only when the target moves enough to matter.
  A slower, smoothed control rate can remove main-thread churn. Check fast panning for
  stepping or lag. Schedule discrete attacks at their actual audio times.

## Loudness Hierarchy, Spatialization & Disposal

| Role                   | Level target                                    | Typical gain                       |
| ---------------------- | ----------------------------------------------- | ---------------------------------- |
| Ambient bed            | `−24 to −18 LUFS` steady (sum `<= 0.8` pre-bus) | `0.25–0.50` per layer              |
| Secondary texture      | `6–10 dB` under bed                             | `0.03–0.15`                        |
| Foley / diegetic clips | `6–12 dB` above bed, `<= −6 dBFS`               | `0.30–0.90 × energy`               |
| Hero event / Master    | Brief `−3 dBFS` soft-clipped; `< −1 dBFS` live  | glue + peakProtect + trim (`0.75`) |

- **Reverb return by space:** fresh snow `0.05–0.10` (driest), open field `0.08–0.15`, forest
  `0.18–0.28`, stone courtyard `0.30–0.42`, canyon/hall `0.40–0.65`.
- **Spatial & occlusion:** `StereoPannerNode` for granular beds; `PannerNode` (`HRTF`, `inverse`,
  `refDistance ≈ size`, `<= 8` active) for point sources; sync `AudioListener` with Firefox
  `setPosition`/`setOrientation` fallback. Air absorption: `fc(d) = clamp(20000·e^(−d/d_air), 350, 20000)`.
  Occluded raycast: drop cutoff (`450–900 Hz`), direct gain `−6 to −12 dB`, lift reverb send.
- **Example teardown for an owned context** — set `disposed = true` first → `clearTimeout` all tracked timers →
  pause/detach `HTMLAudioElement` streams (`pause`, `removeAttribute('src')`, `load`) → `stop()` &
  `disconnect()` every source/LFO/layer/master node → clear maps/caches & remove listeners →
  `await ctx.close()`. Verify `3×` remounts clean.

## Listen across a cut

Decide whether the listener stays in the world, moves with the eye or follows a separate
mix. Turning a camera changes none of the source events. For a listener turning in place,
check a fixed off-axis pulse. Its bearing should move with respect to the head. A delay
change needs a change in path length or processing.

For a distant strike, keep the emission time and place separate from the scheduled
arrival. In a uniform medium, a stationary listener on a direct path hears the onset at
`tEmit + distance / c`. At `c = 343 m/s`, a listener 343 m away receives it one second
later. A cut halfway through to a listener 34.3 m away lands **after** that listener's
onset. A lingering resonance may be audible there. Starting a fresh attack on the cut or
leaving the first listener's attack queued would tell a different story.

For a moving listener, compare path length to the distance propagated by reception time.
For cuts, evaluate the destination's sound at the shared time or make an intentional mix
transition. A later cut to a distant listener can legitimately hear a later arrival of
the same event. Compare each side with continuous playback at its own listening position.
Check a reset or mute while an attack is pending. A queued callback from the prior run
can survive a visual reset. A delayed first unlock can replay a backlog of expired hits.

## Offline Deterministic Capture & References

For an offline render, share the cue sequence and graph between playback and a compatible
`OfflineAudioContext`. Preserve the timing and source of live inputs that belong in the
deliverable. A recording or a synchronized live capture may be needed for non-replayable
events. Measure the decoded mix, including true peak, a known transient and the last tail.

```bash
ffmpeg -i final.mp4 -af ebur128=peak=true -f null -
```
