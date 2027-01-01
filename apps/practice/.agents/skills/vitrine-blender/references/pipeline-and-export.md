# Blender 5.x Pipeline & Export Boilerplate

Examples for headless `build.py` scripts. Choose the checks, bake and export options that
match the asset and decoder. A neutral preview can isolate construction errors. Confirm
the final appearance under the intended lighting.

## 1. CLI Bootstrap & Determinism

```python
import argparse, math, random, sys
from pathlib import Path
import bmesh, bpy, numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--seed', type=int, default=7)
ap.add_argument('--codec', default='raw', choices=('raw', 'draco', 'meshopt'))
ap.add_argument('--renders', default=None)
args = ap.parse_args(argv)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.scale_length = 1.0
rng = random.Random(args.seed)
np_rng = np.random.default_rng(args.seed)
```

## 2. Axis Conjugation (Runtime Y-Up ↔ Blender Z-Up)

With `export_yup=True`, Blender `(x, y, z)` maps to glTF `(x, z, -y)` (Blender **−Y faces glTF +Z**).
Convert full 4×4 matrices by conjugation (`C @ M @ C⁻¹`); remapping Euler angles breaks on compound
rotations:

```python
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # runtime Y-up -> Blender Z-up

def to_bl(x, y, z):
    return Vector((x, -z, y))

def mat_to_bl(m_runtime):
    return C @ m_runtime @ C.inverted()
```

## 3. 4-View Headless EEVEE Pre-Flight (`--renders`)

Probe `scene.render.bl_rna.properties['engine'].enum_items` so scripts run cleanly across Blender
4.x (`BLENDER_EEVEE_NEXT`) and 5.x (`BLENDER_EEVEE`). Always clean up temporary cameras, lights, and
worlds in `finally`:

```python
def render_preflight_views(out_dir, views):
    """views: list of (filename, eye_xyz, target_xyz, lens_mm)"""
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    engines = {e.identifier for e in scene.render.bl_rna.properties['engine'].enum_items}
    scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in engines else 'BLENDER_EEVEE'
    scene.render.resolution_x, scene.render.resolution_y = 960, 600
    scene.render.image_settings.file_format = 'PNG'
    prev_world, prev_cam = scene.world, scene.camera
    world = bpy.data.worlds.new('PreflightWorld')
    scene.world = world
    if getattr(world, 'node_tree', None) is None:
        world.use_nodes = True  # Blender < 5.x fallback; 5.x worlds already own a node_tree
    if bg := world.node_tree.nodes.get('Background'):
        bg.inputs[0].default_value = (0.12, 0.14, 0.17, 1.0)
    cam_data = bpy.data.cameras.new('PreflightCam')
    cam = bpy.data.objects.new('PreflightCam', cam_data)
    sun_data = bpy.data.lights.new('PreflightKey', 'SUN'); sun_data.energy = 3.2
    sun = bpy.data.objects.new('PreflightKey', sun_data); sun.rotation_euler = (0.7, 0.2, 0.6)
    bpy.context.collection.objects.link(cam); bpy.context.collection.objects.link(sun)
    scene.camera = cam
    try:
        for name, eye, target, lens in views:
            cam_data.lens = lens
            cam.location = Vector(eye)
            cam.rotation_euler = (Vector(target) - cam.location).to_track_quat('-Z', 'Y').to_euler()
            scene.render.filepath = str(out / name)
            bpy.ops.render.render(write_still=True)
    finally:
        scene.camera, scene.world = prev_cam, prev_world
        bpy.data.objects.remove(cam, do_unlink=True); bpy.data.cameras.remove(cam_data)
        bpy.data.objects.remove(sun, do_unlink=True); bpy.data.lights.remove(sun_data)
        bpy.data.worlds.remove(world)
```

## 4. Mesh Integrity & Tileable `box_uv`

```python
def clean_and_verify(bm, name, closed=True):
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update(); bm.verts.index_update()
    bad = {
        'non-manifold edges': sum(not e.is_manifold and not e.is_boundary for e in bm.edges),
        'zero-area faces': sum(f.calc_area() < 1e-10 for f in bm.faces),
        'open boundary edges': closed * sum(e.is_boundary for e in bm.edges),
        'inverted shell': int(closed and bm.calc_volume(signed=True) < 0),
    }
    problems = [f'{n} {k}' for k, n in bad.items() if n]
    if problems:
        raise RuntimeError(f'{name}: {", ".join(problems)}')

def box_uv(bm, repeats_per_m=0.5):  # tileable secondary materials only
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        ax, ay, az = (abs(c) for c in f.normal)
        for lp in f.loops:
            p = lp.vert.co
            u, v = (p.x, p.y) if az >= max(ax, ay) else (p.y, p.z) if ax >= ay else (p.x, p.z)
            lp[uv].uv = (u * repeats_per_m, v * repeats_per_m)
```

## 5. Linear Vertex AO (`float_color`) & Texture Writers

This example uses `float_color` for bake precision and selects AO as the active color
for export. Byte storage alone does not establish the exported transfer function. Try a
known linear ramp including 0.5, read the normalized `COLOR_0` values after decoding and
check the error where the material uses them. Test any additional color sets separately.

