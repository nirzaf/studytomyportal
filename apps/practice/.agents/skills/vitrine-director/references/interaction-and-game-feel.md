# Interaction, Simulation UX & Game Feel

Design and engineering principles for responsive, grounded interactive 3D—from contemplative ambient
works and tactile toys to continuous open-world simulations and focused games.

## Contents

1. Interaction modes & UX boundaries
2. Continuous simulation & embodied operator UX
3. Latency and feedback budget
4. Feedback layering
5. Camera feel and spring math
6. Hitstop, easing, and impact
7. Input mapping and hit areas
8. Simulation loop and determinism
9. Restraint and accessibility
10. Practical feel verification

---

## 1. Interaction Modes & UX Boundaries

Match the available actions to the role of the viewer. The following examples can overlap.
Tune input thresholds to the device, accessibility needs and observed gesture errors.

| Mode                                   | Viewer role         | Core verbs                                                       | UI & spatial footprint                                                              |
| -------------------------------------- | ------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Ambient / Contemplative**            | Witness             | Orbit, zoom, inspect, optional layer/mood toggles                | Minimal unobtrusive HUD; world carries a readable living cycle with zero input      |
| **Tactile Toy / Instrument**           | Hand                | 1–3 direct physical verbs (poke, drag, pour, ring, tune)         | Optional one-line hint; ephemeral response with zero fail pressure                  |
| **Continuous Simulation / Open World** | Operator / Explorer | Piloting, driving, walking, camera switching, live system tuning | Clean diegetic readouts + compact collapsible instrument docks; no session time cap |
| **Focused Game Loop**                  | Player              | Core verbs with clear stakes, win/fail feedback, instant restart | Crisp readable state/objective HUD; diegetic indicators wherever clarity allows     |

---

## 2. Continuous Simulation & Embodied Operator UX

For an embodied view, anchor the camera at a plausible eye position for the seat, helm
or stance. Distinguish stature from eye height. Check what the operator can actually see
of the subject and controls. An external or observational camera may serve a different
brief. The numerical examples below apply to a particular style of direct manipulation.

- **Orbit-drag vs. click disambiguation:** whenever the same canvas supports both camera look/orbit
  and clicking interactive controls (switches, doors, waypoints, diegetic panels), measure pointer
  travel and elapsed duration between `pointerdown` and `pointerup`. Treat movement `< 6–8 px` and
  `< 200 ms` as a click/act; once travel crosses the threshold, lock into camera drag and suppress
  the click on release.
- **Clean instrument docks & diegetic telemetry:** put high-frequency physical readouts (speed,
  heading, altitude, gauges, indicator LEDs) inside the 3D cockpit/console when visible, and group
  secondary flight/simulation controls into a compact, non-blocking dock or folded Studio Inspector
  so the viewport stays visually clean (especially at wide/short desktop ratios like `1440×700`).
- **View changes** — Choose a move when the route itself teaches the layout. Use a cut
  when the intervening space would distract, clip or disorient. If the camera holds a
  composition, distinguish looking around, returning to the original framing and moving
  to another position. Check what the viewer can still recognize after the change.
- **Control handoff** — Decide what direct input interrupts and what continues on release.
  Try taking control just as an automatic move is due. Check the first two frames,
  the selected view indicator and the next automatic deadline. An old timer can steal
  control back. Release captured inputs on cancellation or lost focus. Verify that using
  a panel leaves the view alone unless that control deliberately changes it.

---

## 3. Latency and Feedback Budget

Separate input acknowledgement, physical onset, propagation and device latency. A pressed
control may move immediately while a distant impact arrives later. Preserve delays the
viewer can explain. Trace an unintended delay from input sampling through the simulation
tick, render queue, display and audio clocks. Compare cold and repeated actions on the
target device, including the slow tail of the distribution.

A high-rate control can use coalesced samples for drawing or continuous collision. Queue
timestamped inputs for a deterministic simulation. Prewarm a costly effect if the first
action otherwise stalls. A timing target in frames depends on the refresh rate. For
example, two frames at 60 Hz span about 33 ms before additional device latency.

---

## 4. Feedback Layering

The same resolved event can drive several layers. Choose those the subject would reveal.
A single precise response or a meaningful absence can be sufficient.

| Layer              | Example for "tap the water"                                                |
| ------------------ | -------------------------------------------------------------------------- |
| Primary visual     | Expanding capillary-gravity ripple ring at the exact raycast hit point     |
| Secondary visual   | Caustics on the bed distort; floating debris bobs                          |
| Audio              | Filtered-noise splash + brief damped droplet cavity (`vitrine-soundscape`) |
| Camera (sparingly) | None for a light tap; bounded trauma shake only on heavy physical impacts  |
| World memory       | Ripple decays over 2–4 s; surface returns smoothly to equilibrium          |

