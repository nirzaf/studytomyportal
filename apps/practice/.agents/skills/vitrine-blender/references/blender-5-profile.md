# Blender 5.x and Vitrine export profile

The following examples target the indicated toolchain. Check active operators, codec support,
paths and project budgets before reusing them. The flags after `--` belong to the example
build script. Substitute the actual controls in a different pipeline.

## 1. Invocation, Units & Axis Conjugation

```bash
blender --background --factory-startup --python-exit-code 1 \
  --python studio/<scene>/build.py -- --out public/assets/<scene> --seed 7 --codec draco \
  --renders /tmp/<scene>-preflight
```

- **Reproducibility** — The command requests factory startup and a failure status on
  uncaught script errors. A seeded stream repeats for a fixed draw order. Key independent
  variation to stable parts when inserting one object should leave its neighbors unchanged.
- **Metric scale:** `1 Blender unit = 1 m` (`scene.unit_settings.scale_length = 1.0`). Author true
  dimensions from the start. If scale changes, recheck physical inputs and animation.
- **Axis conjugation:** Blender is Z-up; glTF (`export_yup=True`) is Y-up: Blender `(x, y, z)` →
  glTF `(x, z, -y)` (**−Y faces glTF +Z**). Convert full 4×4 matrices by conjugation
  `C @ M @ C.inverted()`. See the axis example in [pipeline and export](pipeline-and-export.md).

## 2. 4-View Headless EEVEE Pre-Flight (`--renders`)

Anchor dimensions to measured details or schematics. Use reference photos for how parts meet,
how light catches an edge and what is visible through a gap. A neutral **4-view EEVEE pre-flight**
(`3/4 hero`, `profile`, `plan`, `macro`) via `--renders <dir>` is one starting point. Pick the
angles that expose the construction. Compare the result beside your references. Keep
diagnostic cameras, lights and worlds out of the delivered model. Check the available
engine names before using the [preflight example](pipeline-and-export.md).

Check what survives export. With the camera matched, compare the live asset to a source render.
A lost silhouette suggests geometry, units, LOD or projection. A changed highlight can expose a
split normal, tangent seam, missing bevel or mismatched environment. For a moving assembly, check
a travel limit. Preserve the pivots, clearances and contact regions the movement exposes. A baked
contact shadow may become a dark imprint when the object moves.

## 3. Mesh Integrity, UVs, Vertex AO & Texture Encoding

- **Topology** — Resolve duplicate faces, degenerate edges, unintended holes, flipped normals
  and invalid volume in solid parts. Choose weld tolerances below the smallest intentional
  separation. Preserve intentional openings, hard edges and chart boundaries. Check before
  and after cleanup. A scene-scale weld can join a moving part to its support.
- **Shading** — Parallel-transport frames work for bent sweeps. Support loops, bevels or
  surface patches suit compound profiles. Inspect the reflected line through each transition.
- **UVs** — A repeating projection can suit continuous stock. Choose oriented, seam-aware
  charts for artwork and directional finishes. Inspect measured feature width across islands.
- **Vertex AO** — If using a world-space BVH bake, choose a linear attribute and verify
  decoded values. A glTF `COLOR_0` usually modulates base color in a standard material.
  A separate attribute or material hook can isolate indirect occlusion. Exclude temporary
  occluders. A combined static BVH helps only where relative transforms stay fixed.
- **Textures** — Confirm image row order independently from tangent-space normal handedness.
  Dilate RGB into transparent pixels for coverage masks. Check the decoded mip chain against
  both dark and bright surroundings.

Example encodings for matching decoders and loaders follow. Evaluate compression on a moving
highlight as well as the source image.

