#!/usr/bin/env python3
"""Static 6-dimension mesh quality audit for a Blender .blend scene.

Run inside Blender (arguments after `--`):

  blender -b --factory-startup scene.blend --python check_mesh_quality.py -- \\
      --allow-open "*leaf*,*terrain*,*water*" --tex-size 1024 --max-tris 1500000 [--json [PATH]]

Audits every visible mesh object across 6 model quality dimensions:
  1. Topology & Watertight Integrity  non-manifold edges, zero-area faces (< 1e-10 m^2),
                                      open boundary edges (respecting --allow-open),
                                      inverted signed volume on closed shells, duplicate faces.
  2. Transform & Scale Hygiene        singular transform, mirrored and non-uniform scale,
                                      unapplied uniform scale (!= 1.0).
  3. UV Coverage & Integrity          missing/degenerate active UVs (advisory unless --require-uv).
  4. Texel Density & Consistency      per-object estimated px/m at --tex-size and scene-wide
                                      max/min ratio check (warns when > --max-td-ratio, default 4.0).
  5. Vertex Color & AO Hygiene        color encoding and render layer selection.
  6. Polycount & Shading/Detail       per-object & total triangles vs --max-tris,
                                      flat-shaded/low-segment faceted curves & unbeveled sharp edges.

Exit codes: 0 PASS (warnings allowed unless --strict), 1 FAIL, 2 usage error.
`python3 check_mesh_quality.py --help` works without Blender.
"""

from __future__ import annotations

import argparse
import fnmatch
import json
import math
import os
import statistics
import sys
from typing import Any

DEFAULT_ALLOW_OPEN = (
    "*leaf*,*leaves*,*needle*,*needles*,*foliage*,*frond*,*card*,*grass*,*reed*,*fern*,*petal*,"
    "*terrain*,*ground*,*water*,*river*,*surface*,*pane*,*window*,*glass*,"
    "*billboard*,*cloth*,*ribbon*,*flag*,*paper*,*curtain*,*cape*,*wing*,*snow*skin*"
)


def split_patterns(value: str) -> list[str]:
    return [p.strip() for p in value.split(",") if p.strip()]


def matches(name: str, patterns: list[str]) -> bool:
    low = name.lower()
    return any(fnmatch.fnmatchcase(low, p.lower()) for p in patterns)


