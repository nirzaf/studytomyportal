#!/usr/bin/env python3
"""Audit web-delivered 3D asset folders against a per-scene byte budget.

Each root is a delivery folder. Count every regular file recursively, including
lighting, audio and unfamiliar formats. A directory size is distinct from a
network trace, decoded memory use or a count of referenced assets.

Failures: total over the budget, explicit PNG/JPEG cap exceeded, stray authoring
files, unreadable paths and malformed glTF headers or manifests.
Warnings: preset PNG/JPEG threshold, codec declarations, extra color sets and
embedded images. Use --strict to promote all warnings. Inspect decoded output
and actual transfer cost before changing a codec.

Exit codes: 0 pass, 1 audit failure, 2 usage error (missing path, bad arguments).
Python 3.9+, standard library only.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import struct
import sys
from typing import Any

PRESETS: dict[str, tuple[float, float]] = {
    "diorama": (3.5, 256.0),
    "hero": (10.0, 1024.0),
    "world": (15.0, 1024.0),
}

GEOMETRY_EXT = {".glb", ".gltf", ".bin"}
PNG_JPEG = {".png", ".jpg", ".jpeg"}
TEXTURE_EXT = PNG_JPEG | {".webp", ".ktx2", ".avif", ".exr", ".hdr", ".tif", ".tiff"}
STRAY_EXT = {".blend", ".psd", ".pyc", ".kra", ".xcf"}
STRAY_BLEND_BACKUP = re.compile(r"\.blend\d+$", re.IGNORECASE)
DRACO = "KHR_draco_mesh_compression"
MESHOPT = {"EXT_meshopt_compression", "KHR_meshopt_compression"}
GLB_MAGIC = 0x46546C67  # b'glTF'
CHUNK_JSON = 0x4E4F534A  # b'JSON'
CHUNK_BIN = 0x004E4942  # b'BIN\\0'


def read_glb_json(path: str) -> dict[str, Any]:
    """Return the JSON chunk of a binary glTF without reading the BIN chunk."""
    with open(path, "rb") as fh:
        header = fh.read(12)
        if len(header) < 12:
            raise ValueError("file shorter than 12-byte GLB header")
        magic, version, length = struct.unpack("<III", header)
        if magic != GLB_MAGIC:
            raise ValueError("bad magic (not a GLB container)")
        if version != 2:
            raise ValueError(f"unsupported GLB version {version:d}")
        if length != os.path.getsize(path):
            raise ValueError(f"header length {length:d} != file size {os.path.getsize(path):d}")
        chunk_head = fh.read(8)
        if len(chunk_head) < 8:
            raise ValueError("missing JSON chunk header")
        chunk_len, chunk_type = struct.unpack("<II", chunk_head)
        if chunk_type != CHUNK_JSON:
            raise ValueError("first chunk is not JSON")
        if chunk_len % 4 or chunk_len > length - 20:
            raise ValueError("invalid JSON chunk length")
        manifest = json.loads(fh.read(chunk_len).decode("utf-8"))
        bin_position = fh.tell()
        while fh.tell() < length:
            chunk_head = fh.read(8)
            if len(chunk_head) != 8:
                raise ValueError("truncated chunk header")
            size, kind = struct.unpack("<II", chunk_head)
            if kind == CHUNK_JSON or (kind == CHUNK_BIN and fh.tell() - 8 != bin_position):
                raise ValueError("duplicate or misplaced GLB chunk")
            if size % 4 or size > length - fh.tell():
                raise ValueError("invalid chunk length")
            fh.seek(size, os.SEEK_CUR)
        return manifest


def entries(doc: dict[str, Any], field: str, item_type: type = dict) -> list[Any]:
    value = doc.get(field, [])
    if not isinstance(value, list) or not all(isinstance(item, item_type) for item in value):
        raise ValueError(f"invalid {field} array")
    return value


def inspect_gltf(path: str) -> tuple[list[str], list[str], dict[str, Any]]:
    """Return (errors, warnings, info) for one .glb/.gltf file."""
    errors: list[str] = []
    warnings: list[str] = []
    info: dict[str, Any] = {}
    try:
        if path.lower().endswith(".glb"):
            doc = read_glb_json(path)
        else:
            with open(path, encoding="utf-8") as fh:
                doc = json.load(fh)
        if doc.get("asset", {}).get("version") != "2.0":
            raise ValueError("expected glTF asset.version 2.0")
        used = set(entries(doc, "extensionsUsed", str))
        meshes = entries(doc, "meshes")
        prims = [p for m in meshes for p in entries(m, "primitives")]
        if any(not m.get("primitives") for m in meshes):
            raise ValueError("mesh without primitives")
        if any(not isinstance(p.get("attributes"), dict) or not p["attributes"] for p in prims):
            raise ValueError("invalid primitive attributes")
        color_sets = {a for p in prims for a in p["attributes"] if a.startswith("COLOR_")}
        embedded = [
            img
            for img in entries(doc, "images")
            if "bufferView" in img or str(img.get("uri", "")).lower().startswith("data:")
        ]
    except (ValueError, OSError, TypeError, AttributeError, KeyError) as exc:
        return [f"malformed glTF: {exc}"], warnings, info
    info["meshes"] = len(meshes)
    info["primitives"] = len(prims)
    info["extensions"] = sorted(used)
    has_draco = DRACO in used
    has_meshopt = bool(used & MESHOPT)
    if prims and not (has_draco or has_meshopt):
        warnings.append(
            "no Draco or Meshopt declared. Compare bytes saved with decoder cost and precision."
        )
    if has_draco and has_meshopt:
        warnings.append("both Draco and Meshopt declared. Verify decoder support and actual use.")
    if len(color_sets) > 1:
        warnings.append(f"verify use of all vertex color sets {sorted(color_sets)}")
    if embedded:
        warnings.append(
            f"{len(embedded):d} embedded image(s). Check reuse and independent caching needs."
        )
    return errors, warnings, info


def classify(name: str) -> str:
    lower = name.lower()
    ext = os.path.splitext(lower)[1]
    if ext in STRAY_EXT or STRAY_BLEND_BACKUP.search(lower):
        return "stray"
    if ext in GEOMETRY_EXT:
        return "geometry"
    if ext in TEXTURE_EXT:
        return "texture"
    return "other"


def audit_dir(
    root: str,
    limit_mb: float,
    max_texture_kb: float,
    strict: bool,
    preset: str | None = None,
    texture_cap: bool = False,
) -> dict[str, Any]:
    files: list[dict[str, Any]] = []
    errors: list[str] = []
    warnings: list[str] = []
    totals = {"geometry": 0, "texture": 0, "other": 0}

    def walk_error(exc: OSError) -> None:
        errors.append(f"unreadable directory: {exc}")

    for dirpath, dirnames, filenames in os.walk(root, onerror=walk_error):
        dirnames.sort()
        for d in dirnames:
            directory = os.path.join(dirpath, d)
            if os.path.islink(directory):
                errors.append(f"unmeasured directory symlink: {os.path.relpath(directory, root)}")
            if d == "__pycache__":
                errors.append(f"stray cache directory: {os.path.relpath(directory, root)}")
        for fn in sorted(filenames):
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root)
            kind = classify(fn)
            try:
                size = os.path.getsize(full)
            except OSError as exc:
                errors.append(f"unreadable file or broken symlink: {rel} ({exc})")
                files.append(
                    {
                        "path": rel,
                        "kind": kind,
                        "bytes": 0,
                        "issues": ["unreadable"],
                    }
                )
                continue
            totals["other" if kind == "stray" else kind] += size
            entry: dict[str, Any] = {"path": rel, "kind": kind, "bytes": size, "issues": []}
            if kind == "stray":
                errors.append(f"stray authoring file: {rel}")
                entry["issues"].append("stray")
            else:
                ext = os.path.splitext(fn.lower())[1]
                if ext in PNG_JPEG and size > max_texture_kb * 1024:
                    msg = f"{rel} ({size:d} bytes) exceeds PNG/JPEG threshold of {max_texture_kb:g} KiB"
                    (errors if texture_cap else warnings).append(msg)
                    entry["issues"].append("large-png-jpeg")
                if ext in (".glb", ".gltf"):
                    g_err, g_warn, g_info = inspect_gltf(full)
                    entry["gltf"] = g_info
                    errors.extend(f"{rel}: {e}" for e in g_err)
                    warnings.extend(f"{rel}: {w}" for w in g_warn)
                    entry["issues"].extend(g_err + g_warn)
            files.append(entry)

    total = sum(totals.values())
    limit_bytes = int(limit_mb * 1024 * 1024)
    if total > limit_bytes:
        errors.append(
            f"total {total:d} bytes exceeds limit {limit_bytes:d} bytes ({limit_mb:g} MiB)"
        )
    failed = bool(errors) or (strict and bool(warnings))
    return {
        "root": root,
        "preset": preset,
        "limit_mb": limit_mb,
        "max_texture_kb": max_texture_kb,
        "total_bytes": total,
        "geometry_bytes": totals["geometry"],
        "texture_bytes": totals["texture"],
        "other_bytes": totals["other"],
        "texture_cap": texture_cap,
        "headroom_bytes": limit_bytes - total,
        "files": files,
        "ignored": [],
        "errors": errors,
        "warnings": warnings,
        "status": "FAIL" if failed else "PASS",
    }


def print_report(rep: dict[str, Any]) -> None:
    print(f"== {rep['root']}")
    print(f"  {'file':<48s} {'kind':<9s} {'KiB':>10s}")
    for f in rep["files"]:
        flag = "  !" if f["issues"] else ""
        print(f"  {f['path']:<48s} {f['kind']:<9s} {f['bytes'] / 1024:10.1f}{flag}")
    mb = 1048576.0
    print(
        f"  geometry {rep['geometry_bytes'] / mb:.2f} MiB"
        f" + textures {rep['texture_bytes'] / mb:.2f} MiB"
        f" + other {rep['other_bytes'] / mb:.2f} MiB"
        f" = {rep['total_bytes'] / mb:.2f} MiB / {rep['limit_mb']:.2f} MiB"
        f" (headroom {rep['headroom_bytes'] / mb:.2f} MiB)"
    )
    for e in rep["errors"]:
        print(f"  ERROR {e}")
    for w in rep["warnings"]:
        print(f"  WARN  {w}")
    print(f"  => {rep['status']}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description=__doc__.split("\n\n")[0],
        epilog=(
            "Budget presets:\n"
            "  diorama : limit 3.5 MiB,  warn PNG/JPEG above 256 KiB\n"
            "  hero    : limit 10.0 MiB, warn PNG/JPEG above 1024 KiB (default)\n"
            "  world   : limit 15.0 MiB, warn PNG/JPEG above 1024 KiB\n\n"
            "Examples:\n"
            "  check_glb_budget.py assets/my-scene --preset diorama\n"
            "  check_glb_budget.py assets/my-cockpit --preset hero\n"
            "  check_glb_budget.py assets/* --limit-mb 3 --max-texture-kb 256 --json\n"
            "Exit codes: 0 pass, 1 audit failure, 2 usage error."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "dirs", nargs="+", help="scene asset directories; each is audited as one budget"
    )
    parser.add_argument(
        "--preset",
        choices=tuple(PRESETS.keys()),
        default="hero",
        help="scale-adaptive budget tier: diorama (3.5 MiB), hero (10.0 MiB, default), or world (15.0 MiB)",
    )
    parser.add_argument(
        "--limit-mb",
        type=float,
        default=None,
        help="per-directory budget in MiB (overrides --preset limit)",
    )
    parser.add_argument(
        "--max-texture-kb",
        type=float,
        default=None,
        help="enforce a PNG/JPEG cap in KiB instead of the preset warning",
    )
    parser.add_argument("--strict", action="store_true", help="treat warnings as failures")
    parser.add_argument(
        "--json", action="store_true", help="emit one JSON document instead of tables"
    )
    args = parser.parse_args(argv)

    preset_limit_mb, preset_max_tex_kb = PRESETS[args.preset]
    limit_mb = preset_limit_mb if args.limit_mb is None else args.limit_mb
    max_texture_kb = preset_max_tex_kb if args.max_texture_kb is None else args.max_texture_kb

    if not all(math.isfinite(n) and n > 0 for n in (limit_mb, max_texture_kb)):
        parser.error("--limit-mb and --max-texture-kb must be positive")
    missing = [d for d in args.dirs if not os.path.isdir(d)]
    if missing:
        print(f"error: not a directory: {', '.join(missing)}", file=sys.stderr)
        return 2

    preset_label = (
        "custom" if (args.limit_mb is not None or args.max_texture_kb is not None) else args.preset
    )
    reports = [
        audit_dir(
            d,
            limit_mb,
            max_texture_kb,
            args.strict,
            preset_label,
            texture_cap=args.max_texture_kb is not None,
        )
        for d in args.dirs
    ]
    failed = any(r["status"] == "FAIL" for r in reports)
    if args.json:
        print(json.dumps({"status": "FAIL" if failed else "PASS", "reports": reports}, indent=2))
    else:
        for rep in reports:
            print_report(rep)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
