# Acoustic Synthesis & Hybrid Routing Recipes

These examples illustrate particular sources and spaces. Fit the timings and spectra to
what moves and what reaches the listener. `BaseAudioContext` helpers can share processing
between live and offline playback. Account separately for live streams and scheduling.

## 1. Seeded PRNG, Envelopes & Shared `buildMasterChain`

```ts
export type Rng = () => number; // [0, 1)
export const PHI = (1 + Math.sqrt(5)) / 2;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const jitter = (rng: Rng, v: number, pct: number) => v * (1 + (rng() * 2 - 1) * pct);

export function envelope(
  ctx: BaseAudioContext,
  t: number,
  peak: number,
  attack: number,
  decay: number,
) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

export function softClipCurve(drive = 2.6, n = 512) {
  const c = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) c[i] = Math.tanh(((i * 2) / (n - 1) - 1) * drive);
  return c;
}
```

**Shared `buildMasterChain(ctx, opts)`:** wire `bus` (`DynamicsCompressorNode`, `threshold: -14`,
`knee: 18`, `ratio: 3.2`, `attack: 0.008`, `release: 0.22`) → `shelf` (`highshelf`, `6200 Hz`,
`gain: -4.5`) → `peakProtect` (`DynamicsCompressorNode`, `threshold: -1.5`, `knee: 0`, `ratio: 20`,
`attack: 0.001`, `release: 0.05`) → `trim` (`GainNode`) → `master` (`initialGain ?? 0.7`) →
`ctx.destination`, with `verb` (`ConvolverNode` loaded with `outdoorIR`) → `verbReturn` (`0.22`) →
`bus`.

- With a hard knee, estimate the last compressor's makeup as
  `−0.6 × threshold × (1 − 1 / ratio)` dB, about +0.86 dB here. Start with trim 0.75
  (−2.5 dB). A short attack can still overshoot. [Measure overlapping transients](web-audio-profile.md)
  through the full graph and check true peak after encoding.
- Return `{ bus, verb, trim, master, dispose }` where `dispose()` disconnects every master node in a
  `try/catch`.

## 2. Seamless 12 s Noise Beds

Generate 12 s stereo buffers with equal-power (`sin`/`cos`) tail-to-head crossfade (`fade = min(0.6 s, 15%)`)
to eliminate the `≈ 3 dB` linear-fade dip on uncorrelated noise:

- **White:** `w * 0.55` (flat — sprays, sizzles, short transients; always band-limit).
- **Pink (`−3 dB/oct`, Paul Kellet refined, `±0.05 dB > 9 Hz`):**
  `b0 = 0.99886*b0 + w*0.0555179`, `b1 = 0.99332*b1 + w*0.0750759`, `b2 = 0.969*b2 + w*0.153852`,
  `b3 = 0.8665*b3 + w*0.3104856`, `b4 = 0.55*b4 + w*0.5329522`, `b5 = -0.7616*b5 - w*0.016898`,
  `raw[i] = (b0+b1+b2+b3+b4+b5+b6 + w*0.5362) * 0.075`, `b6 = w*0.115926` (rain, leaves, surf).
- **Brown (`−6 dB/oct`, leaky integrator, zero DC drift):**
  `brown = (brown + 0.018 * w) / 1.018; raw[i] = brown * 2.6` (wind body, river, traffic, rumble).
- **Crossfade loop:** allocate `len + fade` samples; for `i < fade`, set `a = (i / fade) * π / 2`,
  `out[i] = raw[i] * sin(a) + raw[len + i] * cos(a)`, else `out[i] = raw[i]`.

## 3. Space-Calibrated Stereo Impulse Response (`outdoorIR`)

Keep buffer `seconds >= 1.1–1.2× RT60` (`RT60 ≈ 6.91 / k`). Generate stereo IR per sample `t = i / sr`:
`pre = min(1, t / preDelay)`, `decay = exp(-t * k) * (1 - i / len)`, `n = (rng() * 2 - 1) * pre * decay`,
then cascade two 1-pole low-pass stages with time-varying air damping
`alpha = min(0.9, (0.04 + 0.24 * exp(-t * 2.6)) * damping)` (`lp1 += (n - lp1) * alpha`,
`lp2 += (lp1 - lp2) * alpha * 0.85`, `out[i] = lp2 * 1.4`).

