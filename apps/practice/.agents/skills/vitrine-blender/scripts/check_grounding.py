#!/usr/bin/env python3
"""Detect floating and over-sunk props in a .blend by raycasting onto support surfaces.

Run inside Blender (arguments after `--`):

  blender -b scene.blend --python check_grounding.py -- \\
      --support Ground,Terrain --tolerance 0.005 --max-penetration 0.05 [--json]

For every visible mesh object that is not a support, each world-space vertex
(plus the centre of every downward-facing polygon) casts a ray straight down
(-Z, Blender is Z-up) from just above the object's bounding box onto a BVH
built from the evaluated support meshes (modifiers applied). The signed gap is
`vertex_z - support_z` (positive = above the surface, negative = below it).

  FLOATING     smallest gap > --tolerance            (nothing touches)
  PENETRATING  deepest point sunk > --max-penetration
  EMBEDDED     sunk deeper, but the name matches --allow-embed (rocks, piles)
  NO_SUPPORT   no ray hit a support (prop hangs over the void)
  OK           otherwise

For stacked props (e.g. cups on a table), run one pass per support layer: first furniture
against Floor, then tabletop props with `--support Table`.

Exit codes: 0 all OK/EMBEDDED, 1 at least one failure, 2 usage error.
`python3 check_grounding.py --help` works without Blender.
"""

from __future__ import annotations

import argparse
import fnmatch
import json
import os
import sys
from typing import Any


def split_patterns(value: str) -> list[str]:
    return [p.strip() for p in value.split(",") if p.strip()]


def matches(name: str, patterns: list[str]) -> bool:
    low = name.lower()
    return any(fnmatch.fnmatchcase(low, p.lower()) for p in patterns)


def script_argv() -> list[str]:
    if "--" in sys.argv:
        return sys.argv[sys.argv.index("--") + 1 :]
    if "blender" in os.path.basename(sys.argv[0]).lower():
        return []  # launched by Blender without `--`: use defaults
    return sys.argv[1:]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="check_grounding.py",
        description=__doc__.split("\n\n")[0],
        epilog=(
            "Example:\n"
            "  blender -b scene.blend --python check_grounding.py -- "
            '--support "Ground,Terrain*" --allow-embed "*rock*,*boulder*" --json report.json\n'
            "Stacked props: run per support layer (e.g. --support Floor for tables, then --support Table for tabletop props).\n"
            "Exit codes: 0 pass, 1 grounding failure, 2 usage error."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--support",
        default="Ground,Terrain,Floor",
        help="comma-separated object names or fnmatch patterns that act as support "
        'surfaces (case-insensitive, default "Ground,Terrain,Floor")',
    )
    parser.add_argument(
        "--tolerance", type=float, default=0.005, help="max allowed gap in meters (default 0.005)"
    )
    parser.add_argument(
        "--max-penetration",
        type=float,
        default=0.05,
        help="max allowed sink depth in meters (default 0.05)",
    )
    parser.add_argument(
        "--collection", default=None, help="only check meshes inside this collection (recursive)"
    )
    parser.add_argument(
        "--allow-embed",
        default="*rock*,*boulder*,*stone*,*rubble*,*pile*,*root*,*fence_post*,*lamp_post*,*bollard*,*piling*",
        help="patterns whose objects may sink deeper than --max-penetration",
    )
    parser.add_argument(
        "--ignore", default="", help="patterns to skip (hanging lamps, birds, particles)"
    )
    parser.add_argument(
        "--include-hidden", action="store_true", help="also check objects hidden in viewport/render"
    )
    parser.add_argument(
        "--max-samples",
        type=int,
        default=4096,
        help="cap ray samples per object; the lowest vertices are always kept (default 4096)",
    )
    parser.add_argument(
        "--json",
        nargs="?",
        const="-",
        default=None,
        metavar="PATH",
        help='write a JSON report to PATH (or pure JSON to stdout when PATH is omitted or "-"; '
        "use a file path to avoid Blender startup banners on stdout)",
    )
    return parser


def evaluated_world_mesh(obj: Any, depsgraph: Any):
    """Return (world_verts, polygons as index tuples, polygon normals) of the evaluated mesh."""
    eval_obj = obj.evaluated_get(depsgraph)
    mesh = eval_obj.to_mesh()
    try:
        mw = eval_obj.matrix_world
        normal_mat = mw.to_3x3().inverted_safe().transposed()
        verts = [mw @ v.co for v in mesh.vertices]
        polys = [tuple(p.vertices) for p in mesh.polygons]
        normals = [(normal_mat @ p.normal).normalized() for p in mesh.polygons]
    finally:
        eval_obj.to_mesh_clear()
    return verts, polys, normals


