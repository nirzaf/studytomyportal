# LookDev Calibration & Visual Diagnostics

For a photographic target, identify the real detail the render fails to explain. Use the relevant
experiment below. The dimensions and material values are rough starting estimates. Measurements,
fabrication, optics and the actual reference take precedence.

## What can the reference establish?

A measured part or drawing can give scale. A photograph can give relative proportions, edge profiles,
the extent of a reflection and the shape of a penumbra. A short real sequence can reveal timing,
how a reflection moves or what remains when the cause stops. A concept image can establish mood
without establishing any of those physical quantities.

A single pixel rarely determines a material. A wide highlight can come from a large source, surface
curvature, roughness, defocus or clipping. A dark patch could be a stain, occlusion or reflected
dark surroundings. Look for another cue in the same image, change one condition, or hold the
uncertainty open. Save a different view or lighting state for a prediction after tuning.

**Match what the camera saw.** Compare perspective and occlusion at two depths. For a level
rectilinear camera, parallel horizontal edges receding in depth converge on the horizon. A nearby
edge can align while the distant one misses because the camera center is wrong. At a fixed center,
changing focal length crops the view. Moving the camera changes perspective. Check sensor crop,
lens shift, distortion and camera height before resizing the asset.

For a centered perspective camera, a feature of height `H` parallel to the sensor at depth `z`
projects to `h ≈ H · imageHeight / (2z · tan(vFOV/2))`. A 40 mm fitting at 2 m, 1080 px high with
40° vertical FOV, is about 30 px tall. A 0.5 mm seam beside it is under 0.4 px. Its shadow or
specular response can still read. Use the actual render buffer for shading resolution and the
delivered image for what a viewer can see. Check the closest reachable view, including through
glass, openings and mirrors.

**Build a useful reference render when uncertainty remains.** A small high-sample crop can answer
a specific question more cheaply than rebuilding the scene. Match units, lens, source extent,
radiance, geometry, material conventions, filtering and color transform where possible. Check
whether doubling the samples changes the feature. If the offline and live render agree but both
miss the photograph, look for a shared assumption such as the lighting environment or surface
finish. Document the uncertainty if the reference is uncalibrated.

## 1. Metric Scale (`1 unit = 1 m`) & Grounding

Use measured dimensions where available. For an embodied view, distinguish stature, eye height and camera mount.

| Category              | Reference dimensions (meters)                                                                                                                                                                                                                                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Architecture**      | Stair riser `0.15–0.18`, tread `0.28–0.30` (`2R + T ≈ 0.63`); handrail `0.86–1.0`; door `0.85 × 2.05` (trim `0.06–0.09`); ceiling `2.4–3.0` res / `3.5–6` hall; sill `0.8–1.1`; counter `0.9`, table `0.74`, seat `0.45`; curb `0.10–0.18`; lane `3.0–3.7`; street lamp `4–6` res / `8–12` arterial; brick `0.215 × 0.102 × 0.065`; plank `0.1–0.2 × 0.02` |
| **Figures & objects** | Adult `1.6–1.85` (eye `1.55–1.70`, default `1.65`); hand `~0.2`; mug `0.10 × 0.08`; bicycle `1.7` (wheel `0.7`); car `4.2–4.9 × 1.8 × 1.45`; skiff `3–6 × 1.2–1.8`                                                                                                                                                                                         |
| **Nature**            | Conifer `15–40` (trunk `0.3–1.0`); grass `0.05–0.6`; pebbles `4–64 mm`, cobbles `64–256 mm`, boulders `> 256 mm`; rain `0.5–4 mm` (`~9 m/s`); snow `2–5 mm` (`0.5–1.5 m/s`); repose `30°–35°`                                                                                                                                                              |

Check seating and clearances in silhouette or at grazing incidence. Keep a moving part at both
travel limits in mind. An occlusion map cannot close a physical gap. Contact can affect wear,
deformation, deposits and movement. Use [deformed contact queries](deformation-and-contact.md) when
the displayed surface moves relative to the sampling coordinates.

## 2. Light paths and receiver response

Check a visible source against what receives, blocks and reflects its light. Include an indirect
receiver and something outside the expected influence. Fix exposure and white balance while
isolating a contribution. For static and moving receivers, see [hybrid transport](hybrid-light-transport.md).
Restore the intended adaptation for a final check in motion.

- **Direction and extent.** Follow cast shadows back toward the source. Look at penumbra growth
  as blocker and receiver separate. Compare the same source in a glossy witness and a rougher
  neighbor. If both reflections and the shadow are too sharp, try the source's apparent size.
  If only one material is wrong, look at its normal distribution, finish and filtering. Blurring
  the entire picture would also blur the edges of the occluder.
- **Indirect transport.** Suppress the suspected bounce. Does the shaded face lose the expected
  color while the sun patch holds? Are corners near a bright floor receiving too little light?
  If indirect light leaks, check the actual thickness and visibility on the secondary path. A
  lightmap, local probe, screen-space estimate and live tracing have different blind spots.
