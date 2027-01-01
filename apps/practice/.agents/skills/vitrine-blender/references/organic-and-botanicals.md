# Organic Assets and Botanicals

These Blender `bmesh` and NumPy examples target real-time plants and rocks. Fit the
branching, scale and placement to the species and site. Choose geometry, cards or
another representation by silhouette, shadow, motion and cost at the actual screen size.

## Contents

1. Trees: trunks, branch hierarchy, bark
2. Foliage: cards vs sculpted geometry
3. Alpha-cutout atlases (authoring, dilation, mips, alpha test)
4. Card normals, double-sided lighting and shadows
5. Grasses and ground cover
6. Aquatic ribbons
7. Rocks and boulders
8. Moss and lichen placement
9. Wind and motion weights

## 1. Trees: trunks, branch hierarchy, bark

| Property          | Rule of thumb                                                                | Why                                                |
| ----------------- | ---------------------------------------------------------------------------- | -------------------------------------------------- |
| Trunk taper       | `r(t) = r0 + (r1 - r0) * t**0.85`, tip radius 8–15 % of base                 | linear taper reads as a cone/pole                  |
| Root flare        | base radius × 1.3–1.6 over the lowest 0.3–0.6 m, 4–6 lobes                   | trees grip the ground, never "planted pencils"     |
| Branch radius     | Leonardo's rule `r_parent^2 ≈ Σ r_child^2`                                   | keeps visual mass continuous at forks              |
| Child length      | 0.4–0.7 × parent remaining length, shorter toward the apex                   | conical crown for conifers, rounder for broadleaf  |
| Branch angle      | conifer 70–100° from trunk, drooping with length; broadleaf 30–60°, upturned | species silhouette lives in this angle             |
| Phyllotaxis       | rotate each successive branch 137.5° (golden angle) around the parent        | avoids rows and gaps visible in orbit              |
| Whorls (conifers) | 3–6 branches per whorl, whorl spacing 0.3–0.6 m                              | annual growth increments                           |
| Hierarchy depth   | 3 orders of geometry; 4th+ order as foliage cards                            | geometry where silhouette needs it, cards for mass |

`add_tapered_tube(bm, pts, r0, r1, sides)` builds a minimal-twist parallel-transport tube along a
polyline with a varying radius.

```python
GOLDEN = math.radians(137.5)

def add_tapered_tube(bm, pts, r0, r1, sides=8, cap_end=True):
    """Parallel-transport tapered tube along polyline pts (list of Vector, len >= 2)."""
    n = len(pts)
    if n < 2:
        return
    tangents = []
    for i in range(n):
        d = pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]
        tangents.append(d.normalized() if d.length > 1e-8 else Vector((0.0, 0.0, 1.0)))
    normal = tangents[0].orthogonal().normalized()
    rings = []
    for i, (p, tan) in enumerate(zip(pts, tangents)):
        if i > 0:
            normal = tangents[i - 1].rotation_difference(tan) @ normal
            ortho = normal - tan * normal.dot(tan)
            normal = ortho.normalized() if ortho.length > 1e-8 else tan.orthogonal().normalized()
        binorm = tan.cross(normal).normalized()
        r = r0 + (r1 - r0) * ((i / (n - 1)) ** 0.85)
        rings.append([
            bm.verts.new(p + (normal * math.cos(a) + binorm * math.sin(a)) * r)
            for a in (2.0 * math.pi * k / sides for k in range(sides))
        ])
    for r_a, r_b in zip(rings[:-1], rings[1:]):
        for k in range(sides):
            kn = (k + 1) % sides
            bm.faces.new((r_a[k], r_a[kn], r_b[kn], r_b[k]))
    if cap_end:
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])

def grow(bm, base, direction, length, radius, order, rng, max_order=3):
    pts = [base + direction * length * (i / 8) for i in range(9)]
    for i, p in enumerate(pts):                  # gravity droop increases toward the tip
        t = i / 8; p.z -= 0.12 * length * t * t * order
    add_tapered_tube(bm, pts, radius, radius * 0.25, sides=max(4, 9 - 2 * order))
    if order >= max_order:
        return
    n_children = rng.randint(4, 7) if order == 0 else rng.randint(2, 4)
    for k in range(n_children):
        t = 0.3 + 0.65 * (k + rng.random() * 0.5) / n_children
        spin = k * GOLDEN + rng.uniform(-0.2, 0.2)
        pitch = math.radians(rng.uniform(35, 60) if order else rng.uniform(70, 95))
        child_dir = (Matrix.Rotation(spin, 3, direction) @ direction.orthogonal().normalized())
        child_dir = (direction * math.cos(pitch) + child_dir * math.sin(pitch)).normalized()
        child_r = radius * (1 - t) * 0.55            # ≈ Leonardo split for 2–3 children
        grow(bm, pts[int(t * 8)], child_dir, length * (1 - t) * 0.6, child_r, order + 1, rng)
```