def run(args: argparse.Namespace) -> int:
    import bpy  # noqa: E402 - imported lazily so --help works outside Blender
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    support_patterns = split_patterns(args.support)
    allow_patterns = split_patterns(args.allow_embed)
    ignore_patterns = split_patterns(args.ignore)
    scene = bpy.context.scene
    depsgraph = bpy.context.evaluated_depsgraph_get()

    def visible(o: Any) -> bool:
        return args.include_hidden or (not o.hide_get() and not o.hide_render)

    meshes = [o for o in scene.objects if o.type == "MESH"]
    supports = [o for o in meshes if visible(o) and matches(o.name, support_patterns)]
    if not supports:
        print(f"error: no visible mesh matches --support {args.support!r}", file=sys.stderr)
        return 2

    if args.collection:
        coll = bpy.data.collections.get(args.collection)
        if coll is None:
            print(f"error: collection {args.collection!r} not found", file=sys.stderr)
            return 2
        candidates = [o for o in coll.all_objects if o.type == "MESH"]
    else:
        candidates = meshes
    support_names = {o.name for o in supports}
    targets = [
        o
        for o in candidates
        if o.name not in support_names and visible(o) and not matches(o.name, ignore_patterns)
    ]

    all_verts: list[Any] = []
    all_polys: list[tuple] = []
    for sup in supports:
        verts, polys, _ = evaluated_world_mesh(sup, depsgraph)
        base = len(all_verts)
        all_verts.extend(verts)
        all_polys.extend(tuple(i + base for i in p) for p in polys)
    if not all_polys:
        print("error: matched support meshes have 0 evaluated polygons", file=sys.stderr)
        return 2
    bvh = BVHTree.FromPolygons(all_verts, all_polys, all_triangles=False)
    down = Vector((0.0, 0.0, -1.0))

    results: list[dict[str, Any]] = []
    for obj in sorted(targets, key=lambda o: o.name):
        verts, polys, normals = evaluated_world_mesh(obj, depsgraph)
        if not verts:
            continue
        samples = list(verts)
        for poly, n in zip(polys, normals, strict=True):
            if n.z < -0.2 and len(poly) >= 3:
                samples.append(sum((verts[i] for i in poly), Vector()) / len(poly))
        samples.sort(key=lambda p: p.z)
        if len(samples) > args.max_samples:
            keep = args.max_samples // 4
            rest = samples[keep:]
            stride = -(-len(rest) // (args.max_samples - keep))  # ceil division
            samples = samples[:keep] + rest[::stride]
        top_z = max(v.z for v in verts)
        bottom_z = samples[0].z
        start_z = top_z + max(0.05, args.max_penetration * 2.0)
        drop = (start_z - bottom_z) + 1000.0

        min_gap: float | None = None
        hits = 0
        for p in samples:
            loc, _, _, _ = bvh.ray_cast(Vector((p.x, p.y, start_z)), down, drop)
            if loc is None:
                continue
            hits += 1
            gap = p.z - loc.z
            if min_gap is None or gap < min_gap:
                min_gap = gap

        if min_gap is None:
            status = "NO_SUPPORT"
        elif min_gap > args.tolerance:
            status = "FLOATING"
        elif min_gap < -args.max_penetration:
            status = "EMBEDDED" if matches(obj.name, allow_patterns) else "PENETRATING"
        else:
            status = "OK"
        results.append(
            {
                "object": obj.name,
                "status": status,
                "min_gap_m": None if min_gap is None else round(min_gap, 5),
                "bottom_z_m": round(bottom_z, 5),
                "samples": len(samples),
                "hits": hits,
            }
        )

    failures = [r for r in results if r["status"] in ("FLOATING", "PENETRATING", "NO_SUPPORT")]
    report = {
        "supports": sorted(support_names),
        "tolerance_m": args.tolerance,
        "max_penetration_m": args.max_penetration,
        "checked": len(results),
        "failures": len(failures),
        "status": "FAIL" if failures else "PASS",
        "objects": results,
    }

    if args.json == "-":
        print(json.dumps(report, indent=2))
    else:
        print(f"[grounding] supports: {', '.join(report['supports'])}")
        print(f"  {'object':<40s} {'status':<12s} {'gap (m)':>10s} {'hits':>8s}")
        for r in results:
            gap = "-" if r["min_gap_m"] is None else f"{r['min_gap_m']:+.4f}"
            print(
                f"  {r['object']:<40s} {r['status']:<12s} {gap:>10s} {r['hits']:4d}/{r['samples']:<4d}"
            )
        print(
            f"[grounding] {len(results):d} checked, {len(failures):d} failing => {report['status']}"
        )
        if args.json:
            with open(args.json, "w", encoding="utf-8") as fh:
                json.dump(report, fh, indent=2)
    return 1 if failures else 0


def main() -> int:
    parser = build_parser()
    args = parser.parse_args(script_argv())  # exits 2 on bad usage, 0 on --help
    if args.tolerance < 0 or args.max_penetration < 0 or args.max_samples < 8:
        parser.error("--tolerance/--max-penetration must be >= 0 and --max-samples >= 8")
    try:
        import bpy  # noqa: F401
    except ImportError:
        print(
            "error: run inside Blender: blender -b file.blend --python check_grounding.py -- ...",
            file=sys.stderr,
        )
        return 2
    return run(args)


if __name__ == "__main__":
    sys.exit(main())