| Space                    | Target RT60   | Buffer length | Decay `k`  | Pre-delay  | Damping | Return gain |
| ------------------------ | ------------- | ------------- | ---------- | ---------- | ------- | ----------- |
| Fresh snow (driest)      | `0.15–0.30 s` | `0.25–0.40 s` | `23–46`    | `4–8 ms`   | `0.60`  | `0.05–0.10` |
| Open field               | `0.25–0.50 s` | `0.40–0.65 s` | `14–28`    | `8–15 ms`  | `0.80`  | `0.08–0.15` |
| Forest                   | `0.8–1.4 s`   | `1.0–1.7 s`   | `5.0–8.6`  | `15–25 ms` | `0.70`  | `0.18–0.28` |
| Stone courtyard / street | `1.2–2.2 s`   | `1.5–2.6 s`   | `3.1–5.8`  | `15–30 ms` | `1.00`  | `0.30–0.42` |
| Canyon / quarry          | `2.2–4.0 s`   | `2.6–4.8 s`   | `1.7–3.1`  | `40–80 ms` | `0.95`  | `0.40–0.55` |
| Cave / vaulted hall      | `3.0–6.0 s`   | `3.6–7.0 s`   | `1.15–2.3` | `20–40 ms` | `0.90`  | `0.45–0.65` |
| Small room               | `0.3–0.7 s`   | `0.45–0.85 s` | `10–23`    | `3–8 ms`   | `0.85`  | `0.20–0.30` |

## 4. Irrational-Ratio Chaotic Beds

Route a looping `AudioBufferSourceNode` (started at random offset `rng() * (buf.duration - 0.5)`)
through `BiquadFilterNode` → `GainNode` → `dest`, and connect 2–3 `OscillatorNode` LFOs at
irrational ratios (`f₀`, `f₀·√2`, `f₀·φ`; `LCM > 300 s`) via depth `GainNode`s to `filter.frequency`.
Return a teardown that stops/disconnects every LFO and source.

| Bed        | Layers (`color, type, Hz, Q, gain, [rate Hz, depth Hz]…` using `√2` & `φ`)                                                               |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Cold wind  | brown lp 180 0.55 0.72 `[0.065,38][0.065·φ,22]` · pink bp 340 0.72 0.34 `[0.088,95][0.088·√2,52]` · pink hp 2400 0.5 0.045 `[0.071,380]` |
| Dry breeze | brown lp 210 0.6 0.52 `[0.073,45][0.073·φ,25]` · pink bp 920 0.85 0.24 `[0.11,260][0.11·√2,140]`                                         |
| Rain       | brown lp 420 0.6 0.48 `[0.083,60]` · pink bp 1650 0.42 0.42 `[0.113,210][0.113·φ,110]` + droplets (§5)                                   |
| River      | brown lp 210 0.65 0.56 `[0.097,36][0.097·√2,22]` + laps every 1.6–4.2 s (bandpass glide 360→720→280 Hz over 0.72 s)                      |
| Surf       | brown lp 300 0.5 0.6, gain LFOs `0.08` & `0.08·√2` Hz depth 0.22 (9–14 s swells) · pink hp 1800 on crests                                |
| Fire bed   | brown lp 380 0.7 0.5 `[0.21,60][0.21·φ,35]` + crackle (§5)                                                                               |

Stochastic timing: uniform `min + rng()·(max − min)` or Poisson `−ln(1 − rng()) / rate`; track all
timeout IDs for disposal.

## 5. Physical Foley, Modal, Biophony & Anthropophony

All one-shots take `(ctx, out, t, energy, rng)`, guard `energy <= 0`, route to panned output + reverb
send, and disconnect every allocated node in `onended`.

- **Water drop / splash (Minnaert resonance):** bubble `r ∈ [0.8, 3.3] mm` rings at `f = 3.26 / r` Hz
  and glides upward `f → f · (1.3..1.9)` over `60 ms`, `decay = 0.05 + 20r`. Splash = 1 pink bp burst
  (`800–2500 Hz`, `80–150 ms`) + `3–12` drops over `50–300 ms`.
- **Footsteps:** heel then toe `40–90 ms` apart. Gravel: `6–12` white grains (`2–8 ms`, bp `1.5–5 kHz`,
  Q `1.5–3`) over `80–140 ms`. Snow: brown lp `900–1400 Hz` (`120–200 ms`) + `3–6` squeak grains (bp
  `600–1200 Hz`, Q `6`). Wood: thump (lp `180 Hz`, `30 ms`) + board bp `220–400 Hz` (Q `8`, `120 ms`).
- **Wood creak (stick-slip):** `20–120 Hz` impulse train (`±30%` jitter) → 2–3 resonant bp (`300–900 Hz`,
  Q `8–20`), gliding with force for `0.3–1.2 s`.
