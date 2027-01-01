# Hard-Surface Detailing & Opt-In Terrain Cutaways

Catmull-Clark SubD hard-surface modeling, architectural/mechanical detailing, crisp hero
normals/liveries, causal weathering, settled rubble, smooth NPR outline normals, and—when a boxed
diorama is requested—opt-in metric section cutaways in headless Blender 5.x.

## 1. Opt-In Cutaways: Natural vs. Engineered Sections

> **Opt-in diorama technique:** §1–§4 apply **only** when the concept calls for a boxed cutaway or
> diorama plinth. For full-bleed worlds, interiors, or vehicles, extend terrain/architecture to the
> horizon or room boundary instead.

Read the excavated section for evidence of what was removed, brought in or compacted.
The examples below contrast two common patterns.

| Aspect      | Natural strata                            | Engineered section                                   |
| ----------- | ----------------------------------------- | ---------------------------------------------------- |
| Boundaries  | wavy, gradational (2–10 cm transitions)   | ruler-flat, sharp, parallel to finished surface      |
| Thickness   | varies laterally ±30–50 %                 | constant ±5 mm (wearing course) to ±20 mm (base)     |
| Inclusions  | roots, burrows, clasts growing with depth | graded aggregate, pipes, rebar, warning tape         |
| Edge of cut | crumbly, overhanging roots, talus at foot | saw-cut or formwork-straight (2–5 mm concrete arris) |

An engineered subgrade can include compacted native soil, treated soil or imported fill.
Use the construction history to choose the transition to undisturbed ground.

## 2. Natural Ground: Horizons, Micro-Density & Strata Texture

| Horizon               | Typical thickness                | Material & structure cues                                         |
| --------------------- | -------------------------------- | ----------------------------------------------------------------- |
| O: litter/humus       | 2–10 cm (forest), ~0 (grassland) | near-black brown, fibrous, roughness `0.9–1.0`                    |
| A: topsoil            | 10–30 cm                         | dark brown, crumb structure, dense fine roots, albedo `0.05–0.12` |
| B: subsoil            | 30–100 cm                        | ochre/red/grey clay, blocky peds, fewer thick roots               |
| C: weathered regolith | 0.5–5 m                          | fractured parent rock, angular clasts growing with depth          |
| R: bedrock            | below                            | jointed bedding planes (`0.3–2 m` spacing), consistent dip        |

- **Roots & repose:** 80–90% root mass in top `0.3–0.6 m`, lateral spread `2–3×` crown radius. Dry
  sand repose `30–34°`, gravel/talus `33–37°`, angular scree `<= 40°` (steeper requires bedrock,
  roots, retaining wall, or wet cohesion). Riverbanks: steep outer cut bank, gentle inner point bar,
  `5–20 cm` waterline stain.
- **3-scale micro-density on exposed banks/riverbeds:** (1) macro fractured strata ledges (never
  smooth sine hills), (2) meso GPU-instanced `3–15 cm` cobbles embedded `20–40%` in gullies/skirts,
  (3) micro normal detail (`>= 256 px/m` or triplanar) + `float_color` crevice AO (`0.30–0.45`).
- **Strata texture (`V = 1` at surface):** warp `v` with periodic 3-octave value fBm (`warp_amp = 0.04`),
  blend ordered `[(top_v, rgb), ...]` bands over `~1.5%` ramps so layers never cross, then modulate by
  high-freq grit `(0.85 + 0.3 * tile_noise_2d(u, v, 96, 96))`.

## 3. Engineered Ground: Pavements, Slabs & Utility Trenches

| Element / Layer                   | Metric dimensions & cues                                                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Asphalt wearing / binder course   | `30–50 mm` fine (`r 0.75–0.9`) / `50–100 mm` visible aggregate                                                                                                                              |
| Base / sub-base / subgrade        | `150–300 mm` `20–40 mm` stone / `150–300 mm` granular / native B/C                                                                                                                          |
| Road slab / blinding / floor slab | `150–300 mm` on `100–200 mm` base / `50–100 mm` / `100–150 mm` slab                                                                                                                         |
| Strip footing & rebar             | `0.6–1.0 m × 0.2–0.4 m` below frost (`0.5–1.5 m`); Ø`10–16 mm` @ `150–300 mm`, `40–75 mm` cover                                                                                             |
| Sidewalk / curb                   | `100 mm` slab (joints `1.5–2 m`) / `100–150 mm` reveal (`300–450 mm` total)                                                                                                                 |
| Utility cover (to pipe top)       | Telecom `0.45–0.6 m` (Ø`50–110`), LV elec `0.6–0.9 m` (tape `0.3 m` above), Gas `0.6–0.9 m` yellow PE, Water `0.9–1.5 m` blue PE/iron, Storm/sewer `1.0–3.0 m` (`0.5–2%` slope, Ø`300–600`) |

