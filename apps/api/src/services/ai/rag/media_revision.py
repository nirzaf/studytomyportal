"""Bind indexed media text to the activity's current file and caption state."""

import hashlib
import json

from src.db.courses.activities import Activity, ActivityRead, ActivitySubTypeEnum, ActivityTypeEnum
from src.db.courses.blocks import Block, BlockTypeEnum
from src.services.ai.rag.formats import is_safe_file_name
from src.services.ai.rag.types import SourceType

ACTIVITY_MEDIA_TYPES = {
    (ActivityTypeEnum.TYPE_DOCUMENT, ActivitySubTypeEnum.SUBTYPE_DOCUMENT_PDF): SourceType.DOCUMENT,
    (ActivityTypeEnum.TYPE_VIDEO, ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED): SourceType.VIDEO,
}


def activity_media_revision(activity: Activity | ActivityRead) -> str | None:
    if (activity.activity_type, activity.activity_sub_type) not in ACTIVITY_MEDIA_TYPES:
        return None
    filename = (activity.content or {}).get("filename")
    if not is_safe_file_name(filename):
        return None
    metadata = activity.extra_metadata or {}
    payload = {
        "filename": filename,
        "version": activity.current_version,
        "updated": activity.update_date,
        "captions": metadata.get("captions"),
        "transcript": metadata.get("transcript"),
    }
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()


BLOCK_MEDIA_TYPES = {
    "blockPDF": (BlockTypeEnum.BLOCK_DOCUMENT_PDF, SourceType.PDF_BLOCK),
    "blockAudio": (BlockTypeEnum.BLOCK_AUDIO, SourceType.AUDIO_BLOCK),
    "blockVideo": (BlockTypeEnum.BLOCK_VIDEO, SourceType.VIDEO_BLOCK),
}


def block_media_revision(block: Block, activity_uuid: str) -> str | None:
    content = block.content or {}
    file_id, file_format = content.get("file_id"), content.get("file_format")
    if (
        not is_safe_file_name(file_id) or not is_safe_file_name(file_format)
        or (content.get("activity_uuid") or activity_uuid) != activity_uuid
    ):
        return None
    payload = {
        "file_id": file_id,
        "file_format": file_format,
        "updated": block.update_date,
        "transcript": content.get("transcript"),
    }
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()


def assignment_reference_revision(assignment, task) -> str:
    """Version an assignment's uploaded reference PDF from its owning records."""
    payload = {
        "assignment_uuid": assignment.assignment_uuid,
        "assignment_updated": assignment.update_date,
        "task_uuid": task.assignment_task_uuid,
        "task_updated": task.update_date,
        "filename": task.reference_file,
    }
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