- **Units.** With meters, a point source illuminates a small diffuse card roughly as
  `E = I · max(0, n·l) / r²` before visibility and range cutoffs. Double distance at fixed angle
  to test the falloff in a direct-only linear pass. An isotropic 800 lm lamp is about 64 cd.
  Three.js point and spot intensity is in candela. The spot `.power` convention uses π times
  intensity, independent of cone angle. For a real beam use its directional data if available.
- **Range and color.** A neutral patch shared by several views helps expose automatic exposure,
  clipping or local grading. Compare `log2(Ylit/Yshade)` in stops for positive, scene-linear
  luminance of the same diffuse material at matched orientation. A processed JPEG, local
  adaptation or clipped channel can defeat this estimate. Read it as appearance in that case.

## 3. Material response on both sides of a highlight

For a metallic-roughness workflow, decode color textures appropriately (often `SRGBColorSpace` for
base color and emissive). Preserve data maps such as normal, AO, roughness and metalness as linear
data (`NoColorSpace`). Interpret HDR environments according to their encoding. Check the live loaded
asset. A browser decode, compressed mip or missing tangent can change a good source.

| Question                       | Useful model or starting estimate                                                                                                          | What to inspect                                                                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| How reflective is the body?    | Approximate linear diffuse reflectance of charcoal 0.02–0.04, concrete 0.20–0.45, white paint 0.70–0.85                                    | Separate illumination from reflectance. Look at the same surface in sun and shade. Check for baked light in albedo                                    |
| What happens at the interface? | At normal incidence from air a smooth dielectric has `F0 = ((n−1)/(n+1))²`. About 0.02 for water, 0.04 for common glass                    | Compare normal and grazing views. A grazing reflection needs a plausible environment, including things outside the shot                               |
| Is the metal bare?             | Pure metal and dielectric regions use 1 and 0 respectively. Mixed coverage can yield intermediate samples. Paint and oxide can cover metal | Trace exposed edges, deposits and the reflected surroundings. A black patch may have nothing bright to reflect                                        |
| What spreads the lobe?         | In many Three.js materials perceptual roughness around 0.1–0.3 can describe polished finishes and 0.6–0.9 matte ones                       | Sweep a broad light, then a narrow one. A directional finish may require a tangent frame. Compare highlight width, peak and tail at several distances |
| Is there more than one layer?  | A clear film, a scattering substrate and a worn opening can have distinct responses                                                        | Look for a sharp lobe over a broad one. A darkened porous surface can persist after mirror-like reflections disappear                                 |
| Can light travel inside?       | Refraction, absorption, scattering and internal reflection depend on the path and interfaces                                               | Compare thin and thick regions against a changing background. Check entry and exit normals, edge tint and highlights before adding blur               |

Use the process that made the surface. Manufacturing direction, polishing and handling can explain
small variations on pristine material. Localize wear from reachable trajectories or deposition.
Vary only the channels affected. A clean finish may have coherent reflections over a large area.

## 4. Separate rendering defects from photographic appearance

Look at the feature before and after each suspected operation, with a consistent display transform.
When the problem first appears in a later pass, preserve the earlier signal and investigate that pass.

- **Flat or muddy.** Check texture decoding, receiver albedo in a bake, duplicate occlusion and
  light coverage before increasing contrast. Linear HDR contributions usually combine before one
  output transform. For a custom chain containing `renderOutput()`, avoid a second automatic
  transform. Check the selected tone curve with a gray ramp and a bright colored patch.
- **Soft.** Compare the drawing buffer and any intermediate targets with the final pixel grid.
  Disable depth of field, temporal blending and sharpening in isolation. Look for a missing mip,
  an oblique footprint or excessive denoising. Compare the final image at normal viewing scale.
- **Shimmer or salt-and-pepper glints.** Compare to a denser reference. Check silhouette coverage,
  subpixel slopes, temporal reprojection and clipping separately. One estimate of resolved normal
  variation is `0.25 · (|dFdx(N)|² + |dFdy(N)|²)` for a normalized shading normal. It misses
  already-filtered variation. Use the [slope moment model](tsl-surface-and-bump.md#specular-filtering-across-scales) when
  changing the lobe. Clamping the peak alone can lose the sparkle the reference shows.
- **Dark banding.** Compare the high precision image, display output and compressed delivery.
  If final 8-bit quantization causes it, try triangular noise from the difference of two independent
  uniform samples divided by 255 after encoding. Check gradients and motion after compression.
- **Ghosts or lighting jumps.** Repeat a camera move across the transition in both directions.
  Keep a control region in view. Check exposure, culling, view histories, asynchronous reads and
  stale shadow or reflection data. Distinguish a retained surface change from screen-space memory.

## Source notes

_Physically Based Rendering_, fourth edition, covers projective cameras, area lights and
microfacet theory. The camera and light conventions here refer to Three.js r187
`PerspectiveCamera`, `PointLight` and `SpotLight`.
