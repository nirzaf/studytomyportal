"""Resolve published caption references without exposing staging paths."""

import re
from typing import Any

_CAPTION_CODE = re.compile(r"[A-Za-z0-9-]{2,20}")
_GENERATION = re.compile(r"[a-f0-9]{32}")

MAX_UPLOADED_VTT_BYTES = 1024 * 1024
_VTT_HEADER = re.compile(r"WEBVTT(?:[ \t][^\n]*)?")
_VTT_TIMESTAMP = r"(?:[0-9]{2,6}:)?[0-5][0-9]:[0-5][0-9]\.[0-9]{3}"
_VTT_TIMING = re.compile(rf"({_VTT_TIMESTAMP})[ \t]+-->[ \t]+({_VTT_TIMESTAMP})(?:[ \t]+[^\n]*)?")


def _vtt_milliseconds(timestamp: str) -> int:
    clock, milliseconds = timestamp.split(".")
    seconds = 0
    for part in clock.split(":"):
        seconds = seconds * 60 + int(part)
    return seconds * 1000 + int(milliseconds)


def validate_uploaded_webvtt(raw: bytes) -> bytes:
    """Validate an authored caption track and normalize its UTF-8 line endings."""
    if len(raw) > MAX_UPLOADED_VTT_BYTES:
        raise ValueError("The WebVTT file is too large")
    try:
        text = raw.decode("utf-8-sig").replace("\r\n", "\n").replace("\r", "\n")
    except UnicodeDecodeError as error:
        raise ValueError("The WebVTT file must use UTF-8") from error

    header, _, body = text.partition("\n")
    if "\x00" in text or "-->" in header or not _VTT_HEADER.fullmatch(header) or not body.startswith("\n"):
        raise ValueError("The WebVTT track needs a valid header followed by a blank line")

    previous_start = -1
    for block in re.split(r"\n[ \t]*\n", body.strip()):
        if not block:
            continue
        first_line, _, following = block.partition("\n")
        if re.match(r"NOTE(?:[ \t]|$)", first_line):
            continue
        if first_line.strip() in {"STYLE", "REGION"}:
            raise ValueError("Upload a caption track without STYLE or REGION blocks")
        timing_line, _, cue_text = (block.partition("\n") if "-->" in first_line else following.partition("\n"))
        timing = _VTT_TIMING.fullmatch(timing_line)
        if not timing or not cue_text.strip() or "-->" in cue_text:
            raise ValueError("The WebVTT track contains a malformed cue")
        start, end = map(_vtt_milliseconds, timing.groups())
        if start < previous_start or end <= start:
            raise ValueError("WebVTT cue start times must be ordered and precede their end times")
        previous_start = start
    if previous_start == -1:
        raise ValueError("The WebVTT track must contain at least one caption")
    return text.encode("utf-8")


def caption_directory(generation: str) -> str:
    if not _GENERATION.fullmatch(generation):
        raise ValueError("Invalid caption generation")
    return f"captions/{generation}"


def ready_caption_path(captions: Any, filename: Any, language: str) -> str | None:
    if not isinstance(captions, dict) or captions.get("enabled") is False or not _CAPTION_CODE.fullmatch(language):
        return None
    languages = captions.get("languages")
    if not isinstance(languages, list):
        return None
    requested_code = language.lower()
    matches = [
        item for item in languages
        if isinstance(item, dict) and item.get("status") == "ready"
        and isinstance(item.get("code"), str) and _CAPTION_CODE.fullmatch(item["code"])
        and item["code"].lower() == requested_code
    ]
    if not matches:
        return None
    # Prefer the exact spelling if legacy data still has duplicate track codes.
    track = next((item for item in matches if item["code"] == language), matches[0])
    stored_code = track["code"]
    if track.get("source") == "upload":
        generation = track.get("storage_generation")
        if (
            not isinstance(filename, str) or not filename or track.get("storage_filename") != filename
            or not isinstance(generation, str) or not _GENERATION.fullmatch(generation)
        ):
            return None
        return f"{caption_directory(generation)}/{stored_code}.vtt"
    if "storage_generation" not in captions and "storage_filename" not in captions:
        return f"captions/{stored_code}.vtt"
    generation = captions.get("storage_generation")
    if (
        not isinstance(filename, str) or not filename or captions.get("storage_filename") != filename
        or not isinstance(generation, str) or not _GENERATION.fullmatch(generation)
    ):
        return None
    return f"{caption_directory(generation)}/{stored_code}.vtt"


def invalidate_replaced_video_captions(metadata: Any) -> dict | None:
    """Keep caption preferences and discard tracks and provenance tied to the previous file."""
    if not isinstance(metadata, dict):
        return metadata
    metadata = {key: value for key, value in metadata.items() if key != "studytomy_rendered_media"}
    captions = metadata.get("captions")
    if not isinstance(captions, dict):
        return metadata
    updated = {
        key: value for key, value in captions.items()
        if key not in {"storage_generation", "storage_filename"}
    }
    languages = captions.get("languages")
    if isinstance(languages, list):
        updated["languages"] = [
            {**language, "status": "queued"} if isinstance(language, dict) else language
            for language in languages
        ]
    updated.update(status="idle", error=None)
    return {**metadata, "captions": updated}