| Map           | Content                        | Color space | WebP (`cwebp`)              | KTX2 (`toktx --t2 --genmipmap`)                                   |
| ------------- | ------------------------------ | ----------- | --------------------------- | ----------------------------------------------------------------- |
| `color.webp`  | albedo, no baked light         | sRGB        | `-q 84`                     | `--encode etc1s --clevel 4 --qlevel 192 --assign_oetf srgb`       |
| `normal.webp` | tangent normal, OpenGL `+Y`    | linear      | `-q 86 -sharp_yuv`          | `--encode uastc --uastc_quality 2 --zcmp 18 --assign_oetf linear` |
| `arm.webp`    | R AO, G roughness, B metalness | linear      | `-q 82`                     | `--encode uastc --zcmp 18 --assign_oetf linear`                   |
| RGBA atlas    | cutout foliage / decals        | sRGB        | `-q 88 -alpha_q 100 -exact` | `--encode uastc --assign_oetf srgb`                               |

## 4. Export Invariants, Budgets & Verification

- Keep editable sources outside the shipping directory. Compare a raw export with supported
  codecs such as Draco or Meshopt. A small mesh can cost less than loading its decoder. Probe `bpy.ops.export_scene.gltf.get_rna_type().properties`
  before passing version-specific flags. See [pipeline and export](pipeline-and-export.md).
- **Skinned rigs & shape keys:** `export_apply=False` (apply static modifiers before armature
  parenting) and measure the decoded pose at the extremes of motion.
- **Instancing & tight bounds:** link shared meshes (`obj.data = shared_mesh`) under an Empty for
  `EXT_mesh_gpu_instancing` (`export_gpu_instances=True`), and keep per-object transforms separate
  to reduce the quantized extent. Check decoded error against the actual tolerances.

Use a staged delivery folder. The audit counts **every file** under the root, including
HDRIs, audio, metadata and custom formats. Add any dependencies shipped outside it to
your accounting. The total limit is enforced. Use `--limit-mb 3` for an exact 3 MiB cap.
The preset PNG/JPEG thresholds are warnings. An explicit `--max-texture-kb` sets a hard
per-file PNG/JPEG cap. Map dimensions are examples.

| Preset (`--preset`) | Scope                                      | Total Budget  | Hero Maps      | Secondary Maps | PNG/JPEG warning |
| ------------------- | ------------------------------------------ | ------------- | -------------- | -------------- | ---------------- |
| `diorama`           | Compact diorama or standalone prop         | `<= 3.5 MiB`  | `1024 px`      | `512–1024 px`  | `256 KiB`        |
| `hero` _(default)_  | Close-up hero vehicle, cockpit, or product | `<= 10.0 MiB` | `2048–4096 px` | `1024 px`      | `1024 KiB`       |
| `world`             | Walkable multi-room interior or large set  | `<= 15.0 MiB` | `2048 px`      | `1024–2048 px` | `1024 KiB`       |

Treat codec declarations as hints. Inspect the decoded primitives, precision and startup
cost before choosing a codec. The budget tool checks the container and basic manifest
structure. Use a glTF validator for conformance. Measure streamed data separately.

The mesh checker reports triangle counts and warns about missing UVs, mirrored or
nonuniform transforms. Select meshes whose material actually reads the active UV set
with `--collection` and use `--require-uv` for that contract. Use `--max-tris` to enforce
an explicit cap. Both tools support `--strict` to promote all warnings.

These examples use Vitrine paths. For a standalone installation resolve the commands
against the skill directory.

```bash
python3 skills/vitrine-blender/scripts/check_glb_budget.py public/assets/<scene> --preset hero
blender -b --factory-startup --python-exit-code 1 studio/<scene>/scene.blend \
  --python skills/vitrine-blender/scripts/check_mesh_quality.py -- \
  --allow-open "*leaf*,*terrain*,*water*" --tex-size 1024 --max-tris 1500000
blender -b --factory-startup --python-exit-code 1 studio/<scene>/scene.blend \
  --python skills/vitrine-blender/scripts/check_grounding.py -- \
  --support Ground,Terrain --tolerance 0.005 --max-penetration 0.05 --allow-embed "*rock*"
```
