#!/usr/bin/env python3
"""Build a timestamped contact sheet from a video and audit it against a mastering spec.

Samples cols x rows frames evenly across the clip (skipping the first and last 2 %), tiles
them into one PNG with ffmpeg. The default audit checks a showcase MP4 profile
using stream metadata and atom order. The frames profile decodes the video to
check dimensions and presentation timestamps independently of codec and color.

Exit codes: 0 = all checks PASS, 1 = at least one FAIL (or ffmpeg failed), 2 = usage error.
Requires ffmpeg and ffprobe on PATH. Python 3.9+, stdlib only.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import struct
import subprocess
import sys
import tempfile
from fractions import Fraction
from typing import Any

# 5x7 bitmap glyphs: timestamps are rendered in pure Python and overlaid with ffmpeg's
# `overlay` filter, so the sheet never depends on drawtext/freetype/fontconfig builds.
GLYPHS = {
    "0": ("01110", "10001", "10011", "10101", "11001", "10001", "01110"),
    "1": ("00100", "01100", "00100", "00100", "00100", "00100", "01110"),
    "2": ("01110", "10001", "00001", "00010", "00100", "01000", "11111"),
    "3": ("11110", "00001", "00001", "01110", "00001", "00001", "11110"),
    "4": ("00010", "00110", "01010", "10010", "11111", "00010", "00010"),
    "5": ("11111", "10000", "11110", "00001", "00001", "10001", "01110"),
    "6": ("00110", "01000", "10000", "11110", "10001", "10001", "01110"),
    "7": ("11111", "00001", "00010", "00100", "01000", "01000", "01000"),
    "8": ("01110", "10001", "10001", "01110", "10001", "10001", "01110"),
    "9": ("01110", "10001", "10001", "01111", "00001", "00010", "01100"),
    ":": ("00000", "01100", "01100", "00000", "01100", "01100", "00000"),
    ".": ("00000", "00000", "00000", "00000", "00000", "01100", "01100"),
}


class UsageError(Exception):
    pass


def frame_rate(value: str) -> Fraction:
    try:
        return Fraction(value)
    except (ValueError, ZeroDivisionError) as exc:
        raise argparse.ArgumentTypeError("expected a number or fraction") from exc


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        prog="contact_sheet.py",
        description=(
            "Tile evenly sampled, timestamped frames of a video into a contact sheet and "
            "inspect showcase MP4 metadata or decoded frame timing."
        ),
        epilog=(
            "Examples:\n"
            "  contact_sheet.py master.mp4 -o /tmp/sheet.png\n"
            "  contact_sheet.py master.mp4 --cols 5 --rows 3 --width 384\n"
            "  contact_sheet.py master.mp4 --expect-fps 30 --expect-size 1280x720 --json\n"
            "  contact_sheet.py cut.mov --profile frames --expect-fps 24000/1001 --expect-size 2048x858\n"
            "  contact_sheet.py preview.webm --no-audit\n"
            "  contact_sheet.py master.mp4 --audit-only\n\n"
            "Exit codes: 0 all PASS, 1 any FAIL or ffmpeg error, 2 usage error."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("input", help="Video file to inspect (never modified).")
    parser.add_argument(
        "-o",
        "--output",
        help="Contact sheet PNG path (default: ./<input-stem>-contact.png).",
    )
    parser.add_argument("--cols", type=int, default=4, help="Tiles per row (default: 4).")
    parser.add_argument("--rows", type=int, default=2, help="Tile rows (default: 2).")
    parser.add_argument(
        "--width", type=int, default=480, help="Width of each tile in px (default: 480)."
    )
    parser.add_argument(
        "--skip",
        type=float,
        default=0.02,
        help="Fraction of duration skipped at head and tail before sampling (default: 0.02).",
    )
    parser.add_argument(
        "--profile",
        choices=("showcase", "frames"),
        default="showcase",
        help="showcase: H.264 High@4.2 SDR MP4 metadata. frames: size and decoded presentation times.",
    )
    parser.add_argument(
        "--expect-fps",
        type=frame_rate,
        default=Fraction(60),
        help="Expected frames per second as a number or fraction (default: 60).",
    )
    parser.add_argument(
        "--expect-size",
        default="1920x1080",
        help="Expected WxH frame size (default: 1920x1080).",
    )
    parser.add_argument(
        "--expect-level",
        type=int,
        default=42,
        help="Expected H.264 level as ffprobe reports it, e.g. 42 for 4.2 (default: 42).",
    )
    parser.add_argument("--json", action="store_true", help="Print a JSON report to stdout.")
    parser.add_argument("--no-audit", action="store_true", help="Only build the contact sheet.")
    parser.add_argument("--audit-only", action="store_true", help="Skip the contact sheet.")
    parser.add_argument(
        "--no-timestamps", action="store_true", help="Do not burn timestamps into tiles."
    )
    args = parser.parse_args(argv)

    if args.cols < 1 or args.rows < 1 or args.cols * args.rows > 100:
        raise UsageError("--cols and --rows must be >= 1 with cols*rows <= 100.")
    if args.width < 32 or args.width > 3840:
        raise UsageError("--width must be between 32 and 3840.")
    if not 0.0 <= args.skip < 0.5:
        raise UsageError("--skip must be in [0, 0.5).")
    if args.expect_fps <= 0:
        raise UsageError("--expect-fps must be > 0.")
    if args.no_audit and args.audit_only:
        raise UsageError("--no-audit and --audit-only are mutually exclusive.")
    try:
        w, h = args.expect_size.lower().split("x")
        args.expect_w, args.expect_h = int(w), int(h)
        if args.expect_w <= 0 or args.expect_h <= 0:
            raise UsageError("Expected dimensions must be positive.")
    except ValueError as err:
        raise UsageError("--expect-size must look like 1920x1080.") from err
    if not os.path.isfile(args.input):
        raise UsageError(f"Input file not found: {args.input}")
    if args.output and os.path.exists(args.output) and os.path.samefile(args.input, args.output):
        raise UsageError("Use a separate contact sheet path.")
    return args


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True)


def ffprobe(path: str) -> dict[str, Any]:
    res = run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path])
    if res.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {res.stderr.strip()}")
    return json.loads(res.stdout)


def video_stream(probe: dict[str, Any]) -> dict[str, Any] | None:
    for stream in probe.get("streams", []):
        if stream.get("codec_type") == "video" and not stream.get("disposition", {}).get(
            "attached_pic"
        ):
            return stream
    return None


def clip_duration(probe: dict[str, Any], vstream: dict[str, Any]) -> float:
    for value in (vstream.get("duration"), probe.get("format", {}).get("duration")):
        try:
            if value is not None and float(value) > 0:
                return float(value)
        except ValueError:
            continue
    return 0.0


def fmt_time(seconds: float) -> str:
    minutes = int(seconds // 60)
    return f"{minutes:02d}:{seconds - minutes * 60:06.3f}"


def write_label_ppm(text: str, scale: int, path: str) -> None:
    """Render text with the 5x7 bitmap font into a binary PPM (white on dark box)."""
    pad, gap = 2, 1
    cols = len(text) * (5 + gap) - gap + pad * 2
    rows = 7 + pad * 2
    bg, fg = b"\x10\x14\x18", b"\xf2\xf2\xf2"
    lines = []
    for gy in range(rows):
        cells = []
        for gx in range(cols):
            x, y = gx - pad, gy - pad
            lit = False
            if 0 <= y < 7 and x >= 0:
                ci, cx = divmod(x, 5 + gap)
                if ci < len(text) and cx < 5:
                    lit = GLYPHS.get(text[ci], ("00000",) * 7)[y][cx] == "1"
            cells.append((fg if lit else bg) * scale)
        lines.append(b"".join(cells) * scale)
    with open(path, "wb") as fh:
        fh.write(b"P6\n%d %d\n255\n" % (cols * scale, rows * scale))
        fh.write(b"".join(lines))


def clip_fps(vstream: dict[str, Any], fallback: float) -> float:
    for key in ("r_frame_rate", "avg_frame_rate"):
        rate = frac(vstream.get(key))
        if rate is not None and float(rate) > 0:
            return float(rate)
    return fallback


def build_sheet(
    args: argparse.Namespace, duration: float, fps: float, out_path: str
) -> tuple[list[float], bool]:
    count = args.cols * args.rows
    margin = max(0.05, 1.5 / max(fps, 1.0))
    start = min(duration * args.skip, max(0.0, duration - margin))
    end = max(start, min(duration * (1.0 - args.skip), max(0.0, duration - margin)))
    if count == 1:
        times = [(start + end) / 2.0]
    else:
        times = [start + (end - start) * i / (count - 1) for i in range(count)]

    stamped = not args.no_timestamps
    scale_vf = f"scale={args.width:d}:-2:flags=lanczos"
    tmp = tempfile.mkdtemp(prefix="contact-sheet-")
    try:
        for idx, t in enumerate(times):
            frame_path = os.path.join(tmp, f"f{idx:03d}.png")
            seek = ["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", args.input]
            res = None
            if stamped:
                label = os.path.join(tmp, f"l{idx:03d}.ppm")
                write_label_ppm(fmt_time(t), max(2, args.width // 200), label)
                graph = f"[0:v]{scale_vf}[v];[v][1:v]overlay=8:main_h-overlay_h-8"
                res = run(
                    seek + ["-i", label, "-filter_complex", graph, "-frames:v", "1", frame_path]
                )
                wrote_stamped = (
                    res.returncode == 0
                    and os.path.isfile(frame_path)
                    and os.path.getsize(frame_path) > 0
                )
                if not wrote_stamped:
                    if os.path.isfile(frame_path):
                        os.remove(frame_path)
                    plain = run(seek + ["-vf", scale_vf, "-frames:v", "1", frame_path])
                    wrote_plain = (
                        plain.returncode == 0
                        and os.path.isfile(frame_path)
                        and os.path.getsize(frame_path) > 0
                    )
                    if wrote_plain:
                        stamped = False  # overlay unavailable: degrade cleanly to plain tiles
                        res = plain
                    else:
                        res = plain if plain.returncode != 0 else res
            else:
                res = run(seek + ["-vf", scale_vf, "-frames:v", "1", frame_path])
            if (
                res is None
                or res.returncode != 0
                or not os.path.isfile(frame_path)
                or os.path.getsize(frame_path) == 0
            ):
                detail = (res.stderr.strip() if res and res.stderr else "") or (
                    "no frame written at timestamp"
                )
                raise RuntimeError(f"frame extraction failed at {t:.3f}s: {detail}")
        tile = f"tile={args.cols:d}x{args.rows:d}:padding=6:margin=6:color=0x101418"
        res = run(
            ["ffmpeg", "-v", "error", "-y", "-framerate", "1", "-i", os.path.join(tmp, "f%03d.png")]
            + ["-vf", tile, "-frames:v", "1", "-update", "1", out_path]
        )
        if res.returncode != 0 or not os.path.isfile(out_path):
            raise RuntimeError(f"tiling failed: {res.stderr.strip()}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return times, stamped


def top_level_atoms(path: str, limit: int = 64) -> list[str]:
    """Walk top-level ISO-BMFF boxes without reading payloads."""
    atoms: list[str] = []
    size_total = os.path.getsize(path)
    with open(path, "rb") as fh:
        offset = 0
        while offset + 8 <= size_total and len(atoms) < limit:
            fh.seek(offset)
            header = fh.read(8)
            if len(header) < 8:
                break
            size, kind = struct.unpack(">I4s", header)
            name = kind.decode("latin-1")
            if size == 1:
                large = fh.read(8)
                if len(large) < 8:
                    break
                size = struct.unpack(">Q", large)[0]
            elif size == 0:
                size = size_total - offset
            if size < 8:
                break
            atoms.append(name)
            offset += size
    return atoms


def frac(value: str | None) -> Fraction | None:
    try:
        num, den = str(value).split("/")
        return Fraction(int(num), int(den)) if int(den) else None
    except (ValueError, TypeError):
        return None


def decoded_frames(path: str, video: dict[str, Any]) -> list[dict[str, Any]]:
    res = run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            str(video["index"]),
            "-show_entries",
            "frame=pts,width,height",
            "-of",
            "json",
            path,
        ]
    )
    if res.returncode or res.stderr.strip():
        raise RuntimeError(f"frame probe failed: {res.stderr.strip()}")
    return json.loads(res.stdout).get("frames", [])


def frame_timing(
    frames: list[dict[str, Any]], video: dict[str, Any], fps: Fraction
) -> tuple[str, bool]:
    """Compare presentation times to a fixed grid, allowing container timestamp rounding."""
    tick = frac(video.get("time_base"))
    if tick is None or tick <= 0:
        return "missing time base", False
    if len(frames) < 2:
        return "fewer than two presented frames", False
    period = 1 / (fps * tick)
    first = previous = None
    for index, frame in enumerate(frames):
        try:
            pts = int(frame["pts"])
        except (KeyError, ValueError, TypeError):
            return f"missing PTS at frame {index}", False
        if first is None:
            first = pts
        elif pts <= previous or abs((pts - first) - period * index) >= 1:
            return f"first deviation at frame {index} (PTS {pts}, time base {tick})", False
        previous = pts
    return f"{len(frames)} timestamps match within one tick ({tick} s)", True


def audit(args: argparse.Namespace, probe: dict[str, Any]) -> list[dict[str, Any]]:
    checks: list[dict[str, Any]] = []

    def check(name: str, expected: Any, actual: Any, ok: bool | None = None) -> None:
        passed = (str(actual) == str(expected)) if ok is None else ok
        checks.append(
            {
                "check": name,
                "expected": str(expected),
                "actual": str(actual),
                "status": "PASS" if passed else "FAIL",
            }
        )

    v = video_stream(probe) or {}
    size = f"{args.expect_w}x{args.expect_h}"
    if args.profile == "frames":
        frames = decoded_frames(args.input, v)
        for index, frame in enumerate(frames):
            actual = f"{frame.get('width')}x{frame.get('height')}"
            if actual != size:
                check("decoded size", size, f"{actual} at frame {index}", False)
                break
        else:
            check(
                "decoded size",
                size,
                f"{size} across {len(frames)} frames" if frames else "no frames",
                bool(frames),
            )
        observed, ok = frame_timing(frames, v, args.expect_fps)
        check("presentation timestamps", f"{args.expect_fps} fps", observed, ok)
        return checks
    check("size", size, f"{v.get('width')}x{v.get('height')}")
    check("codec", "h264", v.get("codec_name"))
    check("profile", "High", v.get("profile"))
    check("level", args.expect_level, v.get("level"))
    check("pix_fmt", "yuv420p", v.get("pix_fmt"))
    check("color_range", "tv", v.get("color_range", "unknown"))
    check("color_space", "bt709", v.get("color_space", "unknown"))
    check("color_primaries", "bt709", v.get("color_primaries", "unknown"))
    check("color_transfer", "bt709", v.get("color_transfer", "unknown"))

    expected_fps = float(args.expect_fps)
    r_rate, avg_rate = frac(v.get("r_frame_rate")), frac(v.get("avg_frame_rate"))
    r_fps = float(r_rate) if r_rate is not None else None
    avg_fps = float(avg_rate) if avg_rate is not None else None
    fps_ok = (
        r_fps is not None
        and avg_fps is not None
        and r_rate == avg_rate
        and abs(r_fps - expected_fps) <= 0.02
        and abs(avg_fps - expected_fps) <= 0.02
    )
    check(
        "reported rates (r and avg)",
        f"{expected_fps:.6g} fps",
        f"{v.get('r_frame_rate')} / {v.get('avg_frame_rate')}",
        ok=fps_ok,
    )

    nb = v.get("nb_frames")
    dur = clip_duration(probe, v)
    if nb and str(nb).isdigit() and dur > 0:
        actual_fps = r_fps if fps_ok and r_fps is not None else expected_fps
        expected_frames = round(dur * actual_fps)
        check(
            "reported count vs duration (±1)",
            expected_frames,
            nb,
            ok=abs(int(nb) - expected_frames) <= 1,
        )

    fmt = probe.get("format", {})
    formats = fmt.get("format_name", "")
    tags = fmt.get("tags", {})
    major = tags.get("major_brand", "")
    compatible = tags.get("compatible_brands", "")
    # ffprobe uses the same demuxer name for QuickTime, MP4 and 3GP.
    brands = {compatible[i : i + 4] for i in range(0, len(compatible), 4)} | {major}
    mp4 = "mp4" in formats.split(",") and bool(brands & {"mp41", "mp42", "isom", "M4V "})
    check("container", "MP4", f"{formats} ({major or 'no brand'})", mp4)
    if mp4:
        atoms = top_level_atoms(args.input)
        has_both = "moov" in atoms and "mdat" in atoms
        check(
            "faststart (moov before mdat)",
            "moov < mdat",
            ", ".join(a for a in atoms if a in ("ftyp", "moov", "mdat", "free")) or "none",
            ok=has_both and atoms.index("moov") < atoms.index("mdat"),
        )

    for stream in probe.get("streams", []):
        if stream.get("codec_type") == "audio":
            check("audio codec", "aac", stream.get("codec_name"))
            check("audio sample_rate", "48000", stream.get("sample_rate"))
            break
    return checks


def print_table(checks: list[dict[str, Any]]) -> None:
    keys = ("check", "expected", "actual")
    widths = [max([len(k)] + [len(c[k]) for c in checks]) for k in keys]
    header = {"status": "STATUS", "check": "CHECK", "expected": "EXPECTED", "actual": "ACTUAL"}
    for c in [header] + checks:
        cells = [c[k].ljust(widths[i]) for i, k in enumerate(keys)]
        print(f"{c['status']:<6s}  {'  '.join(cells)}".rstrip())


def main(argv: list[str]) -> int:
    try:
        args = parse_args(argv)
    except UsageError as err:
        print(f"error: {err}", file=sys.stderr)
        return 2
    for tool in ("ffprobe",) if args.audit_only else ("ffmpeg", "ffprobe"):
        if shutil.which(tool) is None:
            print(f"error: {tool} not found on PATH", file=sys.stderr)
            return 2

    report: dict[str, Any] = {
        "input": os.path.abspath(args.input),
        "profile": None if args.no_audit else args.profile,
    }
    try:
        probe = ffprobe(args.input)
        vstream = video_stream(probe)
        if vstream is None:
            print(f"error: no video stream in {args.input}", file=sys.stderr)
            return 1
        duration = clip_duration(probe, vstream)
        report["duration_s"] = round(duration, 3)

        if not args.audit_only:
            if duration <= 0:
                raise RuntimeError("could not determine clip duration")
            stem = os.path.splitext(os.path.basename(args.input))[0]
            out_path = args.output or os.path.join(os.getcwd(), f"{stem}-contact.png")
            os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
            fps = clip_fps(vstream, float(args.expect_fps))
            times, stamped = build_sheet(args, duration, fps, out_path)
            report["sheet"] = os.path.abspath(out_path)
            report["sample_times_s"] = [round(t, 3) for t in times]
            report["timestamps_burned"] = stamped
            if not args.json:
                stamp_note = "" if stamped else ", no timestamp overlay"
                print(f"[sheet] {out_path} ({args.cols:d}x{args.rows:d} tiles{stamp_note})")

        checks = [] if args.no_audit else audit(args, probe)
    except RuntimeError as err:
        print(f"error: {err}", file=sys.stderr)
        return 1

    failed = [c for c in checks if c["status"] == "FAIL"]
    report["checks"] = checks
    report["pass"] = not failed
    if args.json:
        print(json.dumps(report, indent=2))
    elif checks:
        print_table(checks)
        result_label = "PASS" if not failed else "FAIL"
        print(
            f"\nRESULT: {result_label} ({len(checks) - len(failed):d}/{len(checks):d} checks passed)"
        )
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