```python
def bake_ao_cavity(bm, bvh=None, rays=32, max_dist=0.6, bias=0.004, floor=0.3, cavity=0.24):
    bm.verts.index_update(); bm.normal_update(); bvh = bvh or BVHTree.FromBMesh(bm)
    golden = math.pi * (3.0 - math.sqrt(5.0))
    dirs = [
        (math.cos(i * golden) * math.sqrt(max(0.0, 1.0 - z * z)),
         math.sin(i * golden) * math.sqrt(max(0.0, 1.0 - z * z)), z)
        for i in range(rays) for z in (0.14 + (i + 0.5) / rays * 0.84,)
    ]
    ao = {}
    for v in bm.verts:
        n = v.normal.normalized() if v.normal.length > 1e-6 else Vector((0, 0, 1))
        t = (Vector((0, 0, 1)) if abs(n.z) < 0.9 else Vector((1, 0, 0))).cross(n).normalized()
        b = n.cross(t); o = v.co + n * bias; occ = 0.0
        for dx, dy, dz in dirs:
            hit, _, _, d = bvh.ray_cast(o, (t * dx + b * dy + n * dz).normalized(), max_dist)
            if hit is not None:
                occ += 1.0 - (d / max_dist) * 0.55
        a = max(floor, 1.0 - occ / rays * 0.72)
        if v.link_edges:
            curv = sum((e.other_vert(v).co - v.co).normalized().dot(n) for e in v.link_edges) / len(v.link_edges)
            a -= curv * cavity
        ao[v.index] = min(1.0, max(floor - 0.02, a))
    layer = bm.loops.layers.float_color.new('AO')
    for f in bm.faces:
        for lp in f.loops:
            c = ao[lp.vert.index]; lp[layer] = (c, c, c, 1.0)

# After bm.to_mesh(mesh):
# mesh.color_attributes.active_color = mesh.color_attributes['AO']
# mesh.color_attributes.render_color_index = mesh.color_attributes.find('AO')

def write_pnm(arr01, path):  # HxWx3 -> PPM, HxWx4 -> PAM (feed directly to cwebp or toktx)
    a = (np.clip(arr01, 0, 1) * 255 + 0.5).astype(np.uint8); h, w, c = a.shape
    head = (f'P6\n{w} {h}\n255\n'.encode() if c == 3 else
            f'P7\nWIDTH {w}\nHEIGHT {h}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n'.encode())
    Path(path).write_bytes(head + a.tobytes())

def height_to_normal(h, strength=4.0):  # wrap-around Sobel, OpenGL +Y-up (flip arr[::-1] when writing)
    s = lambda dy, dx: np.roll(np.roll(h, dy, 0), dx, 1)
    gx = (s(1, -1) + 2 * s(0, -1) + s(-1, -1)) - (s(1, 1) + 2 * s(0, 1) + s(-1, 1))
    gy = (s(-1, 1) + 2 * s(-1, 0) + s(-1, -1)) - (s(1, 1) + 2 * s(1, 0) + s(1, -1))
    n = np.dstack([-gx * strength, -gy * strength, np.ones_like(h)])
    return n / np.linalg.norm(n, axis=2, keepdims=True) * 0.5 + 0.5
```

### Check the decoded correspondence

An external array indexed by vertex depends on the final vertex order. An export can split
vertices at texture seams, a simplifier can merge them and a compressor can reorder them.
Use the intended decoder. Compare an asymmetric landmark on each side of a seam, especially
where two coincident positions have different normals, UVs or motion. Check a painted test
value at the rendered receiver. A byte count or a bounds check misses a reordered array.

Carry the data through the same transformation as the mesh, transfer with a verified map,
or bake against the final decoded layout. A join on position alone loses the distinction
between overlapping skins. For a spatial field, check origin, extent, sample centers and
the transform of the actual instance. Move one distinctive feature in a test build. If
contact, visibility or wear stays behind, find which derived asset still uses the old
inputs. Regenerate the affected set together. Stable identifiers or input fingerprints
help when independent builds can serve incompatible versions.

## 6. `.blend` Save & GLB Export

This example leaves texture delivery to the runtime. Include images and tangents as needed
for a self-contained material. Check the emitted file and decode it in the target loader.

```python
def save_and_export(script_file, out_glb, codec='raw', skinned=False):
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(script_file).resolve().with_name('scene.blend')))
    props = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
    kw = dict(
        filepath=str(out_glb), export_format='GLB', export_yup=True,
        export_apply=not skinned,  # MUST be False for skinned armatures or shape keys
        export_normals=True, export_texcoords=True, export_tangents=False,
        export_vertex_color='ACTIVE', export_all_vertex_colors=False,
        export_materials='EXPORT', export_image_format='NONE', export_gpu_instances=True,
    )
    if codec == 'draco':
        kw.update(
            export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
            export_draco_position_quantization=14 if skinned else 12,
            export_draco_normal_quantization=10, export_draco_texcoord_quantization=10,
            export_draco_color_quantization=8,
        )
    elif codec == 'meshopt':
        if 'export_meshopt_compression_enable' not in props:
            raise RuntimeError('Selected exporter lacks Meshopt support')
        kw.update(export_meshopt_compression_enable=True)
    elif codec != 'raw':
        raise ValueError(codec)
    if 'FINISHED' not in bpy.ops.export_scene.gltf(**kw):
        raise RuntimeError('GLB export cancelled')
```
