---
name: vitrine-blender
description: 'Author and inspect Blender assets for real-time use. Use for sourcing PBR scans and HDRIs from libraries such as Poly Haven, metric modeling, headless Python builds, shading, baking, UVs, rigging, animation, GLB export, compression and diagnosing runtime differences.'
---

# Asset construction and export

Work back from the closest meaningful view and the physical evidence it exposes. Check the
target runtime, Blender version, exporter and decoder. The Blender 5.x examples describe one
pipeline. When a better representation is available, compare its decoded silhouette, contact,
material response and cost in the same demanding view.

## Model the assembly

- Recover scale from a measured dimension or multiple consistent relationships. Check a section
  and a reverse angle. Identify the load path, closure, pivot, clearances, cut edge and wall
  thickness where visible. A reflection can expose a missing back or an impossible joint.
- Choose geometry by what it changes. Preserve important silhouette, parallax, contact and
  negative space. A seam can cast an enlarged shadow. A small radius can carry a traveling
  highlight. Compare an actual section with a baked normal under a moving strip light.
- Use a construction method that can demonstrate the required form and motion. Precision
  surfaces, procedural operations, sculpting, scanning, simulation or a retargeted rig can
  work together. Primitive tube anatomy cannot stand in for a photoreal performance. Check
  silhouette, mass distribution, articulation and skin at a demanding pose or acquire a
  better source. Discuss a change in style when the intended result remains unsupported.
- Separate shared fabrication from individual history. Split trim where the stock changes,
  orient grain to the cut and place labels or fasteners where installation allows. Compare
  a protected region to an exposed one. Pristine objects still have joins and optical depth.
- A clean part can fail in a run of instances. Check the [assembled interfaces](references/terrain-cutaways-and-hard-surface.md#inspect-the-assembled-run)
  at a bend, end or change of support in the delivered geometry. Try passing a moving
  part or a sightline through the opening it depends on.

## Preserve the response through baking

For [scanned surfaces and HDRIs](references/scanned-materials-and-hdris.md), check delivery
rights, real-world coverage and which light paths the asset supplies. Test a small patch
under moving light before applying a finish across an assembly.

Identify the receiver, coordinate frame, units, channel meanings and decode at the point of
use. Store albedo separately from lighting for relightable parts. Decide whether a bake holds
irradiance, outgoing color, occlusion, a directional response or a material attribute. A
baked shadow under a moving part remains after the part moves. Inspect that position with
the occluder removed. Keep contact and visibility live where relative poses change.

When exporting [data tied to a particular mesh](references/pipeline-and-export.md#check-the-decoded-correspondence),
check which surface receives it after decoding. A matching count can hide a permutation.

For high-to-low transfer inspect cage hits at thin walls and concave returns. Bake normals
with a tangent basis compatible with the final triangulation, splits and mirrored islands.
When using a light atlas, ensure uniquely lit faces have disjoint charts. Dilation and padding
should survive the coarsest useful mip and its filter footprint. A margin of eight base
texels becomes one texel at mip three. Check the receiver under an oblique view and verify
the UV set survives export. A material chart shared for symmetry can duplicate unique wear.

## Find the first lossy operation

Where possible, compare the source, an uncompressed export and the delivered asset with matched lens,
pose, lighting, display transform and scale. Use whatever views reveal the construction,
including a profile or the extremes of mechanism travel. Isolate one conversion at a time.

- If the profile changes, check coordinate conversion, object versus world scale, LOD,
  transforms and position quantization. Uniform quantization over range `R` with `b` bits
  has spacing `R / (2^b − 1)`. Over 20 m at 12 bits that is about 4.9 mm. Nearby parts
  quantized separately can lose a narrow clearance. Use the actual codec's range and
  decoded positions. Tighter bounds or higher precision can be cheaper than more triangles.
- If only the highlight changes, compare split normals, tangents, transform handedness,
  roughness decoding and environment orientation with the same reflection visible.
- If detail softens or crawls, inspect chart density, mip coverage, normal filtering,
  compression and actual screen footprint. Check motion at delivery scale before spending
  bytes on a larger source texture.

## Implementation references

- [Blender 5.x and Vitrine export profile](references/blender-5-profile.md) includes command
  lines, EEVEE views, texture encodings, project budget presets and audit examples.
- [Pipeline and export](references/pipeline-and-export.md) covers headless scripting,
  axis conversion, mesh checks, AO and GLB.
- [Terrain and hard surfaces](references/terrain-cutaways-and-hard-surface.md) covers SubD,
  bevels, architecture, modular assembly, weathering and cutaways.
- [Organic forms and botanicals](references/organic-and-botanicals.md) covers branching,
  foliage, rocks and ground cover.
- [Characters, bakes and animation](references/characters-fauna-and-animation.md) covers
  rigged assets, Geometry Nodes, Cycles, LODs, lightmap UVs and NLA.

For folder size, mesh integrity or support contacts, see `scripts/check_glb_budget.py`,
`scripts/check_mesh_quality.py` or `scripts/check_grounding.py` with `--help`. Match the
limits to the delivery contract. Check warnings against the actual material and decoder.