Trench pipes sit on `100–150 mm` sand bedding with distinct selected backfill.

## 4. Cutaway Section Faces (Opt-In Diorama)

Build each layer as a closed solid derived from the shared boundary of the layer above (never two
independent noise heights), bisect with the same plane, fill & triangulate caps (n-gons fail on
concave outlines), subdivide caps (`>= 1` vert per `5 cm` for wavy natural cuts), and planar-UV caps
with `V = depth_m * repeats`:

```python
def section_cut(bm, plane_co, plane_no):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=plane_co, plane_no=plane_no, clear_outer=True, dist=1e-6)
    edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    caps = bmesh.ops.holes_fill(bm, edges=edges)['faces']
    return bmesh.ops.triangulate(bm, faces=caps)['faces']
```

## 5. Architectural Proportions & Edge Bevels

The dimensions below are modeling examples. Use measurements and construction references
for the place, era and purpose of the subject.

| Element                | Metric value                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Stair riser / tread    | `15–18 cm` / `28–30 cm` (`2R + T = 60–65 cm`); nosing `20–30 mm`                                                                      |
| Door / ceiling / sill  | `2.0–2.1 × 0.8–0.9 m` (frame `40–60 mm`) / `2.4–3.0 m` res (`3.0–4.5 m` comm) / sill `0.8–1.0 m` (`5–10°` slope, `30–50 mm` overhang) |
| Handrail / guardrail   | `0.9–1.0 m` (Ø`35–45 mm`, `40–60 mm` clearance) / `1.0–1.1 m` (balusters `<= 100–110 mm` gap)                                         |
| Table / counter / seat | `0.72–0.76 m` / `0.90–0.92 m` / `0.43–0.46 m`                                                                                         |
| Walls / slab / brick   | int `0.10–0.15 m`, ext `0.25–0.45 m` / slab `0.20–0.30 m` / `215 × 102.5 × 65 mm` (`10 mm` joint)                                     |

Use the real section at a boundary. A machined chamfer, molded fillet, chipped casting and
folded hem produce different highlight paths. For a rounded edge, choose tessellation using
the curvature and projected error along its largest view. For a circular arc of radius `R`
and angular step `Δθ` the maximum chord deviation is `R(1 − cos(Δθ/2))`. Project that
error to the display, then inspect the reflected line. A faceted highlight may be visible
before the silhouette fails. Check for collapsed bevels around short edges and fasteners.

### Inspect the assembled run

Choose where the repetition starts and how it ends. If a run of length `L` takes `n` full
pitches of length `p`, the remaining `L − n p` needs a physical explanation. Compare a cut
piece, a change in spacing or a purpose-built return with the construction reference. A
continuous trim and a series of fixed-width panels can solve the same corner differently.
On a bend, inside and outside runs have different lengths. Check the mating edges as well
as the centers. Follow a grazing highlight through the join.

Check the actual assembly after placement and export. Transform corresponding points on
both parts into the same frame. Project their difference onto the joint normal to measure
the intended gap, and onto the tangent plane to reveal sideways slip. Check several points
across a wide joint to catch rotation. Follow the last join of a loop and any mirrored
copies. Two identical modules can face opposite ways and expose an unfinished back.

Use an independent observation for the feature at risk. A path sampled from the same curve
as the builder can agree with itself while a projecting bracket blocks the opening. Sweep
the moving part's envelope against the decoded surfaces or inspect a section at the tight
spot. Check what should stay empty as carefully as what should support a load. A ray can
establish line of sight. Clearance needs the width and height of what passes through.

## 6. Catmull-Clark SubD & Mechanical Fasteners