Bark: tile a height field stretched 4–8× along the trunk (V axis), ridged fBm for furrowed
bark (oak, pine plates), low-amplitude horizontal lenticel bands for smooth bark (birch, cherry).
Roughness 0.75–0.95; darken furrows in AO (R of ARM) rather than in albedo so lighting stays
physical. Map V by trunk length and U around circumference so texel density matches.

## 2. Foliage: cards vs sculpted geometry

| Element                                | Viewing distance | Use                                              | Typical cost                     |
| -------------------------------------- | ---------------- | ------------------------------------------------ | -------------------------------- |
| Hero leaf, flower, frond (macro shots) | < 1 m            | sculpted bmesh blade with midrib fold            | 40–200 tris each                 |
| Broadleaf clusters, conifer boughs     | 1–15 m           | alpha cards, 2–4 crossed or fanned quads         | 4–16 tris per cluster            |
| Grass clumps                           | 0.5–10 m         | curved strip blades (3–5 segments) or cards      | 6–30 tris per blade              |
| Distant canopy                         | > 15 m           | crown proxy mesh with noise normals, or impostor | < 500 tris per tree              |
| Needles on a hero branch               | < 0.5 m          | geometry tufts                                   | expensive, isolate to one branch |

If a flat card disappears edge-on during an orbit, try a bend (3–6 segments, 10–25°)
or a different representation. Check the shadow from the light's viewpoint too.

## 3. Alpha-cutout atlases

Example atlas for a straight-alpha pipeline

- Compare RGBA WebP (`cwebp -q 88 -alpha_q 100 -exact`) or KTX2 UASTC at the measured
  sprite footprint. Inspect thin stems after minification.
- Stem/base at **V = 0** (bottom row of the image file). Wind weight, tip color ramps and
  "root at origin" placement all assume it. Build NumPy arrays bottom-up and write `arr[::-1]`.
- Pad for the coarsest sampled mip. An 8 px margin is just one texel at mip three.
- Draw with analytic coverage (signed distance to a tapered segment, soft edge ~30 % of the
  radius) so the alpha edge is anti-aliased before compression.

Edge dilation (stops dark/white halos): transparent texels must carry the colour of the nearest
opaque texel, because bilinear filtering and mipmapping blend RGB across the alpha edge.

```python
def dilate_rgb(rgb, alpha, iterations=16, cutoff=0.02):   # float 0..1 inputs; reach = iterations px >= padding
    rgb = np.asarray(rgb, dtype=np.float32).copy(); known = alpha > cutoff
    for _ in range(iterations):
        acc = np.zeros_like(rgb, dtype=np.float32)        # float32 prevents uint8 overflow across 4 neighbours
        cnt = np.zeros(alpha.shape, dtype=np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            k = np.roll(np.roll(known, dy, 0), dx, 1)
            acc += np.roll(np.roll(rgb, dy, 0), dx, 1) * k[..., None]; cnt += k
        grow = (~known) & (cnt > 0)
        rgb[grow] = acc[grow] / cnt[grow][:, None]; known |= grow
    return rgb
```

Check that the codec and decoder preserve hidden RGB. For premultiplied filtering,
weight the colors by alpha before averaging and match the blend convention.

| Mode              | Fit                                         | Inspect                                             |
| ----------------- | ------------------------------------------- | --------------------------------------------------- |
| Alpha test        | Binary coverage with depth writes           | Lost leaves, cutoff and shimmer in motion           |
| Alpha to coverage | Fractional coverage on multisampled targets | Sample count and shadow pass                        |
| Alpha blend       | Translucent layers                          | Ordering, depth writes and overdraw in dense stands |

Averaging alpha into smaller mips can make a thin feature fall below the cutoff. Measure
covered area after sampling and testing in the actual pass. In a hard test,
`(a − cutoff) / width + 0.5 > 0.5` for positive width selects precisely the same pixels
as `a > cutoff`. To use the transition, preserve fractional coverage through blending,
alpha-to-coverage or a suitable stochastic estimator. Alternatively adjust mip alphas
offline toward the target coverage. Coarse mips have discrete area limits. Compare actual
coverage and color against a downsampled reference, including oblique motion.

```python
def coverage_preserving_alpha(mip_alpha, target_coverage, cutoff=0.5):
    lo, hi = 0.0, 4.0                    # binary search a scale so coverage matches mip 0
    for _ in range(16):
        s = (lo + hi) / 2
        cov = np.mean(np.clip(mip_alpha * s, 0, 1) > cutoff)
        lo, hi = (s, hi) if cov < target_coverage else (lo, s)
    return np.clip(mip_alpha * (lo + hi) / 2, 0, 1)
```