- **Fire crackle:** bed + Poisson snaps `3–12 /s` (`2–8 ms` white, hp `2–6 kHz`, peak `0.05–0.2`) +
  pops `1–2 /s` (lp `300 Hz`, `20–40 ms`). Ember bursts: `5–20` snaps in `150 ms`.
- **Thunder / impact:** delay `d / 343` s; lp cutoff drops with distance (`~8 kHz` @ 100 m, `~1 kHz`
  @ 1 km, `~300 Hz` @ 3 km). White burst → `WaveShaper(softClipCurve(2.6))` → lp `2 kHz → 120 Hz`
  over `1–3 s` + brown rumble (lp `90–160 Hz`, `0.5–3 Hz` flutter).
- **Wingbeats:** bp `200–600 Hz` (Q `1.2`) `40–80 ms` noise bursts: large birds `2–4 Hz`, pigeons
  `5–8 Hz`, songbirds `12–20 Hz`, insects `100–600 Hz` (AM noise).
- **Modal glass / bell / ceramic:** sum decaying sines at inharmonic ratios (`τ_k ≈ τ₁ / ratio_k^0.7`,
  per-hit detune `±0.5%`):

| Resonator             | Mode ratios                                           | `τ₁`         |
| --------------------- | ----------------------------------------------------- | ------------ |
| Free bar (chime, rod) | `1, 2.756, 5.404, 8.933`                              | `1.5–4 s`    |
| Tuned bell            | `0.5, 1, 1.183, 1.506, 2, 2.514, 2.662, 3.011, 4.166` | `3–8 s`      |
| Wine glass            | `1, 2.32, 4.25, 6.63`                                 | `1–2.5 s`    |
| Ceramic / clay pot    | `1, 1.58, 2.24, 2.92` (heavily damped)                | `0.05–0.2 s` |

- **Biophony:** FM birdsong (carrier `2.4–4.8 kHz` gliding `0.75–1.4×` over `70–170 ms`, modulator
  `18–83 Hz` depth `80–340 Hz`, 2–5 syllables `80–200 ms` apart, pause `2–12 s`); crickets (`4.0–4.8 kHz`
  sine AM'd at `35–55 Hz`, 3–4 pulses per `120–200 ms`); frogs (`80–220 Hz` saw → parallel bp formants
  `500–900 Hz` & `1.4–2.2 kHz`, Q `6–12`).
- **Anthropophony:** ballast hum (`base = 2 × mains` = `100/120 Hz`, harmonics `1..4` weighted `0.5^i`
  → bp `420 Hz`, Q `0.9`, gain `0.04`); distant traffic (brown lp `220–380 Hz` + irrational LFOs +
  `350 → 180 Hz` Doppler); HVAC (brown lp `140 Hz` + mains hum + pink bp `500–1200 Hz`).

## 6. Spatialization, Air Absorption & Occlusion

For a slowly moving listener, a dirty check at 20 Hz and smoothing over 50–100 ms may
save scheduling work. Verify the fastest turn for audible lag, then adjust control rate
and smoothing independently. Choose simultaneous HRTF voices by measured cost, prioritizing
sounds the listener can localize. Compare distance response against the intended scale.

```ts
/** Syncs AudioListener to camera with Firefox legacy fallback when positionX is absent. */
export function syncListener(
  ctx: AudioContext,
  cam: { position: V3; forward: V3; up: V3 },
  k = 0.05,
) {
  const l = ctx.listener,
    t = ctx.currentTime;
  if (l.positionX) {
    l.positionX.setTargetAtTime(cam.position.x, t, k);
    l.positionY.setTargetAtTime(cam.position.y, t, k);
    l.positionZ.setTargetAtTime(cam.position.z, t, k);
    l.forwardX.setTargetAtTime(cam.forward.x, t, k);
    l.forwardY.setTargetAtTime(cam.forward.y, t, k);
    l.forwardZ.setTargetAtTime(cam.forward.z, t, k);
    l.upX.setTargetAtTime(cam.up.x, t, k);
    l.upY.setTargetAtTime(cam.up.y, t, k);
    l.upZ.setTargetAtTime(cam.up.z, t, k);
  } else {
    l.setPosition(cam.position.x, cam.position.y, cam.position.z);
    l.setOrientation(cam.forward.x, cam.forward.y, cam.forward.z, cam.up.x, cam.up.y, cam.up.z);
  }
}
```

- **Air + occlusion:** route `source → lpFilter → panner → directGain → bus` (and `panner → sendGain → verb`).
  `airHz = clamp(20000 * exp(-distanceM / dAir), 350, 20000)` (`dAir ≈ 450 m`). When occluded, clamp
  `lp.frequency` to `min(airHz, 650)`, drop `directGain` to `baseGain * 0.35`, and lift `sendGain` to
  `min(0.6, baseSend * 1.35)` via `cancelScheduledValues(t)` + `setTargetAtTime(..., t, 0.06)`.
