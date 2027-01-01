# NPR & Stylized Rendering in TSL

Crisp cel-shaded, ink/graphic monochrome, and painterly stylized scenes in Three.js r187
(`three/webgpu`, `three/tsl`, `three/addons/...`). The examples use ascending edges for
[shader portability](three-r187.md#high-impact-pitfalls) and a shared clock for replay.

## 1. Quantized Toon Ramps (`MeshToonNodeMaterial`)

Set `NearestFilter` and `generateMipmaps = false` on the 1D `RedFormat` `DataTexture` `gradientMap`
(e.g. `new Uint8Array([72, 168, 255])`) so stepped bands never blur into gray mush. Works out of the
box with Three.js lights, shadow maps, and `toonOutlinePass`.

## 2. Hue-Shifted Cel Shading, Stepped Rim & Shadow Reception

For chromatic separation in a warm-key palette, try a cooler shadow band
(`#263859`, `#352f5b`) under warm light (or warm umber under cool overcast) using `fwidth`
anti-aliased transitions.

### A. Shadow-receiving `THREE.LightingModel` subclass

In Three.js r187, `LightingModel.direct()` receives view-space `lightDirection` (dot with
`normalView`), and `lightColor` **already carries shadow-map attenuation**. This example tints
one key shadow and scales by key intensity. A saturated light can also have low luminance.
Test the unoccluded color before treating the threshold as visibility.

```ts
class HueShiftedCelLightingModel extends THREE.LightingModel {
  constructor(
    private shadowTint = color('#263859'),
    private rimTint = color('#fff3c4'),
    private keyLight?: THREE.Light,
    readonly uKeyIntensity = uniform(keyLight ? keyLight.intensity : 1.0),
  ) {
    super();
  }

  override direct({ lightDirection, lightColor, lightNode, reflectedLight }: any) {
    const n = normalize(normalView),
      ndl = dot(n, lightDirection);
    const fw = max(fwidth(ndl).mul(0.85), float(0.002));
    const termBand = smoothstep(float(-0.08).sub(fw), float(-0.08).add(fw), ndl);
    const isKey = this.keyLight
      ? lightNode?.light === this.keyLight
      : Boolean(lightNode?.light?.isDirectionalLight);
    if (isKey) {
      const shadowVis = smoothstep(
        float(0.05),
        float(0.45),
        luminance(lightColor).div(max(this.uKeyIntensity, float(1e-4))),
      );
      const lit = termBand.mul(shadowVis);
      const shaded = mix(
        diffuseColor.rgb.mul(this.shadowTint),
        diffuseColor.rgb.mul(lightColor),
        lit,
      );
      const ndv = max(dot(n, normalize(positionViewDirection)), float(0));
      const rimRaw = pow(float(1).sub(ndv), float(3.2)).mul(lit);
      const rimFw = max(fwidth(rimRaw), float(0.01));
      const rim = smoothstep(float(0.45).sub(rimFw), float(0.45).add(rimFw), rimRaw);
      reflectedLight.directDiffuse.addAssign(shaded.add(this.rimTint.mul(rim.mul(0.35))));
    } else {
      reflectedLight.directDiffuse.addAssign(diffuseColor.rgb.mul(lightColor).mul(termBand));
    }
  }
  override indirect({ context }: any) {
    context.reflectedLight.indirectDiffuse.addAssign(
      diffuseColor.rgb.mul(context.irradiance).mul(0.18).mul(context.ambientOcclusion),
    );
  }
}
// Subclass MeshToonNodeMaterial and return this model from override setupLightingModel().
```

### B. Unlit 3-band stylized (`MeshBasicNodeMaterial` — fast, zero cast shadows)

For explicit 3-color palette control (`litHex / midHex / shadowHex`) without shadow maps (graphic
sketches, clouds, self-lit props), evaluate `ndl = dot(normalize(normalWorld), normalize(uSunDir))`
with two `fwidth`-smoothed `smoothstep` bands (`-0.08` and `0.42`) plus view-space Fresnel rim on
`MeshBasicNodeMaterial.colorNode`. Never feed an unlit cel shader into `MeshStandardNodeMaterial.colorNode`
(causes double lighting).

## 3. Outlines: Three Production Approaches

| Method                            | Best for                                               | Trade-off                                                   |
| --------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------- |
| `toonOutlinePass(scene, camera)`  | Fast built-in outlines on `MeshToonNodeMaterial`       | Applies only to `MeshToonMaterial` / `MeshToonNodeMaterial` |
| Inverted-hull (`THREE.BackSide`)  | Hero characters, chunky props, stylized floating isles | Hard-edged low-poly needs baked `_SMOOTHNORMAL` attribute   |
| Screen-space normal + depth edges | Architectural lines, interior creases, mixed scenes    | Full-screen pass; linearize depth using the **scene** cam   |

- **A. Built-in `toonOutlinePass` (`three@0.187.0`):**
  `renderPipeline.outputNode = toonOutlinePass(scene, camera, new THREE.Color('#1a1d2e'), 0.0035, 1);`
- **B. Distance-stabilized inverted hull with `_smoothnormal`:** flat-shaded creases split vertices
  and tear if extruded along `normalLocal`. For a static mesh, bake a shared direction
  across split vertices in the decoded mesh's **local** frame. `GLTFLoader` lowercases
  `_SMOOTHNORMAL`. Compare a rotated instance with the original. The node rotation
  should affect both surface and hull once. Check thickness separately under nonuniform
  scaling and move the direction with any skinning or deformation.

```ts
const distScale = clamp(
  length(cameraPosition.sub(positionWorld)).mul(0.08),
  float(0.4),
  float(2.5),
);
const extrudeDir = hasSmoothAttr ? normalize(attribute('_smoothnormal', 'vec3')) : normalLocal;
const hullMat = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
hullMat.positionNode = positionLocal.add(extrudeDir.mul(uThickness.mul(distScale)));
hullMat.colorNode = color('#191d2b');
```

- **C. Screen-space normal + linearized-depth edge pass (`RenderPipeline`):**
  **Critical pitfall:** `RenderPipeline`'s full-screen `QuadMesh` builds against an **orthographic**
  quad camera, so `linearDepth(depthSample)` returns raw non-linear NDC depth untouched! Linearize
  explicitly with the **scene camera's** `uNear`/`uFar` (`perspectiveDepthToViewZ` handles
  `reversedDepthBuffer === true` automatically in r187):