Compare a real repetition with the first action. Variations in approach speed, load, position or
the receiving material can explain differences in sound and motion. A precision mechanism may
repeat almost exactly. A second impact on a displaced surface may have a different outcome.

---

## 5. Camera Feel and Spring Math

- **Exponential smoothing** — For a fixed target and positive rate `k` in inverse seconds,
  `x += (target - x) * (1 - Math.exp(-k * dt))` is a first-order response. A step starts
  at peak speed. Choose `k` from a measured settling time, e.g. `k = ln(2)/halfLife`.
- **Critically damped spring (`ζ = 1`)** — This exact step assumes a stationary target
  over the interval. A step from rest settles without oscillation. A large inherited velocity
  can still carry the state past the target.

  ```ts
  function stepCriticallyDamped(x: number, v: number, target: number, omega: number, dt: number) {
    // Analytical solution to x'' + 2*omega*x' + omega^2*(x - target) = 0
    const d = x - target;
    const e = Math.exp(-omega * dt);
    const nextX = target + (d + (v + omega * d) * dt) * e;
    const nextV = (v - (v + omega * d) * omega * dt) * e;
    return [nextX, nextV] as const;
  }
  ```

- **Orbit & zoom limits:** clamp polar angles and near/far distances to prevent clipping through
  geometry, floors, or backdrop seams; in open worlds, prevent camera penetration below terrain or
  inside opaque hulls.
- **Look-ahead** — For moving subjects, try aiming along the projected path. Check a
  sudden stop and reversal. Too much lead pulls the subject out of the useful frame.
- **Impact motion** — If the observer feels a jolt, test a short correlated displacement
  that decays with the support's response. Check whether the point of contact remains
  legible. A steady camera often shows the force more clearly.
- **Camera handoff.** When manual and automatic motion share a view, preserve the actual
  displayed pose and projection at handoff. A rig with a hidden pivot or spring velocity may
  jump on the next frame. Check both directions during movement, including at a travel limit.
  An intentional cut can use a different policy.

---

## 6. Hitstop, Easing, and Impact

- **Hitstop** is an option for stylized impact. For a continuous physical event, study the
  exchange of momentum, the contact duration and the motion or sound after separation. Artificial
  pauses can break the timing of a nearby observer or another simulation.
- **Overshoot** — If a second-order response fits the motion, the fractional step overshoot
  from rest for `0 < ζ < 1` is `exp(−πζ / √(1 − ζ²))`. Match the observed first return
  and decay. A damped control with friction, backlash or a hard stop can behave differently.

- **Material response** — Match deflection, rebound, fracture and resonance to load and
  construction. A thin metal panel can flex while a solid casting appears rigid.

---

## 7. Input Mapping and Hit Areas

| Input    | Mapping guidance                                                                            |
| -------- | ------------------------------------------------------------------------------------------- |
| Mouse    | Left drag orbit/look, wheel zoom/throttle, short click (`< 6–8 px`, `< 200 ms`) to act      |
| Touch    | One finger orbit/look, pinch zoom, tap (`< 8 px`, `< 200 ms`) to act                        |
| Keyboard | Standard navigation (`WASD`/arrows) for embodied/sim modes; Space/Enter mirror primary verb |
| Gamepad  | Optional analog axes for vehicles, flight, and games designed around continuous control     |

- Raycast against invisible simplified hit proxies enlarged 10–30% beyond slender meshes (ropes,
  switches, stems, knobs).
- Hit-test on `pointerdown`; commit destructive or state-changing clicks on `pointerup` only when
  drag distance stayed below threshold.
- Show hover affordance (cursor change, subtle highlight) strictly on interactive targets.

---

## 8. Simulation Loop and Determinism

Use a time integration strategy that fits the dynamics and required replay precision.
A fixed tick with interpolation is useful for contact. Choose substeps for motion and
stiffness. Decide explicitly which time advances when a tab is hidden. Reproduce stochastic
inputs, simulation events, camera state and resets when comparing runs. For Vitrine's
capture adapter, `window.__STAGE__` exposes named actions and stepped time. Other systems
can provide equivalent control through a timeline, event log or simulation snapshot.

---

## 9. Restraint and Accessibility

Preserve the feedback required to operate the work with sound disabled or reduced motion
enabled. Honor the project's playback preference and platform activation. Keep keyboard focus
visible. Give sustained or repeated actions an unambiguous stopping state.

---

## 10. Practical Feel Verification

- Compare the first cold action with later ones. Separate intended delay from missed inputs.
- Check rapid repeats, release during motion and the same action against a blocked receiver.
  A stable pose must not generate duplicate impacts on redraw.
- Check that a drag cannot also activate an unintended control on release. Verify critical
  feedback, sightlines and focus at the actual viewport sizes and in any capture mode.
- Compare state and sensory response immediately before and after a camera handoff. A jump
  in a hidden pivot, clock or listener can appear one frame after an apparently clean switch.
