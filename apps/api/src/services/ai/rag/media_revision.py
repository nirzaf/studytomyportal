"""Bind indexed media text to the activity's current file and caption state."""

import hashlib
import json

from src.db.courses.activities import Activity, ActivityRead, ActivitySubTypeEnum, ActivityTypeEnum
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