- **Equal-power view crossfade:** `x = clamp((1 - dot(camForward, toA)) / 2, 0, 1)` →
  `gainA = baseA * cos(x * π / 2)`, `gainB = baseB * sin(x * π / 2)`.

## 7. `SoundscapeController` & Hybrid External Stream Layer

One controller can register factories with the signature `(ctx: BaseAudioContext, dest: AudioNode, noise: (c: NoiseColor) => AudioBuffer) => () => void`.
The important behavior is what happens across activation, interruption and disposal.

- Store pending `specs: Map<id, { make, gain }>` so `addLayer()` and `setLayerGain()` called
  **before** unlock preserve updated gains until `unlock()` starts them.
- **Activation** — In an eligible gesture, request `ctx.resume()` before awaiting unrelated
  work. On completion check that the context is running and still owned by this instance.
  Apply current preferences and start each pending layer once. Drop expired transients.
- **Mute and removal** — After a short fade, set the master to zero for silence. Cancel
  a pending mute when unmuting. For a removed layer stop and detach it after its fade,
  keeping cleanup valid across suspension and teardown.
- **Hybrid clip/stream layer (`mediaStreamLayer`):** guard `if (!(ctx instanceof AudioContext)) return () => {};`
  (skip live network streams during `OfflineAudioContext`), set `el.crossOrigin = 'anonymous'`,
  `el.preload = 'none'`, wire `ctx.createMediaElementSource(el)` → optional `BiquadFilterNode` → `dest`,
  attach `error` / `play().catch(onFallback)` handler, and on teardown `pause()`, `removeAttribute('src')`,
  `load()`, and `disconnect()`.
- **`dispose()`:** set `disposed = true`, `clearTimeout` all tracked timers, stop/disconnect all live
  layers and release the owned graph. Close a context only if owned and no longer shared.

## 8. Offline Render, 16-bit WAV Export & FFmpeg `ebur128` Mastering

Precompute stochastic cue times with `mulberry32(seed)` and schedule via `start(t)` (never `setTimeout`):

```ts
export async function renderSoundtrack(
  seconds: number,
  seed: number,
  build: (ctx: OfflineAudioContext, chain: MasterChain, rng: Rng) => void,
  masterOpts = {},
) {
  const ctx = new OfflineAudioContext(2, Math.ceil(48000 * seconds), 48000);
  const rng = mulberry32(seed);
  const chain = buildMasterChain(ctx, { initialGain: 0.7, ...masterOpts, rng });
  build(ctx, chain, rng);
  const rendered = await ctx.startRendering();
  chain.dispose();
  return toWav16(rendered); // 44-byte RIFF/WAVE PCM16 header + interleaved clamped Int16 samples
}
```

For a `−1.0 dBTP` delivery ceiling, reserve headroom for encoding and check decoded peaks.

```bash
# Option A: compensate limiter lookahead on a 48 kHz input.
ffmpeg -y -i mix.wav \
  -af "aresample=192000,alimiter=limit=-1.0dB:attack=1:release=50:level=false:asc=false:latency=true,aresample=48000" \
  -c:a pcm_s16le mix-master.wav

# Option B: two-pass linear EBU R128 loudness normalization + -1.0 dBTP ceiling
ffmpeg -i mix.wav -af "loudnorm=I=-18:TP=-1.0:LRA=11:print_format=json" -f null -
ffmpeg -y -i mix.wav \
  -af "loudnorm=I=-18:TP=-1.0:LRA=11:measured_I=<I>:measured_LRA=<LRA>:measured_TP=<TP>:measured_thresh=<TH>:offset=<OFF>:linear=true" \
  -ar 48000 -c:a pcm_s16le mix-master.wav

# Audit integrated loudness & true peak (example delivery target <= -1.0 dBTP)
ffmpeg -i mix-master.wav -af ebur128=peak=true -f null -
```

For option A, check `ffmpeg -h filter=alimiter` for latency compensation. With a build
that lacks it, allow for the lookahead, pad the tail and align the result. Compare an
early impulse and one near the end before and after processing. Verify both survive.

## Source notes

[OpenAI's Afterlight development account](https://developers.openai.com/blog/building-afterlight-with-astra) describes footsteps and camera response timed by
actual travel after collision handling, with sound arriving through architectural openings.
The synthesis and mix settings here are independent examples.