```ts
const scenePass = pass(scene, camera, { samples: 0 });
scenePass.setMRT(mrt({ output, normal: normalView }));
const depthTex = scenePass.getTextureNode('depth'),
  normalTex = scenePass.getTextureNode('normal');
const linDepth = (uvN: THREE.Node<'vec2'>) =>
  viewZToOrthographicDepth(
    perspectiveDepthToViewZ(depthTex.sample(uvN).r, uNear, uFar),
    uNear,
    uFar,
  );
const texel = vec2(1).div(viewportSize),
  uvR = screenUV.add(vec2(texel.x, 0)),
  uvU = screenUV.add(vec2(0, texel.y));
const dC = linDepth(screenUV),
  depthDiff = max(abs(linDepth(uvR).sub(dC)), abs(linDepth(uvU).sub(dC)));
const nC = normalTex.sample(screenUV).xyz,
  normalDiff = max(
    length(normalTex.sample(uvR).xyz.sub(nC)),
    length(normalTex.sample(uvU).xyz.sub(nC)),
  );
const distFade = smoothstep(float(0.65), float(0.95), dC).oneMinus();
const edgeMask = clamp(
  max(
    smoothstep(float(0.002), float(0.012), depthDiff),
    smoothstep(float(0.28), float(0.55), normalDiff),
  ).mul(distFade),
  float(0),
  float(1),
);
const inked = vec4(
  mix(scenePass.getTextureNode('output').rgb, color('#161925'), edgeMask.mul(0.85)),
  float(1),
);
renderPipeline.outputColorTransform = false;
renderPipeline.outputNode = renderOutput(inked);
```

Quick post-output luminance edges: `import { sobel } from 'three/addons/tsl/display/SobelOperatorNode.js'`
on `renderOutput(...)`.

## 4. Posterization, Paper Grain & Cross-Hatching

Apply in display space **after** `renderOutput()` (`renderPipeline.outputColorTransform = false`):

- **Soft posterize + paper grain:** `banded = mix(display.rgb, posterize(display.rgb, float(6)), 0.65)`;
  `paper = mx_noise_float(screenCoordinate.xy.mul(0.35)).mul(2).sub(1)`; add `paper * 0.035` clamped `[0, 1]`.
- **Screen-space diagonal cross-hatching (`45°` / `-45°`):**
  `d1 = abs(fract((p.x + p.y) * 0.14) - 0.5)`, `d2 = abs(fract((p.x - p.y) * 0.14) - 0.5)`,
  `line1/2 = smoothstep(0.06, 0.16, d1/2)`; engage hatch 1 below `lum 0.56` (`smoothstep(0.38, 0.56, lum)`)
  and hatch 2 below `lum 0.30` (`smoothstep(0.16, 0.30, lum)`), multiplying `rgb * h1 * h2`.

## 5. Mass, grounding and motion

Inspect the value grouping at thumbnail size. A graphic composition can separate a subject
through silhouette, contact, color or deliberate flatness. Choose neutral, chromatic or absent
shadows from the intended palette. For unstable outlines, inspect coverage during motion.
Fade or aggregate lines that disappear below the target footprint, or preserve them as a
deliberate screen-space stroke. Check the result against the intended style.
