"""Resolve published caption references without exposing staging paths."""

import re
from typing import Any

_CAPTION_CODE = re.compile(r"[A-Za-z0-9-]{2,20}")
_GENERATION = re.compile(r"[a-f0-9]{32}")


def caption_directory(generation: str) -> str:
    if not _GENERATION.fullmatch(generation):
        raise ValueError("Invalid caption generation")
    return f"captions/{generation}"


def ready_caption_path(captions: Any, filename: Any, language: str) -> str | None:
    if not isinstance(captions, dict) or captions.get("enabled") is False or not _CAPTION_CODE.fullmatch(language):
        return None
    languages = captions.get("languages")
    if not isinstance(languages, list) or not any(
        isinstance(item, dict) and item.get("code") == language and item.get("status") == "ready"
        for item in languages
    ):
        return None
    if "storage_generation" not in captions and "storage_filename" not in captions:
        return f"captions/{language}.vtt"
    generation = captions.get("storage_generation")
    if (
        not isinstance(filename, str) or not filename or captions.get("storage_filename") != filename
        or not isinstance(generation, str) or not _GENERATION.fullmatch(generation)
    ):
        return None
    return f"{caption_directory(generation)}/{language}.vtt"


def invalidate_replaced_video_captions(metadata: Any) -> dict | None:
    """Keep the author's caption preferences while withholding old tracks."""
    if not isinstance(metadata, dict):
        return metadata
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