def script_argv() -> list[str]:
    if "--" in sys.argv:
        return sys.argv[sys.argv.index("--") + 1 :]
    if "blender" in os.path.basename(sys.argv[0]).lower():
        return []
    return sys.argv[1:]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="check_mesh_quality.py",
        description=__doc__.split("\n\n")[0],
        epilog=(
            "Example:\n"
            "  blender -b --factory-startup scene.blend --python check_mesh_quality.py -- "
            '--allow-open "*leaf*,*terrain*" --tex-size 1024 --json report.json\n'
            "Exit codes: 0 pass, 1 quality failure (or warning with --strict), 2 usage error."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--allow-open",
        default=DEFAULT_ALLOW_OPEN,
        help="comma-separated fnmatch patterns for intentional open shells (alpha cards, terrain skins, water)",
    )
    parser.add_argument(
        "--ignore", default="", help="comma-separated fnmatch patterns of objects to skip"
    )
    parser.add_argument(
        "--collection", default=None, help="only check meshes inside this collection (recursive)"
    )
    parser.add_argument(
        "--include-hidden", action="store_true", help="also check objects hidden in viewport/render"
    )
    parser.add_argument(
        "--require-uv",
        action="store_true",
        help="fail for missing or degenerate active UVs on audited faces",
    )
    parser.add_argument(
        "--tex-size",
        type=int,
        default=1024,
        help="assumed square texture resolution in pixels for texel-density estimation (default 1024)",
    )
    parser.add_argument(
        "--max-td-ratio",
        type=float,
        default=4.0,
        help="warn when scene cross-object texel-density max/min ratio exceeds this value (default 4.0)",
    )
    parser.add_argument(
        "--max-tris",
        type=int,
        default=None,
        help="enforce a total visible triangle budget (default reports counts only)",
    )
    parser.add_argument(
        "--max-obj-tris",
        type=int,
        default=0,
        help="optional per-object triangle limit; 0 disables per-object cap (default 0)",
    )
    parser.add_argument(
        "--scale-eps",
        type=float,
        default=1e-3,
        help="tolerance for object scale deviation from 1.0 and non-uniformity (default 0.001)",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="treat all warnings, including UV and transform diagnostics, as failures",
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
    parser.add_argument(
        "--summary-stderr",
        action="store_true",
        help="when emitting JSON to stdout (--json -), also print the human summary table to stderr",
    )
    return parser


def _uv_polygon_area(uvs: list[tuple[float, float]]) -> float:
    n = len(uvs)
    if n < 3:
        return 0.0
    acc = 0.0
    for i in range(n):
        u0, v0 = uvs[i]
        u1, v1 = uvs[(i + 1) % n]
        acc += u0 * v1 - u1 * v0
    return 0.5 * abs(acc)


def audit_object(
    obj: Any,
    depsgraph: Any,
    allow_open_patterns: list[str],
    tex_size: int,
    scale_eps: float,
    max_obj_tris: int,
    require_uv: bool = False,
) -> tuple[dict[str, Any], int]:
    """Audit one mesh object and return (object_report, unique_data_tris_if_needed)."""
    import bmesh

    errors: list[str] = []
    warnings: list[str] = []

    # Dimension 2: Transform & Scale Hygiene
    eval_obj = obj.evaluated_get(depsgraph)
    sx, sy, sz = map(float, eval_obj.scale)
    world_scale = eval_obj.matrix_world.to_scale()
    wsx, wsy, wsz = (float(world_scale.x), float(world_scale.y), float(world_scale.z))
    det = float(eval_obj.matrix_world.determinant())

    has_negative_scale = det < 0.0 or sx < 0.0 or sy < 0.0 or sz < 0.0
    abs_s = (abs(wsx), abs(wsy), abs(wsz))
    is_non_uniform_scale = (max(abs_s) - min(abs_s)) > scale_eps
    is_unapplied_scale = max(abs(wsx - 1.0), abs(wsy - 1.0), abs(wsz - 1.0)) > scale_eps

    if not math.isfinite(det) or det == 0:
        errors.append("singular_or_invalid_transform")
    if has_negative_scale:
        warnings.append(f"negative_scale({sx:.3f},{sy:.3f},{sz:.3f})")
    if is_non_uniform_scale:
        warnings.append(f"non_uniform_scale({wsx:.3f},{wsy:.3f},{wsz:.3f})")
    elif is_unapplied_scale:
        warnings.append(f"unapplied_scale({wsx:.3f},{wsy:.3f},{wsz:.3f})")

    mesh = eval_obj.to_mesh()
    try:
        # Dimension 5: Vertex Color & AO Hygiene
        color_attrs_info = [
            {"name": ca.name, "data_type": ca.data_type, "domain": ca.domain}
            for ca in mesh.color_attributes
        ]
        if len(color_attrs_info) > 1:
            names = ",".join(ca["name"] for ca in color_attrs_info)
            warnings.append(f"multiple_color_attributes({len(color_attrs_info)}:{names})")
        if color_attrs_info and mesh.color_attributes.render_color_index < 0:
            warnings.append("no_render_color_attribute")

        uv_layer_names = [u.name for u in mesh.uv_layers]

        bm = bmesh.new()
        try:
            bm.from_mesh(mesh)
            # Apply world transform so areas, volumes, and UV-to-world density are metric (meters)
            bm.transform(eval_obj.matrix_world)
            bm.normal_update()

            verts_count = len(bm.verts)
            faces_count = len(bm.faces)
            tris_count = sum(max(0, len(f.verts) - 2) for f in bm.faces)

            # Dimension 1: Topology & Watertight Integrity
            non_manifold_edges = sum(1 for e in bm.edges if not e.is_manifold and not e.is_boundary)
            boundary_edges = sum(1 for e in bm.edges if e.is_boundary)
            allow_open = matches(obj.name, allow_open_patterns)

            zero_area_faces = 0
            duplicate_faces = 0
            seen_face_keys = set()

            # Dimension 3 & 4: UV Coverage & Texel Density
            uv_layer = bm.loops.layers.uv.active
            has_uv = len(uv_layer_names) > 0 and uv_layer is not None
            degenerate_uv_faces = 0
            total_world_area = 0.0
            total_uv_area = 0.0

            # Dimension 6: Shading / Hard-Surface Curve Analysis
            smooth_faces = 0

            for f in bm.faces:
                if f.smooth:
                    smooth_faces += 1
                w_area = f.calc_area()
                if w_area < 1e-10:
                    zero_area_faces += 1
                else:
                    # Quantized world-space vertex key catches both topological & unwelded duplicates
                    q_verts = {
                        (round(v.co.x, 5), round(v.co.y, 5), round(v.co.z, 5)) for v in f.verts
                    }
                    if len(q_verts) >= 3:
                        key = tuple(sorted(q_verts))
                        if key in seen_face_keys:
                            duplicate_faces += 1
                        else:
                            seen_face_keys.add(key)

                    if has_uv:
                        uvs = [
                            (float(lp[uv_layer].uv.x), float(lp[uv_layer].uv.y)) for lp in f.loops
                        ]
                        u_area = _uv_polygon_area(uvs)
                        if u_area < 1e-10:
                            degenerate_uv_faces += 1
                        else:
                            total_world_area += w_area
                            total_uv_area += u_area

            signed_volume: float | None = None
            inverted_volume = False
            if boundary_edges == 0 and non_manifold_edges == 0 and faces_count >= 4:
                signed_volume = float(bm.calc_volume(signed=True))
                # A reflected instance reverses the measured winding in world space.
                inverted_volume = (signed_volume if det >= 0 else -signed_volume) < -1e-9

            if non_manifold_edges > 0:
                errors.append(f"non_manifold_edges({non_manifold_edges})")
            if zero_area_faces > 0:
                errors.append(f"zero_area_faces({zero_area_faces})")
            if boundary_edges > 0 and not allow_open:
                errors.append(f"open_boundary_edges({boundary_edges})")
            if inverted_volume:
                errors.append(f"inverted_signed_volume({signed_volume:.5f})")
            if duplicate_faces > 0:
                errors.append(f"duplicate_faces({duplicate_faces})")

            uv_issues = errors if require_uv else warnings
            if not has_uv and faces_count > 0:
                uv_issues.append("missing_uv_layer")
            elif degenerate_uv_faces:
                uv_issues.append(f"degenerate_uv_faces({degenerate_uv_faces}/{faces_count})")

            texel_density: float | None = None
            if total_world_area > 1e-10 and total_uv_area > 1e-10:
                texel_density = round(tex_size * math.sqrt(total_uv_area / total_world_area), 2)

            # Dimension 6: Polycount & Hard-Surface / Curved Shading Checks
            if max_obj_tris > 0 and tris_count > max_obj_tris:
                errors.append(f"polycount_exceeded({tris_count}>{max_obj_tris})")

            interior_edges = 0
            flat_curved_edges = 0
            smooth_curved_angles_deg: list[float] = []
            hard_90_edges = 0
            bevel_transition_edges = 0

            for e in bm.edges:
                if len(e.link_faces) != 2:
                    continue
                interior_edges += 1
                angle_deg = math.degrees(e.calc_face_angle(0.0))
                f0, f1 = e.link_faces[0], e.link_faces[1]
                a0, a1 = f0.calc_area(), f1.calc_area()
                # Exclude narrow bevel/chamfer strips (high area ratio) from curved-cylinder segment detection
                comparable_area = a0 > 1e-10 and a1 > 1e-10 and (max(a0, a1) / min(a0, a1)) <= 3.5
                if 10.0 < angle_deg < 65.0:
                    bevel_transition_edges += 1
                    if not f0.smooth and not f1.smooth and comparable_area:
                        flat_curved_edges += 1
                    elif f0.smooth and f1.smooth and comparable_area:
                        smooth_curved_angles_deg.append(angle_deg)
                elif 65.0 <= angle_deg <= 75.0:
                    if f0.smooth and f1.smooth and comparable_area:
                        smooth_curved_angles_deg.append(angle_deg)
                elif 85.0 <= angle_deg <= 95.0:
                    hard_90_edges += 1

            # Bounding box diagonal in meters
            if bm.verts:
                xs = [v.co.x for v in bm.verts]
                ys = [v.co.y for v in bm.verts]
                zs = [v.co.z for v in bm.verts]
                bbox_diag_m = math.sqrt(
                    (max(xs) - min(xs)) ** 2 + (max(ys) - min(ys)) ** 2 + (max(zs) - min(zs)) ** 2
                )
            else:
                bbox_diag_m = 0.0

            if (
                interior_edges > 0
                and flat_curved_edges >= 12
                and (flat_curved_edges / interior_edges) >= 0.25
            ):
                warnings.append(f"faceted_flat_curves({flat_curved_edges}_edges)")
            if (
                interior_edges > 0
                and len(smooth_curved_angles_deg) >= 12
                and (len(smooth_curved_angles_deg) / interior_edges) >= 0.25
            ):
                med_curve_deg = statistics.median(smooth_curved_angles_deg)
                if med_curve_deg >= 36.0:
                    warnings.append(f"low_segment_curve(median_{med_curve_deg:.1f}deg)")
            else:
                med_curve_deg = None

            if (
                not allow_open
                and tris_count >= 24
                and smooth_faces == 0
                and hard_90_edges >= 12
                and bevel_transition_edges == 0
                and bbox_diag_m >= 0.25
            ):
                warnings.append(f"unbeveled_hard_edges({hard_90_edges}_sharp_90deg)")

            status = "FAIL" if errors else ("WARN" if warnings else "PASS")
            obj_report: dict[str, Any] = {
                "object": obj.name,
                "status": status,
                "errors": errors,
                "warnings": warnings,
                "topology": {
                    "verts": verts_count,
                    "faces": faces_count,
                    "non_manifold_edges": non_manifold_edges,
                    "zero_area_faces": zero_area_faces,
                    "open_boundary_edges": boundary_edges,
                    "open_allowed": allow_open,
                    "signed_volume_m3": None if signed_volume is None else round(signed_volume, 6),
                    "inverted_volume": inverted_volume,
                    "duplicate_faces": duplicate_faces,
                },
                "transform": {
                    "scale": [round(sx, 4), round(sy, 4), round(sz, 4)],
                    "world_scale": [round(wsx, 4), round(wsy, 4), round(wsz, 4)],
                    "negative_scale": has_negative_scale,
                    "non_uniform_scale": is_non_uniform_scale,
                    "unapplied_scale": is_unapplied_scale,
                },
                "uv": {
                    "layers": uv_layer_names,
                    "degenerate_faces": degenerate_uv_faces,
                    "texel_density_px_per_m": texel_density,
                },
                "vertex_colors": {
                    "count": len(color_attrs_info),
                    "attributes": color_attrs_info,
                    "render_color_index": int(mesh.color_attributes.render_color_index),
                },
                "polycount_detail": {
                    "triangles": tris_count,
                    "smooth_face_pct": round(100.0 * smooth_faces / faces_count, 1)
                    if faces_count
                    else 0.0,
                    "flat_curved_edges": flat_curved_edges,
                    "median_smooth_curve_deg": None
                    if med_curve_deg is None
                    else round(med_curve_deg, 1),
                    "hard_90_edges": hard_90_edges,
                    "bevel_transition_edges": bevel_transition_edges,
                    "bbox_diag_m": round(bbox_diag_m, 3),
                },
            }
            return obj_report, tris_count
        finally:
            bm.free()
    finally:
        eval_obj.to_mesh_clear()


def print_summary(report: dict[str, Any], stream: Any = sys.stdout) -> None:
    budget = f"{report['max_tris']:,}" if report["max_tris"] is not None else "unspecified"
    print(
        f"[mesh_quality] checked={report['checked']} total_tris={report['total_tris']:,} "
        f"(budget {budget}) errors={report['error_objects']} "
        f"warnings={report['warning_objects']} => {report['status']}",
        file=stream,
    )
    td = report["texel_density"]
    if td["min_px_per_m"] is not None:
        print(
            f"[texel_density @{td['tex_size']}px] min={td['min_px_per_m']} ({td['min_object']}) "
            f"median={td['median_px_per_m']} max={td['max_px_per_m']} ({td['max_object']}) "
            f"ratio={td['ratio']}x (limit {td['max_ratio']}x)",
            file=stream,
        )
    if report["scene_errors"]:
        for err in report["scene_errors"]:
            print(f"  [SCENE ERROR] {err}", file=stream)
    if report["scene_warnings"]:
        for warn in report["scene_warnings"]:
            print(f"  [SCENE WARN]  {warn}", file=stream)
    print(f"  {'OBJECT':<36} {'STATUS':<6} {'TRIS':>8} {'TD(px/m)':>9}  ISSUES", file=stream)
    for o in report["objects"]:
        td_val = o["uv"]["texel_density_px_per_m"]
        td_str = "-" if td_val is None else f"{td_val:.0f}"
        issues = [f"ERR:{e}" for e in o["errors"]] + [f"WARN:{w}" for w in o["warnings"]]
        issue_str = ", ".join(issues) if issues else "ok"
        print(
            f"  {o['object'][:36]:<36} {o['status']:<6} {o['polycount_detail']['triangles']:>8} "
            f"{td_str:>9}  {issue_str}",
            file=stream,
        )


def run(args: argparse.Namespace) -> int:
    import bpy

    allow_open_patterns = split_patterns(args.allow_open)
    ignore_patterns = split_patterns(args.ignore)
    scene = bpy.context.scene
    depsgraph = bpy.context.evaluated_depsgraph_get()

    def visible(o: Any) -> bool:
        return args.include_hidden or (not o.hide_get() and not o.hide_render)

    if args.collection:
        coll = bpy.data.collections.get(args.collection)
        if coll is None:
            print(f"error: collection {args.collection!r} not found", file=sys.stderr)
            return 2
        candidates = [o for o in coll.all_objects if o.type == "MESH"]
    else:
        candidates = [o for o in scene.objects if o.type == "MESH"]

    targets = [
        o
        for o in sorted(candidates, key=lambda x: x.name)
        if visible(o) and not matches(o.name, ignore_patterns)
    ]
    if not targets:
        print("error: no visible mesh objects found to audit", file=sys.stderr)
        return 2

    results: list[dict[str, Any]] = []
    total_tris = 0
    seen_data_blocks = set()
    unique_mesh_tris = 0

    for obj in targets:
        obj_report, tris = audit_object(
            obj,
            depsgraph,
            allow_open_patterns=allow_open_patterns,
            tex_size=args.tex_size,
            scale_eps=args.scale_eps,
            max_obj_tris=args.max_obj_tris,
            require_uv=args.require_uv,
        )
        results.append(obj_report)
        total_tris += tris
        data_ptr = obj.data.as_pointer() if obj.data else id(obj)
        if data_ptr not in seen_data_blocks:
            seen_data_blocks.add(data_ptr)
            unique_mesh_tris += tris

    scene_errors: list[str] = []
    scene_warnings: list[str] = []

    if args.max_tris is not None and total_tris > args.max_tris:
        scene_errors.append(f"total_tris_exceeded({total_tris}>{args.max_tris})")

    # Cross-object texel density consistency check (Dimension 4)
    td_entries = [
        (float(r["uv"]["texel_density_px_per_m"]), str(r["object"]))
        for r in results
        if r["uv"]["texel_density_px_per_m"] is not None
        and float(r["uv"]["texel_density_px_per_m"]) > 0
    ]
    if td_entries:
        td_entries.sort(key=lambda item: item[0])
        min_td, min_obj = td_entries[0]
        max_td, max_obj = td_entries[-1]
        med_td = statistics.median([v for v, _ in td_entries])
        ratio = round(max_td / min_td, 2) if min_td > 0 else None
        if ratio is not None and ratio > args.max_td_ratio:
            scene_warnings.append(
                f"texel_density_ratio_exceeded({ratio}x>{args.max_td_ratio}x: "
                f"min={min_td:.1f} [{min_obj}] vs max={max_td:.1f} [{max_obj}])"
            )
    else:
        min_td = max_td = med_td = ratio = None
        min_obj = max_obj = None

    error_objects = sum(1 for r in results if r["errors"])
    warning_objects = sum(1 for r in results if r["warnings"])

    has_errors = error_objects > 0 or len(scene_errors) > 0
    has_warnings = warning_objects > 0 or len(scene_warnings) > 0
    failed = has_errors or (args.strict and has_warnings)

    report: dict[str, Any] = {
        "blend_file": bpy.data.filepath or None,
        "checked": len(results),
        "total_tris": total_tris,
        "unique_mesh_tris": unique_mesh_tris,
        "max_tris": args.max_tris,
        "error_objects": error_objects,
        "warning_objects": warning_objects,
        "status": "FAIL" if failed else ("WARN" if has_warnings else "PASS"),
        "scene_errors": scene_errors,
        "scene_warnings": scene_warnings,
        "texel_density": {
            "tex_size": args.tex_size,
            "max_ratio": args.max_td_ratio,
            "min_px_per_m": None if min_td is None else round(min_td, 2),
            "min_object": min_obj,
            "median_px_per_m": None if med_td is None else round(med_td, 2),
            "max_px_per_m": None if max_td is None else round(max_td, 2),
            "max_object": max_obj,
            "ratio": ratio,
        },
        "objects": results,
    }

    if args.json == "-":
        print(json.dumps(report, indent=2))
        if args.summary_stderr:
            print_summary(report, stream=sys.stderr)
    else:
        print_summary(report, stream=sys.stdout)
        if args.json:
            with open(args.json, "w", encoding="utf-8") as fh:
                json.dump(report, fh, indent=2)

    return 1 if failed else 0


def main() -> int:
    parser = build_parser()
    args = parser.parse_args(script_argv())
    if (
        args.tex_size <= 0
        or args.max_td_ratio <= 1.0
        or (args.max_tris is not None and args.max_tris <= 0)
        or args.max_obj_tris < 0
    ):
        parser.error(
            "--tex-size > 0, --max-td-ratio > 1.0, --max-tris > 0, --max-obj-tris >= 0 required."
        )
    try:
        import bpy  # noqa: F401
    except ImportError:
        print(
            "error: run inside Blender: blender -b --factory-startup file.blend "
            "--python check_mesh_quality.py -- ...",
            file=sys.stderr,
        )
        return 2
    return run(args)


if __name__ == "__main__":
    sys.exit(main())
