#!/usr/bin/env python3
"""Audit rendered 3D screenshots and stepped temporal frames for Visual QA.

Checks:
  1. Histogram & black/white clipping + darkest-value check (catches #000000 voids).
  2. Smooth-gradient banding detection via staircase run-length analysis on ROIs.
  3. Consecutive-frame temporal oscillation / flicker scan with optional heatmap PNG.

Uses Python 3.9+ stdlib directly for 8-bit PNGs (RGB, RGBA, Grayscale, all 5 filters)
and falls back to `ffmpeg` for WebP/JPEG/16-bit PNGs. Exit codes: 0 PASS, 1 FAIL, 2 usage.
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import shutil
import struct
import subprocess
import sys
import zlib
from collections.abc import Sequence

PNG_SIG = b"\x89PNG\r\n\x1a\n"


def _paeth(a: int, b: int, c: int) -> int:
    p = a + b - c
    pa = abs(p - a)
    pb = abs(p - b)
    pc = abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    if pb <= pc:
        return b
    return c


def _decode_png_stdlib(path: str) -> tuple[int, int, bytes] | None:
    """Decode an 8-bit non-interlaced PNG (color types 0, 2, 4, 6) into RGB24 bytes."""
    with open(path, "rb") as fh:
        data = fh.read()
    if len(data) < 24 or data[:8] != PNG_SIG:
        return None

    pos = 8
    width = height = bit_depth = color_type = interlace = -1
    idat = bytearray()
    while pos + 8 <= len(data):
        length, ctype = struct.unpack(">I4s", data[pos : pos + 8])
        pos += 8
        chunk = data[pos : pos + length]
        pos += length + 4  # skip CRC
        if ctype == b"IHDR" and length == 13:
            width, height, bit_depth, color_type, comp, filt, interlace = struct.unpack(
                ">IIBBBBB", chunk
            )
            if comp != 0 or filt != 0:
                return None
        elif ctype == b"IDAT":
            idat.extend(chunk)
        elif ctype == b"IEND":
            break

    if bit_depth != 8 or interlace != 0 or color_type not in (0, 2, 4, 6):
        return None
    if width <= 0 or height <= 0:
        return None

    bpp_map = {0: 1, 2: 3, 4: 2, 6: 4}
    bpp = bpp_map[color_type]
    stride = width * bpp
    raw = zlib.decompress(bytes(idat))
    if len(raw) < height * (stride + 1):
        return None

    recon = bytearray(height * stride)
    in_pos = 0
    for y in range(height):
        ftype = raw[in_pos]
        in_pos += 1
        row_start = y * stride
        prev_start = (y - 1) * stride
        if ftype == 0:
            recon[row_start : row_start + stride] = raw[in_pos : in_pos + stride]
        elif ftype == 1:
            for i in range(stride):
                a = recon[row_start + i - bpp] if i >= bpp else 0
                recon[row_start + i] = (raw[in_pos + i] + a) & 0xFF
        elif ftype == 2:
            for i in range(stride):
                b = recon[prev_start + i] if y > 0 else 0
                recon[row_start + i] = (raw[in_pos + i] + b) & 0xFF
        elif ftype == 3:
            for i in range(stride):
                a = recon[row_start + i - bpp] if i >= bpp else 0
                b = recon[prev_start + i] if y > 0 else 0
                recon[row_start + i] = (raw[in_pos + i] + ((a + b) >> 1)) & 0xFF
        elif ftype == 4:
            for i in range(stride):
                a = recon[row_start + i - bpp] if i >= bpp else 0
                b = recon[prev_start + i] if y > 0 else 0
                c = recon[prev_start + i - bpp] if (y > 0 and i >= bpp) else 0
                recon[row_start + i] = (raw[in_pos + i] + _paeth(a, b, c)) & 0xFF
        else:
            return None
        in_pos += stride

    if color_type == 2:
        return width, height, bytes(recon)

    rgb = bytearray(width * height * 3)
    if color_type == 6:
        rgb[0::3] = recon[0::4]
        rgb[1::3] = recon[1::4]
        rgb[2::3] = recon[2::4]
    elif color_type == 0:
        rgb[0::3] = recon
        rgb[1::3] = recon
        rgb[2::3] = recon
    else:  # color_type == 4 (gray + alpha)
        g = recon[0::2]
        rgb[0::3] = g
        rgb[1::3] = g
        rgb[2::3] = g
    return width, height, bytes(rgb)


def _decode_via_ffmpeg(path: str) -> tuple[int, int, bytes]:
    ffprobe = shutil.which("ffprobe")
    ffmpeg = shutil.which("ffmpeg")
    if not ffprobe or not ffmpeg:
        raise RuntimeError("Image is not an 8-bit standard PNG and ffmpeg/ffprobe are not on PATH.")
    probe = subprocess.run(
        [
            ffprobe,
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=width,height",
            "-of",
            "csv=p=0:s=x",
            path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    parts = probe.stdout.strip().split("x")
    w, h = int(parts[0]), int(parts[1])
    dec = subprocess.run(
        [
            ffmpeg,
            "-v",
            "error",
            "-i",
            path,
            "-frames:v",
            "1",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-",
        ],
        capture_output=True,
        check=True,
    )
    expected = w * h * 3
    if len(dec.stdout) != expected:
        raise RuntimeError(f"Decoded byte length {len(dec.stdout)} != expected {expected}")
    return w, h, dec.stdout


def load_rgb24(path: str) -> tuple[int, int, bytes]:
    if not os.path.isfile(path):
        raise FileNotFoundError(f"Image not found: {path}")
    res = _decode_png_stdlib(path)
    if res is not None:
        return res
    return _decode_via_ffmpeg(path)


def write_rgb24_png(path: str, width: int, height: int, rgb: bytes) -> None:
    def chunk(ctype: bytes, payload: bytes) -> bytes:
        crc = zlib.crc32(ctype + payload) & 0xFFFFFFFF
        return struct.pack(">I", len(payload)) + ctype + payload + struct.pack(">I", crc)

    stride = width * 3
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        raw.extend(rgb[y * stride : (y + 1) * stride])
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    out = (
        PNG_SIG
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 6))
        + chunk(b"IEND", b"")
    )
    parent = os.path.dirname(os.path.abspath(path))
    if parent:
        os.makedirs(parent, exist_ok=True)
    with open(path, "wb") as fh:
        fh.write(out)


def rgb_to_luma(rgb: bytes) -> bytearray:
    """Fast integer Rec.709 luma approximation in 0..255."""
    n = len(rgb) // 3
    out = bytearray(n)
    r = rgb[0::3]
    g = rgb[1::3]
    b = rgb[2::3]
    for i in range(n):
        out[i] = (54 * r[i] + 183 * g[i] + 19 * b[i] + 128) >> 8
    return out


def percentile_from_hist(hist: Sequence[int], total: int, pct: float) -> int:
    target = int(total * pct)
    acc = 0
    for v, c in enumerate(hist):
        acc += c
        if acc >= target:
            return v
    return 255


def audit_histogram(width: int, height: int, rgb: bytes, luma: bytearray) -> dict[str, object]:
    total = width * height
    hist = [0] * 256
    for y in luma:
        hist[y] += 1

    pure_black = 0
    white_clip = 0
    for i in range(0, len(rgb), 3):
        r, g, b = rgb[i], rgb[i + 1], rgb[i + 2]
        if r == 0 and g == 0 and b == 0:
            pure_black += 1
        if r == 255 and g == 255 and b == 255:
            white_clip += 1

    # Check darkest corner mean (16x16 patches at 4 corners) for #000000 backdrop detection
    patch = max(1, min(16, width // 8, height // 8))
    corners = [
        (0, 0),
        (width - patch, 0),
        (0, height - patch),
        (width - patch, height - patch),
    ]
    corner_means: list[float] = []
    for cx, cy in corners:
        s = 0
        for py in range(cy, cy + patch):
            row_off = py * width + cx
            for px in range(patch):
                s += luma[row_off + px]
        corner_means.append(s / (patch * patch))

    min_luma = next((v for v, c in enumerate(hist) if c > 0), 0)
    max_luma = next((v for v in range(255, -1, -1) if hist[v] > 0), 0)

    return {
        "width": width,
        "height": height,
        "black_clip_pct": round(100.0 * pure_black / total, 4),
        "luma_zero_pct": round(100.0 * hist[0] / total, 4),
        "white_clip_pct": round(100.0 * white_clip / total, 4),
        "min_luma": min_luma,
        "p01_luma": percentile_from_hist(hist, total, 0.01),
        "p50_luma": percentile_from_hist(hist, total, 0.50),
        "p99_luma": percentile_from_hist(hist, total, 0.99),
        "max_luma": max_luma,
        "darkest_corner_luma": round(min(corner_means), 2),
    }


def _scan_line_banding(
    vals: Sequence[int], min_run: int = 12, max_step: int = 8
) -> tuple[int, int]:
    """Return (banded_pixels, gradient_pixels) across smooth segments of a 1D scanline.

    Splits the scanline at hard silhouette edges (|delta| > max_step; default 8 tolerates
    IGN/triangular dither and subtle film grain while still separating hard geometry edges).
    Each smooth segment of length >= 2*min_run with value span >= 2 counts as a gradient ramp.
    Within a ramp, flat runs >= min_run stepping by 1-2 LSB indicate 8-bit staircase banding.
    """
    n = len(vals)
    if n < min_run * 2:
        return 0, 0

    total_banded = 0
    total_grad = 0
    seg_start = 0

    for idx in range(1, n + 1):
        at_end = idx == n
        is_edge = (not at_end) and abs(vals[idx] - vals[idx - 1]) > max_step
        if not at_end and not is_edge:
            continue

        seg_len = idx - seg_start
        if seg_len >= min_run * 2:
            seg = vals[seg_start:idx]
            vmin = min(seg)
            vmax = max(seg)
            if vmax - vmin >= 2:
                banded = 0
                i = 0
                while i < seg_len:
                    j = i + 1
                    while j < seg_len and seg[j] == seg[i]:
                        j += 1
                    run_len = j - i
                    if run_len >= min_run:
                        step_before = abs(seg[i] - seg[i - 1]) if i > 0 else 0
                        step_after = abs(seg[j] - seg[j - 1]) if j < seg_len else 0
                        if step_before in (1, 2) or step_after in (1, 2):
                            banded += run_len
                    i = j
                total_banded += banded
                total_grad += seg_len

        seg_start = idx

    return total_banded, total_grad


def audit_banding(
    width: int,
    height: int,
    luma: bytearray,
    rois: Sequence[tuple[int, int, int, int]],
    min_run: int = 12,
    max_banding: float = 0.35,
) -> dict[str, object]:
    if not rois:
        rw = max(32, int(width * 0.18))
        rh = max(32, int(height * 0.18))
        rois = [
            (0, 0, rw, rh),
            (width - rw, 0, rw, rh),
            (0, height - rh, rw, rh),
            (width - rw, height - rh, rw, rh),
        ]

    roi_reports: list[dict[str, object]] = []
    worst_ratio: float | None = None
    total_grad_lines = 0

    for x0, y0, rw, rh in rois:
        x1 = min(width, max(x0 + 1, x0 + rw))
        y1 = min(height, max(y0 + 1, y0 + rh))
        x0 = max(0, min(x0, width - 1))
        y0 = max(0, min(y0, height - 1))
        banded_px = 0
        grad_px = 0
        grad_lines = 0

        stride_y = max(1, (y1 - y0) // 64)
        for y in range(y0, y1, stride_y):
            line = luma[y * width + x0 : y * width + x1]
            b, g = _scan_line_banding(line, min_run=min_run)
            if g > 0:
                banded_px += b
                grad_px += g
                grad_lines += 1

        stride_x = max(1, (x1 - x0) // 64)
        for x in range(x0, x1, stride_x):
            line = [luma[y * width + x] for y in range(y0, y1)]
            b, g = _scan_line_banding(line, min_run=min_run)
            if g > 0:
                banded_px += b
                grad_px += g
                grad_lines += 1

        if grad_px > 0:
            ratio = banded_px / grad_px
            worst_ratio = ratio if worst_ratio is None else max(worst_ratio, ratio)
            roi_ratio: float | None = round(ratio, 4)
            roi_status = "PASS" if ratio <= max_banding else "FAIL"
        else:
            roi_ratio = None
            roi_status = "INSUFFICIENT_SAMPLE"

        total_grad_lines += grad_lines
        roi_reports.append(
            {
                "roi": [x0, y0, x1 - x0, y1 - y0],
                "status": roi_status,
                "gradient_lines_sampled": grad_lines,
                "banding_ratio": roi_ratio,
            }
        )

    if total_grad_lines == 0 or worst_ratio is None:
        return {
            "status": "INSUFFICIENT_SAMPLE",
            "worst_banding_ratio": None,
            "gradient_lines_sampled": 0,
            "warning": (
                "No smooth gradient lines were found in the sampled ROIs; banding could not be verified. "
                "Pass --roi x,y,w,h over a sky or studio backdrop gradient."
            ),
            "rois": roi_reports,
        }

    return {
        "status": "PASS" if worst_ratio <= max_banding else "FAIL",
        "worst_banding_ratio": round(worst_ratio, 4),
        "gradient_lines_sampled": total_grad_lines,
        "rois": roi_reports,
    }


def _filter_connected_clusters(
    mask: bytearray, width: int, height: int, min_cluster_px: int
) -> tuple[bytearray, int, int, int]:
    """Filter 4-connected foreground components with area < min_cluster_px.

    Returns (kept_mask, clusters_kept, clusters_filtered, max_cluster_px).
    """
    n = width * height
    visited = bytearray(n)
    kept = bytearray(n)
    clusters_kept = 0
    clusters_filtered = 0
    max_cluster_px = 0

    for i in range(n):
        if not mask[i] or visited[i]:
            continue
        stack = [i]
        visited[i] = 1
        comp: list[int] = []
        while stack:
            p = stack.pop()
            comp.append(p)
            x = p % width
            y = p // width
            if x > 0 and mask[p - 1] and not visited[p - 1]:
                visited[p - 1] = 1
                stack.append(p - 1)
            if x + 1 < width and mask[p + 1] and not visited[p + 1]:
                visited[p + 1] = 1
                stack.append(p + 1)
            if y > 0 and mask[p - width] and not visited[p - width]:
                visited[p - width] = 1
                stack.append(p - width)
            if y + 1 < height and mask[p + width] and not visited[p + width]:
                visited[p + width] = 1
                stack.append(p + width)

        sz = len(comp)
        if sz > max_cluster_px:
            max_cluster_px = sz
        if sz >= min_cluster_px:
            clusters_kept += 1
            for p in comp:
                kept[p] = 1
        else:
            clusters_filtered += 1

    return kept, clusters_kept, clusters_filtered, max_cluster_px


def audit_temporal(
    frame_paths: Sequence[str],
    osc_threshold: int = 8,
    heatmap_path: str | None = None,
    exclude_rois: Sequence[tuple[int, int, int, int]] = (),
    min_cluster_px: int = 1,
) -> dict[str, object]:
    if len(frame_paths) < 3:
        raise ValueError("Temporal audit requires at least 3 consecutive frames.")

    w0, h0, rgb0 = load_rgb24(frame_paths[0])
    n = w0 * h0
    excluded = bytearray(n)
    excluded_count = 0
    for rx, ry, rw, rh in exclude_rois:
        x0 = max(0, min(w0, rx))
        y0 = max(0, min(h0, ry))
        x1 = max(x0, min(w0, rx + rw))
        y1 = max(y0, min(h0, ry + rh))
        for y in range(y0, y1):
            row = y * w0
            for x in range(x0, x1):
                if not excluded[row + x]:
                    excluded[row + x] = 1
                    excluded_count += 1
    active_n = max(1, n - excluded_count)

    prev_luma = rgb_to_luma(rgb0)
    prev_diff = [0] * n
    max_diff = bytearray(n)
    osc_count = bytearray(n)

    for idx in range(1, len(frame_paths)):
        w, h, rgb = load_rgb24(frame_paths[idx])
        if w != w0 or h != h0:
            raise ValueError(f"Frame size mismatch on {frame_paths[idx]}: {w}x{h} != {w0}x{h0}")
        cur_luma = rgb_to_luma(rgb)
        for i in range(n):
            if excluded[i]:
                continue
            d = cur_luma[i] - prev_luma[i]
            ad = -d if d < 0 else d
            if ad > max_diff[i]:
                max_diff[i] = ad
            if idx >= 2:
                pd = prev_diff[i]
                if (
                    (d >= osc_threshold and pd <= -osc_threshold)
                    or (d <= -osc_threshold and pd >= osc_threshold)
                ) and osc_count[i] < 255:
                    osc_count[i] += 1
            prev_diff[i] = d
        prev_luma = cur_luma

    min_reversals = 1 if len(frame_paths) == 3 else 2
    raw_mask = bytearray(
        1 if (not excluded[i] and osc_count[i] >= min_reversals) else 0 for i in range(n)
    )
    raw_osc_pixels = sum(raw_mask)

    effective_min_cluster = max(1, int(min_cluster_px))
    if effective_min_cluster > 1:
        kept_mask, clusters_kept, clusters_filtered, max_cluster_px = _filter_connected_clusters(
            raw_mask, w0, h0, effective_min_cluster
        )
        osc_pixels = sum(kept_mask)
    else:
        kept_mask = raw_mask
        osc_pixels = raw_osc_pixels
        clusters_kept = None
        clusters_filtered = 0
        max_cluster_px = None

    diff_hist = [0] * 256
    for i, d in enumerate(max_diff):
        if not excluded[i]:
            diff_hist[d] += 1
    p99_diff = percentile_from_hist(diff_hist, active_n, 0.99)
    max_osc = max(osc_count) if osc_count else 0

    if heatmap_path:
        heat = bytearray(n * 3)
        for i in range(n):
            if excluded[i]:
                # Muted slate marks intentionally excluded ROIs
                heat[i * 3] = 48
                heat[i * 3 + 1] = 56
                heat[i * 3 + 2] = 68
            elif kept_mask[i]:
                # Bright magenta/red marks oscillating flicker pixels
                strength = min(255, 140 + osc_count[i] * 25)
                heat[i * 3] = 255
                heat[i * 3 + 1] = 24
                heat[i * 3 + 2] = strength
            elif raw_mask[i]:
                # Muted cyan marks isolated particle speckles filtered by --min-cluster-px
                heat[i * 3] = 52
                heat[i * 3 + 1] = 132
                heat[i * 3 + 2] = 156
            else:
                # Calm dark blue -> amber for smooth motion diff
                d = min(255, max_diff[i] * 4)
                heat[i * 3] = d
                heat[i * 3 + 1] = (d * 2) // 3
                heat[i * 3 + 2] = max(20, 96 - d // 3)
        write_rgb24_png(heatmap_path, w0, h0, bytes(heat))

    result: dict[str, object] = {
        "frames_analyzed": len(frame_paths),
        "size": f"{w0}x{h0}",
        "oscillating_pixel_pct": round(100.0 * osc_pixels / active_n, 4),
        "raw_oscillating_pixel_pct": round(100.0 * raw_osc_pixels / active_n, 4),
        "min_cluster_px": effective_min_cluster,
        "clusters_filtered": int(clusters_filtered),
        "max_oscillation_reversals": int(max_osc),
        "p99_max_frame_diff": int(p99_diff),
        "excluded_rois": [f"{x},{y},{w},{h}" for x, y, w, h in exclude_rois],
        "excluded_pixel_pct": round(100.0 * excluded_count / n, 4),
        "heatmap": heatmap_path,
    }
    if clusters_kept is not None:
        result["clusters_kept"] = int(clusters_kept)
        result["max_cluster_px"] = int(max_cluster_px or 0)
    return result


def parse_roi(raw: str) -> tuple[int, int, int, int]:
    parts = [int(p.strip()) for p in raw.split(",")]
    if len(parts) != 4 or parts[2] <= 0 or parts[3] <= 0:
        raise argparse.ArgumentTypeError(f'Invalid ROI "{raw}". Expected x,y,w,h with w,h > 0.')
    return parts[0], parts[1], parts[2], parts[3]


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description=(
            "Audit rendered 3D QA screenshots for clipping, #000000 backdrop voids, "
            "8-bit gradient banding, and consecutive-frame temporal flicker."
        ),
        epilog=(
            "Examples:\n"
            "  image_audit.py /tmp/qa/hero.png\n"
            "  image_audit.py /tmp/qa/hero.png --roi 0,0,400,300 --json\n"
            "  image_audit.py /tmp/qa/hero.png --temporal-dir /tmp/qa/temporal "
            "--ignore-isolated-pixels --heatmap /tmp/flicker.png\n\n"
            "Notes:\n"
            "  - If no smooth gradient lines are found in banding ROIs, gradient_banding_ratio\n"
            "    reports INSUFFICIENT_SAMPLE (never PASS) and emits a warning on stderr.\n"
            "  - For snowy/rainy/spark scenes, pass --min-cluster-px 16 (or --ignore-isolated-pixels)\n"
            "    or disable particles via Stage Protocol setParticlesVisible(false) before temporal capture.\n\n"
            "Exit codes: 0 all checks PASS (or INSUFFICIENT_SAMPLE unless --strict-banding), "
            "1 any check FAIL, 2 usage/input error."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    p.add_argument("image", nargs="?", help="Primary screenshot to audit (e.g. hero.png).")
    p.add_argument(
        "--roi",
        action="append",
        type=parse_roi,
        default=[],
        help="Gradient ROI x,y,w,h for banding scan (repeatable; defaults to 4 corner regions).",
    )
    p.add_argument(
        "--max-black-clip",
        type=float,
        default=0.5,
        help="Max allowed %% of pure (0,0,0) black pixels (default: 0.5).",
    )
    p.add_argument(
        "--max-white-clip",
        type=float,
        default=0.5,
        help="Max allowed %% of achromatic clipped white (255,255,255) pixels (default: 0.5).",
    )
    p.add_argument(
        "--min-darkest",
        type=float,
        default=3.0,
        help="Minimum allowed darkest-corner mean luma 0..255 to catch #000000 voids (default: 3.0).",
    )
    p.add_argument(
        "--allow-black-backdrop",
        action="store_true",
        help="Skip #000000 checks (darkest-corner luma and black_clip_pct) for cosmic/dark-void scenes.",
    )
    p.add_argument(
        "--max-banding",
        type=float,
        default=0.35,
        help="Max allowed staircase run-length banding ratio in smooth gradient ROIs (default: 0.35).",
    )
    p.add_argument(
        "--min-run",
        type=int,
        default=12,
        help="Minimum flat run length in pixels to classify as banding (default: 12).",
    )
    p.add_argument(
        "--strict-banding",
        action="store_true",
        help="Fail overall exit code when banding finds 0 smooth gradient lines (default: INSUFFICIENT_SAMPLE warning).",
    )
    p.add_argument(
        "--temporal-dir",
        help="Directory of >= 3 consecutive stepped PNG frames for flicker/shimmer audit.",
    )
    p.add_argument(
        "--max-flicker-pct",
        type=float,
        default=0.25,
        help="Max allowed %% of oscillating flicker pixels across temporal frames (default: 0.25).",
    )
    p.add_argument(
        "--osc-threshold",
        type=int,
        default=8,
        help="Luma delta threshold (0..255) for counting a flicker sign reversal (default: 8).",
    )
    p.add_argument(
        "--min-cluster-px",
        type=int,
        default=1,
        help=(
            "Minimum 4-connected oscillating pixel cluster area to count as flicker "
            "(default: 1; recommended 16 to ignore 1-2 px snow/rain/spark speckles, "
            "or disable particles via Stage Protocol setParticlesVisible(false))."
        ),
    )
    p.add_argument(
        "--ignore-isolated-pixels",
        action="store_true",
        help=(
            "Ignore sparse isolated moving speckles (e.g. falling snow/rain/sparks) by raising "
            "--min-cluster-px to at least 16."
        ),
    )
    p.add_argument(
        "--exclude-roi",
        action="append",
        type=parse_roi,
        default=[],
        help="Exclude x,y,w,h region from temporal flicker audit (repeatable; e.g. intentional flickering lamps or strobes).",
    )
    p.add_argument(
        "--heatmap", help="Optional PNG output path for temporal frame-diff/flicker heatmap."
    )
    p.add_argument("--json", action="store_true", help="Print pure JSON report to stdout.")
    return p


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if not args.image and not args.temporal_dir:
        parser.error("Provide an image path and/or --temporal-dir.")

    checks: list[dict[str, object]] = []
    warnings: list[str] = []
    report: dict[str, object] = {}

    if args.min_cluster_px < 1:
        parser.error("--min-cluster-px must be >= 1.")
    min_cluster_px = (
        max(args.min_cluster_px, 16) if args.ignore_isolated_pixels else args.min_cluster_px
    )

    try:
        if args.image:
            w, h, rgb = load_rgb24(args.image)
            luma = rgb_to_luma(rgb)
            hist = audit_histogram(w, h, rgb, luma)
            band = audit_banding(
                w, h, luma, args.roi, min_run=args.min_run, max_banding=args.max_banding
            )
            report["image"] = args.image
            report["histogram"] = hist
            report["banding"] = band

            if not args.allow_black_backdrop:
                ok = float(hist["black_clip_pct"]) <= args.max_black_clip
                checks.append(
                    {
                        "name": "black_clip_pct",
                        "status": "PASS" if ok else "FAIL",
                        "passed": ok,
                        "expected": f"<= {args.max_black_clip}%",
                        "actual": f"{hist['black_clip_pct']}%",
                    }
                )
            ok = float(hist["white_clip_pct"]) <= args.max_white_clip
            checks.append(
                {
                    "name": "white_clip_pct",
                    "status": "PASS" if ok else "FAIL",
                    "passed": ok,
                    "expected": f"<= {args.max_white_clip}%",
                    "actual": f"{hist['white_clip_pct']}%",
                }
            )
            if not args.allow_black_backdrop:
                ok = float(hist["darkest_corner_luma"]) >= args.min_darkest
                checks.append(
                    {
                        "name": "darkest_corner_luma",
                        "status": "PASS" if ok else "FAIL",
                        "passed": ok,
                        "expected": f">= {args.min_darkest}",
                        "actual": f"{hist['darkest_corner_luma']}",
                    }
                )

            if int(band["gradient_lines_sampled"]) == 0:
                warn_msg = str(band["warning"])
                warnings.append(warn_msg)
                print(
                    f"warning: gradient_banding_ratio: INSUFFICIENT_SAMPLE — {warn_msg}",
                    file=sys.stderr,
                )
                checks.append(
                    {
                        "name": "gradient_banding_ratio",
                        "status": "INSUFFICIENT_SAMPLE",
                        "passed": False if args.strict_banding else None,
                        "expected": f"<= {args.max_banding}",
                        "actual": "N/A (0 smooth gradient lines)",
                        "warning": warn_msg,
                    }
                )
            else:
                ok = float(band["worst_banding_ratio"]) <= args.max_banding
                checks.append(
                    {
                        "name": "gradient_banding_ratio",
                        "status": "PASS" if ok else "FAIL",
                        "passed": ok,
                        "expected": f"<= {args.max_banding}",
                        "actual": f"{band['worst_banding_ratio']} ({band['gradient_lines_sampled']} lines)",
                    }
                )

        if args.temporal_dir:
            if not os.path.isdir(args.temporal_dir):
                raise FileNotFoundError(f"Temporal directory not found: {args.temporal_dir}")
            frames = sorted(
                p
                for p in glob.glob(os.path.join(args.temporal_dir, "*"))
                if os.path.splitext(p)[1].lower() in (".png", ".webp", ".jpg", ".jpeg")
            )
            temp = audit_temporal(
                frames,
                osc_threshold=args.osc_threshold,
                heatmap_path=args.heatmap,
                exclude_rois=args.exclude_roi,
                min_cluster_px=min_cluster_px,
            )
            report["temporal"] = temp
            ok = float(temp["oscillating_pixel_pct"]) <= args.max_flicker_pct
            checks.append(
                {
                    "name": "temporal_flicker_pct",
                    "status": "PASS" if ok else "FAIL",
                    "passed": ok,
                    "expected": f"<= {args.max_flicker_pct}%",
                    "actual": (
                        f"{temp['oscillating_pixel_pct']}% "
                        f"(raw {temp['raw_oscillating_pixel_pct']}%, min_cluster={temp['min_cluster_px']})"
                        if int(temp["min_cluster_px"]) > 1
                        else f"{temp['oscillating_pixel_pct']}%"
                    ),
                }
            )
    except (FileNotFoundError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    except Exception as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

    has_fail = any(c["passed"] is False for c in checks)
    all_pass = not has_fail
    report["checks"] = checks
    if warnings:
        report["warnings"] = warnings
    report["passed"] = all_pass

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        status_col = 20 if any(len(str(c["status"])) > 6 for c in checks) else 8
        print(f"{'STATUS':<{status_col}}{'CHECK':<26}{'EXPECTED':<16}ACTUAL")
        for c in checks:
            st = str(c["status"])
            print(f"{st:<{status_col}}{str(c['name']):<26}{str(c['expected']):<16}{c['actual']}")
        if "histogram" in report:
            hi = report["histogram"]
            print(
                f"[hist] min={hi['min_luma']} p01={hi['p01_luma']} p50={hi['p50_luma']} "
                f"p99={hi['p99_luma']} max={hi['max_luma']} corner_min={hi['darkest_corner_luma']}"
            )
        if "temporal" in report:
            tp = report["temporal"]
            cluster_info = (
                f" raw={tp['raw_oscillating_pixel_pct']}% min_cluster={tp['min_cluster_px']} "
                f"filtered_clusters={tp['clusters_filtered']}"
                if int(tp["min_cluster_px"]) > 1
                else ""
            )
            print(
                f"[temporal] frames={tp['frames_analyzed']} osc={tp['oscillating_pixel_pct']}%"
                f"{cluster_info} p99_diff={tp['p99_max_frame_diff']}"
                + (f" heatmap={tp['heatmap']}" if tp["heatmap"] else "")
            )
        passed_n = sum(1 for c in checks if c["status"] == "PASS")
        insuff_n = sum(1 for c in checks if c["status"] == "INSUFFICIENT_SAMPLE")
        suffix = f", {insuff_n} INSUFFICIENT_SAMPLE" if insuff_n else ""
        print(
            f"\nRESULT: {'PASS' if all_pass else 'FAIL'} "
            f"({passed_n}/{len(checks)} checks passed{suffix})"
        )

    return 0 if all_pass else 1


if __name__ == "__main__":
    sys.exit(main())