For compound hard-surface curves (fuselages, cowlings, fairings), build a quad control cage with
support loops or edge creases (`0.6–0.9`), keep quad flow along seams/cutouts, and apply `SUBSURF`
(`subdivision_type='CATMULL_CLARK'`, `levels=2`, `uv_smooth='PRESERVE_CORNERS'`) before UVs/AO.

| Detail (`d` = bolt Ø) | Proportion                                                                     |
| --------------------- | ------------------------------------------------------------------------------ |
| Hex head / washer     | flats `1.5–1.6 d`, h `0.65 d`, `0.5 mm` chamfer / Ø`2–2.2 d`, t `0.15–0.2 d`   |
| Bolt pitch / thread   | `>= 3 d` pitch, `>= 1.5 d` edge distance; `2–3` pitches past nut               |
| Panel gap / sheet     | `2–5 mm` (vehicles `3–5`, appliances `1–2`) / `0.8–3 mm` thick (hemmed/rolled) |
| Weld bead / rivet     | `6–10 mm` wide, `1–3 mm` proud, `10–30 mm` heat tint / dome Ø`1.6–1.8 d`       |

Model primary gaps as real inset geometry; pair with crisp high-res normal detail for fine rivets.

## 7. Hero Normals, Livery & Causal Weathering

- **Surface orientation** — Follow the fabrication axis, grain and panel breaks. Map artwork
  so it registers at seams in the assembled pose. Verify tangent orientation after mirroring.
- **Wear** — Curvature locates possible contact. Test reach, grip paths, loading, maintenance
  and protection before polishing or exposing a substrate. The same edge can be pristine
  on the protected side of a stop. Compare frequently handled and sheltered samples.
- **Runoff** — Locate a real source and route water downhill until a groove, lip or drain
  changes the path. Rust needs a compatible material, and staining can travel beyond it.
  For a gravity vector `g` and unit surface normal `n`, the initial downhill direction is
  `g − n dot(n,g)`. On flat or inverted surfaces consider pooling, adhesion and detachment.
- **Exposure** — Accumulated light and moisture can be occluded. Inspect a repair seam,
  a moved fitting or an overhang before using uniform fading. Keep authentic pristine
  finishes where the physical evidence supports them.

## 8. Rubble Piles & Settled Contact

Power-law size distribution (`N ∝ size^-2..-3`), angular fracture faces, big blocks at periphery and
fines in core (`33–40°` flank angle). Settle largest-first by rotating randomly, raycasting every
vertex downward against `support_bvh` to find the tightest contact `min(v.co.z - hit.z)`, embedding
only where the support can yield, and appending placed geometry to `support_bvh`. For physical stacks, step
headless `scene.rigidbody_world` (`~120` fixed substeps, convex hulls) then `visual_transform_apply()`.

## 9. Smooth Outline Normals (`_SMOOTHNORMAL`) for NPR Hulls

Hard-edged meshes split vertices on export, tearing inverted-hull outlines at corners. Bake
area-weighted directions in the **decoded mesh local space** for a local-space hull.
This example assumes a static mesh with matching BMesh indices, a retained node transform,
`export_yup=True` and an exporter that passes custom vector components through unchanged.

```python
def bake_smooth_outline_normals(bm, mesh):
    bm.normal_update()
    bm.verts.index_update()
    smooth = {}
    for v in bm.verts:
        acc = sum((f.normal * f.calc_area() for f in v.link_faces), Vector())
        n = acc.normalized() if acc.length > 1e-8 else v.normal.normalized()
        smooth[v.index] = n
    attr = mesh.attributes.new(name='_SMOOTHNORMAL', type='FLOAT_VECTOR', domain='POINT')
    for i in range(len(mesh.vertices)):
        n = smooth[i]
        attr.data[i].vector = (n.x, n.z, -n.y)  # Blender Z-up -> glTF Y-up
```

Export with `export_attributes=True` and read `attribute('_smoothnormal', 'vec3')` in
Three.js TSL. If transforms are baked into geometry, compute on that final mesh. Compare
a single face's custom vector with its decoded normal. With a retained 90° rotation about
Blender Z, local +X should still be local +X and should point along world −Z after
the glTF node transform. Also check an oblique edge under nonuniform scale. A constant
local offset can change apparent thickness as an instance stretches.