## 4. Card normals, double-sided lighting and shadows

Inspect front and back in direct, transmitted and ambient light. Choose normals that
represent a leaf or a cluster at this scale. A front-facing test can orient a two-sided
surface. A thin material can transmit light from the other side. Compare the backlit
color with the reference. A crown proxy can smooth the appearance of a distant cluster.

Keep the caster's projected coverage consistent with the visible structure at the **light's**
footprint. A depth-only rectangle produces a solid shadow. A camera cutoff copied into a
coarser shadow pass can also close small gaps. Compare isolated leaves against a group in
the same light. When the group is unresolved, test a filtered transmission or aggregate
occluder against the projected pattern. Preserve an individual contour where the observer
can connect it to a shadow.

## 5. Grasses and ground cover

| Parameter          | Lawn        | Wild meadow / verge | Dune / steppe |
| ------------------ | ----------- | ------------------- | ------------- |
| Blade width        | 2–5 mm      | 4–12 mm             | 1–3 mm        |
| Height             | 0.05–0.12 m | 0.25–0.8 m          | 0.3–1.0 m     |
| Blades per clump   | 15–40       | 8–25                | 20–60         |
| Lean from vertical | 0–15°       | 10–40°              | 20–60°        |

For a wild meadow, vary height, color and lean with moisture, prevailing wind and wear.
Try dry tips on exposed stems and compare density along paths and shaded edges. A clipped
lawn or a graphic field may depend on the very repetition a meadow should avoid.

## 6. Aquatic ribbons

- Kelp and pondweed are flow-aligned ribbons: build a strip of 8–20 segments, width 5–30 cm
  (kelp blades) or 2–10 mm (riverweed), anchored on the bed with a holdfast.
- Direction: blend vertical buoyancy with the local flow vector, more flow toward the tip
  (`dir = normalize(up * (1 - t) + flow * t * k)`), and add a sinuous lateral offset whose phase
  advances along the strand.
- Keep strands below the water surface; tips that pierce it must be causal (low water, slow flow).
- Store sway weight (0 at root → 1 at tip) for the runtime current animation.

## 7. Rocks and boulders

`ridged3d(x, y, z)` is any ridged noise in 0..1 (`1 - abs(2 * fbm - 1)`).

```python
def boulder(bm_out, rng, size=(1.2, 0.8, 0.9), cuts=4):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.5)
    offset = Vector((rng.random(), rng.random(), rng.random())) * 10.0  # one coherent seed per rock
    for v in bm.verts:                       # ridged noise displacement, 5–12 % of size
        v.co *= 1.0 + 0.1 * ridged3d(*(v.co * 2.3 + offset))
    for _ in range(cuts):                    # fracture planes give crisp facets
        n = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.3, 1))).normalized()
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=n * rng.uniform(0.32, 0.45),
                                     plane_no=n, clear_outer=True)
        edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        bmesh.ops.holes_fill(bm, edges=edges)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    # ... then integrity check, bake AO, join into bm_out
```

- For embedded boulders, derive depth from the surrounding sediment and exposed mass.
  On a hard ledge, check the load-bearing contacts from a low angle.
- Compare the distribution of sizes, clusters and empty spaces to the process that
  placed them. A sorted riverbed differs from a fresh fracture.
- Ridged noise for granite/sandstone edges, smooth fBm for river-worn cobbles (rounded, low
  displacement, more polished: roughness 0.35–0.5 when wet).
- Limit grounding exceptions to intentionally embedded pieces.

## 8. Moss and lichen placement

Compute a growth mask per vertex (or in the shader) from causes, not noise alone:

```python
up = max(0.0, n.z)                                   # Blender Z-up
moss = smoothstep(0.45, 0.85, up) * (1.0 - ao) * damp   # damp: near water / shaded side
lichen = smoothstep(0.2, 0.7, up) * ao * exposure       # exposed, sunlit, dry tops
```

- Moss: up-facing and shaded, in crevices and on the shaded side (pole-facing), thick near water
  and on the windward side of humid climates. Check local exposure before assuming a uniform coating.
- Lichen: crusty patches on exposed, sunlit faces and rock tops; pale grey-green or orange.
- Blend at mask edges with a noise threshold so patches have irregular, sharp-ish borders.

## 9. Wind and motion weights

Bake a motion weight into a vertex attribute (e.g. vertex color alpha or a second UV): 0 at the
anchored root, rising with `t**1.5` toward tips; branch-level phase offset from a hash of the
branch origin. Trunks sway < 1 % of height, branches 2–5 %, leaves/blades flutter at 2–6 Hz.
Motion must have a visible cause (wind direction consistent with smoke, water, cloth).
